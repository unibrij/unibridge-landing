// developers/assets/developers.js

import {
  getPrimaryNavigation,
  getSidebarNavigation,
  getCurrentPage,
  getAdjacentPages
} from "./navigation.js";


/*
--------------------------------------------------
DOM Utilities
--------------------------------------------------
*/

function createElement(
  tag,
  className = "",
  text = ""
) {

  const element = document.createElement(tag);

  if (className) {
    element.className = className;
  }

  if (text) {
    element.textContent = text;
  }

  return element;

}


function createLink(
  href,
  text,
  className = ""
) {

  const link = createElement(
    "a",
    className,
    text
  );

  link.href = href;

  return link;

}


/*
--------------------------------------------------
Primary Navigation
--------------------------------------------------
*/

function createPrimaryNavigationItem(
  item,
  mobile = false
) {

  const className = mobile
    ? "nav-link"
    : "primary-nav-link";

  if (!item.published || !item.href) {

    const unavailable = createElement(
      "span",
      `${className} unavailable`,
      item.title
    );

    unavailable.setAttribute(
      "aria-disabled",
      "true"
    );

    unavailable.title =
      "Documentation forthcoming";

    return unavailable;

  }

  const link = createLink(
    item.href,
    item.title,
    className
  );

  if (item.active) {

    link.classList.add("active");

    link.setAttribute(
      "aria-current",
      "location"
    );

  }

  return link;

}


function renderPrimaryNavigation() {

  const containers = document.querySelectorAll(
    "[data-developers-primary-navigation]"
  );

  if (!containers.length) {
    return;
  }

  const items = getPrimaryNavigation();

  for (const container of containers) {

    const fragment =
      document.createDocumentFragment();

    for (const item of items) {

      fragment.appendChild(

        createPrimaryNavigationItem(item)

      );

    }

    container.replaceChildren(fragment);

  }

}


/*
--------------------------------------------------
Mobile Primary Navigation
--------------------------------------------------
*/

function renderMobilePrimaryNavigation() {

  const containers = document.querySelectorAll(
    "[data-developers-mobile-navigation]"
  );

  if (!containers.length) {
    return;
  }

  const items = getPrimaryNavigation();

  for (const container of containers) {

    const group = createElement(
      "div",
      "nav-group"
    );

    const heading = createElement(
      "div",
      "nav-group-title",
      "Developer Platform"
    );

    group.appendChild(heading);

    for (const item of items) {

      group.appendChild(

        createPrimaryNavigationItem(
          item,
          true
        )

      );

    }

    container.replaceChildren(group);

  }

}


/*
--------------------------------------------------
Contextual Sidebar Navigation
--------------------------------------------------
*/

function renderNavigation() {

  const containers = document.querySelectorAll(
    "[data-developers-navigation]"
  );

  if (!containers.length) {
    return;
  }

  const groups = getSidebarNavigation();

  const currentPage = getCurrentPage();

  for (const container of containers) {

    const fragment =
      document.createDocumentFragment();

    for (const group of groups) {

      const section = createElement(
        "div",
        "nav-group"
      );

      const heading = createElement(
        "div",
        "nav-group-title",
        group.title
      );

      section.appendChild(heading);

      for (const item of group.items) {

        const link = createLink(
          item.href,
          item.title,
          "nav-link"
        );

        if (currentPage?.id === item.id) {

          link.classList.add("active");

          link.setAttribute(
            "aria-current",
            "page"
          );

        }

        section.appendChild(link);

      }

      fragment.appendChild(section);

    }

    container.replaceChildren(fragment);

    container.hidden = groups.length === 0;

  }

}


/*
--------------------------------------------------
Breadcrumbs
--------------------------------------------------
*/

