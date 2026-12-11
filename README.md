# Appointment Registration & Notification System

A real-time **Appointment Registration and Waiting Area Notification System** built with Node.js, standard Web APIs, and **KeshavSoft** libraries (`@keshavsoft/kschema`, `json-to-dom-form`, and `json-to-dom-table`).

- **GitHub Repository**: [https://github.com/Priyanshu-511/mazer-doctor](https://github.com/Priyanshu-511/mazer-doctor)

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

### A. Registration / Doctor Interfaces (`/registration/` & `/doctor/`)
- **Patient Registration**: Register a patient using their name (minimum 2 characters, supports arbitrarily long names with clean word-wrapping) and 10-digit mobile number via KeshavSoft's declarative `json-to-dom-form` (`v13`).
- **Automatic Appointment Numbering**: Generates sequential appointment numbers (`1`, `2`, `3`, …) via `@keshavsoft/kschema`'s `insertGenPk`.
- **JSON File Persistence**: Saves and validates all appointment records in `data/appointments.json` backed by `schema/appointments.json`.
- **Unified Appointments & Doctor Queue Table (`/registration/`)**: Combines all registered appointments and doctor queue actions into a single wide panel powered by KeshavSoft's `json-to-dom-table` (`v21`), featuring:
  - Live queue count badges (`Waiting`, `Called`, `Completed`).
  - Highlighted active `Called` row and color-coded status badges.
  - Inline **`Call`**, **`Complete`**, and **`Call again`** buttons plus a direct **`Waiting` / `Called` / `Completed`** status selector on every row.
  - Automatic completion of any previously `Called` appointment when calling the next waiting patient.
- **Dedicated Doctor & Emergency Console (`/doctor/`)**: Focused view to call the next waiting patient in order, re-trigger spoken announcements, or search (`#number`, name, or mobile) to pick any waiting patient out of turn for an **Emergency Call** (which safely returns any interrupted `Called` patient back to `Waiting`).

### B. Waiting Area Display Interface (`/display/`)
- **Currently Called Appointment**: Displays the active appointment number, patient name (with responsive wrapping for long names), and status pill (`Waiting`, `Called`, `Called · Emergency`, or `Completed`), plus a prominent `🚨 EMERGENCY PRIORITY CALL` banner for urgent calls.
- **Instant Real-Time Updates**: Updates immediately over WebSockets whenever an appointment is called or completed.
- **Spoken Audio Announcements**: Speaks the called appointment number aloud using the browser's Web Speech Synthesis API.

### C. Bonus Features Implemented
- **WebSocket Real-Time Updates**: Instant push broadcasts across all open tabs and display monitors via Socket.IO (`appointments:changed` and `displays:changed`).
- **Voice Audio Announcements**: `public/display/voice.js` uses `SpeechSynthesisUtterance` (preferring `en-IN` / English voices) to announce `"Appointment number N."` (or `"Emergency call. Appointment number N."`) twice on call, with **`🔔 Enable voice call`** and **`🔊 Repeat number`** controls on `/display/`.
- **Multiple Display Screens**: Multiple waiting room screens can connect simultaneously (e.g., `/display/?screen=Lobby`, `/display/?screen=Room-1`). Active screens are tracked live in `src/display/displayRegistry.js` and displayed in the `Displays online` badge on `/registration/` and `/doctor/`.
- **Browser Refresh & Reconnect Recovery**: On initial load, browser refresh, or server restart, `/display/` queries `GET /api/appointments/current` on every socket `connect` event to restore the active appointment immediately.

---

## 2. KeshavSoft Libraries & Repositories Used

| Package / Library | Source / Repository | Role in Application | Integrated In |
| :--- | :--- | :--- | :--- |
| **`@keshavsoft/kschema`** (`^1.18.1`) | [github.com/keshavsoft/kschema](https://github.com/keshavsoft/kschema) (NPM) | Schema-driven JSON file persistence & CRUD engine. Generates sequential primary keys (`insertGenPk`), reads rows (`findAll`, `findByPk`), and performs schema-validated updates (`updateWithChecks`) against `schema/appointments.json` and `data/appointments.json`. | `src/storage/appointmentsTable.js`<br>`src/registration/registerAppointment.js`<br>`src/calling/changeStatus.js`<br>`schema/appointments.json` |
| **`json-to-dom-form`** (`v13`) | [github.com/keshavsoft/json-to-dom-form](https://github.com/keshavsoft/json-to-dom-form) (GitHub Pages CDN) | Renders the patient registration form (`window.ks.jsonToDom.form.class.Form`) from JSON column/option definitions and dispatches submit/reset actions (paired with `readFormValues()` in `patientForm.js` to read named controls directly from `<form>`). | `public/registration/index.html`<br>`public/registration/patientForm.js`<br>`public/registration/formColumns.json`<br>`public/registration/formOptions.json` |
| **`json-to-dom-table`** (`v21`) | [github.com/keshavsoft/json-to-dom-table](https://github.com/keshavsoft/json-to-dom-table) (GitHub Pages CDN) | Renders and repaints (`repaintBody`) the unified Appointments & Doctor Queue table (`window.ks.jsonToDom.table.class.Table`), augmented with status badges and inline row action controls. | `public/registration/index.html`<br>`public/registration/appointmentsTable.js`<br>`public/registration/columns.json` |

---

## 3. Additional Dependencies & Rationale

Standard Node.js built-ins (`node:http`, `node:fs/promises`, `node:path`, `node:url`, `node:test`, `node:assert`) and standard browser APIs (`fetch`, `SpeechSynthesis` Web Speech API, `localStorage`, `URLSearchParams`) are used throughout—no backend web framework (such as Express) was added. Additional dependencies are limited to:

| Dependency | Type | Why It Was Required |
| :--- | :--- | :--- |
| **`socket.io`** (`^4.8.4`) | Runtime (`dependencies`) | Provides real-time WebSocket push notifications from the Node.js HTTP server to all open Display, Registration, and Doctor views, automatic reconnection hooks for refresh recovery, and live tracking of multiple named display screens. |
| **`socket.io-client`** (`^4.8.4`) | Test-only (`devDependencies`) | Used solely in automated integration tests (`tests/realtime.test.js`) to simulate concurrent connected display clients and verify real-time broadcasts without a browser. |
| **Bootstrap 5 CSS** (`5.3.9` via CDN) | Frontend stylesheet | Required by KeshavSoft's `json-to-dom-form` and `json-to-dom-table` components (which emit Bootstrap card, form, button, and table classes) and used for responsive two-panel layouts on `/registration/` and `/doctor/`. |

---

## 4. Installation & Execution Instructions

### Prerequisites
- **Node.js** `v18.18+` or `v20+` LTS (supports ES modules, JSON import attributes, and the built-in `node --test` runner)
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
The server listens at **`http://localhost:3000`** by default. To run on a custom port:
```bash
PORT=4000 npm start
```

### 3. Run Automated Tests
```bash
npm test
```
Runs all 7 automated unit and integration tests (`tests/*.test.js`) using Node's built-in test runner, covering registration validation, long patient names, `readFormValues()` extraction, sequential numbering, normal & emergency calling transitions, HTTP API endpoints, multi-display tracking, and refresh recovery.

---

## 5. Application Interfaces & Routes

Once the server is running, open the following URLs in your browser:

| Interface | URL | Purpose |
| :--- | :--- | :--- |
| **Home Launcher** | `http://localhost:3000/` | Landing menu linking all application interfaces. |
| **Registration & Unified Queue** | `http://localhost:3000/registration/` | Two-panel workspace: `1 · Register patient` (left) and `2 · Appointments & Doctor Queue` table with inline Call/Complete/Status controls (right). |
| **Doctor & Emergency Console** | `http://localhost:3000/doctor/` | Dedicated doctor console to call the next waiting patient, repeat spoken calls, or search and trigger an out-of-turn emergency call. |
| **Waiting Area Display** | `http://localhost:3000/display/` | Full-screen waiting room display with real-time updates, emergency alert banner, and spoken appointment number announcements. |
| **Named Multi-Screen Display** | `http://localhost:3000/display/?screen=Lobby` | Opens a named display screen (e.g., `Lobby`, `Room-1`) tracked live in the `Displays online` indicator. |

> **Audio Autoplay Note:** Browsers require a user interaction before allowing speech synthesis audio. Click **`🔔 Enable voice call`** once in the bottom-right corner of `/display/` to activate spoken appointment announcements.

---

## 6. Application Architecture

The codebase separates storage, business rules, HTTP routing, real-time notifications, and browser UI modules into small, single-purpose files:

```mermaid
flowchart LR
    subgraph Frontend["Browser Interfaces (public/)"]
        REG["/registration/\nRegister Form + Unified Queue Table\n(json-to-dom-form & table)"]
        DOC["/doctor/\nDoctor & Emergency Console"]
        DISP["/display/\nWaiting Area Display\n(Live Status + Web Speech API)"]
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
    DOC -- "PUT / GET" --> SRV
    DISP -- "GET /api/appointments/current" --> SRV
    SRV --> API --> LOGIC --> STORE
    STORE --> SCHEMA
    STORE <--> DATA
    API --> NOTIFY
    NOTIFY == "Socket.IO: appointments:changed\n& displays:changed" ==> REG & DOC & DISP
```

### Directory Structure
```text
appointment-system/
├── app.js                                  # Entry point: initializes kschema table & starts HTTP server
├── package.json                            # Scripts & dependencies
├── schema/
│   └── appointments.json                   # kschema schema (pk, patientName, mobile, status, isEmergency)
├── data/
│   └── appointments.json                   # Persistent JSON storage managed by kschema
├── src/
│   ├── server.js                           # Static file server + API router + Socket.IO setup
│   ├── api/
│   │   └── routes.js                       # REST endpoints under /api/appointments
│   ├── storage/
│   │   └── appointmentsTable.js            # Configures @keshavsoft/kschema & returns table handle
│   ├── registration/
│   │   └── registerAppointment.js          # Validates input, lists rows, inserts via insertGenPk
│   ├── calling/
│   │   └── changeStatus.js                 # Normal & emergency status transitions via updateWithChecks
│   ├── display/
│   │   ├── currentAppointment.js           # Resolves active Called (or most recently updated) appointment
│   │   ├── displayRegistry.js              # Tracks connected named display screens over Socket.IO
│   │   └── notifyDisplays.js               # Broadcasts appointments:changed payloads to all clients
│   └── shared/
│       └── ValidationError.js              # Typed 400 Bad Request validation errors
├── public/
│   ├── index.html                          # Launcher page linking all views
│   ├── registration/
│   │   ├── index.html                      # Two-panel Registration & Unified Queue layout
│   │   ├── index.js                        # State sync over REST + Socket.IO
│   │   ├── api.js                          # Fetch wrapper for /api/appointments
│   │   ├── patientForm.js                  # json-to-dom-form v13 integration + readFormValues()
│   │   ├── appointmentsTable.js            # json-to-dom-table v21 + inline queue actions & summary
│   │   ├── columns.json                    # Table column definitions
│   │   ├── formColumns.json                # Form input definitions
│   │   └── formOptions.json                # Form header & button definitions
│   ├── doctor/
│   │   ├── index.html                      # Dedicated Doctor & Emergency Call Console
│   │   └── doctor.js                       # Search, Call Next, Speak Again & Emergency Call logic
│   └── display/
│       ├── index.html                      # Waiting Area Display markup
│       ├── display.css                     # High-contrast display styling & flash animations
│       ├── display.js                      # Socket.IO listener, refresh recovery & UI rendering
│       └── voice.js                        # Browser Speech Synthesis announcements
├── tests/                                  # Automated unit, HTTP API, and Socket.IO real-time tests
└── docs/
    ├── EXPLANATION.md                      # Walkthrough, criteria mapping & debugging guide
    └── screenshots/                        # Screenshots of interfaces
```

### Request & Notification Flow
1. **Registration**: Staff enters patient name and 10-digit mobile in `json-to-dom-form` on `/registration/` → `patientForm.js` reads the named controls via `readFormValues()` and sends `POST /api/appointments` → `registerAppointment()` validates input and calls `kschema`'s `insertGenPk()`, persisting the row in `data/appointments.json` with sequential `pk` and status `Waiting`.
2. **Normal Call**: Doctor clicks **Call** in the unified table on `/registration/` (or **Call Next Waiting** on `/doctor/`) → `PUT /api/appointments/:pk` with `{ "status": "Called" }` → `changeStatus()` automatically completes any previously `Called` row and updates `#pk` to `Called` via `updateWithChecks()`.
3. **Emergency Call**: Doctor clicks **🚨 Emergency Call** on `/doctor/` → `PUT /api/appointments/:pk` with `{ "status": "Called", "emergency": true }` → returns any currently `Called` patient back to `Waiting` so their turn is preserved, and calls `#pk` immediately with `isEmergency: true`.
4. **Broadcast & Voice Announcement**: `notifyDisplays` emits `appointments:changed` with `{ appointment, current }` → every connected `/display/` updates the number, patient name, status badge (and emergency banner if urgent), flashes visually, and speaks the appointment number twice via `voice.js`.
5. **Refresh Recovery**: Opening or refreshing `/display/` triggers `GET /api/appointments/current` on socket connection to restore the active appointment immediately.

*(See [docs/EXPLANATION.md](./docs/EXPLANATION.md) for detailed debugging tips and grading criteria mapping.)*

---

## 7. API & Real-Time Events Reference

### HTTP REST Endpoints
| Method | Endpoint | Request Body | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/appointments` | — | List all registered appointments. |
| `POST` | `/api/appointments` | `{ "patientName": "Asha Rao", "mobile": "9876543210" }` | Register a new patient (`Waiting`, auto-generated `pk`). |
| `PUT` | `/api/appointments/:pk` | `{ "status": "Called", "emergency": false }` | Update status (`Waiting`, `Called`, or `Completed`), optionally flagging an emergency call. |
| `GET` | `/api/appointments/current` | — | Return the currently called (or latest updated) appointment for display recovery. |

### Socket.IO Events
- **`appointments:changed`** *(Server → All Clients)*: Emits `{ appointment, current }` after every registration or status update.
- **`displays:changed`** *(Server → All Clients)*: Emits the sorted list of connected display screen names (e.g., `["Lobby", "Room-1"]`).

---

## 8. Screenshots

### A. Registration Interface
![Registration Interface](./docs/screenshots/registration.png)

### C. Doctor Interface
![Doctor Interface](./docs/screenshots/doctor.png)

### B. Waiting Area Display Interface
![Waiting Area Display Interface](./docs/screenshots/display.png)
