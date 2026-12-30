// partner-portal/js/portalActivity.js

export async function loadPortalActivity({
  api,
  organizationId
} = {}) {
  if (!organizationId) {
    return {
      audit_events: null
    };
  }

  try {
    const result =
      await api.listAuditEvents(organizationId);

    return {
      audit_events:
        Array.isArray(result.audit_events)
          ? result.audit_events
          : null
    };
  } catch (error) {
    if (
      error.status === 401 ||
      error.status === 403
    ) {
      throw error;
    }

    return {
      audit_events: null
    };
  }
}

export default {
  loadPortalActivity
};
