// [1] KeshavSoft json-to-dom-form v13: the registration form (name + mobile).
import formColumns from "./formColumns.json" with { type: "json" };
import formOptions from "./formOptions.json" with { type: "json" };

const formElement = () => document.querySelector("#form-container form");

// json-to-dom-form v13 renders its Submit/Reset footer outside <form>, so button.closest("form")
// returns null and onSubmit receives {}. Read named inputs directly from the <form> via FormData.
export const readFormValues = (businessObject = {}, formEl = formElement()) => {
  const merged = {};
  formEl?.querySelectorAll("input[name], select[name], textarea[name]").forEach((el) => {
    merged[el.name] = el.value;
  });
  for (const [key, value] of Object.entries(businessObject ?? {})) {
    if (value !== undefined && value !== "") merged[key] = value;
  }
  return merged;
};

export const showMessage = (text, isError = false) => {
  const box = document.getElementById("message");
  box.textContent = text;
  box.className = `small mt-2 text-break ${isError ? "text-danger" : "text-success"}`;
};

// onRegister(businessObject) is called with the values typed into the form.
export const renderForm = (onRegister) => {
  const form = new window.ks.jsonToDom.form.class.Form({
    columns: formColumns,
    options: formOptions,
    actions: {
      onSubmit: async (businessObject) => {
        try {
          const created = await onRegister(readFormValues(businessObject));
          formElement()?.reset();
          showMessage(`Registered ${created.patientName} - appointment #${created.pk}`);
        } catch (error) { showMessage(error.message, true); }
      },
      onCancel: () => { formElement()?.reset(); showMessage("Form reset."); }
    }
  });
  form.render({ targetContainerId: "form-container", type: "simple" });

  const container = document.getElementById("form-container");
  const formEl = formElement();
  formEl?.addEventListener("submit", (e) => {
    e.preventDefault();
    container?.querySelector("#form-simple-submit-button-id")?.click();
  });

  const resetBtn = container?.querySelector("#form-simple-reset-button-id");
  if (resetBtn && !resetBtn.closest("form")) {
    resetBtn.addEventListener("click", () => {
      formElement()?.reset();
      showMessage("Form reset.");
    });
  }
};
