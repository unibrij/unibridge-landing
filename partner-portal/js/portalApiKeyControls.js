// partner-portal/js/portalApiKeyControls.js

import { normalizeString } from "./portalUtils.js";

import {
  PORTAL_ACTION,
  canRenameApiCredential,
  canRotateApiCredential,
  canRevokeApiCredential
} from "./integrationPortalState.js?v=10";

const DIALOG_CONFIG = {
  create: {
    title: "Create API key",
    description: "Create a new API key for your pilot integration.",
    confirm: "Create API key",
    nameField: true
  },

  rename: {
    title: "Rename API key",
    description: "Choose a new name to identify this API key.",
    confirm: "Save changes",
    nameField: true
  },

  rotate: {
    title: "Rotate API key",
    description: "Replace this API key with a new credential.",
    warning:
      "The existing key will stop working. Update your integration with the new secret.",
    confirm: "Rotate API key"
  },

  revoke: {
    title: "Revoke API key",
    description: "Permanently disable this API key.",
    warning:
      "Integrations using this key will stop working. This action cannot be undone.",
    confirm: "Revoke API key"
  }
};

export function bindPortalApiKeyControls({
  root,
  getState,
  actions,
  can,
  dispatch,
  session
}) {
  function bindAll(selector, handler) {
    root.querySelectorAll(selector).forEach(button => {
      button.addEventListener("click", () => handler(button));
    });
  }

  bindAll("[data-api-key-environment]", button => {
    const state = getState();
    const type = button.dataset.apiKeyEnvironment;

    if (
      state.loading ||
      state.one_time_secret ||
      !["pilot", "production"].includes(type) ||
      type === state.selected_environment_type
    ) return;

    dispatch({
      type: "select_environment",
      environment_type: type
    });
  });

  const dialog = root.querySelector("#api-key-dialog");

  if (!dialog) return;

  const find = id => dialog.querySelector(`#${id}`);

  const form = find("api-key-dialog-form");
  const title = find("api-key-dialog-title");
  const description = find("api-key-dialog-description");
  const nameField = find("api-key-dialog-name-field");
  const nameInput = find("api-key-name");
  const warning = find("api-key-dialog-warning");
  const confirm = find("api-key-dialog-confirm");
  const cancel = find("api-key-dialog-cancel");

  let pending = null;

  function getCredential(id) {
    return getState().credentials.find(item => item.id === id);
  }

  function isAllowed(type, id) {
    const state = getState();

    if (
      state.loading ||
      state.one_time_secret ||
      !session.hasPortalSession()
    ) return false;

    switch (type) {
      case "create":
        return (
          state.selected_environment_type === "pilot" &&
          can(PORTAL_ACTION.issue_pilot_credential)
        );

      case "rename":
        return (
          can(PORTAL_ACTION.rename_credential) &&
          canRenameApiCredential(state, id)
        );

      case "rotate":
        return (
          can(PORTAL_ACTION.rotate_credential) &&
          canRotateApiCredential(state, id)
        );

      case "revoke":
        return (
          can(PORTAL_ACTION.revoke_credential) &&
          canRevokeApiCredential(state, id)
        );

      default:
        return false;
    }
  }

  function openDialog(type, id = "") {
    if (!isAllowed(type, id) || dialog.open) return;

    const config = DIALOG_CONFIG[type];
    const credential = getCredential(id);

    pending = { type, id };

    dialog.dataset.action = type;

    title.textContent = config.title;

    description.textContent = credential
      ? `${config.description} Key: ${
          credential.name ||
          credential.key_prefix ||
          "Unnamed API key"
        }`
      : config.description;

    nameField.hidden = !config.nameField;
    nameInput.disabled = !config.nameField;
    nameInput.required = type === "rename";

    nameInput.value =
      type === "rename" ? credential?.name || "" : "";

    nameInput.setCustomValidity("");

    warning.hidden = !config.warning;
    warning.textContent = config.warning || "";

    confirm.textContent = config.confirm;
    confirm.disabled = false;

    dialog.showModal();

    if (config.nameField) {
      nameInput.focus();
    } else {
      cancel.focus();
    }
  }

  bindAll("#issue-pilot-credential", () => {
    openDialog("create");
  });

  bindAll("[data-credential-action]", button => {
    openDialog(
      button.dataset.credentialAction,
      button.dataset.credentialId
    );
  });

  cancel.addEventListener("click", () => {
    dialog.close();
  });

  dialog.addEventListener("close", () => {
    pending = null;
    form.reset();
    nameInput.setCustomValidity("");
  });

  nameInput.addEventListener("input", () => {
    nameInput.setCustomValidity("");
  });

  form.addEventListener("submit", event => {
    event.preventDefault();

    if (!pending) return;

    const { type, id } = pending;

    if (!isAllowed(type, id)) {
      dialog.close();
      return;
    }

    const name = normalizeString(nameInput.value);

    if (type === "create" || type === "rename") {
      if (
        name.length > 80 ||
        /[\x00-\x1f\x7f]/.test(name)
      ) {
        nameInput.setCustomValidity(
          "Enter a valid name of up to 80 characters."
        );
        nameInput.reportValidity();
        return;
      }

      if (type === "rename" && !name) {
        nameInput.setCustomValidity("Enter a key name.");
        nameInput.reportValidity();
        return;
      }

      if (
        type === "rename" &&
        name === getCredential(id)?.name
      ) {
        dialog.close();
        return;
      }
    }

    confirm.disabled = true;
    pending = null;
    dialog.close();

    switch (type) {
      case "create":
        actions.issuePilotCredential({ name });
        break;

      case "rename":
        actions.renameCredential(id, name);
        break;

      case "rotate":
        actions.rotateCredential(id);
        break;

      case "revoke":
        actions.revokeCredential(id);
        break;
    }
  });
}
