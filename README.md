# Appointment Registration & Notification System

A real-time **Appointment Registration and Waiting Area Notification System** built with Node.js, standard Web APIs, and **KeshavSoft** libraries (`@keshavsoft/kschema`, `json-to-dom-form`, and `json-to-dom-table`).

---

## Table of Contents

1. [Features](#1-features)
2. [KeshavSoft Libraries & Repositories Used](#2-keshavsoft-libraries--repositories-used)
3. [Additional Dependencies & Rationale](#3-additional-dependencies--rationale)
4. [Installation & Execution Instructions](#4-installation--execution-instructions)
5. [Application Interfaces & Routes](#5-application-interfaces--routes)
6. [Application Architecture](#6-application-architecture)
7. [API & Real-Time Events Reference](#7-api--real-time-events-reference)
8. [Screenshots](#8-screenshots)

---

## 1. Features

### A. Registration / Doctor Interface (`/registration/`)
- **Patient Registration**: Register a patient using their name (minimum 2 characters) and 10-digit mobile number via KeshavSoft's declarative `json-to-dom-form`.
- **Automatic Appointment Numbering**: Generates sequential appointment numbers (`1`, `2`, `3`, …) via `@keshavsoft/kschema`'s `insertGenPk`.
- **JSON File Persistence**: Saves and updates all appointment records in `data/appointments.json` validated against `schema/appointments.json`.
- **Registered Appointments Table**: Displays all registered appointments live using KeshavSoft's `json-to-dom-table`.
- **Doctor Queue & Status Management**: Call waiting appointments with a single button click and update status across `Waiting`, `Called`, and `Completed` (calling a new appointment automatically completes any previously `Called` appointment).

### B. Display Interface (`/display/`)
- **Currently Called Appointment**: Displays the currently called appointment number, patient name, and latest appointment status (`Waiting`, `Called`, or `Completed`).
- **Live Updates**: Updates immediately in real time whenever the doctor calls or completes an appointment.
- **Chime Notification Sound**: Plays a notification chime sound (using the browser Web Audio API) whenever a new appointment is called, enabled directly from the `/display/` screen.

### C. Bonus Features Implemented
- **WebSocket Real-Time Updates**: Instant push updates via Socket.IO (`appointments:changed` and `displays:changed`).
- **Audio Notification Chime**: Synthesizes a clean notification chime in the browser via the standard Web Audio API (no external audio files required), unlocked via an **Enable sound** button on `/display/`.
- **Multiple Display Screens**: Multiple waiting area monitors can connect simultaneously (e.g., `/display/?screen=Lobby`, `/display/?screen=Room-1`). Active screens are tracked live and shown on the Registration / Doctor badge (`Displays online`).
- **Browser Refresh Recovery**: On initial load, browser refresh, or server reconnect, `/display/` queries `GET /api/appointments/current` to restore the active appointment immediately.

---

## 2. KeshavSoft Libraries & Repositories Used

| Package / Library | Source / Repository | Role in Application | Integrated In |
| :--- | :--- | :--- | :--- |
| **`@keshavsoft/kschema`** (`^1.18.1`) | [github.com/keshavsoft/kschema](https://github.com/keshavsoft/kschema) (NPM) | Schema-driven JSON file persistence & CRUD engine. Generates sequential primary keys (`insertGenPk`), reads records (`findAll`, `findByPk`), and performs schema-validated status updates (`updateWithChecks`) using `schema/appointments.json` and `data/appointments.json`. | `src/storage/appointmentsTable.js`<br>`src/registration/registerAppointment.js`<br>`src/calling/changeStatus.js`<br>`schema/appointments.json` |
| **`json-to-dom-form`** (`v13`) | [github.com/keshavsoft/json-to-dom-form](https://github.com/keshavsoft/json-to-dom-form) (GitHub Pages CDN) | Renders the patient registration form (`window.ks.jsonToDom.form.class.Form`) from JSON column/option definitions and handles submit/reset actions. | `public/registration/index.html`<br>`public/registration/patientForm.js`<br>`public/registration/formColumns.json`<br>`public/registration/formOptions.json` |
| **`json-to-dom-table`** (`v21`) | [github.com/keshavsoft/json-to-dom-table](https://github.com/keshavsoft/json-to-dom-table) (GitHub Pages CDN) | Renders the registered appointments table (`window.ks.jsonToDom.table.class.Table`) from `columns.json` and dynamically repaints rows (`repaintBody`) on updates. | `public/registration/index.html`<br>`public/registration/appointmentsTable.js`<br>`public/registration/columns.json` |

---

## 3. Additional Dependencies & Rationale

Standard Node.js built-ins (`node:http`, `node:fs/promises`, `node:path`, `node:url`, `node:test`) and standard browser APIs (`fetch`, `AudioContext` / Web Audio API, `localStorage`, `URLSearchParams`) are used throughout—no web framework (such as Express) was introduced. Additional dependencies are limited to:

| Dependency | Type | Why It Was Required |
| :--- | :--- | :--- |
| **`socket.io`** (`^4.8.4`) | Runtime (`dependencies`) | Provides real-time WebSocket push communication between the Node.js HTTP server and connected Display and Registration/Doctor screens, automatic reconnection events for refresh recovery, and live tracking of multiple named display screens. |
| **`socket.io-client`** (`^4.8.4`) | Test-only (`devDependencies`) | Used exclusively in automated integration tests (`tests/realtime.test.js`) to simulate connected display screens and verify real-time push notifications without a browser. |
| **Bootstrap 5 CSS** (`5.3.9` via CDN) | Frontend stylesheet | Required by KeshavSoft's `json-to-dom-form` and `json-to-dom-table` components (which render Bootstrap form, button, and table classes) and used for responsive panel layout on `/registration/`. |

---

## 4. Installation & Execution Instructions

### Prerequisites
- **Node.js** `v18.18+` or `v20+` LTS (supports ES modules and the built-in `node --test` runner)
- **npm** (bundled with Node.js)

### 1. Install Dependencies
```bash
cd appointment-system
npm install
```

### 2. Start the Application
```bash
npm start
```
The server starts at **`http://localhost:3000`** by default. To customize the port:
```bash
PORT=4000 npm start
```

### 3. Run Automated Tests
```bash
npm test
```
Executes the automated test suite (`tests/*.test.js`) using Node's native test runner, verifying registration validation, sequential appointment numbering, calling & status transitions, HTTP API endpoints, multi-display notifications, and refresh recovery.

---

## 5. Application Interfaces & Routes

Once the server is running, open the interfaces in your browser:

| Interface | URL | Purpose |
| :--- | :--- | :--- |
| **Home Launcher** | `http://localhost:3000/` | Landing page with links to the Registration/Doctor and Display interfaces. |
| **Registration / Doctor Interface** | `http://localhost:3000/registration/` | Register patients, view all registered appointments, and call or complete appointments from the doctor queue. |
| **Waiting Area Display Interface** | `http://localhost:3000/display/` | Waiting room display showing the currently called appointment number, patient name, status, and chime alert. |
| **Named Multi-Screen Display** | `http://localhost:3000/display/?screen=Lobby` | Opens a named display screen (e.g., `Lobby`, `Room-1`) tracked live in the `Displays online` indicator. |

> **Chime Sound Note:** Browsers block audio playback until a user interacts with the page. Click the **Enable sound** button once on `/display/` to activate the notification chime whenever a new appointment is called.

---

## 6. Application Architecture

The project separates storage, business rules, HTTP routing, real-time notifications, and UI modules into small single-purpose files:

```mermaid
flowchart LR
    subgraph Frontend["Browser Interfaces (public/)"]
        REG["/registration/\nRegistration & Doctor Queue\n(json-to-dom-form & table)"]
        DISP["/display/\nWaiting Area Display\n(Live Status + Chime Sound)"]
    end

    subgraph Backend["Node.js Server (src/)"]
        SRV["server.js\nnode:http + Socket.IO"]
        API["api/routes.js\nREST Handler"]
        LOGIC["Domain Modules\nregisterAppointment.js\nchangeStatus.js\ncurrentAppointment.js"]
        NOTIFY["notifyDisplays.js &\ndisplayRegistry.js"]
        STORE["storage/appointmentsTable.js\n@keshavsoft/kschema"]
    end

    subgraph Disk["JSON Storage"]
        SCHEMA["schema/appointments.json"]
        DATA["data/appointments.json"]
    end

    REG -- "POST / PUT / GET" --> SRV
    DISP -- "GET /api/appointments/current" --> SRV
    SRV --> API --> LOGIC --> STORE
    STORE --> SCHEMA
    STORE <--> DATA
    API --> NOTIFY
    NOTIFY == "Socket.IO: appointments:changed\n& displays:changed" ==> REG & DISP
```

### Directory Structure
```text
appointment-system/
├── app.js                          # Entry point: initializes kschema table & starts HTTP server
├── package.json                    # Scripts & dependencies
├── schema/
│   └── appointments.json           # kschema schema (pk, patientName, mobile, status)
├── data/
│   └── appointments.json           # Persistent JSON file managed by kschema
├── src/
│   ├── server.js                   # Static file server + API router + Socket.IO setup
│   ├── api/
│   │   └── routes.js               # REST endpoints under /api/appointments
│   ├── storage/
│   │   └── appointmentsTable.js    # Configures @keshavsoft/kschema & returns table handle
│   ├── registration/
│   │   └── registerAppointment.js  # Validates input, lists rows, inserts via insertGenPk
│   ├── calling/
│   │   └── changeStatus.js         # Updates status (Waiting -> Called -> Completed) via updateWithChecks
│   ├── display/
│   │   ├── currentAppointment.js   # Resolves active Called (or most recently updated) appointment
│   │   ├── displayRegistry.js      # Tracks connected named display screens over Socket.IO
│   │   └── notifyDisplays.js       # Broadcasts appointments:changed payloads to all clients
│   └── shared/
│       └── ValidationError.js      # Typed 400 Bad Request validation errors
├── public/
│   ├── index.html                  # Launcher page linking Registration/Doctor & Display views
│   ├── registration/               # Registration form, doctor queue, and appointments table
│   └── display/                    # Waiting Area Display UI, Socket.IO listener, and chime audio
├── tests/                          # Automated unit, HTTP API, and Socket.IO real-time tests
└── docs/
    ├── EXPLANATION.md              # Request walkthrough & debugging guide
    └── screenshots/                # Screenshots of both interfaces
```

### Request & Notification Flow
1. **Registration**: Staff submits patient name and 10-digit mobile in `json-to-dom-form` → `POST /api/appointments` → `registerAppointment()` validates input and calls `kschema`'s `insertGenPk()`, saving the record in `data/appointments.json` with the next sequential `pk` and status `Waiting`.
2. **Calling an Appointment**: Doctor clicks **Call** on `/registration/` → `PUT /api/appointments/:pk` with `{ "status": "Called" }` → `changeStatus()` automatically marks any previously `Called` appointment as `Completed` and updates `#pk` to `Called` via `updateWithChecks()`.
3. **Real-Time Display & Chime**: `notifyDisplays` emits `appointments:changed` with `{ appointment, current }` → every connected `/display/` screen updates the appointment number, patient name, and status badge, flashes visually, and plays the notification chime if sound is enabled.
4. **Completion & Refresh Recovery**: Clicking **Complete** sets status to `Completed` and updates the display. Refreshing `/display/` calls `GET /api/appointments/current` on socket connection to restore the latest active state.

*(See [docs/EXPLANATION.md](./docs/EXPLANATION.md) for debugging tips and evaluation criteria mapping.)*

---

## 7. API & Real-Time Events Reference

### HTTP REST Endpoints
| Method | Endpoint | Request Body | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/appointments` | — | List all registered appointments. |
| `POST` | `/api/appointments` | `{ "patientName": "Asha Rao", "mobile": "9876543210" }` | Register a new patient (`Waiting`, auto-generated `pk`). |
| `PUT` | `/api/appointments/:pk` | `{ "status": "Called" }` | Update appointment status (`Waiting`, `Called`, or `Completed`). |
| `GET` | `/api/appointments/current` | — | Return the currently called (or latest updated) appointment for display recovery. |

### Socket.IO Events
- **`appointments:changed`** *(Server → All Clients)*: Broadcasts `{ appointment, current }` whenever an appointment is registered or its status changes.
- **`displays:changed`** *(Server → All Clients)*: Broadcasts the sorted list of connected display screen names (e.g., `["Lobby", "Room-1"]`).

---

## 8. Screenshots

### A. Registration / Doctor Interface
![Registration and Doctor Interface](./docs/screenshots/registration-doctor.png)

### B. Display Interface
![Waiting Area Display Interface](./docs/screenshots/display.png)
