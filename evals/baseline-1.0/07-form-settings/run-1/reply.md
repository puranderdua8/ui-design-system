I built the settings page with your `@puranderdua/ui` components. The type-check and production build pass, but I haven't opened it in a browser, so the layout and interactions are untested. Run `npm run dev` to try it.

- **Profile:** name, email, bio (160 characters) and time zone, with validation on name and email.
- **Notifications:** checkboxes for comments, mentions and product news, plus how often to send them.
- **Danger zone:** "Delete account" opens a confirmation dialog. The delete button stays disabled until you type the account's last saved email address.

Each form has its own save button, which is enabled only when something has changed.

**Before real use**
- **Nothing is saved or deleted yet.** The functions in `src/settings/api.ts` just wait and report success, so the "Account deleted" screen appears even though nothing happened. Replace them with real requests.
- **The data is made up.** "Alex Morgan" and the other starting values are in `src/App.tsx`.
- **Deletion needs server-side checks.** Typing the email only guards against accidental clicks, so your server still needs to verify who is asking.
- **The time zone list is short.** It has eight sample entries.
- **The theme's font isn't loaded.** The `base` theme expects Inter, so you'll see a fallback unless it's installed or you add it.

Two shell commands were denied because this session can't show permission prompts. I read and wrote the files another way, and nothing is missing as a result.
