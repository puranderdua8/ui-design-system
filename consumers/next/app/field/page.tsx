// The same form as html/field.html, in a Server Component. Every id and ARIA
// value the element would set is written here, so hydration matches (D-197).
import { Register } from "../../ds/register";

const Page = () => (
  <main className="px-4 py-16">
    <Register />
    <h1>Fields</h1>
    <form action="/field" className="grid max-w-ds-sm gap-4">
      <ds-field>
        <label htmlFor="name">Name</label>
        <ds-input>
          <input id="name" name="name" autoComplete="name" />
        </ds-input>
      </ds-field>
      <ds-field>
        <label htmlFor="email">Email</label>
        <ds-input>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            aria-describedby="email-description"
          />
        </ds-input>
        <p slot="description" id="email-description">
          We send the receipt here.
        </p>
      </ds-field>
      <ds-field>
        <label htmlFor="user">Username</label>
        <ds-input>
          <input
            id="user"
            name="user"
            aria-describedby="user-error"
            aria-invalid="true"
          />
        </ds-input>
        <p slot="error" id="user-error" role="alert">
          That name is taken.
        </p>
      </ds-field>
      <ds-field>
        <label htmlFor="plan">Plan</label>
        <select id="plan" name="plan">
          <option>Free</option>
          <option>Paid</option>
        </select>
      </ds-field>
      <ds-field>
        <label htmlFor="note">Note</label>
        <textarea id="note" name="note" />
      </ds-field>
      <div>
        <ds-button>
          <button type="submit">Save</button>
        </ds-button>{" "}
        <ds-button variant="secondary">
          <button type="reset">Reset</button>
        </ds-button>
      </div>
    </form>
  </main>
);

export default Page;
