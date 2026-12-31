// partner-portal/js/portalApiKeyControls.js

import { normalizeString } from "./portalUtils.js";

import {
  PORTAL_ACTION,
  canRenameApiCredential,
  canRotateApiCredential,
  canRevokeApiCredential
} from "./integrationPortalState.js?v=10";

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

  bindAll("#issue-pilot-credential", () => {
    if (!can(PORTAL_ACTION.issue_pilot_credential)) return;

    const name = normalizeString(
      root.querySelector("#api-key-name")?.value
    );

    actions.issuePilotCredential({ name });
  });

  bindAll("[data-api-key-environment]", button => {
    const state = getState();
    const type = button.dataset.apiKeyEnvironment;

    if (
      state.loading ||
      !["pilot", "production"].includes(type) ||
      type === state.selected_environment_type
    ) return;

    dispatch({
      type: "select_environment",
      environment_type: type
    });
  });

  bindAll("[data-credential-action]", button => {
    const state = getState();
    const id = button.dataset.credentialId;

    if (
      !id ||
      state.loading ||
      state.one_time_secret ||
      !session.hasPortalSession()
    ) return;

    switch (button.dataset.credentialAction) {
      case "rename": {
        if (!canRenameApiCredential(state, id)) return;

        const credential = state.credentials.find(item => item.id === id);
        const name = normalizeString(window.prompt(
          "Enter a new API key name:",
          credential?.name || ""
        ));

        if (!name || name.length > 80 || name === credential?.name) return;

        actions.renameCredential(id, name);
        break;
      }

      case "rotate":
        if (
          canRotateApiCredential(state, id) &&
          window.confirm(
            "Rotate this API key? The existing key will stop working. " +
            "Update your integration with the new key."
          )
        ) actions.rotateCredential(id);
        break;

      case "revoke":
        if (
          canRevokeApiCredential(state, id) &&
          window.confirm(
            "Revoke this API key permanently? " +
            "Integrations using this key will stop working."
          )
        ) actions.revokeCredential(id);
        break;
    }
  });
}
