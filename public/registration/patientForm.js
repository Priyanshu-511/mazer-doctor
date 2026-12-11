// [1] KeshavSoft json-to-dom-form v13: the registration form (name + mobile).
import formColumns from "./formColumns.json" with { type: "json" };
import formOptions from "./formOptions.json" with { type: "json" };

const formElement = () => document.querySelector("#form-container form");

export const showMessage = (text, isError = false) => {
  const box = document.getElementById("message");
  box.textContent = text;
  box.className = `small mt-2 ${isError ? "text-danger" : "text-success"}`;
};

// onRegister(businessObject) is called with the values typed into the form.
export const renderForm = (onRegister) => {
  const form = new window.ks.jsonToDom.form.class.Form({
    columns: formColumns,
    options: formOptions,
    actions: {
      onSubmit: async (businessObject) => {
        try {
          const created = await onRegister(businessObject);
          formElement()?.reset();
          showMessage(`Registered ${created.patientName} - appointment #${created.pk}`);
        } catch (error) { showMessage(error.message, true); }
      },
      onCancel: () => { formElement()?.reset(); showMessage("Form reset."); }
    }
  });
  form.render({ targetContainerId: "form-container", type: "simple" });
};
