# Account sign-up

Angular take-home for the NGED UI Engineer contract. One page: first name, last name, email, posted to a local mock that returns 200.

**Live demo:** https://oatheswe.github.io/osborne-aigbiremolen-uie-signup-form/

The GitHub Pages build uses an in-browser mock because Pages is static. Locally, `npm start` still talks to the Node mock.

## Run

Needs Node 22.

```sh
npm install
npm start
```

App: http://127.0.0.1:43123
Mock API: http://127.0.0.1:43124 (`POST /api/signup`)

To see the failure path, submit `osborne@fail.example` (any address at `fail.example`). Everything else gets `200`.

## Test

```sh
npm run lint
npm test
npm run build
npm run e2e
```

Or `npm run ci`. Playwright starts the mock and the app itself, then runs Chromium, Firefox and WebKit.

## Where things live

- `src/app/signup/field-config.ts`: field list, validators, payload mapping. Add a question here.
- `src/app/signup/form-field.ts`: label, hint, control, error, `aria-*`.
- `src/app/signup/signup.ts`: form state, submit, focus, loading / success / error.
- `src/app/signup/signup.service.ts`: typed `POST /api/signup`.
- `mock-api/server.mjs`: Node `http` server, no extra runtime.
- `e2e/signup.spec.ts`: happy path, validation, API error, axe.

## Decisions

**Field config, not a form builder library.** Three fields do not justify a schema framework. A typed list plus a reusable field component is enough to add a fourth question without copying markup.

**Reactive forms, signals for UI state.** Typed `FormGroup` is the stable way to model validation. Signals (`status`, `submitted`, `errorMessage`) are a better fit for request lifecycle than a second form control. I did not use experimental signal forms.

**OnPush everywhere.** The field component subscribes to control events so error text still updates under OnPush.

**Mock as a sibling process, not MSW.** The brief asks for a 200 from an endpoint. A 40-line Node server plus the Angular proxy is something a reviewer can curl. MSW is better for isolated tests; the HTTP testing backend covers that in unit tests.

**No UI kit.** Tokens in `src/styles/tokens.css` keep colour, space and type consistent. A design system would be the next step on a real NGED app, not on a 90-minute form.

**Normalise on submit, not on every keystroke.** Trimming while someone is still typing is hostile. Email is lowercased when we build the payload.

**No PII in logs.** The mock does not print bodies. Error copy is generic. The privacy note on the form is the honest limit of this exercise: nothing is stored.

## If I had longer

- Server-side validation mirrored in the mock, with field errors in the 400 body.
- A second step (password / marketing preference) using the same field list.
- Visual regression against the two breakpoints.
- Device testing on Safari, especially native email input behaviour.

## Trade-offs I accepted

- The payload type is still explicit (`SignupPayload`) rather than derived from the field list. That is one extra edit when adding a field; it keeps the HTTP contract obvious in review.
- Playwright covers Chromium, Firefox and WebKit. That is enough for this page; a real device pass on iOS Safari is still the gap.
