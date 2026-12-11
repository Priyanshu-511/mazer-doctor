import test from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { io as connect } from "socket.io-client";
import { makeTempTable } from "./helpers.js";
import { createServer } from "../src/server.js";

const once = (socket, event) => new Promise(resolve => socket.once(event, resolve));
const waitFor = async (check) => { for (let i = 0; i < 50; i++) { if (check()) return; await new Promise(r => setTimeout(r, 20)); } assert.fail("timeout"); };

test("two displays get the call; a new display recovers it; screens are tracked", async (t) => {
  const { table, cleanup } = await makeTempTable();
  const { httpServer, io, displays } = createServer({ table, publicDir: path.resolve("public") });
  const sockets = [];
  t.after(async () => {
    sockets.forEach(s => s.close());
    io.close();
    httpServer.closeAllConnections?.();
    await cleanup();
  });

  await new Promise(resolve => httpServer.listen(0, resolve));
  const base = `http://localhost:${httpServer.address().port}`;
  const send = (url, method, body) =>
    fetch(base + url, { method, headers: { "Content-Type": "application/json" }, body: body && JSON.stringify(body) });
  const display = (screen) => {
    const s = connect(base, { query: { role: "display", screen } });
    sockets.push(s);
    return s;
  };

  const lobby = display("Lobby"), room1 = display("Room-1");
  await waitFor(() => displays.list().length === 2);
  assert.deepEqual(displays.list(), ["Lobby", "Room-1"]);

  await Promise.all([
    once(lobby, "appointments:changed"),
    once(room1, "appointments:changed"),
    send("/api/appointments", "POST", { patientName: "Asha Rao", mobile: "9876543210" })
  ]);

  const heardLobby = once(lobby, "appointments:changed");
  const heardRoom = once(room1, "appointments:changed");
  await send("/api/appointments/1", "PUT", { status: "Called" });
  for (const message of await Promise.all([heardLobby, heardRoom])) {
    assert.equal(message.appointment.status, "Called");
    assert.equal(message.current.patientName, "Asha Rao");
  }

  // Recovery: a display that opens later (or refreshes) fetches the current appointment.
  const late = display("Late");
  await once(late, "connect");
  assert.equal((await (await send("/api/appointments/current")).json()).patientName, "Asha Rao");

  lobby.close();
  await waitFor(() => displays.list().length === 2);
  assert.ok(!displays.list().includes("Lobby"));
});
