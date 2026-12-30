
// partner-portal/js/views/portalCorridorsView.js

import {
  getApprovedPilotCorridors,
  getPilotEnvironment
} from "../integrationPortalState.js";

import {
  createPortalMetricSummaryView
} from "./portalMetricSummaryView.js";

export function createPortalCorridorsView({
  shared
} = {}) {
  if (!shared) {
    throw new Error(
      "Shared portal view dependency is required."
    );
  }

  const {
    text,
    humanize,
    renderBadge,
    renderCard,
    renderPageHeader,
    renderEmptyState,
    renderTable
  } = shared;

  const metricSummaryView =
    createPortalMetricSummaryView({
      shared,
      getApprovedPilotCorridors,
      getPilotEnvironment
    });

  function getRequestedCorridors(state) {
    return Array.isArray(state.organization?.requested_corridors)
      ? state.organization.requested_corridors
      : [];
  }

  function normalizeCorridorName(corridor) {
    return String(
      corridor?.corridor ||
      corridor?.destination_country ||
      corridor?.receiver_country ||
      corridor?.country ||
      corridor?.id ||
      corridor ||
      ""
    ).trim().toUpperCase();
  }

  function getCorridorStatus(state, corridor) {
    const corridorName =
      normalizeCorridorName(corridor);

    return (
      state.organization?.corridor_approvals?.[corridorName] ||
      "requested"
    );
  }

  function getPilotApproval(state, corridor) {
    const status =
      getCorridorStatus(state, corridor);

    if (
      status === "approved_for_pilot" ||
      status === "approved_for_production"
    ) {
      return "approved";
    }

    return status;
  }

  function getProductionApproval(state, corridor) {
    const status =
      getCorridorStatus(state, corridor);

    if (status === "approved_for_production") {
      return "approved";
    }

    if (status === "approved_for_pilot") {
      return "not_approved";
    }

    return status;
  }

  function renderCorridorSummary(state) {
    return metricSummaryView.renderCorridorMetrics(state);
  }

  function renderApprovedCorridors(state) {
    const corridors =
      getApprovedPilotCorridors(state);

    return renderCard({
      title: "Approved pilot corridors",
      description:
        "Corridors approved for Pilot, subject to environment permissions and operational limits.",
      className: "corridors-approved-card",
      body: corridors.length
        ? `
          <div class="corridors-grid">
            ${corridors.map(corridor => `
              <div class="corridor-card">
                <div>
                  <strong>${text(normalizeCorridorName(corridor))}</strong>
                  <p>${text(humanize(getCorridorStatus(state, corridor)))}</p>
                </div>
                ${renderBadge("approved")}
              </div>
            `).join("")}
          </div>
        `
        : renderEmptyState({
          title: "No approved corridors",
          description:
            "Approved pilot corridors will appear here after UniBridge review."
        })
    });
  }

  function renderRequestedCorridors(state) {
    const requested =
      getRequestedCorridors(state);

    const rows =
      requested.map(corridor => [
        text(normalizeCorridorName(corridor)),
        renderBadge(getPilotApproval(state, corridor)),
        renderBadge(getProductionApproval(state, corridor))
      ]);

    return renderCard({
      title: "Requested corridors",
      description:
        "Corridors submitted during onboarding and their current approval status by environment.",
      className: "corridors-requested-card",
      body: renderTable({
        columns: ["Corridor", "Pilot", "Production"],
        rows,
        emptyTitle: "No requested corridors",
        emptyDescription:
          "Requested corridors will appear after the onboarding questionnaire is submitted."
      })
    });
  }

  function renderCorridorGuidance() {
    return renderCard({
      title: "Access policy",
      description:
        "Corridor approval and environment access are separate requirements.",
      className: "corridors-guidance-card",
      body: `
        <div class="portal-detail-list">
          <div>
            <span>Pilot</span>
            <strong>Requires pilot eligibility and corridor approval.</strong>
          </div>

          <div>
            <span>Production</span>
            <strong>Requires production access and production corridor approval.</strong>
          </div>
        </div>

        <div class="portal-form-actions">
          <a
            href="#environments"
            class="portal-secondary-button"
          >
            View environments
          </a>
        </div>
      `
    });
  }

  function renderCorridors(state) {
    if (!state.organization) {
      return `
        <div class="portal-corridors-page">
          ${renderPageHeader({
            eyebrow: "Infrastructure",
            title: "Corridors",
            description:
              "Create or continue an organization before viewing corridor access."
          })}

          ${renderEmptyState({
            title: "No organization selected",
            description:
              "Corridor access becomes available after the partner organization is created or loaded."
          })}
        </div>
      `;
    }

    return `
      <div class="portal-corridors-page">
        ${renderPageHeader({
          eyebrow: "Infrastructure",
          title: "Corridors",
          description:
            "Review your requested markets and corridor approvals across Pilot and Production."
        })}

        ${renderCorridorSummary(state)}

        <div class="portal-two-column-grid">
          ${renderApprovedCorridors(state)}
          ${renderCorridorGuidance()}
        </div>

        ${renderRequestedCorridors(state)}
      </div>
    `;
  }

  return {
    renderCorridors,
    renderCorridorSummary,
    renderApprovedCorridors,
    renderRequestedCorridors,
    renderCorridorGuidance
  };
}
