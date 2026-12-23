// Every event of ours is `ds-<verb>`, bubbles, is composed and carries `detail`
// (spec 2.3). Elements emit only for what the user did.
export const emit = (target: EventTarget, type: `ds-${string}`, detail = {}) =>
  target.dispatchEvent(
    new CustomEvent(type, { bubbles: true, composed: true, detail }),
  );
