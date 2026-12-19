---
module: "Fill corrections"
date: "2026-12-19"
problem_type: logic_error
component: "Application review"
symptoms:
  - "Changing years of TypeScript experience rewrote the motivation answer"
root_cause: "The same experience field ID represented two different questions"
resolution_type: code_fix
tags: ["experience", "review", "scope"]
---

# Check what the question measures before propagating a correction

A candidate can have five years of work experience and two years of TypeScript experience. Both answers can be accurate. The prototype uses the same field ID for both questions across scenarios.

## What went wrong

The scoped example already excluded the saved general fact. Its correction still ran through the general inference path. Entering two years changed the draft motivation answer. Checking only the saved fact missed the error, since the unrelated edit happened within the current form.

## Fix and verification

In Fill.dc.html, applyChange filters proposed edits before preview. On the scoped example, an edit can cross between fields only when both are outside the scoped experience field.

```js
edits = edits.filter(([target]) => (id === 'exp') === (target === 'exp'));
```

The Chrome regression check failed on the unwanted motivation update before the fix and passed afterward. It also checks that ordinary fresher corrections still update related suggestions.

## When adding review rules

Compare subject, units and time period before flagging a contradiction. A difference between a general answer and a narrower answer alone gives insufficient evidence. Test the related fields after delayed edits settle, as well as the next application after a reload.
