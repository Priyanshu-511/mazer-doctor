// [3] Doctor queue: one row per open appointment with Call, Emergency, or Complete buttons.
export const renderQueue = (appointments, onChangeStatus) => {
  const queue = document.getElementById("queue");
  queue.innerHTML = "";
  const open = appointments.filter(row => row.status !== "Completed");
  if (!open.length) { queue.innerHTML = '<p class="text-muted mb-0">No open appointments.</p>'; return; }

  open.forEach(row => {
    const isCalled = row.status === "Called";

    const label = document.createElement("span");
    label.innerHTML = `<b>#${row.pk}</b> `;
    label.append(`${row.patientName} `);
    const badge = document.createElement("span");
    badge.className = `badge ${row.isEmergency && isCalled ? "bg-danger" : isCalled ? "bg-warning text-dark" : "bg-secondary"}`;
    badge.textContent = row.isEmergency && isCalled ? "Emergency" : row.status;
    label.append(badge);

    const actions = document.createElement("div");
    actions.className = "d-flex gap-1";

    if (isCalled) {
      const completeBtn = document.createElement("button");
      completeBtn.type = "button";
      completeBtn.className = "btn btn-sm btn-success";
      completeBtn.textContent = "Complete";
      completeBtn.onclick = () => onChangeStatus(row.pk, "Completed");
      actions.append(completeBtn);
    } else {
      const callBtn = document.createElement("button");
      callBtn.type = "button";
      callBtn.className = "btn btn-sm btn-primary";
      callBtn.textContent = "Call";
      callBtn.onclick = () => onChangeStatus(row.pk, "Called", { emergency: false });

      const emergencyBtn = document.createElement("button");
      emergencyBtn.type = "button";
      emergencyBtn.className = "btn btn-sm btn-outline-danger";
      emergencyBtn.textContent = "🚨";
      emergencyBtn.title = "Emergency Call";
      emergencyBtn.onclick = () => onChangeStatus(row.pk, "Called", { emergency: true });

      actions.append(callBtn, emergencyBtn);
    }

    const item = document.createElement("div");
    item.className = "d-flex align-items-center justify-content-between border rounded p-2 mb-2";
    item.append(label, actions);
    queue.append(item);
  });
};
