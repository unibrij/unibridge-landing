// partner-portal/js/portalAuth.js

import {
  normalizeString,
  pickFirst
} from "./portalUtils.js";

export function readPortalTokenFromUrl() {
  const params =
    new URLSearchParams(window.location.search);

  return normalizeString(
    params.get("portal_token")
  );
}

export function removePortalTokenFromUrl() {
  const url =
    new URL(window.location.href);

  if (!url.searchParams.has("portal_token")) {
    return;
  }

  url.searchParams.delete("portal_token");

  window.history.replaceState(
    {},
    document.title,
    `${url.pathname}${url.search}${url.hash}`
  );
}

function normalizePortalSession(result) {
  const organization =
    pickFirst(result?.organizations);

  if (!organization?.id) {
    throw new Error(
      "No organization was found for this portal session."
    );
  }

  const sessionId =
    normalizeString(result?.session?.id);

  const expiresAt =
    normalizeString(result?.session?.expires_at);

  const expiresAtMs =
    Date.parse(expiresAt);

  if (
    !sessionId ||
    result?.session?.verified !== true ||
    !Number.isFinite(expiresAtMs) ||
    expiresAtMs <= Date.now()
  ) {
    throw new Error("Invalid portal session.");
  }

  return {
    organization,
    sessionId,
    expiresAt
  };
}

export async function verifyPortalToken({
  api
} = {}) {
  const portalToken =
    readPortalTokenFromUrl();

  if (!portalToken) {
    return {
      handled: false,
      organization: null
    };
  }

  try {
    const result =
      await api.verifyPortalSession({
        portal_token: portalToken
      });

    return {
      handled: true,
      ...normalizePortalSession(result)
    };
  } finally {
    removePortalTokenFromUrl();
  }
}

export async function restorePortalSession({
  api
} = {}) {
  try {
    const result =
      await api.restorePortalSession();

    return {
      restored: true,
      ...normalizePortalSession(result)
    };
  } catch (error) {
    if (
      error?.code === "portal_access_required" ||
      error?.code === "portal_access_invalid" ||
      error?.code === "portal_access_denied"
    ) {
      return {
        restored: false,
        organization: null
      };
    }

    throw error;
  }
}

export async function requestPortalLink({
  api,
  ownerEmail
} = {}) {
  return api.startPortalSession({
    owner_email: normalizeString(ownerEmail)
  });
}

export default {
  readPortalTokenFromUrl,
  removePortalTokenFromUrl,
  verifyPortalToken,
  restorePortalSession,
  requestPortalLink
};
