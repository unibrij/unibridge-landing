
// partner-portal/js/views/portalPilotAccessView.js

import {
  getApprovedPilotCorridors,
  getPilotEnvironment
} from "../integrationPortalState.js";

import {
  createPortalMetricSummaryView
} from "./portalMetricSummaryView.js";

export function createPortalPilotAccessView({
  shared
} = {}) {
  if (!shared) {
    throw new Error(
      "Shared portal view dependency is required."
    );
  }

  const {
    text,
    renderBadge,
    renderCard,
    renderPageHeader,
    renderEmptyState
  } = shared;

  const metricSummaryView =
    createPortalMetricSummaryView({
      shared,
      getApprovedPilotCorridors,
      getPilotEnvironment
    });

  function getPilotStatus(state) {
    return (
      getPilotEnvironment(state)?.status ||
      state.pilot_access?.status ||
      "pending"
    );
  }

  function getPilotLimits(state) {
    return (
      getPilotEnvironment(state)?.limits ||
      state.pilot_access?.limits ||
      state.application?.pilot_limits ||
      state.organization?.pilot_limits ||
      {}
    );
  }

  function getProductionLimits(state) {
    return (
      state.environments?.production?.limits ||
      state.application?.production_limits ||
      state.organization?.production_limits ||
      {}
    );
  }

  function getActiveKeyCount(state, environment) {
    if (!environment?.id) return 0;

    return (state.credentials || []).filter(
      credential =>
        credential?.environment_id === environment.id &&
        credential?.status === "active"
    ).length;
  }

  function renderSummary(state) {
    return metricSummaryView.renderEnvironmentMetrics(state);
  }

  function renderEnvironmentId(environment) {
    const id = environment?.id;

    return `
      <div class="portal-environment-id">
        <span>Environment ID</span>

        <div class="portal-environment-id-row">
          <code>${text(id || "Not available")}</code>

          ${id ? `
            <button
              type="button"
              class="portal-secondary-button"
              data-copy-environment-id="${text(id)}"
              aria-label="Copy environment ID"
            >
              Copy
            </button>
          ` : ""}
        </div>
      </div>
    `;
  }

  function renderLimitDetails(limits = {}) {
    const items = [
      ["Daily transactions", limits.daily_transactions],
      ["Monthly transactions", limits.monthly_transactions],
      ["Daily volume", limits.daily_volume],
      ["Monthly volume", limits.monthly_volume]
    ];

    return `
      <div class="portal-environment-limits-grid">
        ${items.map(([label, value]) => `
          <div class="portal-environment-limit">
            <span>${text(label)}</span>
            <strong>${text(value ?? "Not configured")}</strong>
          </div>
        `).join("")}
      </div>
    `;
  }

  function renderLimitPolicy() {
    return `
      <details class="portal-environment-disclosure">
        <summary>Limit &amp; API enforcement policy</summary>

        <p>
          API access remains subject to applicable environment
          permissions, approved corridors, and configured limits.
          Displayed limits do not override server-side policies.
        </p>
      </details>
    `;
  }

  function renderEnvironmentCard(state) {
    const environment = getPilotEnvironment(state);
    const keyCount = getActiveKeyCount(state, environment);

    return renderCard({
      title: "Pilot environment",
      description:
        "Integration testing within approved pilot access.",
      className: "pilot-environment-card",
      actions: renderBadge(getPilotStatus(state)),
      body: `
        ${renderEnvironmentId(environment)}

        <div class="portal-environment-section">
          <h3>Configured limits</h3>

          ${renderLimitDetails(getPilotLimits(state))}
        </div>

        ${renderLimitPolicy()}

        <div class="portal-form-actions">
          <a
            href="#corridors"
            class="portal-secondary-button"
          >
            View corridors
          </a>
        </div>

        <div class="portal-environment-footer">
          <p>
            ${text(keyCount)}
            active ${keyCount === 1 ? "key" : "keys"}
            issued for Pilot
          </p>

          <a
            href="#api-keys"
            class="portal-primary-button"
          >
            Manage API keys
          </a>
        </div>
      `
    });
  }

  function renderComplianceRequirements(state) {
    const questionnaireStatus =
      state.organization?.onboarding_profile?.status ||
      state.organization?.onboarding_status ||
      "not_started";

    const kybStatus =
      state.organization?.kyb_status ||
      state.kyb?.status ||
      "not_started";

    const goLiveStatus =
      state.go_live?.status ||
      state.production_access?.status ||
      "unknown";

    return `
      <div class="portal-environment-section">
        <h3>Compliance requirements</h3>

        <div class="portal-detail-list">
          <div>
            <span>Questionnaire</span>
            ${renderBadge(questionnaireStatus)}
          </div>

          <div>
            <span>KYB verification</span>
            ${renderBadge(kybStatus)}
          </div>

          <div>
            <span>Go-live review</span>
            ${renderBadge(goLiveStatus)}
          </div>
        </div>
      </div>
    `;
  }

  function renderProductionEnvironmentCard(state) {
    const environment = state.environments?.production;

    return renderCard({
      title: "Production environment",
      description:
        "Live execution subject to production approval.",
      className: "production-environment-card",
      actions: renderBadge(
        environment?.status || "not_enabled"
      ),
      body: `
        ${renderEnvironmentId(environment)}

        ${renderComplianceRequirements(state)}

        <details class="portal-environment-disclosure">
          <summary>Configured limits</summary>

          ${renderLimitDetails(getProductionLimits(state))}
        </details>

        <div class="portal-environment-footer">
          <p>
            Production access requires compliance and go-live approval.
          </p>

          <a
            href="#kyb"
            class="portal-secondary-button"
          >
            View compliance status
          </a>
        </div>
      `
    });
  }

  function renderCorridorName(corridor) {
    return text(
      corridor?.corridor ||
      corridor?.destination_country ||
      corridor?.receiver_country ||
      corridor?.country ||
      String(corridor)
    );
  }

  function renderCorridorsCard(state) {
    const corridors = getApprovedPilotCorridors(state);

    return renderCard({
      title: "Approved pilot corridors",
      description:
        "Only approved pilot corridors may be used with pilot API keys.",
      className: "pilot-corridors-card",
      body: `
        ${corridors.length
          ? `
            <div class="pilot-corridor-grid">
              ${corridors.map(corridor => `
                <div class="pilot-corridor-card">
                  <strong>${renderCorridorName(corridor)}</strong>
                  ${renderBadge("approved")}
                </div>
              `).join("")}
            </div>
          `
          : renderEmptyState({
            title: "No approved pilot corridors yet",
            description:
              "Requested corridors will appear here once approved."
          })
        }

        <div class="portal-form-actions">
          <a
            href="#corridors"
            class="portal-secondary-button"
          >
            View all corridors
          </a>
        </div>
      `
    });
  }

  function renderLimitsCard(state) {
    return renderCard({
      title: "Pilot limits",
      description:
        "Current limits configured for your pilot environment.",
      className: "pilot-limits-card",
      body: renderLimitDetails(getPilotLimits(state))
    });
  }

  function renderIssueKeyCard() {
    return renderCard({
      title: "API keys",
      description:
        "Manage credentials assigned to your integration environments.",
      className: "pilot-api-key-card",
      body: `
        <div class="portal-form-actions">
          <a
            href="#api-keys"
            class="portal-primary-button"
          >
            Manage API keys
          </a>
        </div>
      `
    });
  }

  function renderPilotAccess(state) {
    const header = renderPageHeader({
      eyebrow: "Infrastructure",
      title: "Environments",
      description:
        "Manage environment access, approved corridors, and transaction limits across Pilot and Production."
    });

    if (!state.application) {
      return `
        <div class="portal-pilot-page">
          ${header}

          ${renderEmptyState({
            title: "No application available",
            description:
              "Environments become available after an application has been created."
          })}
        </div>
      `;
    }

    return `
      <div class="portal-pilot-page">
        ${header}

        ${renderSummary(state)}

        <div class="portal-two-column-grid">
          ${renderEnvironmentCard(state)}
          ${renderProductionEnvironmentCard(state)}
        </div>
      </div>
    `;
  }

  return {
    renderPilotAccess,
    renderSummary,
    renderEnvironmentCard,
    renderCorridorsCard,
    renderLimitsCard,
    renderIssueKeyCard
  };
}
