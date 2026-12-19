# Fill

Fill suggests answers for job-application forms using what it already knows about you: your Google account, résumé, GitHub and past forms. Every suggestion shows the value it will type, where it came from, and how sure it is. You review, correct or fill each one. Fill never submits.

**Live demo:** https://fill.aswinxenon-29.workers.dev

## What's here

| Folder | What it is |
|---|---|
| `app/` | The interactive prototype: sign-in, profile building, the field-by-field review card, learned experience and the side panel. Static HTML served as-is. |
| `extension/` | A minimal Chrome extension (Manifest V3) that fills matching answers on real pages such as Google Forms. |
| `docs/plans/` | Requirements and implementation plans for each feature. |
| `docs/solutions/` | Lessons learned while building. |
| `tests/` | Storage checks, a headless-Chrome walkthrough and a sample form. |
| `HANDOFF.md` | Running log of decisions, checks and next steps. |

## How it works

- **Answer card.** Clicking a field shows the exact value Fill will type, tinted green when sure and amber when it's a guess, with the source underneath. You can Fill it, or Change it in plain words ("I'm a fresher").
- **Corrections spread as suggestions.** One note updates the related answers as suggestions. It never fills them for you.
- **Learned facts.** A confirmed correction can be saved to Profile and reused on the next application, marked Learned. You can edit or remove it.
- **High-stakes answers wait for you.** The extension leaves salary, notice period, sponsorship, backlogs, relocation and declarations empty and outlines them for review.
- **Sign-in.** Google sign-in runs through Supabase Auth and asks only for name and email.

## Run locally

```bash
python3 -m http.server 8742 --bind 127.0.0.1 --directory app
```

Open http://127.0.0.1:8742.

## Load the extension

1. Open `chrome://extensions` and turn on Developer mode.
2. Choose **Load unpacked** and pick the `extension` folder.
3. Open Fill from the toolbar, fill in **Profile**, then open any form and choose **Fill this page**.

## Deploy

```bash
cf deploy app
```

## Tests

```bash
node tests/check-experience-store.cjs
```

`tests/fill-browser.mjs` drives a headless Chrome on port 9227 against the local server.
