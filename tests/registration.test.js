import test from "node:test";
import assert from "node:assert/strict";
import { makeTempTable } from "./helpers.js";
import { registerAppointment, listAppointments } from "../src/registration/registerAppointment.js";
import { readFormValues } from "../public/registration/patientForm.js";
import { ValidationError } from "../src/shared/ValidationError.js";

test("rejects empty name and bad mobile", async () => {
  const { table, cleanup } = await makeTempTable();
  assert.throws(() => registerAppointment(table, { patientName: "", mobile: "9876543210" }), ValidationError);
  assert.throws(() => registerAppointment(table, { patientName: "Asha", mobile: "123" }), ValidationError);
  assert.equal(listAppointments(table).length, 0);
  await cleanup();
});

test("numbers appointments 1, 2, 3 and starts as Waiting", async () => {
  const { table, cleanup } = await makeTempTable();
  const a = registerAppointment(table, { patientName: "Asha", mobile: "9876543210" });
  const longName = "Dr. Venkatanarasimharajuvaripeta Subramanyam Krishnamurthy Iyer ".repeat(2).trim();
  const b = registerAppointment(table, { patientName: longName, mobile: "9123456789" });
  assert.deepEqual([a.pk, b.pk], [1, 2]);
  assert.equal(a.status, "Waiting");
  assert.equal(b.patientName, longName);
  await cleanup();
});

test("readFormValues extracts patientName and mobile when json-to-dom-form passes {}", () => {
  const fakeForm = {
    querySelectorAll: () => [
      { name: "patientName", value: "Very Long Patient Name From Registration Form Input" },
      { name: "mobile", value: "9876543210" }
    ]
  };
  assert.deepEqual(readFormValues({}, fakeForm), {
    patientName: "Very Long Patient Name From Registration Form Input",
    mobile: "9876543210"
  });
});
