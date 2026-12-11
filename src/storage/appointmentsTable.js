// [1] KeshavSoft library: @keshavsoft/kschema
// kschema reads the table description from schema/appointments.json and stores rows in
// data/appointments.json. Every other module talks to the database only through this table.
import { kschema } from "@keshavsoft/kschema";
import path from "node:path";

export const createAppointmentsTable = (root = process.cwd()) => {
  kschema.loadConfig({
    SchemaPath: path.join(root, "schema"),
    DataPath: path.join(root, "data")
  });
  return kschema.table("appointments");
};
