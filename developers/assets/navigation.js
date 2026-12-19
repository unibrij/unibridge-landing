// developers/assets/navigation.js

/*
--------------------------------------------------
UniBridge Developers — Navigation Registry
--------------------------------------------------

Single source of truth for:

- Documentation sections
- Capability pages
- Integration guides
- API reference
- Navigation visibility
- Page ordering
- Active page resolution

Only published pages are exposed in navigation.

--------------------------------------------------
*/

const DEVELOPERS_BASE = "/developers";


/*
--------------------------------------------------
Navigation Registry
--------------------------------------------------
*/

const navigation = [

  {
    id: "getting-started",
    title: "Getting Started",

    items: [
      {
        id: "overview",
        title: "Overview",
        path: "/",
        published: false
      },
      {
        id: "quickstart",
        title: "Quickstart",
        path: "/getting-started/quickstart.html",
        published: false
      },
      {
        id: "operating-model",
        title: "Operating Model",
        path: "/getting-started/operating-model.html",
        published: false
      },
      {
        id: "environments",
        title: "Environments",
        path: "/getting-started/environments.html",
        published: false
      }
    ]
  },

  {
    id: "capabilities",
    title: "Capabilities",

    items: [
      {
        id: "pis",
        title: "Payment Initiation",
        path: "/pis/",
        published: true
      },
      {
        id: "fiat-onramp",
        title: "Fiat On-ramp",
        path: "/fiat-onramp/",
        published: false
      },
      {
        id: "receive",
        title: "Receive",
        path: "/receive/",
        published: false
      },
      {
        id: "payouts",
        title: "Global Payouts",
        path: "/payouts/",
        published: false
      }
    ]
  },

  {
    id: "integrations",
    title: "Integration Guides",

    items: [
      {
        id: "hosted",
        title: "Hosted Integration",
        path: "/integrations/hosted/",
        published: false
      },
      {
        id: "embedded",
        title: "Embedded Integration",
        path: "/integrations/embedded/",
        published: false
      },
      {
        id: "direct-api",
        title: "Direct API Integration",
        path: "/integrations/api/",
        published: false
      },
      {
        id: "branding",
        title: "Partner Branding",
        path: "/integrations/branding.html",
        published: false
      },
      {
        id: "customer-identity",
        title: "Customer Identity",
        path: "/integrations/customer-identity.html",
        published: false
      }
    ]
  },

  {
    id: "api-reference",
    title: "API Reference",

    items: [
      {
        id: "api-overview",
        title: "API Overview",
        path: "/api-reference/",
        published: false
      },
      {
        id: "authentication",
        title: "Authentication",
        path: "/api-reference/authentication.html",
        published: false
      },
      {
        id: "customers-api",
        title: "Customers",
        path: "/api-reference/customers.html",
        published: false
      },
      {
        id: "quotes-api",
        title: "Quotes",
        path: "/api-reference/quotes.html",
        published: false
      },
      {
        id: "collections-api",
        title: "Collections",
        path: "/api-reference/collections.html",
        published: false
      },
      {
        id: "receive-api",
        title: "Receive",
        path: "/api-reference/receive.html",
        published: false
      },
      {
        id: "payouts-api",
        title: "Payouts",
        path: "/api-reference/payouts.html",
        published: false
      },
      {
        id: "funding-api",
        title: "Funding",
        path: "/api-reference/funding.html",
        published: false
      },
      {
        id: "webhooks",
        title: "Webhooks",
        path: "/api-reference/webhooks.html",
        published: false
      },
      {
        id: "errors",
        title: "Errors",
        path: "/api-reference/errors.html",
        published: false
      },
      {
        id: "idempotency",
        title: "Idempotency",
        path: "/api-reference/idempotency.html",
        published: false
      }
    ]
  },

  {
    id: "coverage",
    title: "Coverage",

    items: [
      {
        id: "supported-markets",
        title: "Supported Markets",
        path: "/coverage/",
        published: false
      },
      {
        id: "currencies",
        title: "Currencies",
        path: "/coverage/currencies.html",
        published: false
      },
      {
        id: "payment-methods",
        title: "Payment Methods",
        path: "/coverage/payment-methods.html",
        published: false
      },
      {
        id: "settlement-assets",
        title: "Settlement Assets & Networks",
        path: "/coverage/settlement-assets.html",
        published: false
      },
      {
        id: "transaction-limits",
        title: "Transaction Limits",
        path: "/coverage/limits.html",
        published: false
      }
    ]
  },

  {
    id: "testing",
    title: "Testing & Go-live",

    items: [
      {
        id: "testing-overview",
        title: "Testing Overview",
        path: "/testing/",
        published: false
      },
      {
        id: "test-scenarios",
        title: "Test Scenarios",
        path: "/testing/scenarios.html",
        published: false
      },
      {
        id: "pilot",
        title: "Self-service Pilot",
        path: "/testing/pilot.html",
        published: false
      },
      {
        id: "production-access",
        title: "Production Access",
        path: "/testing/production-access.html",
        published: false
      },
      {
        id: "go-live-checklist",
        title: "Go-live Checklist",
        path: "/testing/go-live.html",
        published: false
      }
    ]
  },

  {
    id: "resources",
    title: "Resources",

    items: [
      {
        id: "security",
        title: "Security",
        path: "/resources/security.html",
        published: false
      },
      {
        id: "compliance",
        title: "Compliance Responsibilities",
        path: "/resources/compliance.html",
        published: false
      },
      {
        id: "transaction-lifecycle",
        title: "Transaction Lifecycle",
        path: "/resources/transaction-lifecycle.html",
        published: false
      },
      {
        id: "reconciliation",
        title: "Reconciliation",
        path: "/resources/reconciliation.html",
        published: false
      },
      {
        id: "changelog",
        title: "Changelog",
        path: "/resources/changelog.html",
        published: false
      },
      {
        id: "support",
        title: "Support",
        path: "/resources/support.html",
        published: false
      }
    ]
  }

];


