// [3] Appointment calling + status management (Update)
import { ValidationError } from "../shared/ValidationError.js";

export const STATUSES = ["Waiting", "Called", "Completed"];

// Normal Call: completes whoever was "Called" before.
// Emergency Call ({ emergency: true }): interrupts the current "Called" patient back to "Waiting"
// so they aren't lost, and prioritizes the selected emergency patient immediately.
export const changeStatus = (table, pk, status, { emergency = false } = {}) => {
  if (!STATUSES.includes(status)) throw new ValidationError(`status must be one of ${STATUSES.join(", ")}`);
  const target = table.query.findByPk(pk);
  if (!target) throw new ValidationError(`Appointment ${pk} not found`);

  const now = new Date().toISOString();
  const isEmergency = status === "Called" ? Boolean(emergency) : Boolean(target.isEmergency);

  if (status === "Called") {
    const previousNextStatus = isEmergency ? "Waiting" : "Completed";
    table.query.findAll()
      .filter(row => row.status === "Called" && row.pk !== pk)
      .forEach(row => table.mutate.updateWithChecks(row.pk, {
        status: previousNextStatus,
        isEmergency: false,
        statusUpdatedAt: now
      }));
  }

  // updateWithChecks (kschema) validates status & isEmergency against schema/appointments.json
  return table.mutate.updateWithChecks(pk, {
    status,
    isEmergency: status === "Waiting" ? false : isEmergency,
    statusUpdatedAt: now
  });
};
