import path from "node:path";
import { fileURLToPath } from "node:url";
import { createAppointmentsTable } from "./src/storage/appointmentsTable.js";
import { createServer } from "./src/server.js";

const root = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3000;

const { httpServer } = createServer({
  table: createAppointmentsTable(root),
  publicDir: path.join(root, "public")
});
httpServer.listen(PORT, () => console.log(`Appointment system: http://localhost:${PORT}`));
