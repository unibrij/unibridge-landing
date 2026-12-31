// partner-portal/js/integrationPortalViews.js

import {
  createPortalSharedView
} from "./views/portalSharedView.js";

import {
  createPortalLayoutView
} from "./views/portalLayoutView.js?v=10";

import {
  createPortalOverviewView
} from "./views/portalOverviewView.js?v=10";

import {
  createPortalOnboardingView
} from "./views/portalOnboardingView.js?v=8";

import {
  createPortalKybView
} from "./views/portalKybView.js";

import {
  createPortalPilotAccessView
} from "./views/portalPilotAccessView.js?v=10";

import {
  createPortalCorridorsView
} from "./views/portalCorridorsView.js";

import {
  createPortalApiKeysView
} from "./views/portalApiKeysView.js";

export function createIntegrationPortalViews({
  htmlEscape,
  can
} = {}) {
  if (typeof htmlEscape !== "function") {
    throw new Error(
      "htmlEscape renderer dependency is required."
    );
  }

  if (typeof can !== "function") {
    throw new Error(
      "can renderer dependency is required."
    );
  }

  const shared =
    createPortalSharedView({
      htmlEscape
    });

  const layout =
    createPortalLayoutView({
      shared
    });

  const overviewView =
    createPortalOverviewView({
      shared
    });

  const onboardingView =
    createPortalOnboardingView({
      shared,
      can
    });

  const kybView =
    createPortalKybView({
      shared,
      can
    });

  const pilotAccessView =
    createPortalPilotAccessView({
      shared
    });

  const corridorsView =
    createPortalCorridorsView({
      shared
    });

  const apiKeysView =
    createPortalApiKeysView({
      shared,
      can
    });

  const {
    text,
    humanize,
    renderBadge,
    renderCard,
    renderPageHeader,
    renderTable
  } = shared;

  function getAuditEvents(state) {
    return Array.isArray(state.audit_events)
      ? state.audit_events
      : [];
  }

  function renderAuditLog(state) {
    const hasOrganization =
      Boolean(state.organization?.id);

    const hasActivityData =
      Array.isArray(state.audit_events);

    const auditEvents =
      getAuditEvents(state);

    const rows =
      auditEvents.map(event => [
        text(humanize(event.type || event.action || "Portal event")),
        renderBadge("recorded"),
        text(
          event.resource_type
            ? humanize(event.resource_type)
            : "Not available"
        ),
        text(event.created_at || event.timestamp || "Not available")
      ]);

    return `
      <div class="portal-audit-log-page">
        ${renderPageHeader({
          eyebrow: "Audit Log",
          title: "Recent activity",
          description:
            "Review recent portal events and operational changes."
        })}

        ${renderCard({
          title: "Audit events",
          description:
            "Important recorded portal actions and changes appear here.",
          body: renderTable({
            columns: ["Event", "Status", "Resource", "Created"],
            rows,

            emptyTitle:
              !hasOrganization
                ? "Organization required"
                : hasActivityData
                  ? "No audit events"
                  : "Activity unavailable",

            emptyDescription:
              !hasOrganization
                ? "Create or access your organization to view its audit activity."
                : hasActivityData
                  ? "Audit activity will appear after onboarding or credential actions are recorded."
                  : "Audit activity could not be loaded. Please try refreshing the portal."
          })
        })}
      </div>
    `;
  }

  /* --------------------------------------------------
     Internal operational sections

     Developer Docs and Support are published resources
     handled by standard navigation links in the layout.
  -------------------------------------------------- */

  const SECTION_RENDERERS = Object.freeze({
    overview: state =>
      overviewView.renderOverview(state),

    onboarding: state =>
      onboardingView.renderOnboarding(state),

    kyb: state =>
      kybView.renderKyb(state),

    corridors: state =>
      corridorsView.renderCorridors(state),

    "api-keys": state =>
      renderSecret(state) + apiKeysView.renderApiKeys(state),

    environments: state =>
      pilotAccessView.renderPilotAccess(state),

    "audit-log": state =>
      renderAuditLog(state)
  });

  function hasSection(section) {
    return Object.prototype.hasOwnProperty.call(
      SECTION_RENDERERS,
      section
    );
  }

  function getActiveSection(state) {
    if (state.one_time_secret) {
      if (
        typeof window !== "undefined" &&
        window.location.hash !== "#api-keys"
      ) {
        window.history.replaceState(
          window.history.state,
          "",
          "#api-keys"
        );
      }

      return "api-keys";
    }

    if (typeof window === "undefined") {
      return "overview";
    }

    const hash =
      String(window.location.hash || "")
        .replace(/^#/, "")
        .trim();

    if (hash === "pilot" || hash === "limits") {
      window.history.replaceState(
        window.history.state,
        "",
        "#environments"
      );

      return "environments";
    }

    return hasSection(hash)
      ? hash
      : "overview";
  }

  function renderError(state) {
    if (!state.error) {
      return "";
    }

    return renderCard({
      title: "Error",
      className: "error-card",
      body: `
        <p>${text(state.error?.message || "Something went wrong.")}</p>
      `
    });
  }

  function renderNotice(portalNotice) {
    if (!portalNotice) {
      return "";
    }

    return renderCard({
      title: "Check your email",
      body: `
        <p>${text(portalNotice)}</p>
      `
    });
  }

  function renderSecret(state) {
    if (!state.one_time_secret) {
      return "";
    }

    return renderCard({
      title: "Your new API secret",
      description:
        "Copy and store this secret securely before selecting Done. It cannot be retrieved later.",
      className: "secret-box",
      body: `
        <code class="secret-code">${text(state.one_time_secret)}</code>

        <div class="portal-form-actions">
          <button
            id="copy-secret"
            class="portal-primary-button"
            type="button"
          >
            Copy
          </button>

          <button
            id="clear-secret"
            class="portal-secondary-button"
            type="button"
          >
            Done
          </button>
        </div>
      `
    });
  }

  function renderSystemMessages({
    state,
    portalNotice
  }) {
    return `
      ${renderError(state)}
      ${renderNotice(portalNotice)}
    `;
  }

  function renderActiveContent({
    state,
    activeSection
  }) {
    const section =
      hasSection(activeSection)
        ? activeSection
        : "overview";

    const renderSection =
      SECTION_RENDERERS[section];

    return `
      <section
        id="${text(section)}"
        class="portal-section-anchor"
      >
        ${renderSection(state)}
      </section>
    `;
  }

  function renderPortalContent({
    state,
    portalNotice,
    activeSection
  }) {
    return `
      ${renderSystemMessages({
        state,
        portalNotice
      })}

      ${renderActiveContent({
        state,
        activeSection
      })}
    `;
  }

  function renderPortal({
    state,
    portalNotice
  }) {
    const activeSection =
      getActiveSection(state);

    return layout.renderShell({
      state,
      activeSection,
      content: renderPortalContent({
        state,
        portalNotice,
        activeSection
      })
    });
  }

  return {
    renderPortal
  };
}
