// partner-portal/js/integrationPortal.js

import {
  createIntegrationsApi
} from "./integrationsApi.js?v=10";

import {
  normalizeString
} from "./portalUtils.js";

import {
  createIntegrationPortalViews
} from "./integrationPortalViews.js?v=10";

import {
  PORTAL_ACTION,
  canRunPortalAction,
  createEmptyIntegrationPortalState,
  reduceIntegrationPortalState
} from "./integrationPortalState.js?v=10";

import {
  bindQuestionnaire
} from "./portalQuestionnaire.js";

import {
  createPortalControls
} from "./portalControls.js?v=10";

import {
  bindPortalApiKeyControls
} from "./portalApiKeyControls.js";

import {
  createPortalNavigation
} from "./portalNavigation.js?v=10";

import {
  createPortalSession
} from "./portalSession.js?v=11";

import {
  createPortalActions
} from "./portalActions.js?v=10";

/* --------------------------------------------------
   Portal initialization
-------------------------------------------------- */

const root =
  document.getElementById("portal-root");

const api =
  createIntegrationsApi({
    baseUrl: "/v2/integrations"
  });

let state =
  createEmptyIntegrationPortalState();

let portalNotice = "";

/* --------------------------------------------------
   Central state
-------------------------------------------------- */

function getState() {
  return state;
}

function resetState() {
  state =
    createEmptyIntegrationPortalState();
}

function setPortalNotice(message) {
  portalNotice = message;
}

function dispatch(event) {
  state =
    reduceIntegrationPortalState(state, event);

  render();
}

/* --------------------------------------------------
   Shared helpers
-------------------------------------------------- */

function htmlEscape(value) {
  return normalizeString(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function can(action) {
  if (state.loading) {
    return false;
  }

  if (
    action !== PORTAL_ACTION.create_organization &&
    !session.hasPortalSession()
  ) {
    return false;
  }

  return canRunPortalAction(state, action);
}

function bind(id, handler) {
  const element =
    document.getElementById(id);

  if (element) {
    element.addEventListener("click", handler);
  }
}

/* --------------------------------------------------
   Portal modules
-------------------------------------------------- */

const controls =
  createPortalControls({
    root,
    getState,
    closeProfileMenu:
      () => navigation.closeProfileMenu()
  });

const navigation =
  createPortalNavigation({
    root,
    render,
    bind,
    closeAllDropdowns:
      controls.closeAllDropdowns,
    signOutPortal:
      () => session.signOutPortal()
  });

const session =
  createPortalSession({
    api,
    getState,
    resetState,
    setPortalNotice,
    dispatch,
    closeSidebar:
      navigation.closeSidebar,
    closeProfileMenu:
      navigation.closeProfileMenu
  });

const actions =
  createPortalActions({
    api,
    getState,
    setPortalNotice,
    dispatch,
    can,
    session
  });

const views =
  createIntegrationPortalViews({
    htmlEscape,
    can
  });

/* --------------------------------------------------
   Rendering
-------------------------------------------------- */

function render() {
  if (!root) {
    return;
  }

  navigation.closeSidebar({
    restoreFocus: false
  });

  if (!state.loaded && state.loading) {
    root.innerHTML = `
      <div class="loading-card">
        Loading partner portal…
      </div>
    `;

    return;
  }

  root.innerHTML =
    views.renderPortal({
      state,
      portalNotice
    });

  bindEvents();
}

/* --------------------------------------------------
   Event bindings
-------------------------------------------------- */

function bindEvents() {
  bind("refresh-portal", async () => {
    if (
      state.loading ||
      state.one_time_secret
    ) {
      return;
    }

    if (session.hasPortalSession()) {
      await session.loadPortal();
      return;
    }

    await session.restorePortalSessionOnBootstrap();
  });

  bind(
    "continue-organization",
    session.continuePortalSession
  );

  bind(
    "create-organization",
    actions.createOrganization
  );

  bind(
    "create-application",
    actions.createApplication
  );

  bind(
    "submit-questionnaire",
    actions.submitQuestionnaire
  );

  bindPortalApiKeyControls({
    root,
    getState,
    actions,
    can,
    dispatch,
    session
  });

  bind(
    "start-didit-kyb",
    actions.startDiditKyb
  );

  bind(
    "copy-secret",
    controls.copySecret
  );

  controls.bindEnvironmentCopy();

  navigation.bindProfileMenu();
  navigation.bindSidebar();

  controls.bindApplicationTypeChange();
  bindQuestionnaire();
  controls.bindDropdowns();

  navigation.bindPortalNavigation();
  navigation.bindHashChange();

  bind("clear-secret", () => {
    dispatch({ type: "clear_secret" });
  });
}

/* --------------------------------------------------
   Bootstrap
-------------------------------------------------- */

async function bootstrapPortal() {
  if (!root) {
    return;
  }

  const handledPortalToken =
    await session.verifyPortalTokenOnBootstrap();

  if (handledPortalToken) {
    return;
  }

  await session.restorePortalSessionOnBootstrap();
}

bootstrapPortal();
