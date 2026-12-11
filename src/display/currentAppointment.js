// [4] Display: which appointment should the screen show?
// The Called one; if nobody is Called, the most recently changed one (e.g. just Completed).
export const getCurrentAppointment = (table) => {
  const changed = table.query.findAll()
    .filter(row => row.statusUpdatedAt)
    .sort((a, b) => b.statusUpdatedAt.localeCompare(a.statusUpdatedAt));
  return changed.find(row => row.status === "Called") ?? changed[0] ?? null;
};
