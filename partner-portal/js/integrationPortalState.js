// partner-portal/js/integrationPortalState.js

const EMPTY_LIST = Object.freeze([]);

export const MAX_ACTIVE_API_KEYS_PER_ENVIRONMENT = 3;

export const PORTAL_STEP = {
  dashboard: "dashboard",
  organization: "organization",
  application: "application",
  questionnaire: "questionnaire",
  kyb: "kyb",
  pilot_access: "pilot_access",
  approved_corridors: "approved_corridors",
  api_keys: "api_keys",
  integration_guide: "integration_guide"
};

export const PORTAL_ACTION = {
  create_organization: "create_organization",
  create_application: "create_application",
  submit_questionnaire: "submit_questionnaire",
  issue_pilot_credential: "issue_pilot_credential",
  rename_credential: "rename_credential",
  rotate_credential: "rotate_credential",
  revoke_credential: "revoke_credential",
  start_didit_kyb: "start_didit_kyb"
};

function normalizeString(value) {
  return String(value || "").trim();
}

function asArray(value) {
  return Array.isArray(value) ? value : EMPTY_LIST;
}

function findEnvironment(environments = {}, type) {
  if (Array.isArray(environments)) {
    return environments.find(
      environment => environment?.type === type
    ) || null;
  }

  return environments?.[type] || null;
}

function hasId(record) {
  return Boolean(normalizeString(record?.id));
}

function isKybSubmitted(value) {
  return ["submitted", "in_review", "approved"].includes(value);
}

function isSubmitted(value) {
  return value === "submitted";
}

function isEnabled(environment = {}) {
  return ["enabled", "pilot_enabled", "active"]
    .includes(environment?.status);
}

function getQuestionnaireStatus(organization = {}) {
  return normalizeString(
    organization?.onboarding_profile?.status ||
    organization?.onboarding_status
  );
}

function getApprovedCorridors(organization = {}) {
  const approvals = organization?.corridor_approvals || {};

  return asArray(organization?.requested_corridors)
    .map(corridor => normalizeString(corridor).toUpperCase())
    .filter(corridor =>
      corridor &&
      ["approved_for_pilot", "approved_for_production"]
        .includes(approvals[corridor])
    );
}

/* --------------------------------------------------
   API Keys
-------------------------------------------------- */

export function isApiCredential(credential) {
  return ["secret", "publishable"].includes(credential?.type);
}

function getScopedApiCredentials(state) {
  if (!hasId(state.organization) || !hasId(state.application)) {
    return EMPTY_LIST;
  }

  return asArray(state.credentials).filter(credential =>
    hasId(credential) &&
    isApiCredential(credential) &&
    credential.organization_id === state.organization.id &&
    credential.application_id === state.application.id
  );
}

export function getApiCredentialsForEnvironment(
  state = {},
  environmentType = "pilot"
) {
  const normalized = normalizeIntegrationPortalState(state);
  const environment = normalized.environments[environmentType];

  if (!hasId(environment)) {
    return EMPTY_LIST;
  }

  return getScopedApiCredentials(normalized).filter(
    credential => credential.environment_id === environment.id
  );
}

export function getActiveApiCredentials(
  state = {},
  environmentType = "pilot"
) {
  return getApiCredentialsForEnvironment(state, environmentType)
    .filter(credential => credential.status === "active");
}

export function getApiKeyCapacity(
  state = {},
  environmentType = "pilot"
) {
  const normalized = normalizeIntegrationPortalState(state);
  const maximum = MAX_ACTIVE_API_KEYS_PER_ENVIRONMENT;

  const available =
    hasId(normalized.organization) &&
    hasId(normalized.application) &&
    hasId(normalized.environments[environmentType]);

  const active = available
    ? getActiveApiCredentials(normalized, environmentType).length
    : 0;

  return {
    available,
    active,
    maximum,
    remaining: available ? Math.max(0, maximum - active) : 0,
    at_capacity: available && active >= maximum
  };
}

function hasPilotCredentialEligibility(state) {
  return (
    hasId(state.organization) &&
    hasId(state.application) &&
    hasId(state.environments.pilot) &&
    isSubmitted(getQuestionnaireStatus(state.organization)) &&
    isKybSubmitted(state.organization?.kyb_status) &&
    isEnabled(state.environments.pilot) &&
    getApprovedCorridors(state.organization).length > 0
  );
}

