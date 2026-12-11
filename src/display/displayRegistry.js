// [4] Multiple display screens: remember which Display screens are connected.
// Displays identify themselves with ?role=display&screen=<name> when they open the socket.
export const createDisplayRegistry = (io) => {
  const screens = new Map(); // socket.id -> screen name

  const list = () => [...screens.values()].sort();
  const broadcast = () => io.emit("displays:changed", list());

  io.on("connection", (socket) => {
    const { role, screen } = socket.handshake.query;
    if (role === "display") {
      screens.set(socket.id, String(screen || "Display").slice(0, 30));
      broadcast();
    } else {
      socket.emit("displays:changed", list()); // registration page: tell it who is online
    }
    socket.on("disconnect", () => { if (screens.delete(socket.id)) broadcast(); });
  });

  return { list };
};