function renderBreadcrumbs() {

  const containers = document.querySelectorAll(
    "[data-developers-breadcrumbs]"
  );

  const page = getCurrentPage();

  if (!page || !containers.length) {
    return;
  }

  const primaryItem = getPrimaryNavigation().find(
    item => item.section === page.section
  );

  for (const container of containers) {

    const fragment =
      document.createDocumentFragment();

    /*
    --------------------------------------------------
    Section
    --------------------------------------------------
    */

    if (
      primaryItem?.published
      && primaryItem.href
      && primaryItem.id !== "overview"
    ) {

      const section = createLink(
        primaryItem.href,
        primaryItem.title
      );

      const separator = createElement(
        "span",
        "",
        "/"
      );

      separator.setAttribute(
        "aria-hidden",
        "true"
      );

      fragment.append(
        section,
        separator
      );

    }

    /*
    --------------------------------------------------
    Group
    --------------------------------------------------
    */

    if (
      page.groupTitle
      && page.groupTitle !== page.title
      && page.groupTitle !== primaryItem?.title
    ) {

      const group = createElement(
        "span",
        "",
        page.groupTitle
      );

      const separator = createElement(
        "span",
        "",
        "/"
      );

      separator.setAttribute(
        "aria-hidden",
        "true"
      );

      fragment.append(
        group,
        separator
      );

    }

    /*
    --------------------------------------------------
    Current Page
    --------------------------------------------------
    */

    const current = createElement(
      "span",
      "",
      page.title
    );

    current.setAttribute(
      "aria-current",
      "page"
    );

    fragment.appendChild(current);

    container.replaceChildren(fragment);

  }

}


/*
--------------------------------------------------
Previous / Next Navigation
--------------------------------------------------
*/

function createPagerLink(
  page,
  direction
) {

  const link = createLink(
    page.href,
    "",
    direction
  );

  const label = createElement(
    "span",
    "pager-label",
    direction === "prev"
      ? "Previous"
      : "Next"
  );

  const title = createElement(
    "span",
    "",
    page.title
  );

  link.append(label, title);

  return link;

}


function renderPager() {

  const containers = document.querySelectorAll(
    "[data-developers-pager]"
  );

  if (!containers.length) {
    return;
  }

  const {
    previous,
    next
  } = getAdjacentPages();

  for (const container of containers) {

    container.replaceChildren();

    if (!previous && !next) {

      container.hidden = true;

      continue;

    }

    container.hidden = false;

    container.classList.add("pager");

    container.appendChild(

      previous
        ? createPagerLink(previous, "prev")
        : createElement("span")

    );

    container.appendChild(

      next
        ? createPagerLink(next, "next")
        : createElement("span")

    );

  }

}


/*
--------------------------------------------------
Mobile Navigation
--------------------------------------------------
*/

