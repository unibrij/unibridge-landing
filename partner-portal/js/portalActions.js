
// partner-portal/js/portalActions.js

import {
  requestPortalLink
} from "./portalAuth.js?v=9";

import {
  normalizeString
} from "./portalUtils.js";

import {
  PORTAL_ACTION
} from "./integrationPortalState.js?v=10";

import {
  buildQuestionnairePayload,
  restoreQuestionnairePayload
} from "./portalQuestionnaire.js";

export function createPortalActions({
  api,
  getState,
  setPortalNotice,
  dispatch,
  can,
  session
} = {}) {
  /* --------------------------------------------------
     Form helpers
  -------------------------------------------------- */

  function linesToArray(value) {
    return normalizeString(value)
      .split("\n")
      .map(item => item.trim())
      .filter(Boolean);
  }

  function getValue(id) {
    return document.getElementById(id)?.value || "";
  }

  function getPilotEnvironmentId() {
    return getState().environments?.pilot?.id || "";
  }

  /* --------------------------------------------------
     Action execution
  -------------------------------------------------- */

  async function run(action, handler) {
    if (getState().loading) {
      return;
    }

    if (
      action !== PORTAL_ACTION.create_organization &&
      !session.hasPortalSession()
    ) {
      session.resetPortalSession(
        "Please request a new portal link to continue."
      );

      return;
    }

    if (!can(action)) {
      return;
    }

    const generation =
      session.getSessionGeneration();

    setPortalNotice("");
    dispatch({ type: "loading" });

    try {
      await handler(generation);

      if (
        generation === session.getSessionGeneration() &&
        action !== PORTAL_ACTION.create_organization
      ) {
        await session.refreshPortalActivity();
      }
    } catch (error) {
      if (
        generation === session.getSessionGeneration()
      ) {
        session.handlePortalError(error);
      }
    }
  }

  /* --------------------------------------------------
     Organization and application
  -------------------------------------------------- */

  async function createOrganization() {
    const payload = {
      owner_email: getValue("organization-owner-email"),
      name: getValue("organization-name"),
      legal_name: getValue("organization-legal-name"),
      country: getValue("organization-country"),
      website: getValue("organization-website"),
      business_model: getValue("organization-business-model")
    };

    await run(
      PORTAL_ACTION.create_organization,
      async generation => {
        const result =
          await api.createOrganization(payload);

        if (
          generation !== session.getSessionGeneration()
        ) {
          return;
        }

        if (!result.organization?.id) {
          throw new Error(
            "Organization creation could not be confirmed."
          );
        }

        try {
          await requestPortalLink({
            api,
            ownerEmail: payload.owner_email
          });

          if (
            generation !== session.getSessionGeneration()
          ) {
            return;
          }

          session.resetPortalSession(
            "Organization created. Check your email to continue."
          );
        } catch {
          if (
            generation !== session.getSessionGeneration()
          ) {
            return;
          }

          session.resetPortalSession(
            "Organization created. Please request a portal link using your email to continue."
          );
        }
      }
    );
  }

  async function createApplication() {
    const integrationType =
      getValue("application-integration-type");

    const payload = {
      organization_id: getState().organization?.id,
      name: getValue("application-name"),
      integration_type: integrationType,
      allowed_origins:
        integrationType === "embedded"
          ? linesToArray(
              getValue("application-allowed-origins")
            )
          : []
    };

    await run(
      PORTAL_ACTION.create_application,
      async generation => {
        const result =
          await api.createApplication(payload);

        if (
          generation !== session.getSessionGeneration()
        ) {
          return;
        }

        dispatch({
          type: "application_created",
          application: result.application,
          environments: result.environments
        });
      }
    );
  }

  /* --------------------------------------------------
     Business requirements questionnaire
  -------------------------------------------------- */

  async function submitQuestionnaire() {
    const state = getState();

    if (
      state.loading ||
      !state.organization?.id ||
      !state.application?.id ||
      !can(PORTAL_ACTION.submit_questionnaire)
    ) {
      return;
    }

    const organizationId = state.organization.id;
    const applicationId = state.application.id;

    const payload =
      buildQuestionnairePayload(applicationId);

    if (!payload) {
      return;
    }

    let submitted = false;

    await run(
      PORTAL_ACTION.submit_questionnaire,
      async generation => {
        const result =
          await api.submitQuestionnaire(
            organizationId,
            payload
          );

        if (
          generation !== session.getSessionGeneration()
        ) {
          return;
        }

        dispatch({
          type: "questionnaire_submitted",
          organization: result.organization,
          pilot_access: result.pilot_access
        });

        submitted = true;
      }
    );

    if (
      !submitted &&
      getState().organization?.id === organizationId &&
      getState().application?.id === applicationId
    ) {
      restoreQuestionnairePayload(payload);
    }
  }

  /* --------------------------------------------------
     Credentials and KYB
  -------------------------------------------------- */

  async function issuePilotCredential() {
    await run(
      PORTAL_ACTION.issue_pilot_credential,
      async generation => {
        const state = getState();

        const result =
          await api.issueCredential({
            organization_id: state.organization.id,
            application_id: state.application.id,
            environment_id: getPilotEnvironmentId(),
            type: "secret"
          });

        if (
          generation !== session.getSessionGeneration()
        ) {
          return;
        }

        dispatch({
          type: "credential_issued",
          credential: result.credential,
          secret: result.secret
        });
      }
    );
  }

  async function startDiditKyb() {
    await run(
      PORTAL_ACTION.start_didit_kyb,
      async generation => {
        const result =
          await api.startDiditKyb({
            organization_id: getState().organization.id
          });

        if (
          generation !== session.getSessionGeneration()
        ) {
          return;
        }

        dispatch({
          type: "kyb_started",
          kyb: result.kyb,
          organization: result.organization
        });

        const verificationUrl =
          result.verification_url ||
          result.redirect_url ||
          result.url;

        if (verificationUrl) {
          window.location.href = verificationUrl;
        }
      }
    );
  }

  return {
    createOrganization,
    createApplication,
    submitQuestionnaire,
    issuePilotCredential,
    startDiditKyb
  };
}
