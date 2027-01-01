// partner-portal/js/portalSession.js

import {
  requestPortalLink,
  verifyPortalToken,
  restorePortalSession
} from "./portalAuth.js?v=10";

import {
  clearStoredOrganizationId,
  readStoredOrganizationId,
  storeOrganizationId
} from "./portalStorage.js";

import {
  pickFirst
} from "./portalUtils.js";

import {
  loadPortalActivity
} from "./portalActivity.js?v=9";

const LEGACY_PORTAL_SESSION_STORAGE_KEY =
  "unibridge_partner_portal_session";

function isValidPortalSession(session) {
  return Boolean(
    typeof session?.sessionId === "string" &&
    session.sessionId.trim() &&
    typeof session?.organizationId === "string" &&
    session.organizationId.trim() &&
    Number.isFinite(Date.parse(session.expiresAt)) &&
    Date.parse(session.expiresAt) > Date.now()
  );
}

function clearLegacyStoredPortalSession() {
  try {
    sessionStorage.removeItem(
      LEGACY_PORTAL_SESSION_STORAGE_KEY
    );
  } catch {
    // Storage may be unavailable.
  }
}

export function createPortalSession({
  api,
  getState,
  resetState,
  setPortalNotice,
  dispatch,
  closeSidebar,
  closeProfileMenu
} = {}) {
  let portalSession = null;
  let sessionGeneration = 0;
  let signOutInProgress = false;

  clearLegacyStoredPortalSession();
  api.clearAccessToken();

  /* --------------------------------------------------
     Session state
  -------------------------------------------------- */

  function getSessionGeneration() {
    return sessionGeneration;
  }

  function hasPortalSession() {
    return isValidPortalSession(
      portalSession
    );
  }

  function adoptPortalSession(result) {
    const session = {
      sessionId: result.sessionId,
      expiresAt: result.expiresAt,
      organizationId: result.organization?.id
    };

    if (!isValidPortalSession(session)) {
      throw new Error("Invalid portal session.");
    }

    sessionGeneration += 1;

    portalSession = session;

    api.clearAccessToken();

    clearLegacyStoredPortalSession();

    storeOrganizationId(
      portalSession.organizationId
    );
  }

  function clearPortalSession() {
    sessionGeneration += 1;
    portalSession = null;

    api.clearAccessToken();

    clearLegacyStoredPortalSession();
    clearStoredOrganizationId();
  }

  function resetPortalSession(message = "") {
    clearPortalSession();

    setPortalNotice(message);
    resetState();

    window.history.replaceState(
      {},
      document.title,
      `${window.location.pathname}#onboarding`
    );

    dispatchEmptyLoaded();
  }

  function handlePortalError(error) {
    if (
      error?.status === 401 ||
      error?.code === "portal_access_required" ||
      error?.code === "portal_access_invalid" ||
      error?.code === "portal_access_denied"
    ) {
      resetPortalSession(
        "Please request a new portal link to continue."
      );

      return;
    }

    dispatch({
      type: "error",
      error
    });
  }

  /* --------------------------------------------------
     Portal data
  -------------------------------------------------- */

  function dispatchEmptyLoaded() {
    dispatch({
      type: "loaded",
      organization: null,
      application: null,
      environments: [],
      credentials: [],
      webhooks: [],
      audit_events: null,
      operations: null,
      kyb: null,
      pilot_access: null,
      production_status: null
    });
  }

  async function refreshPortalActivity() {
    const organizationId =
      getState().organization?.id;

    if (
      signOutInProgress ||
      !organizationId ||
      !hasPortalSession()
    ) {
      return;
    }

    const generation = sessionGeneration;

    const activity =
      await loadPortalActivity({
        api,
        organizationId
      });

    if (
      generation !== sessionGeneration ||
      getState().organization?.id !== organizationId
    ) {
      return;
    }

    dispatch({
      type: "activity_loaded",
      organization_id: organizationId,
      ...activity
    });
  }

  async function loadPortal() {
    if (signOutInProgress) {
      return;
    }

    if (!hasPortalSession()) {
      const hadOrganization =
        Boolean(
          portalSession ||
          readStoredOrganizationId()
        );

      resetPortalSession(
        hadOrganization
          ? "Please request a new portal link to continue."
          : ""
      );

      return;
    }

    const generation = sessionGeneration;

    dispatch({ type: "loading" });

    try {
      const organizationId =
        portalSession.organizationId;

      const organizationsResult =
        await api.listOrganizations(organizationId);

      if (generation !== sessionGeneration) {
        return;
      }

      const organization =
        pickFirst(organizationsResult.organizations);

      if (
        !organization ||
        organization.id !== organizationId
      ) {
        resetPortalSession(
          "Please request a new portal link to continue."
        );

        return;
      }

      storeOrganizationId(organization.id);

      const [
        applicationsResult,
        activity
      ] = await Promise.all([
        api.listApplications(organization.id),

        loadPortalActivity({
          api,
          organizationId: organization.id
        })
      ]);

      if (generation !== sessionGeneration) {
        return;
      }

      const application =
        pickFirst(applicationsResult.applications);

      if (!application) {
        dispatch({
          type: "loaded",
          organization,
          application: null,
          environments: [],
          credentials: [],
          webhooks: [],
          ...activity,
          kyb: null,
          pilot_access: null,
          production_status: null
        });

        return;
      }

      const [
        environmentsResult,
        credentialsResult,
        kybStatusResult
      ] =
        await Promise.all([
          api.listEnvironments(application.id),
          api.listCredentials(application.id),

          api.getKybStatus(organization.id)
            .catch(error => {
              if (
                error?.status === 401 ||
                error?.status === 403
              ) {
                throw error;
              }

              return {};
            })
        ]);

      if (generation !== sessionGeneration) {
        return;
      }

      dispatch({
        type: "loaded",
        organization,
        application,
        environments: environmentsResult.environments || [],
        credentials: credentialsResult.credentials || [],
        webhooks: [],
        ...activity,
        kyb: kybStatusResult.kyb || null,
        pilot_access: kybStatusResult.pilot_access || null,
        production_status: null
      });
    } catch (error) {
      if (generation === sessionGeneration) {
        handlePortalError(error);
      }
    }
  }

  /* --------------------------------------------------
     Authentication
  -------------------------------------------------- */

  async function verifyPortalTokenOnBootstrap() {
    if (signOutInProgress) {
      return true;
    }

    dispatch({ type: "loading" });

    const generation = sessionGeneration;

    try {
      const result =
        await verifyPortalToken({ api });

      if (generation !== sessionGeneration) {
        return true;
      }

      if (!result.handled) {
        return false;
      }

      adoptPortalSession(result);

      setPortalNotice("");

      await loadPortal();

      return true;
    } catch (error) {
      if (generation !== sessionGeneration) {
        return true;
      }

      resetPortalSession(
        "Please request a new portal link to continue."
      );

      dispatch({
        type: "error",
        error
      });

      return true;
    }
  }

  /* --------------------------------------------------
     Restore existing session
  -------------------------------------------------- */

  async function restorePortalSessionOnBootstrap() {
    if (signOutInProgress) {
      return false;
    }

    const generation = sessionGeneration;

    dispatch({ type: "loading" });

    try {
      const result =
        await restorePortalSession({ api });

      if (generation !== sessionGeneration) {
        return false;
      }

      if (!result.restored) {
        const hadOrganization =
          Boolean(
            portalSession ||
            readStoredOrganizationId()
          );

        resetPortalSession(
          hadOrganization
            ? "Please request a new portal link to continue."
            : ""
        );

        return false;
      }

      adoptPortalSession(result);

      setPortalNotice("");

      await loadPortal();

      return hasPortalSession();
    } catch (error) {
      if (generation === sessionGeneration) {
        dispatch({
          type: "error",
          error
        });
      }

      return false;
    }
  }

  async function continuePortalSession() {
    if (
      signOutInProgress ||
      getState().loading
    ) {
      return;
    }

    const ownerEmail =
      document.getElementById(
        "continue-owner-email"
      )?.value || "";

    const generation = sessionGeneration;

    setPortalNotice("");
    dispatch({ type: "loading" });

    try {
      const result =
        await requestPortalLink({
          api,
          ownerEmail
        });

      if (generation !== sessionGeneration) {
        return;
      }

      setPortalNotice(
        result.message ||
        "If this email has access, we sent a portal link."
      );

      const state = getState();

      dispatch({
        type: "loaded",
        organization: state.organization,
        application: state.application,
        environments: state.environments,
        credentials: state.credentials,
        webhooks: state.webhooks,
        audit_events: state.audit_events,
        operations: state.operations,
        kyb: state.kyb,
        pilot_access: state.pilot_access,
        production_status: state.production_status
      });
    } catch (error) {
      if (generation === sessionGeneration) {
        handlePortalError(error);
      }
    }
  }

  /* --------------------------------------------------
     Sign out
  -------------------------------------------------- */

  async function signOutPortal() {
    if (signOutInProgress) {
      return;
    }

    signOutInProgress = true;

    closeSidebar({ restoreFocus: false });
    closeProfileMenu();

    sessionGeneration += 1;

    const generation = sessionGeneration;

    dispatch({ type: "loading" });

    try {
      await api.revokePortalSession();

      if (generation !== sessionGeneration) {
        return;
      }

      resetPortalSession();
    } catch (error) {
      if (generation !== sessionGeneration) {
        return;
      }

      dispatch({
        type: "error",
        error: new Error(
          "Sign out could not be completed. Please try again."
        )
      });
    } finally {
      signOutInProgress = false;
    }
  }

  return {
    getSessionGeneration,
    hasPortalSession,
    resetPortalSession,
    handlePortalError,
    refreshPortalActivity,
    loadPortal,
    verifyPortalTokenOnBootstrap,
    restorePortalSessionOnBootstrap,
    continuePortalSession,
    signOutPortal
  };
}