function initializeMobileNavigation() {

  const sidebar = document.querySelector(
    ".docs-sidebar"
  );

  const overlay = document.querySelector(
    ".docs-overlay"
  );

  const toggles = Array.from(

    document.querySelectorAll(
      "[data-developers-menu-toggle]"
    )

  );

  if (!sidebar || !toggles.length) {
    return;
  }

  const mobileViewport = window.matchMedia(
    "(max-width: 900px)"
  );

  let isOpen = false;

  let previousFocus = null;

  let backgroundElements = [];


  /*
  --------------------------------------------------
  Sidebar Accessibility
  --------------------------------------------------
  */

  if (!sidebar.id) {

    sidebar.id = "developers-sidebar";

  }

  sidebar.setAttribute(
    "tabindex",
    "-1"
  );

  for (const toggle of toggles) {

    toggle.setAttribute(
      "aria-controls",
      sidebar.id
    );

    toggle.setAttribute(
      "aria-expanded",
      "false"
    );

  }


  function getFocusableElements() {

    return Array.from(

      sidebar.querySelectorAll(
        [
          "a[href]",
          "button:not([disabled])",
          "input:not([disabled])",
          "select:not([disabled])",
          "textarea:not([disabled])",
          '[tabindex]:not([tabindex="-1"])'
        ].join(",")
      )

    ).filter(element =>

      element.tabIndex >= 0

      && element.getClientRects().length > 0

    );

  }


  /*
  --------------------------------------------------
  Background Interaction
  --------------------------------------------------
  */

  function disableBackground() {

    backgroundElements = [];

    let current = sidebar;

    while (
      current
      && current !== document.body
    ) {

      const parent = current.parentElement;

      if (!parent) {
        break;
      }

      for (const sibling of parent.children) {

        if (
          sibling === current
          || sibling === overlay
          || sibling.contains(overlay)
          || sibling.matches(
            "script, style, link"
          )
        ) {
          continue;
        }

        backgroundElements.push({

          element: sibling,

          wasInert: sibling.inert

        });

        sibling.inert = true;

      }

      current = parent;

    }

  }


  function restoreBackground() {

    for (const entry of backgroundElements) {

      entry.element.inert = entry.wasInert;

    }

    backgroundElements = [];

  }


  /*
  --------------------------------------------------
  Open Menu
  --------------------------------------------------
  */

  function openMenu() {

    if (
      isOpen
      || !mobileViewport.matches
    ) {
      return;
    }

    previousFocus = document.activeElement;

    isOpen = true;

    sidebar.inert = false;

    sidebar.removeAttribute("aria-hidden");

    sidebar.classList.add("is-open");

    sidebar.setAttribute(
      "role",
      "dialog"
    );

    sidebar.setAttribute(
      "aria-modal",
      "true"
    );

    if (
      !sidebar.hasAttribute("aria-label")
      && !sidebar.hasAttribute("aria-labelledby")
    ) {

      sidebar.setAttribute(
        "aria-label",
        "Developer navigation"
      );

    }

    overlay?.classList.add("is-visible");

    document.body.classList.add(
      "docs-menu-open"
    );

    for (const toggle of toggles) {

      toggle.setAttribute(
        "aria-expanded",
        "true"
      );

    }

    const focusable = getFocusableElements();

    const target = focusable[0] || sidebar;

    target.focus();

    disableBackground();

  }


  /*
  --------------------------------------------------
  Close Menu
  --------------------------------------------------
  */

  function closeMenu(
    restoreFocus = true
  ) {

    const wasOpen = isOpen;

    isOpen = false;

    restoreBackground();

    sidebar.classList.remove("is-open");

    sidebar.removeAttribute("role");

    sidebar.removeAttribute("aria-modal");

    overlay?.classList.remove("is-visible");

    document.body.classList.remove(
      "docs-menu-open"
    );

    for (const toggle of toggles) {

      toggle.setAttribute(
        "aria-expanded",
        "false"
      );

    }

    if (
      wasOpen
      && restoreFocus
      && previousFocus?.isConnected
    ) {

      previousFocus.focus();

    }

    sidebar.inert = mobileViewport.matches;

    if (mobileViewport.matches) {

      sidebar.setAttribute(
        "aria-hidden",
        "true"
      );

    } else {

      sidebar.removeAttribute("aria-hidden");

    }

    previousFocus = null;

  }


  /*
  --------------------------------------------------
  Menu Controls
  --------------------------------------------------
  */

  for (const toggle of toggles) {

    toggle.addEventListener(
      "click",
      () => {

        if (isOpen) {

          closeMenu();

        } else {

          openMenu();

        }

      }
    );

  }

  overlay?.addEventListener(
    "click",
    () => closeMenu()
  );

  sidebar.addEventListener(
    "click",
    event => {

      const closeButton = event.target.closest(
        "[data-developers-menu-close]"
      );

      if (closeButton) {

        closeMenu();

        return;

      }

      const link = event.target.closest(
        "a[href]"
      );

      if (link && isOpen) {

        closeMenu();

      }

    }
  );


  /*
  --------------------------------------------------
  Keyboard Navigation
  --------------------------------------------------
  */

  document.addEventListener(
    "keydown",
    event => {

      if (!isOpen) {
        return;
      }

      if (event.key === "Escape") {

        event.preventDefault();

        closeMenu();

        return;

      }

      if (event.key !== "Tab") {
        return;
      }

      const focusable = getFocusableElements();

      if (!focusable.length) {

        event.preventDefault();

        sidebar.focus();

        return;

      }

      const first = focusable[0];

      const last =
        focusable[focusable.length - 1];

      const active = document.activeElement;

      if (!focusable.includes(active)) {

        event.preventDefault();

        if (event.shiftKey) {

          last.focus();

        } else {

          first.focus();

        }

        return;

      }

      if (
        event.shiftKey
        && active === first
      ) {

        event.preventDefault();

        last.focus();

      } else if (
        !event.shiftKey
        && active === last
      ) {

        event.preventDefault();

        first.focus();

      }

    }
  );


  /*
  --------------------------------------------------
  Responsive State Synchronization
  --------------------------------------------------
  */

  function synchronizeViewport() {

    const focusWasInside = sidebar.contains(
      document.activeElement
    );

    closeMenu(false);

    if (
      mobileViewport.matches
      && focusWasInside
    ) {

      const visibleToggle = toggles.find(
        toggle =>
          toggle.getClientRects().length > 0
      );

      visibleToggle?.focus();

    }

  }

  mobileViewport.addEventListener(
    "change",
    synchronizeViewport
  );

  synchronizeViewport();

}


