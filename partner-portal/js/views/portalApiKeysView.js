// partner-portal/js/views/portalApiKeysView.js

import {
  getApiCredentialsForEnvironment,
  getApiKeyCapacity,
  canRenameApiCredential,
  canRotateApiCredential,
  canRevokeApiCredential,
  PORTAL_ACTION
} from "../integrationPortalState.js";

export function createPortalApiKeysView({
  shared,
  can
} = {}) {
  if (!shared) {
    throw new Error(
      "Shared portal view dependency is required."
    );
  }

  if (typeof can !== "function") {
    throw new Error(
      "Permission checker dependency is required."
    );
  }

  const {
    text,
    renderBadge,
    renderCard,
    renderPageHeader,
    renderEmptyState,
    renderTable
  } = shared;

  function getEnvironmentType(state) {
    return state.selected_environment_type === "production"
      ? "production"
      : "pilot";
  }

  function formatDate(value) {
    if (!value) {
      return "Not available";
    }

    const date = new Date(value);

    return Number.isNaN(date.getTime())
      ? "Not available"
      : date.toISOString().slice(0, 10);
  }

  function renderSummary(state) {
    const environment = getEnvironmentType(state);
    const capacity = getApiKeyCapacity(state, environment);

    return `
      <div class="api-key-summary">
        ${renderCard({
          title: "Active API keys",
          body: `
            <strong class="api-key-metric">
              ${capacity.available
                ? `${capacity.active} / ${capacity.maximum}`
                : "Not available"}
            </strong>
          `
        })}

        ${renderCard({
          title: "Remaining capacity",
          body: `
            <strong class="api-key-metric">
              ${capacity.available
                ? capacity.remaining
                : "Not available"}
            </strong>
          `
        })}

        ${renderCard({
          title: "Environment scope",
          body: `
            <strong class="api-key-metric">
              ${environment === "pilot" ? "Pilot" : "Production"}
            </strong>
          `
        })}
      </div>
    `;
  }

  function renderEnvironmentSelector(state) {
    const selected = getEnvironmentType(state);

    return `
      <div class="api-key-environment-selector"
           role="group"
           aria-label="API key environment">

        ${["pilot", "production"].map(type => `
          <button
            type="button"
            class="portal-secondary-button"
            data-api-key-environment="${type}"
            aria-pressed="${selected === type}"
            ${state.loading || state.one_time_secret
              ? "disabled"
              : ""}
          >
            ${type === "pilot" ? "Pilot" : "Production"}
          </button>
        `).join("")}

      </div>
    `;
  }

  function renderActions(state) {
    if (getEnvironmentType(state) !== "pilot") {
      return `
        <p class="api-key-action-note">
          Production key creation requires production approval
          and an authorized issuance workflow.
        </p>
      `;
    }

    const capacity = getApiKeyCapacity(state, "pilot");

    const disabled =
      state.loading ||
      state.one_time_secret ||
      capacity.at_capacity ||
      !can(PORTAL_ACTION.issue_pilot_credential);

    return `
      <div class="api-key-create">
        <button
          id="issue-pilot-credential"
          class="portal-primary-button"
          type="button"
          ${disabled ? "disabled" : ""}
        >
          + Create API key
        </button>

        ${capacity.at_capacity ? `
          <p class="api-key-action-note">
            Maximum active keys reached.
            Revoke an existing key to create another.
          </p>
        ` : ""}
      </div>
    `;
  }

  function renderCredentialActions(state, credential) {
    const actions = [
      {
        type: "rename",
        label: "Rename",
        allowed:
          can(PORTAL_ACTION.rename_credential) &&
          canRenameApiCredential(state, credential.id)
      },
      {
        type: "rotate",
        label: "Rotate",
        allowed:
          can(PORTAL_ACTION.rotate_credential) &&
          canRotateApiCredential(state, credential.id)
      },
      {
        type: "revoke",
        label: "Revoke",
        allowed:
          can(PORTAL_ACTION.revoke_credential) &&
          canRevokeApiCredential(state, credential.id)
      }
    ].filter(action => action.allowed);

    if (!actions.length) {
      return text("—");
    }

    return `
      <div class="api-key-row-actions">
        ${actions.map(action => `
          <button
            type="button"
            class="portal-secondary-button api-key-action-${action.type}"
            data-credential-action="${action.type}"
            data-credential-id="${text(credential.id)}"
          >
            ${action.label}
          </button>
        `).join("")}
      </div>
    `;
  }

  function renderCredentialTable(state) {
    const environment = getEnvironmentType(state);

    const credentials =
      getApiCredentialsForEnvironment(state, environment);

    const rows = credentials.map(credential => [
      `
        <div class="api-key-identity">
          <strong>
            ${text(credential.name || "Unnamed API key")}
          </strong>

          <code>
            ${text(credential.key_prefix || "Not available")}
          </code>
        </div>
      `,

      text(environment === "pilot" ? "Pilot" : "Production"),

      renderBadge(
        credential.status || "unknown",
        credential.status === "compromised"
          ? { tone: "danger" }
          : credential.status === "rotating"
            ? { tone: "warning" }
            : {}
      ),

      text(formatDate(
        credential.created_at || credential.issued_at
      )),

      renderCredentialActions(state, credential)
    ]);

    return renderCard({
      title: "API keys",
      description:
        "Manage active credentials and review credential history.",
      className: "api-key-table-card",
      body: `
        ${renderEnvironmentSelector(state)}
        ${renderActions(state)}

        ${renderTable({
          columns: [
            "Name / Key prefix",
            "Environment",
            "Status",
            "Created (UTC)",
            "Actions"
          ],
          rows,
          emptyTitle: "No API keys",
          emptyDescription:
            environment === "pilot"
              ? "Create a pilot API key when onboarding requirements are complete."
              : "No production API keys have been issued."
        })}
      `
    });
  }

  function renderCredentialDialog() {
    return `
      <dialog
        id="api-key-dialog"
        class="api-key-dialog"
        aria-labelledby="api-key-dialog-title"
        aria-describedby="api-key-dialog-description"
      >
        <form id="api-key-dialog-form">
          <h2 id="api-key-dialog-title">
            Manage API key
          </h2>

          <p id="api-key-dialog-description"></p>

          <div id="api-key-dialog-name-field" hidden>
            <label for="api-key-name">
              Key name
            </label>

            <input
              id="api-key-name"
              type="text"
              maxlength="80"
              placeholder="e.g. Main integration"
            />
          </div>

          <div
            id="api-key-dialog-warning"
            class="api-key-dialog-warning"
            hidden
          ></div>

          <div class="api-key-dialog-actions">
            <button
              id="api-key-dialog-cancel"
              class="portal-secondary-button"
              type="button"
            >
              Cancel
            </button>

            <button
              id="api-key-dialog-confirm"
              class="portal-primary-button"
              type="submit"
            >
              Confirm
            </button>
          </div>
        </form>
      </dialog>
    `;
  }

  function renderSecurityCard() {
    return `
      <details class="api-key-security-card">
        <summary>API key security</summary>

        <div class="portal-detail-list">
          <div>
            <span>Secrets</span>
            <strong>
              Displayed only once after creation or rotation.
            </strong>
          </div>

          <div>
            <span>Rotation</span>
            <strong>
              Replaces the existing key with a new credential.
            </strong>
          </div>

          <div>
            <span>Revocation</span>
            <strong>
              Permanently disables the selected key.
            </strong>
          </div>

          <div>
            <span>Capacity</span>
            <strong>
              Only active API keys count toward the limit.
            </strong>
          </div>
        </div>
      </details>
    `;
  }

  function renderApiKeys(state) {
    if (!state.application) {
      return `
        <div class="portal-api-keys-page">
          ${renderPageHeader({
            eyebrow: "Developer",
            title: "API Keys",
            description:
              "Create an application before managing API credentials."
          })}

          ${renderEmptyState({
            title: "No application available",
            description:
              "API keys become available after an application has been created."
          })}
        </div>
      `;
    }

    return `
      <div class="portal-api-keys-page">
        ${renderPageHeader({
          eyebrow: "Developer",
          title: "API Keys",
          description:
            "Create and manage credentials for your integration."
        })}

        ${renderSummary(state)}
        ${renderCredentialTable(state)}
        ${renderSecurityCard()}
        ${renderCredentialDialog()}
      </div>
    `;
  }

  return {
    renderApiKeys,
    renderSummary,
    renderActions,
    renderCredentialTable,
    renderSecurityCard
  };
}
