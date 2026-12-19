// Suggests answers for form fields from a user's profile, using a free NVIDIA build model.
// POST { fields: [{ id, label }], profile: { key: value }, current?: { id: answer }, note?: "I'm a fresher" }
//   →  { answers: [{ id, value, source, confidence }], held: [ids] }
// With note, each current answer is rewritten to follow the applicant's correction.
// POST { ping: true } checks the NVIDIA key with a one-token request.
import { createClient } from "npm:@supabase/supabase-js@2";

const NVIDIA_URL = "https://integrate.api.nvidia.com/v1";
const MODEL = Deno.env.get("NVIDIA_MODEL") ?? "nvidia/nemotron-3.5-lightning-30b-a3b";
// Answers that can end an application are never suggested; the user types them.
const HOLD = /salary|ctc|compensation|notice\s*period|sponsor|visa|work\s*authori|backlog|relocat|declar|i\s*agree|consent/i;

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "POST only" }, 405);

  const key = Deno.env.get("NVIDIA_API_KEY");
  if (!key) return json({ error: "NVIDIA_API_KEY is not set" }, 500);

  let body: {
    ping?: boolean;
    fields?: { id: string; label: string }[];
    profile?: Record<string, unknown>;
    current?: Record<string, string>;
    note?: string;
  };
  try { body = await req.json(); } catch { return json({ error: "Invalid JSON" }, 400); }

  if (body.ping) {
    const r = await fetch(`${NVIDIA_URL}/chat/completions`, {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ model: MODEL, max_tokens: 1, messages: [{ role: "user", content: "hi" }] }),
    });
    return json({ nvidia: r.ok ? "ok" : `error ${r.status}`, model: MODEL }, r.ok ? 200 : 502);
  }

  // Only signed-in users can generate.
  const token = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
  const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!);
  const { data: auth } = await supabase.auth.getUser(token);
  if (!auth?.user) return json({ error: "Sign in first" }, 401);

  const fields = (body.fields ?? []).slice(0, 40);
  if (!fields.length) return json({ error: "No fields" }, 400);
  const held = fields.filter((f) => HOLD.test(f.label));
  const ask = fields.filter((f) => !HOLD.test(f.label));

  let answers: unknown[] = [];
  if (ask.length) {
    const prompt =
      `Profile (JSON): ${JSON.stringify(body.profile ?? {})}\n\n` +
      `Form fields (JSON): ${JSON.stringify(ask)}\n\n` +
      `For each field, suggest the answer the applicant would type, using only the profile. ` +
      `For open questions such as "Why do you want to join?", write 2-3 short first-person sentences grounded in the profile. ` +
      `If the profile has nothing for a field, use an empty value. ` +
      (body.note
        ? `Current answers (JSON): ${JSON.stringify(body.current ?? {})}\n` +
          `The applicant's correction: ${JSON.stringify(String(body.note).slice(0, 500))}\n` +
          `Rewrite each current answer so it follows the correction and stays consistent with the profile. ` +
          `Keep the applicant's own wording where it still fits. Confidence is "check". `
        : "") +
      `Reply with JSON only: {"answers":[{"id":"...","value":"...","source":"profile key or keys used","confidence":"sure"|"check"}]}`;
    const r = await fetch(`${NVIDIA_URL}/chat/completions`, {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: MODEL,
        temperature: 0.2,
        max_tokens: 2500,
        // Answers need no visible reasoning; thinking would spend the token budget before the JSON.
        chat_template_kwargs: { enable_thinking: false, thinking: false },
        messages: [
          { role: "system", content: "You fill job-application forms for the applicant. Never invent facts. Output JSON only." },
          { role: "user", content: prompt },
        ],
      }),
    });
    if (!r.ok) return json({ error: `NVIDIA error ${r.status}`, detail: (await r.text()).slice(0, 300) }, 502);
    // Reasoning models may think aloud before the JSON; keep only what follows the reasoning.
    const choice = (await r.json()).choices?.[0] ?? {};
    const raw: string = choice.message?.content || choice.message?.reasoning_content || "";
    const text = raw.includes("</think>") ? raw.slice(raw.lastIndexOf("</think>") + 8) : raw;
    try {
      const allowed = new Set(ask.map((f) => f.id));
      answers = (JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1)).answers ?? [])
        .filter((a: { id?: string }) => a && allowed.has(String(a.id)));
    } catch {
      return json({ error: "Model reply was not JSON", finish: choice.finish_reason, detail: text.slice(0, 300) }, 502);
    }
  }

  return json({ answers, held: held.map((f) => f.id), model: MODEL });
});
