// Display screen.
//  - On load / reconnect: GET /api/appointments/current -> restores the current appointment after a refresh
//  - Live: Socket.IO "appointments:changed"             -> updates when the doctor calls
//  - New call: speaks the appointment number (with emergency alert if urgent)
import { announce, speak } from "./voice.js";

const el = id => document.getElementById(id);
let soundOn = false;
let latestRow = null;

const render = row => {
  latestRow = row;
  if (!row) return;
  const isEmergencyCall = Boolean(row.isEmergency && row.status === "Called");
  el("number").textContent = row.pk;
  el("name").textContent = row.patientName;
  el("status").textContent = isEmergencyCall ? "Called · Emergency" : row.status;
  el("status").className = `pill ${isEmergencyCall ? "Emergency" : row.status}`;
  el("emergencyBanner").hidden = !isEmergencyCall;
  document.body.classList.toggle("emergency", isEmergencyCall);
  el("repeatSound").hidden = !soundOn || row.status !== "Called";
};

const notify = (appointment) => {
  document.body.classList.add("flash");
  setTimeout(() => document.body.classList.remove("flash"), 3000);
  if (!soundOn) return;
  announce(appointment);
};

const restore = async () => render(await (await fetch("/api/appointments/current")).json());

// Each screen has a name (?screen=Lobby) so the doctor page can list who is connected.
const screenName = new URLSearchParams(location.search).get("screen")
  ?? (localStorage.screenName ??= `Display-${Math.random().toString(36).slice(2, 5)}`);
el("screenName").textContent = screenName;

const socket = io({ query: { role: "display", screen: screenName } });
socket.on("connect", restore);
socket.on("appointments:changed", ({ appointment, current }) => {
  render(current);
  if (appointment.status === "Called") notify(appointment);
});

// Browsers only allow sound after a click, hence this button.
el("enableSound").onclick = () => {
  soundOn = true;
  el("enableSound").remove();
  if (latestRow?.status === "Called") {
    el("repeatSound").hidden = false;
    announce(latestRow);
  } else {
    speak("Voice announcements enabled");
  }
};

el("repeatSound").onclick = () => {
  if (latestRow) announce(latestRow);
};
