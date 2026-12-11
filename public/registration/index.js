// Registration / Doctor page: keeps one list of appointments (appState) and repaints
// the table and the queue whenever it changes.
import * as api from "./api.js";
import { renderTable, repaintTable } from "./appointmentsTable.js";
import { renderForm, showMessage } from "./patientForm.js";
import { renderQueue } from "./doctorQueue.js";

const appState = { data: [] };

const repaint = () => {
  repaintTable(appState.data);
  renderQueue(appState.data, changeStatus);
};

const reload = async () => { appState.data = await api.listAppointments(); repaint(); };

const changeStatus = async (pk, status, options = {}) => {
  try { await api.changeStatus(pk, status, options); await reload(); }
  catch (error) { showMessage(error.message, true); }
};

const register = async (businessObject) => {
  const created = await api.registerAppointment(businessObject);
  appState.data.push(created);
  repaint();
  return created;
};

appState.data = await api.listAppointments();
renderTable(appState.data);
renderForm(register);
renderQueue(appState.data, changeStatus);

// Stay in sync if another tab changes something.
const socket = io();
socket.on("appointments:changed", reload);
socket.on("displays:changed", (names) => {
  const badge = document.getElementById("displays");
  badge.textContent = `Displays online: ${names.length}${names.length ? " (" + names.join(", ") + ")" : ""}`;
  badge.className = `badge ${names.length ? "bg-success" : "bg-secondary"}`;
});
