// developers/assets/navigation.js

const DEVELOPERS_BASE = "/developers";

/*
==================================================
Navigation Sections
==================================================
*/

export const DEVELOPERS_SECTIONS = Object.freeze({
  OVERVIEW: "overview",
  GUIDES: "guides",
  API_REFERENCE: "api-reference"
});

/*
==================================================
Navigation Registry
==================================================
*/

const navigation = [

  /*
  --------------------------------------------------
  Overview
  --------------------------------------------------
  */

  {
    id: "overview",
    title: "Overview",
    section: DEVELOPERS_SECTIONS.OVERVIEW,

    items: [
      {
        id: "overview",
        title: "Overview",
        path: "/",
        published: true
      }
    ]
  },

  /*
  --------------------------------------------------
  Guides — Getting Started
  --------------------------------------------------
  */

  {
    id: "getting-started",
    title: "Getting Started",
    section: DEVELOPERS_SECTIONS.GUIDES,

    items: [
      {
        id: "guides-overview",
        title: "Guides Overview",
        path: "/guides/",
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
        published: true
      },
      {
        id: "environments",
        title: "Environments",
        path: "/getting-started/environments.html",
        published: false
      }
    ]
  },

  /*
  --------------------------------------------------
  Guides — Capabilities
  --------------------------------------------------
  */

  {
    id: "capabilities",
    title: "Capabilities",
    section: DEVELOPERS_SECTIONS.GUIDES,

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

  /*
  --------------------------------------------------
  Guides — Integration Models
  --------------------------------------------------
  */

  {
    id: "integrations",
    title: "Integration Guides",
    section: DEVELOPERS_SECTIONS.GUIDES,

    items: [
      {
        id: "hosted",
        title: "Hosted",
        path: "/integrations/hosted/",
        published: false
      },
      {
        id: "embedded",
        title: "Embedded",
        path: "/integrations/embedded/",
        published: false
      },
      {
        id: "direct-api",
        title: "Direct API",
        path: "/integrations/api/",
        published: false
      },
      {
        id: "branding",
        title: "Branding",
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

  /*
  --------------------------------------------------
  Guides — Coverage
  --------------------------------------------------
  */

  {
    id: "coverage",
    title: "Coverage",
    section: DEVELOPERS_SECTIONS.GUIDES,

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
        title: "Settlement Assets",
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

  /*
  --------------------------------------------------
  Guides — Testing & Go-live
  --------------------------------------------------
  */

  {
    id: "testing",
    title: "Testing & Go-live",
    section: DEVELOPERS_SECTIONS.GUIDES,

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
        title: "Pilot",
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

  /*
  --------------------------------------------------
  Guides — Resources
  --------------------------------------------------
  */

  {
    id: "resources",
    title: "Resources",
    section: DEVELOPERS_SECTIONS.GUIDES,

    items: [
      {
        id: "security",
        title: "Security",
        path: "/resources/security.html",
        published: false
      },
      {
        id: "compliance",
        title: "Compliance",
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
  },

  /*
  --------------------------------------------------
  API Reference — Getting Started
  --------------------------------------------------
  */

  {
    id: "api-reference",
    title: "API Reference",
    section: DEVELOPERS_SECTIONS.API_REFERENCE,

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
        id: "idempotency",
        title: "Idempotency",
        path: "/api-reference/idempotency.html",
        published: false
      },
      {
        id: "errors",
        title: "Errors",
        path: "/api-reference/errors.html",
        published: false
      }
    ]
  },

  /*
  --------------------------------------------------
  API Reference — Resources
  --------------------------------------------------
  */

  {
    id: "api-resources",
    title: "API Resources",
    section: DEVELOPERS_SECTIONS.API_REFERENCE,

    items: [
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
        id: "pis-api",
        title: "Payment Initiation",
        path: "/api-reference/payment-initiation.html",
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
      }
    ]
  },

  /*
  --------------------------------------------------
  API Reference — Webhooks
  --------------------------------------------------
  */

  {
    id: "api-webhooks",
    title: "Webhooks",
    section: DEVELOPERS_SECTIONS.API_REFERENCE,

    items: [
      {
        id: "webhooks",
        title: "Webhooks Overview",
        path: "/api-reference/webhooks.html",
        published: false
      },
      {
        id: "webhook-events",
        title: "Event Types",
        path: "/api-reference/webhook-events.html",
        published: false
      },
      {
        id: "webhook-signatures",
        title: "Signature Verification",
        path: "/api-reference/webhook-signatures.html",
        published: false
      }
    ]
  }
];

/*
==================================================
Immutable Navigation Registry
==================================================
*/

navigation.forEach((group) => {

  group.items.forEach((item) => {
    Object.freeze(item);
  });

  Object.freeze(group.items);
  Object.freeze(group);

});

export const DEVELOPERS_NAVIGATION =
  Object.freeze(navigation);

/*
==================================================
Primary Navigation
==================================================
*/

const primaryNavigation = [

  {
    id: "overview",
    title: "Overview",
    section: DEVELOPERS_SECTIONS.OVERVIEW,
    pageId: "overview"
  },

  {
    id: "guides",
    title: "Guides",
    section: DEVELOPERS_SECTIONS.GUIDES,
    pageId: "guides-overview"
  },

  {
    id: "api-reference",
    title: "API Reference",
    section: DEVELOPERS_SECTIONS.API_REFERENCE,
    pageId: "api-overview"
  },

  {
    id: "unibridge",
    title: "UniBridge",
    section: null,
    href: "/"
  }

];

primaryNavigation.forEach((item) => {
  Object.freeze(item);
});

export const DEVELOPERS_PRIMARY_NAVIGATION =
  Object.freeze(primaryNavigation);

/*
==================================================
Path Utilities
==================================================
*/

export function normalizePath(path = "/") {

  let normalized = String(path || "/")
    .split(/[?#]/)[0]
    .replace(/\/+/g, "/");

  if (!normalized.startsWith("/")) {
    normalized = `/${normalized}`;
  }

  normalized = normalized.replace(
    /\/index\.html$/,
    "/"
  );

  if (normalized.length > 1) {
    normalized = normalized.replace(/\/+$/, "");
  }

  return normalized || "/";

}

export function buildPageUrl(path = "/") {

  const normalized = normalizePath(path);

  if (
    normalized === DEVELOPERS_BASE ||
    normalized.startsWith(`${DEVELOPERS_BASE}/`)
  ) {

    return normalized.endsWith(".html")
      ? normalized
      : `${normalized}/`;

  }

  if (normalized === "/") {
    return `${DEVELOPERS_BASE}/`;
  }

  const url = `${DEVELOPERS_BASE}${normalized}`;

  return url.endsWith(".html")
    ? url
    : `${url}/`;

}

/*
==================================================
Navigation Entry Builder
==================================================
*/

function buildNavigationEntry(item, group) {

  return {
    ...item,
    href: buildPageUrl(item.path),
    groupId: group.id,
    groupTitle: group.title,
    section: group.section
  };

}

/*
==================================================
Published Navigation
==================================================
*/

export function getPublishedNavigation(
  section = null
) {

  return DEVELOPERS_NAVIGATION

    .filter((group) => {

      return !section ||
        group.section === section;

    })

    .map((group) => {

      const items = group.items

        .filter((item) => item.published)

        .map((item) => {

          return buildNavigationEntry(
            item,
            group
          );

        });

      return {
        ...group,
        items
      };

    })

    .filter((group) => {
      return group.items.length > 0;
    });

}

/*
==================================================
Published Pages
==================================================
*/

export function getPublishedPages(
  section = null
) {

  return getPublishedNavigation(section)

    .flatMap((group) => group.items);

}

/*
==================================================
Page Lookup
==================================================
*/

export function getPageById(pageId) {

  if (!pageId) {
    return null;
  }

  for (const group of DEVELOPERS_NAVIGATION) {

    const item = group.items.find(
      (entry) => entry.id === pageId
    );

    if (item) {

      return buildNavigationEntry(
        item,
        group
      );

    }

  }

  return null;

}

/*
==================================================
Current Page
==================================================
*/

export function getCurrentPage(
  pathname = window.location.pathname
) {

  const currentPath = normalizePath(pathname);

  return getPublishedPages().find((page) => {

    return normalizePath(page.href) ===
      currentPath;

  }) || null;

}

/*
==================================================
Current Navigation Group
==================================================
*/

export function getCurrentGroup(
  pathname = window.location.pathname
) {

  const currentPage = getCurrentPage(pathname);

  if (!currentPage) {
    return null;
  }

  return getPublishedNavigation(
    currentPage.section
  ).find((group) => {

    return group.id === currentPage.groupId;

  }) || null;

}

/*
==================================================
Current Navigation Section
==================================================
*/

export function getCurrentSection(
  pathname = window.location.pathname
) {

  const currentPage = getCurrentPage(pathname);

  return currentPage
    ? currentPage.section
    : null;

}

/*
==================================================
Section Availability
==================================================
*/

export function isSectionPublished(section) {

  if (!section) {
    return false;
  }

  return getPublishedPages(section).length > 0;

}

/*
==================================================
Section Entry Page
==================================================
*/

export function getSectionEntryPage(section) {

  const primaryItem =
    DEVELOPERS_PRIMARY_NAVIGATION.find(
      (item) => item.section === section
    );

  if (primaryItem?.pageId) {

    const entryPage = getPageById(
      primaryItem.pageId
    );

    if (entryPage?.published) {
      return entryPage;
    }

  }

  return getPublishedPages(section)[0] || null;

}

/*
==================================================
Primary Navigation Resolver
==================================================
*/

export function getPrimaryNavigation(
  pathname = window.location.pathname
) {

  const currentSection =
    getCurrentSection(pathname);

  return DEVELOPERS_PRIMARY_NAVIGATION.map(
    (item) => {

      if (item.href) {

        return {
          ...item,
          published: true,
          active: false
        };

      }

      const entryPage = getSectionEntryPage(
        item.section
      );

      const published = Boolean(entryPage);

      return {
        ...item,

        href: published
          ? entryPage.href
          : null,

        published,

        active:
          published &&
          currentSection === item.section
      };

    }
  );

}

/*
==================================================
Contextual Sidebar Navigation
==================================================
*/

export function getSidebarNavigation(
  pathname = window.location.pathname
) {

  const currentSection =
    getCurrentSection(pathname);

  if (
    currentSection ===
      DEVELOPERS_SECTIONS.GUIDES
  ) {

    return getPublishedNavigation(
      DEVELOPERS_SECTIONS.GUIDES
    );

  }

  if (
    currentSection ===
      DEVELOPERS_SECTIONS.API_REFERENCE
  ) {

    return getPublishedNavigation(
      DEVELOPERS_SECTIONS.API_REFERENCE
    );

  }

  return [];

}

/*
==================================================
Previous / Next Navigation
==================================================
*/

export function getAdjacentPages(
  pathname = window.location.pathname
) {

  const currentPage = getCurrentPage(pathname);

  if (!currentPage) {

    return {
      previous: null,
      next: null
    };

  }

  const pages = getPublishedPages(
    currentPage.section
  );

  const index = pages.findIndex(
    (page) => page.id === currentPage.id
  );

  if (index === -1) {

    return {
      previous: null,
      next: null
    };

  }

  return {

    previous:
      index > 0
        ? pages[index - 1]
        : null,

    next:
      index < pages.length - 1
        ? pages[index + 1]
        : null

  };

}
