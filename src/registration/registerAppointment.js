// [2] Registration + CRUD (Create and Read)
import { ValidationError } from "../shared/ValidationError.js";

export const listAppointments = (table) => table.query.findAll();

const validate = ({ patientName, mobile }) => {
  const name = String(patientName ?? "").trim();
  const phone = String(mobile ?? "").trim();
  if (name.length < 2) throw new ValidationError("Patient name is required (min 2 characters)");
  if (!/^\d{10}$/.test(phone)) throw new ValidationError("Mobile must be exactly 10 digits");
  return { patientName: name, mobile: phone };
};

// insertGenPk (kschema) generates the next primary key: 1, 2, 3 ... = the appointment number.
export const registerAppointment = (table, input) =>
  table.mutate.insertGenPk({
    ...validate(input),
    status: "Waiting",
    createdAt: new Date().toISOString()
  });
