// partner-portal/js/portalSession.js

import {
  requestPortalLink,
  verifyPortalToken
} from "./portalAuth.js?v=9";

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

const PORTAL_SESSION_STORAGE_KEY =
  "unibridge_partner_portal_session";

function isValidPortalSession(session) {
  return Boolean(
    typeof session?.accessToken === "string" &&
    session.accessToken.trim() &&
    typeof session?.organizationId === "string" &&
    session.organizationId.trim() &&
    Number.isFinite(Date.parse(session.expiresAt)) &&
    Date.parse(session.expiresAt) > Date.now()
  );
}

function clearStoredPortalSession() {
  try {
    sessionStorage.removeItem(
      PORTAL_SESSION_STORAGE_KEY
    );
  } catch {
    // Storage may be unavailable.
  }
}

function readStoredPortalSession() {
  try {
    const raw =
      sessionStorage.getItem(
        PORTAL_SESSION_STORAGE_KEY
      );

    if (!raw) {
      return null;
    }

    const session = JSON.parse(raw);

    if (!isValidPortalSession(session)) {
      clearStoredPortalSession();
      return null;
    }

    return {
      accessToken: session.accessToken,
      expiresAt: session.expiresAt,
      organizationId: session.organizationId
    };
  } catch {
    clearStoredPortalSession();
    return null;
  }
}

function storePortalSession(session) {
  if (!isValidPortalSession(session)) {
    clearStoredPortalSession();
    return;
  }

  try {
    sessionStorage.setItem(
      PORTAL_SESSION_STORAGE_KEY,
      JSON.stringify({
        accessToken: session.accessToken,
        expiresAt: session.expiresAt,
        organizationId: session.organizationId
      })
    );
  } catch {
    // Continue with the in-memory session.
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
  let portalSession =
    readStoredPortalSession();

  let sessionGeneration = 0;

  if (portalSession) {
    api.setAccessToken(
      portalSession.accessToken
    );
  }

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

  function clearPortalSession() {
    sessionGeneration += 1;
    portalSession = null;

    api.clearAccessToken();

    clearStoredPortalSession();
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

    if (!organizationId || !hasPortalSession()) {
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

      portalSession = {
        accessToken: result.accessToken,
        expiresAt: result.expiresAt,
        organizationId: result.organization.id
      };

      sessionGeneration += 1;

      api.setAccessToken(
        portalSession.accessToken
      );

      storePortalSession(
        portalSession
      );

      storeOrganizationId(
        portalSession.organizationId
      );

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

  async function continuePortalSession() {
    if (getState().loading) {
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
    closeSidebar({ restoreFocus: false });
    closeProfileMenu();

    const revocation =
      hasPortalSession()
        ? api.revokePortalSession()
        : Promise.resolve();

    resetPortalSession();

    const generation = sessionGeneration;

    try {
      await revocation;
    } catch {
      if (generation !== sessionGeneration) {
        return;
      }

      dispatch({
        type: "error",
        error: new Error(
          "Signed out locally, but server session revocation could not be confirmed."
        )
      });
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
    continuePortalSession,
    signOutPortal
  };
}
