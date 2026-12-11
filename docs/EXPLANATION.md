# Explanation & debugging guide

## Where each grading criterion lives
| Criterion | Code |
|---|---|
| Use of KeshavSoft libraries | `src/storage/appointmentsTable.js` + `schema/appointments.json` (`@keshavsoft/kschema`); `public/registration/patientForm.js` (`json-to-dom-form` v13); `public/registration/appointmentsTable.js` (`json-to-dom-table` v21) |
| Registration & CRUD | `src/registration/registerAppointment.js` (Create, Read), `src/calling/changeStatus.js` (Update), `data/appointments.json` |
| Calling & status management | `src/calling/changeStatus.js`, `public/registration/doctorQueue.js` |
| Display & notification | `src/display/*`, `public/display/*` (Socket.IO push, chime notification sound enabled on `/display/`, refresh recovery) |
| Code organization | One folder per responsibility; small single-purpose files; `src/api/routes.js` only routes |
| Explanation & debugging | this file, `README.md`, plus automated tests in `tests/` |

## Request walk-through
1. Reception submits the KeshavSoft registration form on `/registration/` -> `POST /api/appointments`.
2. `registerAppointment` validates the patient name and 10-digit mobile number, then kschema's `insertGenPk` writes the row to `data/appointments.json` with the next `pk` (the appointment number) and status `Waiting`.
3. Doctor clicks **Call** on `/registration/` -> `PUT /api/appointments/:pk` with `{ "status": "Called" }`. `changeStatus` automatically marks any previously `Called` row as `Completed` and updates `#pk` to `Called` via kschema's `updateWithChecks`.
4. `notify` emits `appointments:changed` -> every connected `/display/` screen receives it, updates the appointment number, patient name, and status, and plays a chime notification sound (when enabled on `/display/`).
5. A refreshed or newly opened `/display/` calls `GET /api/appointments/current` on connect and restores the active appointment immediately.

## Debugging tips
- **No chime sound**: click the **Enable sound** button once on `/display/` (browsers block Web Audio playback until a user click occurs on the page).
- **Display not updating**: open the browser console — `io is not defined` means `/socket.io/socket.io.js` did not load (check that the Node.js server is running).
- **400 on register**: patient name has fewer than 2 characters or mobile is not exactly 10 digits (`src/registration/registerAppointment.js`).
- **Update fails with "pk not found"**: kschema's `updateWithChecks` matches on a field literally named `pk`, which is why the primary key column is named `pk` in `schema/appointments.json`.
- **Reset data**: stop the server and set `data/appointments.json` to `[]`.
- Run `npm test` to verify registration, calling, API routes, and real-time display recovery without a browser.

## Bonus features
- **WebSocket real-time updates**: Socket.IO pushes `appointments:changed` to all connected clients immediately when appointments are created or updated.
- **Chime notification sound**: Web Audio API chime triggered on `/display/` whenever an appointment transitions to `Called`, unlocked via the enable sound button on `/display/`.
- **Multiple display screens**: each Display opens its socket with `role=display&screen=<name>` (`public/display/display.js`). `src/display/displayRegistry.js` tracks connected screens and broadcasts `displays:changed` so `/registration/` shows the live count and names.
- **Refresh recovery**: `restore()` in `public/display/display.js` fetches `GET /api/appointments/current` on every socket `connect` event (initial load, browser refresh, or reconnect after a server restart).
