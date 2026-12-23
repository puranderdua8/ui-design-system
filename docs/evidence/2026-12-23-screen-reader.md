# Screen reader: elements trial (S75) — 2026-12-23

Run by the maintainer on a Mac with VoiceOver and Safari, on the trial pages of [the elements trial](2026-12-23-elements-trial.md). Which of the two pages (Next.js or plain HTML) was used was not noted. NVDA was not run.

The check asked for the label and help text of "Full name", the label, error and invalid state of "Email", the name of the "Edit profile" dialog with its "Nickname" field, and focus after Escape.

## What was heard

- Everything was as expected.
- On "Email", whatever the field held: "invalid data, menu pop-up".
- With Safari's AutoFill turned off: "invalid data" only, no "menu pop-up".

## What it means

- "Invalid data" is correct for the page: the trial gives "Email" a fixed error and never checks the value again.
- "Menu pop-up" came from Safari's AutoFill on the email field, not from the elements.
