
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
      "not_available"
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
          Start KYB
        </button>
      </div>
    `;
  }

  function renderKybSummary(state) {
    const status =
      getKybStatus(state);

    return renderCard({
      title: "Business verification (KYB)",
      description:
        "Verify your organization as part of the compliance and environment access requirements.",
      className: "kyb-summary-card",
      actions: renderBadge(status),
      body: `
        <div class="kyb-summary-grid">
          <div>
            <span class="portal-field-label">Provider</span>
            <strong>${text(getKybProvider(state))}</strong>
          </div>

          <div>
            <span class="portal-field-label">Reference</span>
            <strong>${text(getKybReference(state))}</strong>
          </div>

          <div>
            <span class="portal-field-label">Submitted</span>
            <strong>${text(getSubmittedAt(state) || "Not available")}</strong>
          </div>

          <div>
            <span class="portal-field-label">Reviewed</span>
            <strong>${text(getReviewedAt(state) || "Not available")}</strong>
          </div>
        </div>

        ${renderStartKybAction(state, status)}
      `
    });
  }

  function renderLegalRepresentativeCard() {
    return renderCard({
      title: "Legal representative verification (KYC)",
      description:
        "Identity verification of the authorized representative of your organization.",
      className: "kyb-reference-card",
      body: `
        ${renderEmptyState({
          title: "Verification status unavailable",
          description:
            "Legal representative verification details are not currently available in the partner portal."
        })}
      `
    });
  }

  function renderComplianceReviewCard() {
    return renderCard({
      title: "Compliance review",
      description:
        "Organization-level compliance assessment, separate from business verification.",
      className: "kyb-reference-card",
      body: `
        ${renderEmptyState({
          title: "Review status unavailable",
          description:
            "A separate compliance review status is not currently available in the partner portal."
        })}
      `
    });
  }

  function renderProductionApprovalCard(state) {
    const environment =
      state.environments?.production;

    return renderCard({
      title: "Production approval",
      description:
        "Production access is subject to separate compliance and go-live approval.",
      className: "kyb-reference-card",
      body: `
        <div class="portal-detail-list">
          <div>
            <span>Business verification</span>
            ${renderBadge(getKybStatus(state))}
          </div>

          <div>
            <span>Production environment</span>
            ${renderBadge(environment?.status || "unknown")}
          </div>
        </div>

        <p>
          KYB submission alone does not grant production access.
          Pilot access remains subject to its own eligibility,
          corridor approvals, and operational limits.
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
    const status =
      getKybStatus(state);

    const normalized =
      normalizeStatus(status);

    const approved =
      isApproved(status);

    const rejected =
      isRejected(status);

    const submitted =
      isSubmitted(status) ||
      Boolean(getSubmittedAt(state));

    const initialized =
      submitted ||
      rejected ||
      normalized === "pending" ||
      normalized === "initialized";

    return renderCard({
      title: "Business verification timeline",
      description:
        "Track the available KYB verification milestones.",
      className: "kyb-timeline-card",
      body: `
        <div class="portal-timeline">
          ${renderTimelineItem({
            title: "KYB initialized",
            description: initialized
              ? "The KYB process has been started."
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
            title: rejected
              ? "KYB rejected or failed"
              : "KYB approved",
            description: rejected
              ? "Business verification was rejected or failed."
              : approved
                ? "Business verification has been approved."
                : "Business verification approval has not been confirmed.",
            status: rejected
              ? "failed"
              : approved
                ? "completed"
                : "locked",
            meta: getReviewedAt(state)
          })}
        </div>
      `
    });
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
            <strong>${text(getKybReference(state))}</strong>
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
            "Review business verification, representative verification, compliance review, and production access requirements."
        })}

        <div class="kyb-top-grid">
          ${renderKybSummary(state)}
          ${renderLegalRepresentativeCard()}
        </div>

        <div class="portal-two-column-grid">
          ${renderComplianceReviewCard()}
          ${renderProductionApprovalCard(state)}
        </div>

        ${renderKybTimeline(state)}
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
