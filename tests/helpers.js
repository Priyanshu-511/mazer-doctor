import { mkdtemp, mkdir, cp, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { createAppointmentsTable } from "../src/storage/appointmentsTable.js";

// A throw-away copy of the schema plus an empty data file, so tests never touch real data.
export const makeTempTable = async () => {
  const root = await mkdtemp(path.join(tmpdir(), "appt-"));
  await mkdir(path.join(root, "data"));
  await cp("schema", path.join(root, "schema"), { recursive: true });
  await writeFile(path.join(root, "data", "appointments.json"), "[]");
  return { table: createAppointmentsTable(root), cleanup: () => rm(root, { recursive: true }) };
};