function canManageApiCredentials(state) {
  return (
    hasId(state.organization) &&
    hasId(state.application) &&
    !state.loading &&
    !state.one_time_secret &&
    !["suspended", "rejected"].includes(state.organization?.status)
  );
}

function canIssuePilotCredential(state) {
  return (
    canManageApiCredentials(state) &&
    hasPilotCredentialEligibility(state) &&
    getApiKeyCapacity(state, "pilot").remaining > 0
  );
}

function getCredentialActions(state, credential) {
  if (!canManageApiCredentials(state)) {
    return EMPTY_LIST;
  }

  const actions = [];

  if (credential.status === "active") {
    actions.push(PORTAL_ACTION.rename_credential);

    if (
      hasPilotCredentialEligibility(state) &&
      credential.environment_id === state.environments.pilot.id
    ) {
      actions.push(PORTAL_ACTION.rotate_credential);
    }
  }

  if (
    ["active", "rotating", "compromised"].includes(credential.status)
  ) {
    actions.push(PORTAL_ACTION.revoke_credential);
  }

  return actions;
}

function canManageCredential(state, credentialId, action) {
  const normalized = normalizeIntegrationPortalState(state);

  const credential = getScopedApiCredentials(normalized)
    .find(item => item.id === credentialId);

  return Boolean(
    credential &&
    getCredentialActions(normalized, credential).includes(action)
  );
}

export function canRenameApiCredential(state, credentialId) {
  return canManageCredential(
    state, credentialId, PORTAL_ACTION.rename_credential
  );
}

export function canRotateApiCredential(state, credentialId) {
  return canManageCredential(
    state, credentialId, PORTAL_ACTION.rotate_credential
  );
}

export function canRevokeApiCredential(state, credentialId) {
  return canManageCredential(
    state, credentialId, PORTAL_ACTION.revoke_credential
  );
}

function upsertCredential(credentials, credential) {
  if (!hasId(credential)) {
    return credentials;
  }

  if (!credentials.some(item => item?.id === credential.id)) {
    return [...credentials, credential];
  }

  return credentials.map(item =>
    item?.id === credential.id
      ? { ...item, ...credential }
      : item
  );
}

/* --------------------------------------------------
   State
-------------------------------------------------- */

export function createEmptyIntegrationPortalState() {
  return {
    organization: null,
    application: null,

    environments: {
      pilot: null,
      production: null
    },

    credentials: [],
    webhooks: [],
    audit_events: null,
    operations: null,
    kyb: null,
    pilot_access: null,
    production_status: null,
    selected_environment_type: "pilot",
    one_time_secret: null,
    error: null,
    loading: false,
    loaded: false
  };
}

export function normalizeIntegrationPortalState(input = {}) {
  const environments = input.environments || {};

  return {
    ...createEmptyIntegrationPortalState(),
    ...input,

    organization: input.organization || null,
    application: input.application || null,

    environments: {
      pilot:
        findEnvironment(environments, "pilot") ||
        findEnvironment(environments, "sandbox"),

      production: findEnvironment(environments, "production")
    },

    credentials: asArray(input.credentials),
    webhooks: asArray(input.webhooks),

    audit_events: Array.isArray(input.audit_events)
      ? input.audit_events : null,

    operations: Array.isArray(input.operations)
      ? input.operations : null,

    kyb: input.kyb || null,
    pilot_access: input.pilot_access || null,
    production_status: input.production_status || null,

    selected_environment_type:
      input.selected_environment_type === "production"
        ? "production" : "pilot",

    one_time_secret: input.one_time_secret || null,
    error: input.error || null,
    loading: input.loading === true,
    loaded: input.loaded === true
  };
}

/* --------------------------------------------------
   Selectors
-------------------------------------------------- */

export function getSelectedEnvironment(state = {}) {
  const normalized = normalizeIntegrationPortalState(state);

  return normalized.environments[
    normalized.selected_environment_type
  ] || null;
}

export function getPilotEnvironment(state = {}) {
  return normalizeIntegrationPortalState(state).environments.pilot;
}

export function getApprovedPilotCorridors(state = {}) {
  return getApprovedCorridors(
    normalizeIntegrationPortalState(state).organization
  );
}

