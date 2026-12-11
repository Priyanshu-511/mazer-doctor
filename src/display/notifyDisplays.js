// [4] Notification: push every change to all open Display screens via Socket.IO.
import { getCurrentAppointment } from "./currentAppointment.js";

export const createNotifier = (io, table) => (appointment) =>
  io.emit("appointments:changed", { appointment, current: getCurrentAppointment(table) });
