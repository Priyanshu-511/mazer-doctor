// [1] & [3] KeshavSoft json-to-dom-table v21 combined with Doctor Queue actions:
// shows every appointment and provides inline Call / Complete / status controls per row.
import columns from "./columns.json" with { type: "json" };

const STATUSES = ["Waiting", "Called", "Completed"];

let table;
let statusHandler = () => {};

const badgeClassFor = (row) => {
  if (row.status === "Called" && row.isEmergency) return "bg-danger";
  if (row.status === "Called") return "bg-warning text-dark";
  if (row.status === "Completed") return "bg-success";
  return "bg-secondary";
};

const renderSummary = (data) => {
  const summary = document.getElementById("queue-summary");
  if (!summary) return;
  const counts = { Waiting: 0, Called: 0, Completed: 0 };
  data.forEach((row) => { if (counts[row.status] !== undefined) counts[row.status]++; });
  summary.innerHTML = `
    <span class="badge bg-secondary">Waiting: ${counts.Waiting}</span>
    <span class="badge bg-warning text-dark">Called: ${counts.Called}</span>
    <span class="badge bg-success">Completed: ${counts.Completed}</span>
  `;
};

const ensureActionsHeader = (container) => {
  const headerRow = container.querySelector("thead tr");
  if (!headerRow) return;

  const ths = headerRow.querySelectorAll("th");
  columns.forEach((col, index) => {
    if (ths[index] && col.label) ths[index].textContent = col.label;
  });

  if (!headerRow.querySelector("[data-role='actions-header']")) {
    const colgroup = container.querySelector("colgroup");
    if (colgroup) colgroup.append(document.createElement("col"));

    const th = document.createElement("th");
    th.dataset.role = "actions-header";
    th.className = "py-3 px-3 fw-semibold text-uppercase small text-end";
    th.textContent = "Actions";
    headerRow.append(th);
  }
};

const buildActionsCell = (row) => {
  const td = document.createElement("td");
  td.className = "py-2 px-3 text-end";

  const group = document.createElement("div");
  group.className = "d-inline-flex align-items-center justify-content-end gap-2 flex-nowrap";

  if (row.status === "Waiting") {
    const callBtn = document.createElement("button");
    callBtn.type = "button";
    callBtn.className = "btn btn-sm btn-primary";
    callBtn.textContent = "Call";
    callBtn.onclick = () => statusHandler(row.pk, "Called", { emergency: false });
    group.append(callBtn);
  } else if (row.status === "Called") {
    const completeBtn = document.createElement("button");
    completeBtn.type = "button";
    completeBtn.className = "btn btn-sm btn-success";
    completeBtn.textContent = "Complete";
    completeBtn.onclick = () => statusHandler(row.pk, "Completed");

    const recallBtn = document.createElement("button");
    recallBtn.type = "button";
    recallBtn.className = "btn btn-sm btn-outline-primary";
    recallBtn.textContent = "Call again";
    recallBtn.onclick = () => statusHandler(row.pk, "Called", { emergency: Boolean(row.isEmergency) });

    group.append(completeBtn, recallBtn);
  } else {
    const recallBtn = document.createElement("button");
    recallBtn.type = "button";
    recallBtn.className = "btn btn-sm btn-outline-secondary";
    recallBtn.textContent = "Call";
    recallBtn.onclick = () => statusHandler(row.pk, "Called", { emergency: false });
    group.append(recallBtn);
  }

  const select = document.createElement("select");
  select.className = "form-select form-select-sm";
  select.style.width = "auto";
  select.setAttribute("aria-label", `Status for appointment #${row.pk}`);
  STATUSES.forEach((status) => {
    const option = document.createElement("option");
    option.value = status;
    option.textContent = status;
    option.selected = row.status === status;
    select.append(option);
  });
  select.onchange = (e) => statusHandler(row.pk, e.target.value);

  group.append(select);
  td.append(group);
  return td;
};

const enhanceRows = (data) => {
  const container = document.getElementById("table-container");
  if (!container) return;

  ensureActionsHeader(container);
  renderSummary(data);

  const tbody = container.querySelector("tbody");
  if (!tbody) return;

  if (!data.length) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = columns.length + 1;
    td.className = "text-center text-muted py-4";
    td.textContent = "No appointments registered yet.";
    tr.append(td);
    tbody.replaceChildren(tr);
    return;
  }

  const rows = tbody.querySelectorAll("tr");
  rows.forEach((tr, index) => {
    const row = data[index];
    if (!row) return;

    tr.classList.toggle("table-warning", row.status === "Called");
    const cells = tr.querySelectorAll("td");

    if (cells[0]) {
      cells[0].textContent = `#${row.pk}`;
      cells[0].className = "py-3 px-3 fw-bold text-dark text-nowrap";
    }
    if (cells[1]) {
      cells[1].className = "py-3 px-3 text-dark fw-medium text-break";
    }
    if (cells[2]) {
      cells[2].className = "py-3 px-3 text-secondary text-nowrap";
    }
    if (cells[3]) {
      cells[3].textContent = "";
      cells[3].className = "py-3 px-3 text-nowrap";
      const badge = document.createElement("span");
      badge.className = `badge ${badgeClassFor(row)}`;
      badge.textContent = row.status === "Called" && row.isEmergency ? "Emergency" : row.status;
      cells[3].append(badge);
    }

    tr.append(buildActionsCell(row));
  });
};

export const renderTable = (data, onChangeStatus = statusHandler) => {
  statusHandler = onChangeStatus;
  table = new window.ks.jsonToDom.table.class.Table({ data, columns, options: {} });
  table.render({ targetContainerId: "table-container", type: "simple" });
  enhanceRows(data);
};

export const repaintTable = (data, onChangeStatus = statusHandler) => {
  statusHandler = onChangeStatus;
  table.repaintBody({ data });
  enhanceRows(data);
};
