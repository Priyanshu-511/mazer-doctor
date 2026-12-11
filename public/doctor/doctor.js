// Dedicated Doctor Display: lets the doctor call in order OR select any waiting patient
// out of turn for an emergency situation (interrupting any active call back to Waiting).
import * as api from "../registration/api.js";

const el = id => document.getElementById(id);
let appointments = [];
let filterText = "";

const showMessage = (text, isError = false) => {
  const box = el("message");
  box.textContent = text;
  box.className = `small mb-3 ${isError ? "text-danger" : "text-success fw-semibold"}`;
};

const act = async (pk, status, emergency = false) => {
  try {
    await api.changeStatus(pk, status, { emergency });
    await reload();
    if (status === "Called") {
      showMessage(emergency
        ? `🚨 Emergency call sent for Appointment #${pk}`
        : `Called Appointment #${pk}`);
    }
  } catch (error) { showMessage(error.message, true); }
};

const renderActive = () => {
  const active = appointments.find(r => r.status === "Called");
  const panel = el("activePanel");
  const box = el("activePatient");
  const nextWaiting = appointments.find(r => r.status === "Waiting");
  el("callNextBtn").disabled = !nextWaiting;
  el("callNextBtn").onclick = () => nextWaiting && act(nextWaiting.pk, "Called", false);

  panel.classList.toggle("emergency", Boolean(active?.isEmergency));
  if (!active) {
    box.innerHTML = '<p class="text-muted mb-0">No patient is currently inside. Click <b>Call Next Waiting</b> or pick any patient on the right.</p>';
    return;
  }

  box.innerHTML = "";
  const heading = document.createElement("div");
  heading.className = "mb-3";
  const title = document.createElement("div");
  title.className = "display-6 fw-bold";
  title.textContent = `#${active.pk} · ${active.patientName}`;
  const sub = document.createElement("div");
  sub.className = "text-muted";
  sub.textContent = `Mobile: ${active.mobile}`;
  heading.append(title, sub);

  if (active.isEmergency) {
    const badge = document.createElement("span");
    badge.className = "badge bg-danger mt-2";
    badge.textContent = "🚨 EMERGENCY PRIORITY";
    heading.append(badge);
  }

  const actions = document.createElement("div");
  actions.className = "d-flex flex-wrap gap-2";

  const recallBtn = document.createElement("button");
  recallBtn.type = "button";
  recallBtn.className = "btn btn-outline-primary btn-sm";
  recallBtn.textContent = "🔊 Speak Number Again";
  recallBtn.onclick = () => act(active.pk, "Called", Boolean(active.isEmergency));

  const completeBtn = document.createElement("button");
  completeBtn.type = "button";
  completeBtn.className = "btn btn-success btn-sm";
  completeBtn.textContent = "✓ Mark Completed";
  completeBtn.onclick = () => act(active.pk, "Completed");

  actions.append(recallBtn, completeBtn);
  box.append(heading, actions);
};

const renderWaiting = () => {
  const list = el("waitingList");
  list.innerHTML = "";
  const query = filterText.trim().toLowerCase();
  const candidates = appointments
    .filter(r => r.status === "Waiting")
    .filter(r => !query
      || String(r.pk).includes(query)
      || r.patientName.toLowerCase().includes(query)
      || r.mobile.includes(query));

  if (!candidates.length) {
    list.innerHTML = '<p class="text-muted mb-0">No matching waiting patients.</p>';
    return;
  }

  candidates.forEach(row => {
    const item = document.createElement("div");
    item.className = "d-flex flex-wrap align-items-center justify-content-between gap-2 border rounded p-2 mb-2";

    const info = document.createElement("div");
    const num = document.createElement("strong");
    num.textContent = `#${row.pk} `;
    const name = document.createElement("span");
    name.textContent = `${row.patientName} `;
    const mobile = document.createElement("small");
    mobile.className = "text-muted";
    mobile.textContent = `(${row.mobile})`;
    info.append(num, name, mobile);

    const buttons = document.createElement("div");
    buttons.className = "d-flex gap-2";

    const callBtn = document.createElement("button");
    callBtn.type = "button";
    callBtn.className = "btn btn-sm btn-outline-primary";
    callBtn.textContent = "Call";
    callBtn.onclick = () => act(row.pk, "Called", false);

    const emergencyBtn = document.createElement("button");
    emergencyBtn.type = "button";
    emergencyBtn.className = "btn btn-sm btn-danger";
    emergencyBtn.textContent = "🚨 Emergency Call";
    emergencyBtn.onclick = () => act(row.pk, "Called", true);

    buttons.append(callBtn, emergencyBtn);
    item.append(info, buttons);
    list.append(item);
  });
};

const reload = async () => {
  appointments = await api.listAppointments();
  renderActive();
  renderWaiting();
};

el("searchBox").oninput = (e) => {
  filterText = e.target.value;
  renderWaiting();
};

await reload();

const socket = io();
socket.on("appointments:changed", reload);
socket.on("displays:changed", (names) => {
  const badge = el("displays");
  badge.textContent = `Displays online: ${names.length}${names.length ? " (" + names.join(", ") + ")" : ""}`;
  badge.className = `badge ${names.length ? "bg-success" : "bg-secondary"}`;
});
