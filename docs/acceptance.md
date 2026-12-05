# Acceptance criteria

Taken from the take-home brief. A reviewer can walk these without reading the source.

## A. Local app

- `npm install` then `npm start` serves the Angular app on `http://127.0.0.1:43123`.
- The mock API starts with the app. No extra tooling to install.

## B. Sign-up form

- The page collects first name, last name and email address.
- Layout holds together at a mobile width and at a desktop width.
- Invalid fields explain what to fix, next to the field.
- Adding another question is a field-config change plus the payload type, not a new page.

## C. Submit

- A valid form POSTs JSON to `/api/signup`.
- The mock responds `200` with `{ id, status: "registered" }`.
- The UI then shows a success message.
- `osborne@fail.example` (any address at `fail.example`) returns `500` so the error path can be demonstrated.

## D. Quality

- Lint, unit/integration tests, production build and Playwright (including axe) all pass on `npm run ci`.
