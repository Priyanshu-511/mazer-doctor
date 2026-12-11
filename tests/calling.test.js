import test from "node:test";
import assert from "node:assert/strict";
import { makeTempTable } from "./helpers.js";
import { registerAppointment, listAppointments } from "../src/registration/registerAppointment.js";
import { changeStatus } from "../src/calling/changeStatus.js";
import { getCurrentAppointment } from "../src/display/currentAppointment.js";
import { ValidationError } from "../src/shared/ValidationError.js";

test("call, auto-complete previous, complete; display follows", async () => {
  const { table, cleanup } = await makeTempTable();
  registerAppointment(table, { patientName: "Asha", mobile: "9876543210" });
  registerAppointment(table, { patientName: "Ravi", mobile: "9123456789" });
  assert.equal(getCurrentAppointment(table), null);

  assert.throws(() => changeStatus(table, 1, "Bogus"), ValidationError);
  assert.throws(() => changeStatus(table, 99, "Called"), ValidationError);

  changeStatus(table, 1, "Called");
  assert.equal(getCurrentAppointment(table).patientName, "Asha");

  changeStatus(table, 2, "Called");
  assert.equal(listAppointments(table).find(r => r.pk === 1).status, "Completed");
  assert.equal(getCurrentAppointment(table).patientName, "Ravi");

  changeStatus(table, 2, "Completed");
  assert.equal(getCurrentAppointment(table).status, "Completed");
  await cleanup();
});

test("emergency call selects any patient out of turn and returns interrupted call to Waiting", async () => {
  const { table, cleanup } = await makeTempTable();
  registerAppointment(table, { patientName: "Asha", mobile: "9876543210" });
  registerAppointment(table, { patientName: "Ravi", mobile: "9123456789" });
  registerAppointment(table, { patientName: "Meera", mobile: "9000011111" });

  changeStatus(table, 1, "Called");
  // Emergency on #3 while #1 is Called: #3 becomes Called (isEmergency=true), #1 goes back to Waiting
  const urgent = changeStatus(table, 3, "Called", { emergency: true });
  assert.equal(urgent.isEmergency, true);
  assert.equal(getCurrentAppointment(table).pk, 3);
  assert.equal(listAppointments(table).find(r => r.pk === 1).status, "Waiting");

  // Completing #3 allows doctor to call #1 again normally
  changeStatus(table, 3, "Completed");
  changeStatus(table, 1, "Called");
  assert.equal(getCurrentAppointment(table).pk, 1);
  assert.equal(getCurrentAppointment(table).isEmergency, false);
  await cleanup();
});
