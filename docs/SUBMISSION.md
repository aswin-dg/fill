# Submission

**Project title:** Fill: forms that already know you

**Build track:** Rethink the Everyday

**GitHub repository:** https://github.com/aswin-dg/fill

**Live link:** https://fill.aswinxenon-29.workers.dev

**Demo video:** _upload `video/renders/fill-demo.mp4` to YouTube (unlisted is fine) and paste the youtu.be link_

## Description

Every job application asks the same things again: name, email, college, years of experience. Autofill gets the easy ones and fumbles the rest. Fill is a Chrome extension for students and early-career applicants that suggests every answer from what it already knows about you: your Google account, résumé, GitHub and past forms. You stay in charge of each one.

Click a field and Fill shows the exact value it will type and where it came from. Sure answers are tinted green and guesses amber. Fill it with one tap, or change it in plain words: "I'm a fresher" fixes years of experience, current role and the "why join" answer together. The related fields update as suggestions and are never filled behind your back. Confirm a correction once and Fill saves it to your Profile, then marks it "Learned" on the next application. Salary, notice period, sponsorship, backlogs and declarations are never filled silently. Fill never submits.

How it works: the prototype is plain HTML with a small React runtime on Cloudflare Workers. Google sign-in runs through Supabase Auth and asks only for name and email. Learned facts stay in your browser's storage. The Manifest V3 extension in the repo fills matching answers on real pages such as Google Forms and leaves high-stakes questions for you.
