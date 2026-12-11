// HTTP API. Each route calls exactly one function from registration/, calling/ or display/.
//   GET  /api/appointments           list
//   POST /api/appointments           register {patientName, mobile}
//   PUT  /api/appointments/:pk       change status {status, emergency?}
//   GET  /api/appointments/current   what the Display should show
import { listAppointments, registerAppointment } from "../registration/registerAppointment.js";
import { changeStatus } from "../calling/changeStatus.js";
import { getCurrentAppointment } from "../display/currentAppointment.js";
import { ValidationError } from "../shared/ValidationError.js";

const sendJson = (res, status, body) => {
  res.writeHead(status, { "Content-Type": "application/json" });
  res.end(JSON.stringify(body));
};

const readJson = async (req) => {
  let raw = "";
  for await (const chunk of req) raw += chunk;
  try { return raw ? JSON.parse(raw) : {}; } catch { throw new ValidationError("Invalid JSON"); }
};

// Returns true when the request was an API request (and has been answered).
export const createApiHandler = ({ table, notify }) => async (req, res, pathname) => {
  if (!pathname.startsWith("/api/appointments")) return false;
  const parts = pathname.split("/").filter(Boolean); // ["api", "appointments", ...]

  try {
    if (req.method === "GET" && parts.length === 2) sendJson(res, 200, listAppointments(table));
    else if (req.method === "GET" && parts[2] === "current") sendJson(res, 200, getCurrentAppointment(table));
    else if (req.method === "POST" && parts.length === 2) {
      const created = registerAppointment(table, await readJson(req));
      notify(created);
      sendJson(res, 201, created);
    } else if (req.method === "PUT" && parts.length === 3) {
      const body = await readJson(req);
      const updated = changeStatus(table, Number(parts[2]), body.status, { emergency: Boolean(body.emergency) });
      notify(updated);
      sendJson(res, 200, updated);
    } else sendJson(res, 404, { error: "Not found" });
  } catch (error) {
    if (error instanceof ValidationError) sendJson(res, 400, { error: error.message });
    else { console.error(error); sendJson(res, 500, { error: "Server error" }); }
  }
  return true;
};
