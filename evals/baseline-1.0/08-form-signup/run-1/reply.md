I built a four-step sign-up form: **Your details → Membership → Health and safety → Review and confirm**. It type-checks and builds, and the 9 validation rule tests pass. **I haven't run it in a browser**, because the headless Chrome test was blocked for lack of approval. Layout, keyboard focus and clicking through the steps are unverified, so please run `npm run dev` and try it.

**How mistakes are shown**
- Pressing **Continue** with problems keeps you on the step. A summary appears at the top and takes focus, with a link to each field that needs fixing.
- Each problem also appears under its field in plain words, such as "Enter an email address like name@example.com".
- A field you've typed in is checked when you leave it. Empty fields aren't flagged until you press Continue.
- Errors disappear as soon as they're fixed.
- The review step has **Edit** buttons that bring you back to review afterwards, and everything is checked again before joining.

**Placeholders and assumptions to change**
- **Plans and clubs:** the prices (£25, £40 and £60 a month, with annual billing at 10 months' price) and the three club names are made up.
- **Rules:** members must be at least 16, and the start date must be within 90 days. There's no parental consent step for under-18s.
- **Terms:** the checkbox doesn't link to any actual terms or club rules yet.

**Before real use**
- **Nothing is sent or saved.** "Join now" only shows a confirmation that says it's a demo, and there's no payment step.
- **Server checks:** a server would need to repeat the validation.
- **Health data:** the medical question collects sensitive information, so you'll need a privacy notice and secure storage.

**A catch in your UI library:** in `@puranderdua/ui` 1.0.1, `RadioGroupItem` inside a `Field` doesn't get the field's id, so the label isn't connected to the radio button. I connected the labels myself in the form, but you may want to fix it in the library.

The form is in `src/signup/SignUpForm.tsx`, the rules are in `src/signup/validation.ts`, and you can run the tests with `node --test`.
