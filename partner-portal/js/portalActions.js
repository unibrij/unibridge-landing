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

  function getCredential(credentialId) {
    const state = getState();

    return (state.credentials || []).find(
      credential =>
        credential.id === credentialId &&
        credential.organization_id === state.organization?.id &&
        credential.application_id === state.application?.id
    ) || null;
  }

  function isApiCredential(credential) {
    return (
      credential?.type === "secret" ||
      credential?.type === "publishable"
    );
  }

  function isCurrentGeneration(generation) {
    return generation === session.getSessionGeneration();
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
        isCurrentGeneration(generation) &&
        action !== PORTAL_ACTION.create_organization
      ) {
        await session.refreshPortalActivity();
      }
    } catch (error) {
      if (isCurrentGeneration(generation)) {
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

        if (!isCurrentGeneration(generation)) {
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

          if (!isCurrentGeneration(generation)) {
            return;
          }

          session.resetPortalSession(
            "Organization created. Check your email to continue."
          );
        } catch {
          if (!isCurrentGeneration(generation)) {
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

        if (!isCurrentGeneration(generation)) {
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

        if (!isCurrentGeneration(generation)) {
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
     API Keys — Create
  -------------------------------------------------- */

  async function issuePilotCredential({
    name = ""
  } = {}) {
    const credentialName =
      normalizeString(name);

    await run(
      PORTAL_ACTION.issue_pilot_credential,
      async generation => {
        const state = getState();

        const result =
          await api.issueCredential({
            organization_id: state.organization.id,
            application_id: state.application.id,
            environment_id: getPilotEnvironmentId(),
            type: "secret",
            name: credentialName
          });

        if (!isCurrentGeneration(generation)) {
          return;
        }

        if (
          !result.credential?.id ||
          !result.secret
        ) {
          throw new Error(
            "API key creation could not be confirmed. Refresh your API keys before trying again."
          );
        }

        dispatch({
          type: "credential_issued",
          credential: result.credential,
          secret: result.secret
        });
      }
    );
  }

  /* --------------------------------------------------
     API Keys — Rename
  -------------------------------------------------- */

  async function renameCredential(
    credentialId,
    name
  ) {
    const credential =
      getCredential(credentialId);

    const credentialName =
      normalizeString(name);

    if (
      !isApiCredential(credential) ||
      credential.status !== "active" ||
      !credentialName ||
      credentialName === normalizeString(credential.name)
    ) {
      return;
    }

    await run(
      PORTAL_ACTION.rename_credential,
      async generation => {
        const result =
          await api.renameCredential(
            credentialId,
            {
              name: credentialName
            }
          );

        if (!isCurrentGeneration(generation)) {
          return;
        }

        if (result.credential?.id !== credentialId) {
          throw new Error(
            "API key rename could not be confirmed."
          );
        }

        dispatch({
          type: "credential_renamed",
          credential: result.credential
        });
      }
    );
  }

  /* --------------------------------------------------
     API Keys — Rotate
  -------------------------------------------------- */

  async function rotateCredential(credentialId) {
    const credential =
      getCredential(credentialId);

    if (
      !isApiCredential(credential) ||
      credential.status !== "active" ||
      credential.environment_id !== getPilotEnvironmentId()
    ) {
      return;
    }

    await run(
      PORTAL_ACTION.rotate_credential,
      async generation => {
        const result =
          await api.rotateCredential(credentialId);

        if (!isCurrentGeneration(generation)) {
          return;
        }

        if (
          result.old_credential?.id !== credentialId ||
          !result.credential?.id ||
          !result.secret
        ) {
          throw new Error(
            "API key rotation could not be confirmed. Refresh your API keys before trying again."
          );
        }

        dispatch({
          type: "credential_rotated",
          old_credential: result.old_credential,
          credential: result.credential,
          secret: result.secret
        });
      }
    );
  }

  /* --------------------------------------------------
     API Keys — Revoke
  -------------------------------------------------- */

  async function revokeCredential(
    credentialId,
    reason = ""
  ) {
    const credential =
      getCredential(credentialId);

    if (
      !isApiCredential(credential) ||
      ![
        "active",
        "rotating",
        "compromised"
      ].includes(credential.status)
    ) {
      return;
    }

    await run(
      PORTAL_ACTION.revoke_credential,
      async generation => {
        const result =
          await api.revokeCredential(
            credentialId,
            {
              reason: normalizeString(reason)
            }
          );

        if (!isCurrentGeneration(generation)) {
          return;
        }

        if (
          result.credential?.id !== credentialId ||
          result.credential?.status !== "revoked"
        ) {
          throw new Error(
            "API key revocation could not be confirmed."
          );
        }

        dispatch({
          type: "credential_revoked",
          credential: result.credential
        });
      }
    );
  }

  /* --------------------------------------------------
     KYB
  -------------------------------------------------- */

  async function startDiditKyb() {
    await run(
      PORTAL_ACTION.start_didit_kyb,
      async generation => {
        const result =
          await api.startDiditKyb({
            organization_id: getState().organization.id
          });

        if (!isCurrentGeneration(generation)) {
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
    renameCredential,
    rotateCredential,
    revokeCredential,
    startDiditKyb
  };
}
