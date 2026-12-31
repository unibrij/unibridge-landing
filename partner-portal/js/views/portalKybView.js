// partner-portal/js/views/portalKybView.js

import {
  PORTAL_ACTION
} from "../integrationPortalState.js";

export function createPortalKybView({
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
    humanize,
    renderBadge,
    renderCard,
    renderPageHeader,
    renderTimelineItem,
    renderEmptyState
  } = shared;

  function getKybStatus(state) {
    return (
      state.organization?.kyb_status ||
      state.kyb?.status ||
      "not_started"
    );
  }

  function getKybReference(state) {
    return (
      state.kyb?.reference ||
      state.kyb?.reference_id ||
      state.kyb?.id ||
      state.organization?.kyb_reference ||
      ""
    );
  }

  function getKybProvider(state) {
    return (
      state.kyb?.provider ||
      state.organization?.kyb_provider ||
      "Didit"
    );
  }

  function getSubmittedAt(state) {
    return (
      state.kyb?.submitted_at ||
      state.organization?.kyb_submitted_at ||
      ""
    );
  }

  function getReviewedAt(state) {
    return (
      state.kyb?.approved_at ||
      state.kyb?.rejected_at ||
      state.kyb?.reviewed_at ||
      state.organization?.kyb_reviewed_at ||
      ""
    );
  }

  function getPilotStatus(state) {
    return (
      state.environments?.pilot?.status ||
      "unknown"
    );
  }

  function getProductionStatus(state) {
    return (
      state.environments?.production?.status ||
      "unknown"
    );
  }

  function normalizeStatus(status) {
    return String(status || "")
      .trim()
      .toLowerCase();
  }

  function isSubmitted(status) {
    return [
      "submitted",
      "in_review",
      "approved",
      "rejected",
      "passed"
    ].includes(normalizeStatus(status));
  }

  function isApproved(status) {
    return [
      "approved",
      "passed"
    ].includes(normalizeStatus(status));
  }

  function isRejected(status) {
    return [
      "rejected",
      "failed"
    ].includes(normalizeStatus(status));
  }

  function canStartKyb(status) {
    return [
      "",
      "not_started",
      "required",
      "expired"
    ].includes(normalizeStatus(status));
  }

  function renderStartKybAction(state, status) {
    if (!canStartKyb(status)) {
      return "";
    }

    const disabled =
      state.loading ||
      !can(PORTAL_ACTION.start_didit_kyb);

    return `
      <div class="portal-form-actions">
        <button
          id="start-didit-kyb"
          class="portal-primary-button"
          type="button"
          ${disabled ? "disabled" : ""}
        >
          Start verification
        </button>
      </div>
    `;
  }

  function renderComplianceSummary(state) {
    const items = [
      {
        title: "Business verification",
        status: getKybStatus(state)
      },
      {
        title: "Pilot access",
        status: getPilotStatus(state)
      },
      {
        title: "Production access",
        status: getProductionStatus(state)
      }
    ];

    return `
      <div class="compliance-summary">
        ${items.map(item => renderCard({
          title: item.title,
          body: renderBadge(item.status)
        })).join("")}
      </div>
    `;
  }

  function renderVerificationScope() {
    const items = [
      {
        title: "Company registry",
        description:
          "Company registration and corporate information."
      },
      {
        title: "AML screening",
        description:
          "Sanctions, politically exposed persons and adverse media screening."
      },
      {
        title: "Company documents",
        description:
          "Supporting corporate documentation."
      },
      {
        title: "Key people",
        description:
          "Verification of owners and legal representatives within the business verification workflow."
      }
    ];

    return `
      <div class="compliance-scope">
        <h3>Verification scope</h3>

        <div class="compliance-scope-grid">
          ${items.map(item => `
            <div class="compliance-scope-item">
              <strong>${text(item.title)}</strong>
              <p>${text(item.description)}</p>
            </div>
          `).join("")}
        </div>

        <p class="compliance-note">
          Individual verification results are not
          currently displayed in the partner portal.
        </p>
      </div>
    `;
  }

  function renderKybSummary(state) {
    const status = getKybStatus(state);

    const details = [
      {
        label: "Provider",
        value: getKybProvider(state)
      },
      {
        label: "Reference",
        value: getKybReference(state)
      },
      {
        label: "Submitted",
        value: getSubmittedAt(state)
      },
      {
        label: "Reviewed",
        value: getReviewedAt(state)
      }
    ].filter(item => {
      const value = normalizeStatus(item.value);

      return value &&
        value !== "not_available" &&
        value !== "not available";
    });

    return renderCard({
      title: "Business verification (KYB)",
      description:
        "A unified verification workflow covering your organization and its key people.",
      className: "kyb-summary-card",
      actions: renderBadge(status),
      body: `
        <div class="kyb-summary-grid">
          ${details.map(item => `
            <div>
              <span class="portal-field-label">
                ${text(item.label)}
              </span>

              <strong>${text(item.value)}</strong>
            </div>
          `).join("")}
        </div>

        ${renderVerificationScope()}
        ${renderStartKybAction(state, status)}
        ${renderKybTimeline(state)}
      `
    });
  }

  function renderProductionApprovalCard(state) {
    return renderCard({
      title: "Production approval",
      description:
        "Production access requires separate compliance and go-live approval.",
      className: "kyb-reference-card",
      actions: renderBadge(getProductionStatus(state)),
      body: `
        <div class="portal-detail-list">
          <div>
            <span>Provider verification</span>
            ${renderBadge(getKybStatus(state))}
          </div>

          <div>
            <span>Internal compliance review</span>
            <strong>Not available</strong>
          </div>

          <div>
            <span>Production environment</span>
            ${renderBadge(getProductionStatus(state))}
          </div>
        </div>

        <p class="compliance-note">
          Business verification submission enables
          eligible partners to begin pilot testing,
          subject to corridor approvals and
          operational limits.
        </p>

        <p class="compliance-note">
          Pilot access does not constitute
          production authorization.
        </p>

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

  function renderKybTimeline(state) {
    const status = getKybStatus(state);
    const normalized = normalizeStatus(status);

    const approved = isApproved(status);
    const rejected = isRejected(status);

    const submitted =
      isSubmitted(status) ||
      Boolean(getSubmittedAt(state));

    const initialized =
      submitted ||
      rejected ||
      normalized === "pending" ||
      normalized === "initialized";

    return `
      <div class="compliance-timeline">
        <h3>Verification timeline</h3>

        <div class="portal-timeline">
          ${renderTimelineItem({
            title: "KYB initialized",
            description: initialized
              ? "The verification process has been started."
              : "Start business verification to continue.",
            status: initialized
              ? "completed"
              : "current"
          })}

          ${renderTimelineItem({
            title: "KYB submitted",
            description: submitted
              ? "Business verification details have been submitted."
              : "Submission has not been confirmed.",
            status: submitted
              ? "completed"
              : initialized
                ? "current"
                : "locked",
            meta: getSubmittedAt(state)
          })}

          ${renderTimelineItem({
            title: "Provider review",
            description:
              `Current KYB status: ${humanize(status)}.`,
            status: approved || rejected
              ? "completed"
              : normalized === "in_review"
                ? "current"
                : submitted
                  ? "pending"
                  : "locked"
          })}

          ${renderTimelineItem({
            title: "Provider outcome",
            description: rejected
              ? "Business verification was rejected or failed."
              : approved
                ? "Business verification has been approved."
                : "A final verification outcome has not been confirmed.",
            status: rejected
              ? "failed"
              : approved
                ? "completed"
                : "locked",
            meta: getReviewedAt(state)
          })}
        </div>
      </div>
    `;
  }

  function renderKybReferenceCard(state) {
    return renderCard({
      title: "Reference details",
      description:
        "Use these details when contacting support about KYB review.",
      className: "kyb-reference-card",
      body: `
        <div class="portal-detail-list">
          <div>
            <span>Organization</span>
            <strong>
              ${text(state.organization?.name || state.organization?.id || "Not available")}
            </strong>
          </div>

          <div>
            <span>Provider</span>
            <strong>${text(getKybProvider(state))}</strong>
          </div>

          <div>
            <span>Reference</span>
            <strong>
              ${text(getKybReference(state) || "Not available")}
            </strong>
          </div>

          <div>
            <span>Status</span>
            ${renderBadge(getKybStatus(state))}
          </div>
        </div>
      `
    });
  }

  function renderKyb(state) {
    if (!state.organization) {
      return `
        <div class="portal-kyb-page">
          ${renderPageHeader({
            eyebrow: "Workspace",
            title: "Compliance",
            description:
              "Manage organization verification and compliance requirements."
          })}

          ${renderEmptyState({
            title: "No organization selected",
            description:
              "Compliance becomes available after the partner organization is created or loaded."
          })}
        </div>
      `;
    }

    return `
      <div class="portal-kyb-page">
        ${renderPageHeader({
          eyebrow: "Workspace",
          title: "Compliance",
          description:
            "Manage business verification, compliance requirements, and environment access."
        })}

        ${renderComplianceSummary(state)}

        <div class="compliance-main-grid">
          ${renderKybSummary(state)}
          ${renderProductionApprovalCard(state)}
        </div>
      </div>
    `;
  }

  return {
    renderKyb,
    renderKybSummary,
    renderKybTimeline,
    renderKybReferenceCard
  };
}
