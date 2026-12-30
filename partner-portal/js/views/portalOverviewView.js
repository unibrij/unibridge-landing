
// partner-portal/js/views/portalOverviewView.js

import {
  PORTAL_STEP,
  getApprovedPilotCorridors,
  getPortalStep,
  getPilotEnvironment
} from "../integrationPortalState.js";

import {
  createPortalMetricSummaryView
} from "./portalMetricSummaryView.js";

export function createPortalOverviewView({
  shared
} = {}) {
  if (!shared) {
    throw new Error(
      "Shared portal view dependency is required."
    );
  }

  const {
    text,
    classToken,
    humanize,
    displayStatus,
    renderBadge,
    renderCard,
    renderPageHeader,
    renderTimelineItem,
    renderTable,
    getOrganizationName
  } = shared;

  const metricSummaryView =
    createPortalMetricSummaryView({
      shared,
      getApprovedPilotCorridors,
      getPilotEnvironment
    });

  const JOURNEY_STEPS = [
    ["questionnaire", "Questionnaire"],
    ["kyb", "KYB"],
    ["pilot", "Pilot Access"],
    ["api_keys", "API Keys"],
    ["production", "Production"]
  ];

  /* --------------------------------------------------
     State helpers
  -------------------------------------------------- */

  function hasRecordId(record) {
    return Boolean(
      String(record?.id || "").trim()
    );
  }

  function getKybStatus(state) {
    return (
      state.organization?.kyb_status ||
      state.kyb?.status ||
      "not_started"
    );
  }

  function getCredentialCount(state) {
    return Array.isArray(state.credentials)
      ? state.credentials.filter(Boolean).length
      : 0;
  }

  /* --------------------------------------------------
     Journey presentation

     The operational state remains authoritative.
     Production is not inferred from credential count.
  -------------------------------------------------- */

  function getCurrentJourneyIndex(step) {
    switch (step) {
      case PORTAL_STEP.organization:
      case PORTAL_STEP.application:
      case PORTAL_STEP.questionnaire:
        return 0;

      case PORTAL_STEP.kyb:
        return 1;

      case PORTAL_STEP.pilot_access:
      case PORTAL_STEP.approved_corridors:
        return 2;

      case PORTAL_STEP.api_keys:
        return 3;

      default:
        return 0;
    }
  }

  function getStepState(index, currentIndex) {
    if (index < currentIndex) {
      return "completed";
    }

    if (index === currentIndex) {
      return "current";
    }

    return "locked";
  }

  function getJourneyPresentation(state) {
    const step =
      getPortalStep(state);

    const currentIndex =
      getCurrentJourneyIndex(step);

    return {
      step,
      currentIndex,

      currentLabel:
        JOURNEY_STEPS[currentIndex][1],

      nextLabel:
        JOURNEY_STEPS[currentIndex + 1]?.[1] ||
        null,

      totalSteps:
        JOURNEY_STEPS.length,

      hasCredentials:
        getCredentialCount(state) > 0
    };
  }

  /* --------------------------------------------------
     Current action
  -------------------------------------------------- */

  function getCurrentStepCopy(journey) {
    switch (journey.step) {
      case PORTAL_STEP.organization:
        return {
          title: "Create your organization",
          description:
            "Create your partner organization or continue with an existing organization to begin onboarding.",
          cta: "Open onboarding",
          href: "#onboarding",
          section: "onboarding"
        };

      case PORTAL_STEP.application:
        return {
          title: "Create your application",
          description:
            "Register your application to continue your partner onboarding.",
          cta: "Continue onboarding",
          href: "#onboarding",
          section: "onboarding"
        };

      case PORTAL_STEP.questionnaire:
        return {
          title: "Complete onboarding",
          description:
            "Submit your onboarding questionnaire so UniBridge can review your use case and requested corridors.",
          cta: "Open onboarding",
          href: "#onboarding",
          section: "onboarding"
        };

      case PORTAL_STEP.kyb:
        return {
          title: "KYB review",
          description:
            "Complete your business verification and follow its review status to continue toward pilot access.",
          cta: "Open KYB",
          href: "#kyb",
          section: "kyb"
        };

      case PORTAL_STEP.pilot_access:
        return {
          title: "Pilot access review",
          description:
            "Follow the review of your pilot access, requested corridors, and operational limits.",
          cta: "View pilot access",
          href: "#pilot",
          section: "pilot"
        };

      case PORTAL_STEP.approved_corridors:
        return {
          title: "Review approved corridors",
          description:
            "Review corridor availability and approval status before continuing with your pilot integration.",
          cta: "View corridors",
          href: "#corridors",
          section: "corridors"
        };

      case PORTAL_STEP.api_keys:
        if (journey.hasCredentials) {
          return {
            title: "Continue your pilot integration",
            description:
              "Review your existing API credentials and continue integration testing. Production access is reviewed separately.",
            cta: "Manage API keys",
            href: "#api-keys",
            section: "api-keys"
          };
        }

        return {
          title: "Issue pilot API key",
          description:
            "Create a pilot key once pilot access and corridors are approved.",
          cta: "Go to API keys",
          href: "#api-keys",
          section: "api-keys"
        };

      default:
        return {
          title: "Complete onboarding",
          description:
            "Review your partner onboarding and integration requirements.",
          cta: "Open onboarding",
          href: "#onboarding",
          section: "onboarding"
        };
    }
  }

  /* --------------------------------------------------
     Desktop integration progress
  -------------------------------------------------- */

  function renderDesktopStepper(journey) {
    return `
      <section
        class="overview-stepper overview-progress-stepper overview-desktop-progress"
        aria-label="Integration progress"
      >
        ${JOURNEY_STEPS.map(([id, label], index) => {
          const stepState =
            getStepState(
              index,
              journey.currentIndex
            );

          return `
            <div
              class="overview-step overview-step-${classToken(stepState)}"
              data-step-id="${classToken(id)}"
              ${
                stepState === "current"
                  ? 'aria-current="step"'
                  : ""
              }
            >
              <div
                class="overview-step-marker"
                aria-hidden="true"
              >
                ${
                  stepState === "completed"
                    ? "✓"
                    : index + 1
                }
              </div>

              <div class="overview-step-copy">
                <strong>${text(label)}</strong>
                <span>${text(humanize(stepState))}</span>
              </div>
            </div>
          `;
        }).join("")}
      </section>
    `;
  }

  /* --------------------------------------------------
     Mobile integration progress

     Uses the same journey presentation as desktop.
     Hidden until responsive styles are integrated.
  -------------------------------------------------- */

  function renderMobileStepper(journey) {
    const currentNumber =
      journey.currentIndex + 1;

    return `
      <section
        class="overview-mobile-progress"
        aria-label="Integration progress"
        style="display: none;"
      >
        <div class="overview-mobile-progress-header">
          <span class="portal-eyebrow">
            Step ${currentNumber} of ${journey.totalSteps}
          </span>

          <span class="overview-mobile-progress-status">
            Current
          </span>
        </div>

        <strong class="overview-mobile-progress-title">
          ${text(journey.currentLabel)}
        </strong>

        <div
          class="overview-mobile-progress-track"
          aria-hidden="true"
        >
          ${JOURNEY_STEPS.map(([id], index) => {
            const stepState =
              getStepState(
                index,
                journey.currentIndex
              );

            return `
              <span
                class="overview-mobile-progress-segment overview-mobile-progress-segment-${classToken(stepState)}"
                data-step-id="${classToken(id)}"
              ></span>
            `;
          }).join("")}
        </div>

        ${
          journey.nextLabel
            ? `
              <p class="overview-mobile-progress-next">
                Next: ${text(journey.nextLabel)}
                ${
                  journey.nextLabel === "Production"
                    ? " — separate review"
                    : ""
                }
              </p>
            `
            : ""
        }
      </section>
    `;
  }

  function renderStepper(journey) {
    return `
      ${renderMobileStepper(journey)}
      ${renderDesktopStepper(journey)}
    `;
  }

  /* --------------------------------------------------
     Current step hero
  -------------------------------------------------- */

  function renderHero(journey) {
    const copy =
      getCurrentStepCopy(journey);

    return `
      <section class="overview-hero-card">
        <div class="overview-hero-content">
          <span class="portal-eyebrow">Current step</span>

          <h2>${text(copy.title)}</h2>

          <p>${text(copy.description)}</p>

          <div class="overview-hero-actions">
            <a
              class="portal-primary-link"
              href="${text(copy.href)}"
              data-portal-section-link="${classToken(copy.section)}"
            >
              ${text(copy.cta)}
            </a>

            ${renderBadge(journey.step)}
          </div>
        </div>

        <div
          class="overview-hero-visual"
          aria-hidden="true"
        >
          <img
            class="overview-hero-illustration"
            src="/public/icons/social/pilot-review-illustration1.png"
            alt=""
          />
        </div>
      </section>
    `;
  }

  /* --------------------------------------------------
     Integration journey
  -------------------------------------------------- */

  function renderJourneyTimeline(state, journey) {
    const hasOrganization =
      hasRecordId(state.organization);

    const hasApplication =
      hasRecordId(state.application);

    const hasQuestionnaire =
      (
        state.organization?.onboarding_profile?.status ||
        state.organization?.onboarding_status
      ) === "submitted";

    const kybStatus =
      getKybStatus(state);

    const pilotEnvironment =
      getPilotEnvironment(state);

    const pilotStatus =
      (
        pilotEnvironment?.status ||
        state.pilot_access?.status ||
        "not_started"
      );

    const pilotEnabled =
      [
        "enabled",
        "pilot_enabled",
        "active"
      ].includes(pilotEnvironment?.status);

    const hasApprovedCorridors =
      getApprovedPilotCorridors(state).length > 0;

    const hasKeys =
      journey.hasCredentials;

    const organizationTimelineStatus =
      hasOrganization
        ? "completed"
        : "current";

    const questionnaireTimelineStatus =
      hasQuestionnaire
        ? "completed"
        : hasOrganization && hasApplication
          ? "current"
          : "locked";

    const kybTimelineStatus =
      kybStatus === "approved"
        ? "completed"
        : kybStatus !== "not_started"
          ? kybStatus
          : journey.step === PORTAL_STEP.kyb
            ? "current"
            : "not_started";

    const pilotTimelineStatus =
      pilotEnabled
        ? "completed"
        : pilotStatus !== "not_started"
          ? pilotStatus
          : journey.step === PORTAL_STEP.pilot_access
            ? "current"
            : "locked";

    const credentialTimelineStatus =
      hasKeys
        ? "completed"
        : journey.step === PORTAL_STEP.api_keys
          ? "current"
          : "locked";

    return renderCard({
      title: "Integration journey",
      description:
        "A high-level timeline of your partner setup.",
      className: "overview-journey-card",
      body: `
        <div class="portal-timeline">
          ${renderTimelineItem({
            title: "Organization created",
            description: hasOrganization
              ? getOrganizationName(state)
              : "Create your partner organization.",
            status: organizationTimelineStatus
          })}

          ${renderTimelineItem({
            title: "Questionnaire submitted",
            description: hasQuestionnaire
              ? "Your onboarding questionnaire was submitted."
              : "Submit your use case and target corridors.",
            status: questionnaireTimelineStatus
          })}

          ${renderTimelineItem({
            title: "KYB submitted",
            description:
              `Current KYB status: ${displayStatus(kybStatus)}.`,
            status: kybTimelineStatus
          })}

          ${renderTimelineItem({
            title: "Pilot enabled",
            description: pilotEnabled
              ? hasApprovedCorridors
                ? "Pilot access is enabled and approved corridors are available."
                : "Pilot access is enabled. Corridor approval is still required to advance."
              : `Pilot status: ${displayStatus(pilotStatus)}.`,
            status: pilotTimelineStatus
          })}

          ${renderTimelineItem({
            title: "API key issued",
            description: hasKeys
              ? "API credentials are available in your workspace."
              : "Issue a pilot API key after pilot access is ready.",
            status: credentialTimelineStatus
          })}
        </div>
      `
    });
  }

  /* --------------------------------------------------
     Recent activity
  -------------------------------------------------- */

  function renderRecentActivity(state) {
    const hasActivityData =
      Array.isArray(state.audit_events);

    const auditEvents =
      hasActivityData
        ? state.audit_events.slice(0, 5)
        : [];

    if (!auditEvents.length) {
      return renderCard({
        title: "Recent activity",
        description:
          "Latest portal events and operational changes.",
        className: "overview-activity-card",
        body: `
          <div class="portal-empty-state compact">
            <div
              class="portal-empty-icon"
              aria-hidden="true"
            >≡</div>

            <h3>
              ${
                hasActivityData
                  ? "No recent activity"
                  : "Activity unavailable"
              }
            </h3>

            <p>
              ${
                hasActivityData
                  ? "Activity will appear here once onboarding actions are recorded."
                  : "Recent activity data is not currently available in this workspace."
              }
            </p>

            <a
              class="portal-primary-link"
              href="#audit-log"
              data-portal-section-link="audit-log"
            >
              View audit log
            </a>
          </div>
        `
      });
    }

    return renderCard({
      title: "Recent activity",
      description:
        "Latest portal events and operational changes.",
      className: "overview-activity-card",
      body: `
        <div class="overview-activity-list">
          ${auditEvents.map(event => `
            <div class="overview-activity-item">
              <div>
                <strong>
                  ${text(humanize(event.type || event.action || "Portal event"))}
                </strong>

                <p>
                  ${text(event.message || event.description || event.actor || "Partner portal activity")}
                </p>
              </div>

              <small>
                ${text(event.created_at || event.timestamp || "")}
              </small>
            </div>
          `).join("")}
        </div>
      `
    });
  }

  /* --------------------------------------------------
     Active operations
  -------------------------------------------------- */

  function renderActiveOperations(state) {
    const hasOperationsData =
      Array.isArray(state.operations);

    const operations =
      hasOperationsData
        ? state.operations.slice(0, 5)
        : [];

    const rows =
      operations.map(operation => [
        text(
          operation.id ||
          operation.reference ||
          "Operation"
        ),

        text(
          humanize(
            operation.type ||
            operation.kind ||
            "Execution"
          )
        ),

        renderBadge(
          operation.status || "unknown"
        ),

        text(
          operation.created_at ||
          operation.updated_at ||
          ""
        )
      ]);

    return renderCard({
      title: "Active operations",
      description:
        "A compact view of recent execution activity.",
      className: "overview-operations-card",
      body: renderTable({
        columns: [
          "Reference",
          "Type",
          "Status",
          "Updated"
        ],

        rows,

        emptyTitle:
          hasOperationsData
            ? "No active operations"
            : "Operations unavailable",

        emptyDescription:
          hasOperationsData
            ? "Operations will appear here when partner execution activity starts."
            : "Execution activity data is not currently available in this workspace."
      })
    });
  }

  /* --------------------------------------------------
     Quick start
  -------------------------------------------------- */

  function renderQuickStart() {
    return renderCard({
      title: "Quick start",
      description:
        "Core execution flow. Full examples live in Developer Docs.",
      className: "overview-quickstart-card",
      body: `
        <ol class="overview-quickstart-list">
          <li>
            <span aria-hidden="true">1</span>

            <div>
              <strong>Register session</strong>
              <p>Create an execution session for the end user.</p>
            </div>
          </li>

          <li>
            <span aria-hidden="true">2</span>

            <div>
              <strong>Quote</strong>
              <p>Request pricing and route availability.</p>
            </div>
          </li>

          <li>
            <span aria-hidden="true">3</span>

            <div>
              <strong>Settlement</strong>
              <p>Create the settlement instruction.</p>
            </div>
          </li>

          <li>
            <span aria-hidden="true">4</span>

            <div>
              <strong>Funding</strong>
              <p>Fund the transaction and track execution.</p>
            </div>
          </li>
        </ol>

        <a
          class="portal-primary-link"
          href="#developer-docs"
          data-portal-section-link="developer-docs"
        >
          Open Developer Docs →
        </a>
      `
    });
  }

  /* --------------------------------------------------
     Overview composition
  -------------------------------------------------- */

  function renderOverview(state) {
    const journey =
      getJourneyPresentation(state);

    const hasOrganization =
      hasRecordId(state.organization);

    return `
      <div class="portal-overview-page">
        ${renderPageHeader({
          eyebrow: "Overview",

          title: hasOrganization
            ? `Welcome back, ${getOrganizationName(state)}`
            : "Welcome to UniBridge",

          description:
            "Track your onboarding, KYB, pilot access, corridors, and API readiness."
        })}

        ${renderStepper(journey)}

        <div class="overview-top-grid overview-top-grid-single">
          ${renderHero(journey)}
        </div>

        ${metricSummaryView.renderOverviewMetrics(state)}

        <div class="overview-two-column-grid overview-journey-grid">
          ${renderJourneyTimeline(state, journey)}
          ${renderQuickStart()}
        </div>

        <div class="overview-bottom-bleed">
          <div class="overview-bottom-grid overview-activity-operations-grid">
            ${renderRecentActivity(state)}
            ${renderActiveOperations(state)}
          </div>
        </div>
      </div>
    `;
  }

  return {
    renderOverview
  };
}
