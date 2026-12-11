// [1] KeshavSoft json-to-dom-table v21: shows every appointment.
import columns from "./columns.json" with { type: "json" };

let table;

export const renderTable = (data) => {
  table = new window.ks.jsonToDom.table.class.Table({ data, columns, options: {} });
  table.render({ targetContainerId: "table-container", type: "simple" });
};

export const repaintTable = (data) => table.repaintBody({ data });
