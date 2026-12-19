---
module: "Fill learning preference"
date: "2026-12-19"
problem_type: integration_issue
component: "SidePanel and Fill"
symptoms:
  - "Turning learning off did not suppress the next save offer"
root_cause: "The preference lived only in the settings component"
resolution_type: code_fix
tags: ["learning", "preferences", "storage"]
---

# Check the learning preference where a correction takes effect

SidePanel and Fill run as separate pages. A switch could appear off in Settings while Fill continued to offer saves. Checking the switch immediately after a click gave a misleading result.

## Fix

The pages share the preference through experience-fact.js on the same browser origin. Fill checks the preference when preparing the offer and again at confirmation, since the user can change Settings while an offer is open.

```js
if (!window.FillExperience.learningEnabled()) {
  this.setState({ pendingYears: null, learnStatus: 'Learning is off. Applied to this application only.' });
}
```

Turning learning off controls new saves. Profile removal controls whether a previously confirmed fact remains available. These actions have different consequences for the applicant.

## Regression check

In Chrome, disabling learning in SidePanel and opening a fresh application suppressed the save offer. Re-enabling it allowed a decimal correction to be saved and read back in Profile. Keep testing settings through the page that consumes them. The mid-prompt recheck was verified in source only.