export function getPortalStep(state = {}) {
  const normalized = normalizeIntegrationPortalState(state);

  if (!hasId(normalized.organization)) {
    return PORTAL_STEP.organization;
  }

  if (!hasId(normalized.application)) {
    return PORTAL_STEP.application;
  }

  if (!isSubmitted(getQuestionnaireStatus(normalized.organization))) {
    return PORTAL_STEP.questionnaire;
  }

  if (!isKybSubmitted(normalized.organization?.kyb_status)) {
    return PORTAL_STEP.kyb;
  }

  if (!isEnabled(normalized.environments.pilot)) {
    return PORTAL_STEP.pilot_access;
  }

  if (!getApprovedCorridors(normalized.organization).length) {
    return PORTAL_STEP.approved_corridors;
  }

  return PORTAL_STEP.api_keys;
}

export function derivePortalActions(state = {}) {
  const normalized = normalizeIntegrationPortalState(state);

  if (normalized.loading || normalized.one_time_secret) {
    return [];
  }

  if (!hasId(normalized.organization)) {
    return [PORTAL_ACTION.create_organization];
  }

  if (!hasId(normalized.application)) {
    return [PORTAL_ACTION.create_application];
  }

  const actions = new Set();

  if (!isSubmitted(getQuestionnaireStatus(normalized.organization))) {
    actions.add(PORTAL_ACTION.submit_questionnaire);
  }

  if (!isKybSubmitted(normalized.organization?.kyb_status)) {
    actions.add(PORTAL_ACTION.start_didit_kyb);
  }

  if (canIssuePilotCredential(normalized)) {
    actions.add(PORTAL_ACTION.issue_pilot_credential);
  }

  for (const credential of getScopedApiCredentials(normalized)) {
    for (const action of getCredentialActions(normalized, credential)) {
      actions.add(action);
    }
  }

  return [...actions];
}

export function canRunPortalAction(state, action) {
  return derivePortalActions(state).includes(action);
}

/* --------------------------------------------------
   Reducer
-------------------------------------------------- */

export function reduceIntegrationPortalState(state, event = {}) {
  const current = normalizeIntegrationPortalState(state);

  function complete(changes = {}) {
    return normalizeIntegrationPortalState({
      ...current,
      ...changes,
      loading: false,
      loaded: true,
      error: null
    });
  }

  switch (event.type) {
    case "loading":
      return {
        ...current,
        loading: true,
        error: null
      };

    case "loaded": {
      const sameScope =
        hasId(current.organization) &&
        hasId(current.application) &&
        current.organization.id === event.organization?.id &&
        current.application.id === event.application?.id;

      return complete({
        ...event,
        audit_events: event.audit_events ?? null,
        operations: event.operations ?? null,
        one_time_secret: sameScope ? current.one_time_secret : null
      });
    }

    case "activity_loaded":
      if (
        !current.organization?.id ||
        current.organization.id !== event.organization_id
      ) {
        return current;
      }

      return normalizeIntegrationPortalState({
        ...current,
        audit_events: event.audit_events === undefined
          ? current.audit_events : event.audit_events,
        operations: event.operations === undefined
          ? current.operations : event.operations
      });

    case "error":
      return {
        ...current,
        loading: false,
        loaded: true,
        error: event.error || null
      };

    case "organization_created":
      return complete({
        organization: event.organization,
        audit_events: null,
        operations: null,
        one_time_secret: null
      });

    case "application_created":
      return complete({
        application: event.application,
        environments: event.environments,
        one_time_secret: null
      });

    case "questionnaire_submitted":
      return complete({
        organization: event.organization || current.organization,
        pilot_access: event.pilot_access || current.pilot_access
      });

    case "credential_issued":
      return complete({
        credentials: upsertCredential(
          current.credentials, event.credential
        ),
        one_time_secret: event.secret || null
      });

    case "credential_renamed":
    case "credential_revoked":
      return complete({
        credentials: upsertCredential(
          current.credentials, event.credential
        )
      });

    case "credential_rotated":
      return complete({
        credentials: upsertCredential(
          upsertCredential(current.credentials, event.old_credential),
          event.credential
        ),
        one_time_secret: event.secret || null
      });

    case "kyb_started":
    case "kyb_status_updated":
      return complete({
        kyb: event.kyb || current.kyb,
        organization: event.organization || current.organization
      });

    case "pilot_access_updated":
      return complete({
        pilot_access: event.pilot_access || current.pilot_access,
        environments: event.environments || current.environments,
        organization: event.organization || current.organization
      });

    case "select_environment":
      return normalizeIntegrationPortalState({
        ...current,
        selected_environment_type: event.environment_type || "pilot"
      });

    case "clear_secret":
      return {
        ...current,
        one_time_secret: null
      };

    default:
      return current;
  }
}