/*
--------------------------------------------------
Freeze Registry
--------------------------------------------------
*/

for (const group of navigation) {

  for (const item of group.items) {
    Object.freeze(item);
  }

  Object.freeze(group.items);
  Object.freeze(group);

}

export const DEVELOPERS_NAVIGATION =
  Object.freeze(navigation);


/*
--------------------------------------------------
Normalize Documentation Path
--------------------------------------------------
*/

export function normalizePath(path = "/") {

  let normalized = String(path || "/")
    .trim()
    .split(/[?#]/)[0];

  normalized = normalized.replace(/\/+/g, "/");

  if (!normalized.startsWith("/")) {
    normalized = `/${normalized}`;
  }

  normalized = normalized.replace(
    /\/index\.html$/,
    "/"
  );

  normalized = normalized.replace(/\/+$/, "");

  return normalized || "/";

}


/*
--------------------------------------------------
Build Public Documentation URL
--------------------------------------------------
*/

export function buildPageUrl(path = "/") {

  const relativePath = String(path || "/");

  return `${DEVELOPERS_BASE}${
    relativePath.startsWith("/")
      ? relativePath
      : `/${relativePath}`
  }`;

}


/*
--------------------------------------------------
Published Navigation
--------------------------------------------------
*/

export function getPublishedNavigation() {

  return DEVELOPERS_NAVIGATION

    .map(group => ({

      id: group.id,

      title: group.title,

      items: group.items

        .filter(item => item.published === true)

        .map(item => ({
          ...item,
          href: buildPageUrl(item.path)
        }))

    }))

    .filter(group => group.items.length > 0);

}


/*
--------------------------------------------------
Published Pages — Flat List
--------------------------------------------------
*/

export function getPublishedPages() {

  return getPublishedNavigation()

    .flatMap(group =>

      group.items.map(item => ({

        ...item,

        groupId: group.id,

        groupTitle: group.title

      }))

    );

}


/*
--------------------------------------------------
Find Page by ID
--------------------------------------------------
*/

export function getPageById(pageId) {

  if (!pageId) {
    return null;
  }

  return getPublishedPages()

    .find(page => page.id === pageId)

    || null;

}


/*
--------------------------------------------------
Resolve Current Page
--------------------------------------------------
*/

export function getCurrentPage(
  pathname = window.location.pathname
) {

  const currentPath = normalizePath(pathname);

  return getPublishedPages()

    .find(page =>

      normalizePath(page.href) === currentPath

    )

    || null;

}


/*
--------------------------------------------------
Resolve Active Navigation Group
--------------------------------------------------
*/

export function getCurrentGroup(
  pathname = window.location.pathname
) {

  const page = getCurrentPage(pathname);

  if (!page) {
    return null;
  }

  return getPublishedNavigation()

    .find(group => group.id === page.groupId)

    || null;

}


/*
--------------------------------------------------
Previous / Next Page
--------------------------------------------------
*/

export function getAdjacentPages(
  pathname = window.location.pathname
) {

  const pages = getPublishedPages();

  const currentPath = normalizePath(pathname);

  const currentIndex = pages.findIndex(

    page => normalizePath(page.href) === currentPath

  );

  if (currentIndex === -1) {

    return {
      previous: null,
      current: null,
      next: null
    };

  }

  return {

    previous:
      pages[currentIndex - 1] || null,

    current:
      pages[currentIndex],

    next:
      pages[currentIndex + 1] || null

  };

}
