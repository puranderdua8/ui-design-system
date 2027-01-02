// The unexported wrappers have no consumer app until M31, so this is where their
// server HTML is compared with what the element would set (D-197).
import { act, createElement } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ReactElement } from "react";
import { Badge } from "../index";
import { Tooltip } from "./tooltip";
import { Button } from "./button";
import { Field } from "./field";
import { Input } from "./input";
import { StackElement } from "./generated/stack";
import { TextElement } from "./generated/text";

const form = (
  <form>
    <StackElement gap="sm">
      <TextElement variant="h2">
        <h2>Account</h2>
      </TextElement>
      <Field label="Email" description="We send the receipt." required>
        <Input type="email" name="email" />
      </Field>
      <Field label="User" error="That name is taken.">
        <Input name="user" />
      </Field>
      <Field label="Plan">
        <select name="plan">
          <option>Free</option>
        </select>
      </Field>
      <Button type="submit" loading>
        Save
      </Button>
      <Badge variant="success">Paid</Badge>
    </StackElement>
  </form>
);

const server = (node: ReactElement) => {
  const host = document.createElement("div");
  host.innerHTML = renderToString(node);
  return host;
};

// jsdom has no popover; the browser suite covers the tooltip opening.
if (!("togglePopover" in HTMLElement.prototype))
  Object.assign(HTMLElement.prototype, { togglePopover: () => false });

afterEach(() => {
  document.body.replaceChildren();
});

describe("server HTML", () => {
  it("is what the elements would set: defining them changes nothing", async () => {
    const host = server(form);
    const html = host.innerHTML;
    document.body.append(host);
    await Promise.all(
      ["button", "field", "input", "stack", "text", "badge"].map(
        (name) => import(`@puranderdua/elements/${name}.js`),
      ),
    );
    await new Promise((done) => setTimeout(done));
    expect(customElements.get("ds-field")).toBeDefined();
    expect(host.innerHTML).toBe(html);
  });

  it("hydrates without a mismatch", async () => {
    const host = server(form);
    document.body.append(host);
    const onRecoverableError = vi.fn();
    const error = vi.spyOn(console, "error");
    await act(() => {
      hydrateRoot(host, form, { onRecoverableError });
      return Promise.resolve();
    });
    expect(onRecoverableError).not.toHaveBeenCalled();
    expect(error).not.toHaveBeenCalled();
  });

  it("names and describes the controls", () => {
    render(form);
    const email = screen.getByRole("textbox", { name: "Email" });
    expect(email.getAttribute("aria-describedby")).toBe(
      `${email.id}-description`,
    );
    expect(email.hasAttribute("required")).toBe(true);
    const user = screen.getByRole("textbox", { name: "User" });
    expect(user.getAttribute("aria-invalid")).toBe("true");
    expect(user.getAttribute("aria-describedby")).toBe(`${user.id}-error`);
  });
});

describe("Field", () => {
  it("keeps the control's own id and description, and drops a cleared error", () => {
    const field = (error?: string) => (
      <Field label="Name" error={error}>
        <Input id="name" aria-describedby="hint" />
      </Field>
    );
    const { rerender } = render(field("Too short."));
    const input = screen.getByRole("textbox", { name: "Name" });
    expect(input.id).toBe("name");
    expect(input.getAttribute("aria-describedby")).toBe("name-error hint");
    rerender(field());
    expect(input.getAttribute("aria-describedby")).toBe("hint");
    expect(input.hasAttribute("aria-invalid")).toBe(false);
  });
});

describe("Tooltip", () => {
  it("describes its control by the hint, after the control's own ids", () => {
    render(
      <Tooltip content="Saves the draft.">
        <button aria-describedby="own">Save</button>
      </Tooltip>,
    );
    const hint = screen.getByRole("tooltip", { hidden: true });
    expect(screen.getByRole("button").getAttribute("aria-describedby")).toBe(
      `own ${hint.id}`,
    );
  });
});

describe("attributes", () => {
  // The typed form of a boolean on the tag itself (`DsElementAttributes`).
  it('keeps loading="" written on a defined element', async () => {
    await import("@puranderdua/elements/button.js");
    const { container } = render(createElement("ds-button", { loading: "" }));
    const button = container.querySelector("ds-button")!;
    expect(button.hasAttribute("loading")).toBe(true);
  });

  it("removes an attribute the app clears", async () => {
    await import("@puranderdua/elements/badge.js");
    const { container, rerender } = render(<Badge variant="danger">x</Badge>);
    const badge = container.querySelector("ds-badge")!;
    rerender(<Badge>x</Badge>);
    expect(badge.hasAttribute("variant")).toBe(false);
  });
});
