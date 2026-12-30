// partner-portal/js/portalActivity.js

async function loadCollection(request, key) {
  try {
    const result = await request();

    return Array.isArray(result?.[key])
      ? result[key]
      : null;
  } catch (error) {
    if (
      error?.status === 401 ||
      error?.status === 403
    ) {
      throw error;
    }

    return null;
  }
}

export async function loadPortalActivity({
  api,
  organizationId
} = {}) {
  if (!organizationId) {
    return {
      audit_events: null,
      operations: null
    };
  }

  const [auditEvents, operations] =
    await Promise.all([
      loadCollection(
        () => api.listAuditEvents(organizationId),
        "audit_events"
      ),

      loadCollection(
        () => api.listOperations(organizationId),
        "operations"
      )
    ]);

  return {
    audit_events: auditEvents,
    operations
  };
}

export default {
  loadPortalActivity
};
