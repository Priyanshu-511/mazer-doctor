import test from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { makeTempTable } from "./helpers.js";
import { createServer } from "../src/server.js";

test("HTTP API, emergency call, static pages and socket.io client", async () => {
  const { table, cleanup } = await makeTempTable();
  const { httpServer, io } = createServer({ table, publicDir: path.resolve("public") });
  await new Promise(resolve => httpServer.listen(0, resolve));
  const base = `http://localhost:${httpServer.address().port}`;
  const send = (url, method, body) =>
    fetch(base + url, { method, headers: { "Content-Type": "application/json" }, body: body && JSON.stringify(body) });

  assert.equal((await send("/api/appointments", "POST", { patientName: "X", mobile: "1" })).status, 400);
  const created = await (await send("/api/appointments", "POST", { patientName: "Asha", mobile: "9876543210" })).json();
  const second = await (await send("/api/appointments", "POST", { patientName: "Meera", mobile: "9000011111" })).json();
  assert.equal(created.pk, 1);
  assert.equal(second.pk, 2);

  assert.equal((await send("/api/appointments/1", "PUT", { status: "Called" })).status, 200);
  const emergencyRes = await send("/api/appointments/2", "PUT", { status: "Called", emergency: true });
  assert.equal(emergencyRes.status, 200);
  const current = await (await send("/api/appointments/current")).json();
  assert.equal(current.pk, 2);
  assert.equal(current.isEmergency, true);

  assert.equal((await send("/doctor/")).status, 200);
  assert.equal((await send("/display/")).status, 200);
  assert.equal((await send("/socket.io/socket.io.js")).status, 200);

  io.close(); httpServer.closeAllConnections?.(); await cleanup();
});
