# Explanation & debugging guide

## Where each grading criterion lives
| Criterion | Code |
|---|---|
| Use of KeshavSoft libraries | `src/storage/appointmentsTable.js` + `schema/appointments.json` (`@keshavsoft/kschema`); `public/registration/patientForm.js` (`json-to-dom-form` v13); `public/registration/appointmentsTable.js` (`json-to-dom-table` v21) |
| Registration & CRUD | `src/registration/registerAppointment.js` (Create, Read), `src/calling/changeStatus.js` (Update), `data/appointments.json` |
| Calling & status management | `src/calling/changeStatus.js`, `public/registration/appointmentsTable.js` (unified table with inline Call / Complete / Call again buttons, status selector & queue counts), `public/doctor/doctor.js` (dedicated Doctor & Emergency Console) |
| Display & notification | `src/display/*`, `public/display/*` (Socket.IO push, spoken appointment number via `voice.js`, emergency alert banner, refresh recovery) |
| Code organization | One folder per responsibility; small single-purpose files; `src/api/routes.js` only routes |
| Explanation & debugging | this file, `README.md`, plus 7 automated tests in `tests/` |

## Request walk-through
1. **Register patient**: Reception fills the KeshavSoft registration form (`1 · Register patient` on `/registration/`). `readFormValues()` in `public/registration/patientForm.js` reads the named `<form>` inputs (`patientName`, `mobile`) and sends `POST /api/appointments`.
2. **Persist & generate appointment number**: `registerAppointment` validates the name (min 2 chars, supports arbitrarily long names) and 10-digit mobile number, then kschema's `insertGenPk` writes the record to `data/appointments.json` with the next sequential `pk` and status `Waiting`.
3. **Unified queue & calling**: All appointments appear live in `2 · Appointments & Doctor Queue` (`public/registration/appointmentsTable.js`, rendered with `json-to-dom-table` v21) alongside inline queue actions and live `Waiting` / `Called` / `Completed` counters. Doctors can act from `/registration/` or `/doctor/`:
   - **Normal Call**: `PUT /api/appointments/:pk` (`{ "status": "Called" }`) -> automatically marks any previously `Called` row as `Completed` and sets `#pk` to `Called` via kschema's `updateWithChecks`.
   - **Emergency Call**: `PUT /api/appointments/:pk` (`{ "status": "Called", "emergency": true }` from `/doctor/`) -> picks any waiting patient out of turn, returns any interrupted `Called` patient back to `Waiting` so their turn is preserved, and sets `isEmergency: true`.
   - **Status Update / Complete**: Clicking **Complete** or selecting `Waiting` / `Called` / `Completed` in the row dropdown updates the status directly.
4. **Real-time display & spoken announcement**: `notifyDisplays` emits `appointments:changed` -> every connected `/display/` screen updates the appointment number, patient name, and status badge (plus a `🚨 EMERGENCY PRIORITY CALL` banner if urgent), and speaks `"Appointment number N."` (or `"Emergency call. Appointment number N."`) twice via `public/display/voice.js`.
5. **Refresh recovery**: A newly opened or refreshed `/display/` calls `GET /api/appointments/current` on socket `connect` and restores the active appointment immediately.

## Key implementation & debugging notes
- **`json-to-dom-form` v13 footer button scope**: `json-to-dom-form` v13 renders `<form id="form-simple-form-id">` inside `.card-body`, while its Submit and Reset buttons sit in `.card-footer` outside `<form>`, causing `button.closest("form")` inside the library to return `null` and pass `{}` to `onSubmit`. `readFormValues()` in `public/registration/patientForm.js` reads `input[name]` values directly from `#form-container form` (and wires Enter-key submission and the Reset button) so any valid patient name — short or very long — submits reliably.
- **Long patient names**: Long names wrap cleanly across the registration message, unified appointments table (`text-break`), and waiting area display (`overflow-wrap: anywhere` in `public/display/display.css`) without pushing action buttons out of view.
- **Nothing speaks on `/display/`**: Click **`🔔 Enable voice call`** once on `/display/` (browser autoplay policy). Check available voices with `speechSynthesis.getVoices()` in DevTools. You can re-announce anytime with **`🔊 Repeat number`** on `/display/`, **`Call again`** on `/registration/`, or **`🔊 Speak Number Again`** on `/doctor/`.
- **Display not updating**: Open the browser console — `io is not defined` means `/socket.io/socket.io.js` did not load (verify the Node.js server is running).
- **400 on register**: Patient name is under 2 characters after trimming, or mobile is not an exact 10-digit number (`src/registration/registerAppointment.js`).
- **Update fails with "pk not found"**: kschema's `updateWithChecks` matches on a primary key field literally named `pk`, which is why the primary key column is named `pk` in `schema/appointments.json`.
- **Reset data**: Stop the server and set `data/appointments.json` to `[]`.
- **Automated verification**: Run `npm test` to execute all 7 tests without needing a browser.

## Bonus features
- **WebSocket real-time updates**: Socket.IO broadcasts `appointments:changed` and `displays:changed` to keep `/registration/`, `/doctor/`, and all `/display/` screens synchronized in real time.
- **Spoken appointment number**: `public/display/voice.js` uses the browser Speech Synthesis API (with `onvoiceschanged` caching) to speak the appointment number twice, prefixed with `"Emergency call"` for urgent calls.
- **Emergency Doctor Console (`/doctor/`)**: `public/doctor/doctor.js` lets the doctor search waiting patients by `#number`, name, or mobile and trigger an immediate out-of-turn Emergency Call.
- **Multiple display screens**: Each Display connects with `?role=display&screen=<name>` (`public/display/display.js`); `src/display/displayRegistry.js` tracks active screens and broadcasts `displays:changed` to the staff views.
- **Refresh recovery**: `restore()` in `public/display/display.js` runs on every socket `connect` event (first load, refresh, or reconnect after server restart).