/*
--------------------------------------------------
Code Language Resolution
--------------------------------------------------
*/

function resolveCodeLanguage(code) {

  const explicit = code.dataset.language;

  if (explicit) {

    return explicit.toLowerCase();

  }

  const languageClass = Array.from(
    code.classList
  ).find(className =>

    className.startsWith("language-")

  );

  if (languageClass) {

    return languageClass

      .replace("language-", "")

      .toLowerCase();

  }

  return "text";

}


/*
--------------------------------------------------
Code Language Labels
--------------------------------------------------
*/

const LANGUAGE_LABELS = Object.freeze({

  json: "JSON",

  bash: "Bash",

  shell: "Shell",

  sh: "Shell",

  curl: "cURL",

  http: "HTTP",

  javascript: "JavaScript",

  js: "JavaScript",

  typescript: "TypeScript",

  ts: "TypeScript",

  html: "HTML",

  text: "Example"

});


/*
--------------------------------------------------
Syntax Highlighting — JSON
--------------------------------------------------
*/

function highlightJson(code) {

  const source = code.textContent;

  const fragment =
    document.createDocumentFragment();

  const pattern =
    /"(?:\\.|[^"\\])*"\s*:|"(?:\\.|[^"\\])*"|-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?|\b(?:true|false|null)\b|[{}\[\],:]/g;

  let lastIndex = 0;

  for (const match of source.matchAll(pattern)) {

    const token = match[0];

    const index = match.index;

    if (index > lastIndex) {

      fragment.appendChild(

        document.createTextNode(

          source.slice(lastIndex, index)

        )

      );

    }

    let className = "code-punctuation";

    if (token.startsWith('"')) {

      className = token.endsWith(":")

        ? "code-key"

        : "code-string";

    } else if (token === "null") {

      className = "code-null";

    } else if (
      token === "true"
      || token === "false"
    ) {

      className = "code-bool";

    } else if (/^-?\d/.test(token)) {

      className = "code-number";

    }

    fragment.appendChild(

      createElement(
        "span",
        className,
        token
      )

    );

    lastIndex = index + token.length;

  }

  if (lastIndex < source.length) {

    fragment.appendChild(

      document.createTextNode(
        source.slice(lastIndex)
      )

    );

  }

  code.replaceChildren(fragment);

}


/*
--------------------------------------------------
Syntax Highlighting — HTTP
--------------------------------------------------
*/

function highlightHttp(code) {

  const source = code.textContent;

  const fragment =
    document.createDocumentFragment();

  const pattern =
    /^(?:GET|POST|PUT|PATCH|DELETE|HEAD|OPTIONS)(?=\s)|https?:\/\/[^\s"'<>]+/gm;

  let lastIndex = 0;

  for (const match of source.matchAll(pattern)) {

    const token = match[0];

    const index = match.index;

    if (index > lastIndex) {

      fragment.appendChild(

        document.createTextNode(

          source.slice(lastIndex, index)

        )

      );

    }

    const className = token.startsWith("http")

      ? "code-url"

      : "code-method";

    fragment.appendChild(

      createElement(
        "span",
        className,
        token
      )

    );

    lastIndex = index + token.length;

  }

  if (lastIndex < source.length) {

    fragment.appendChild(

      document.createTextNode(
        source.slice(lastIndex)
      )

    );

  }

  code.replaceChildren(fragment);

}


/*
--------------------------------------------------
Apply Syntax Highlighting
--------------------------------------------------
*/

function highlightCode(
  code,
  language
) {

  if (language === "json") {

    highlightJson(code);

    return;

  }

  if (
    language === "http"
    || language === "curl"
    || language === "bash"
    || language === "shell"
    || language === "sh"
  ) {

    highlightHttp(code);

  }

}


/*
--------------------------------------------------
Clipboard
--------------------------------------------------
*/

async function copyToClipboard(text) {

  if (!navigator.clipboard?.writeText) {

    throw new Error(
      "Clipboard API unavailable"
    );

  }

  await navigator.clipboard.writeText(text);

}


/*
--------------------------------------------------
Copy Button
--------------------------------------------------
*/

function createCopyButton(source) {

  const button = createElement(
    "button",
    "copy-button",
    "Copy"
  );

  button.type = "button";

  button.setAttribute(
    "aria-label",
    "Copy code example"
  );

  const status = createElement(
    "span",
    "sr-only"
  );

  status.setAttribute(
    "role",
    "status"
  );

  let resetTimer = null;

  button.addEventListener(
    "click",
    async () => {

      if (resetTimer) {

        window.clearTimeout(resetTimer);

      }

      button.disabled = true;

      button.classList.remove("copied");

      status.textContent = "";

      try {

        await copyToClipboard(source);

        button.textContent = "Copied";

        button.classList.add("copied");

        status.textContent =
          "Code copied to clipboard.";

      } catch {

        button.textContent = "Copy failed";

        status.textContent =
          "Unable to copy. Select the code manually.";

      } finally {

        button.disabled = false;

        resetTimer = window.setTimeout(
          () => {

            button.textContent = "Copy";

            button.classList.remove(
              "copied"
            );

            status.textContent = "";

          },
          2000
        );

      }

    }
  );

  return {
    button,
    status
  };

}


/*
--------------------------------------------------
Code Block Enhancement
--------------------------------------------------
*/

function enhanceCodeBlocks() {

  const blocks = document.querySelectorAll(
    "pre"
  );

  for (const pre of blocks) {

    if (pre.dataset.developersEnhanced === "true") {
      continue;
    }

    let code = pre.querySelector("code");

    if (!code) {

      const source = pre.textContent;

      code = createElement(
        "code",
        "",
        source
      );

      pre.replaceChildren(code);

    }

    const source = code.textContent;

    const language = resolveCodeLanguage(code);

    const label = LANGUAGE_LABELS[language]

      || "Example";

    let wrapper = pre.parentElement;

    if (!wrapper?.classList.contains("code-block")) {

      wrapper = createElement(
        "div",
        "code-block"
      );

      pre.before(wrapper);

      wrapper.appendChild(pre);

    }

    let header = Array.from(
      wrapper.children
    ).find(element =>

      element.classList.contains(
        "code-header"
      )

    );

    if (!header) {

      header = createElement(
        "div",
        "code-header"
      );

      const title = createElement(
        "span",
        "",
        label
      );

      header.appendChild(title);

    }

    if (!header.querySelector(".copy-button")) {

      const {
        button,
        status
      } = createCopyButton(source);

      header.append(button, status);

    }

    wrapper.insertBefore(
      header,
      pre
    );

    highlightCode(
      code,
      language
    );

    pre.dataset.developersEnhanced = "true";

  }

}


/*
--------------------------------------------------
Responsive Tables
--------------------------------------------------
*/

function enhanceTables() {

  const tables = document.querySelectorAll(
    "main table"
  );

  for (const table of tables) {

    if (
      table.parentElement?.classList.contains(
        "table-wrap"
      )
    ) {
      continue;
    }

    const wrapper = createElement(
      "div",
      "table-wrap"
    );

    wrapper.setAttribute(
      "tabindex",
      "0"
    );

    wrapper.setAttribute(
      "role",
      "region"
    );

    wrapper.setAttribute(
      "aria-label",
      table.caption?.textContent?.trim()
        || "Documentation table"
    );

    table.before(wrapper);

    wrapper.appendChild(table);

  }

}


/*
--------------------------------------------------
Current Year
--------------------------------------------------
*/

function renderCurrentYear() {

  const year = String(
    new Date().getFullYear()
  );

  const elements = document.querySelectorAll(
    "[data-current-year]"
  );

  for (const element of elements) {

    element.textContent = year;

  }

}


/*
--------------------------------------------------
Initialize Developer Platform
--------------------------------------------------
*/

let initialized = false;


function initializeDevelopers() {

  if (initialized) {
    return;
  }

  initialized = true;

  renderPrimaryNavigation();

  renderMobilePrimaryNavigation();

  renderNavigation();

  renderBreadcrumbs();

  renderPager();

  initializeMobileNavigation();

  enhanceCodeBlocks();

  enhanceTables();

  renderCurrentYear();

}


/*
--------------------------------------------------
Bootstrap
--------------------------------------------------
*/

if (document.readyState === "loading") {

  document.addEventListener(

    "DOMContentLoaded",

    initializeDevelopers,

    {
      once: true
    }

  );

} else {

  initializeDevelopers();

}
