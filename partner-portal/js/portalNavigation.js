
// partner-portal/js/portalNavigation.js

export function createPortalNavigation({
  root,
  render,
  bind,
  closeAllDropdowns,
  signOutPortal
} = {}) {
  let hashChangeBound = false;
  let sidebarEventsBound = false;
  let sidebarOpen = false;

  const sidebarMediaQuery =
    window.matchMedia("(width < 1024px)");

  /* --------------------------------------------------
     Profile menu
  -------------------------------------------------- */

  function closeProfileMenu() {
    const menu =
      document.getElementById("portal-profile-menu");

    const trigger =
      document.getElementById("portal-profile-menu-trigger");

    if (menu) {
      menu.hidden = true;
    }

    if (trigger) {
      trigger.setAttribute("aria-expanded", "false");
    }
  }

  function toggleProfileMenu(event) {
    event.preventDefault();
    event.stopPropagation();

    const menu =
      document.getElementById("portal-profile-menu");

    const trigger =
      document.getElementById("portal-profile-menu-trigger");

    if (!menu || !trigger) {
      return;
    }

    const shouldOpen =
      menu.hidden;

    closeAllDropdowns();
    closeProfileMenu();

    menu.hidden = !shouldOpen;

    trigger.setAttribute(
      "aria-expanded",
      String(shouldOpen)
    );
  }

  function bindProfileMenu() {
    bind("portal-profile-menu-trigger", toggleProfileMenu);
    bind("portal-sign-out", signOutPortal);

    const menu =
      document.getElementById("portal-profile-menu");

    if (menu) {
      menu.addEventListener("click", event => {
        event.stopPropagation();
      });
    }
  }

  /* --------------------------------------------------
     Responsive navigation drawer
  -------------------------------------------------- */

  function getSidebarElements() {
    return {
      consoleNode:
        root?.querySelector(".portal-console"),

      sidebar:
        document.getElementById("portal-sidebar"),

      toggle:
        document.getElementById("portal-sidebar-toggle"),

      closeButton:
        document.getElementById("portal-sidebar-close"),

      backdrop:
        document.getElementById("portal-sidebar-backdrop"),

      mobileHeader:
        root?.querySelector(".portal-sidebar-mobile-header"),

      topbar:
        root?.querySelector(".portal-topbar"),

      main:
        document.getElementById("portal-main-content")
    };
  }

  function syncSidebar() {
    const {
      consoleNode,
      sidebar,
      toggle,
      backdrop,
      mobileHeader,
      topbar,
      main
    } = getSidebarElements();

    const isMobile =
      sidebarMediaQuery.matches;

    const hasSidebar =
      Boolean(consoleNode && sidebar && toggle && backdrop);

    if (!isMobile || !hasSidebar) {
      sidebarOpen = false;
    }

    const isOpen =
      hasSidebar && isMobile && sidebarOpen;

    document.body.classList.toggle(
      "portal-sidebar-open",
      isOpen
    );

    if (consoleNode) {
      consoleNode.classList.toggle(
        "portal-sidebar-ready",
        hasSidebar
      );

      consoleNode.classList.toggle(
        "is-sidebar-open",
        isOpen
      );
    }

    if (toggle) {
      toggle.hidden =
        !isMobile || !hasSidebar;

      toggle.setAttribute(
        "aria-expanded",
        String(isOpen)
      );

      toggle.setAttribute(
        "aria-label",
        isOpen
          ? "Close navigation"
          : "Open navigation"
      );

      toggle.title =
        isOpen
          ? "Close navigation"
          : "Open navigation";
    }

    if (sidebar) {
      sidebar.hidden =
        hasSidebar && isMobile && !isOpen;

      sidebar.inert =
        hasSidebar && isMobile && !isOpen;

      if (isOpen) {
        sidebar.setAttribute("role", "dialog");
        sidebar.setAttribute("aria-modal", "true");
      } else {
        sidebar.removeAttribute("role");
        sidebar.removeAttribute("aria-modal");
      }
    }

    if (mobileHeader) {
      mobileHeader.hidden =
        !isMobile || !hasSidebar;
    }

    if (backdrop) {
      backdrop.hidden = !isOpen;
    }

    if (main) {
      main.inert = isOpen;
    }

    if (topbar) {
      topbar.inert = isOpen;
    }
  }

  function openSidebar() {
    if (!sidebarMediaQuery.matches) {
      return;
    }

    const {
      sidebar,
      toggle,
      closeButton,
      backdrop
    } = getSidebarElements();

    if (!sidebar || !toggle || !backdrop) {
      return;
    }

    closeAllDropdowns();
    closeProfileMenu();

    sidebarOpen = true;

    syncSidebar();

    if (closeButton) {
      closeButton.focus({
        preventScroll: true
      });
    } else {
      const firstLink =
        sidebar.querySelector(
          "[data-portal-section-link]"
        );

      firstLink?.focus({
        preventScroll: true
      });
    }
  }

  function closeSidebar({
    restoreFocus = true
  } = {}) {
    const wasOpen =
      sidebarOpen;

    sidebarOpen = false;

    syncSidebar();

    if (
      wasOpen &&
      restoreFocus &&
      sidebarMediaQuery.matches
    ) {
      const { toggle } =
        getSidebarElements();

      toggle?.focus({
        preventScroll: true
      });
    }
  }

  function toggleSidebar(event) {
    event?.preventDefault();

    if (sidebarOpen) {
      closeSidebar();
      return;
    }

    openSidebar();
  }

  function getSidebarFocusableElements() {
    const { sidebar } =
      getSidebarElements();

    if (!sidebar) {
      return [];
    }

    return Array.from(
      sidebar.querySelectorAll(
        [
          "a[href]",
          "button:not([disabled])",
          "input:not([disabled])",
          "select:not([disabled])",
          "textarea:not([disabled])",
          "[tabindex]"
        ].join(",")
      )
    ).filter(element =>
      element.tabIndex >= 0 &&
      element.getClientRects().length > 0 &&
      !element.closest("[hidden], [inert]")
    );
  }

  function handleSidebarKeydown(event) {
    if (!sidebarOpen) {
      return;
    }

    if (event.key === "Escape") {
      event.preventDefault();
      closeSidebar();
      return;
    }

    if (event.key !== "Tab") {
      return;
    }

    const focusable =
      getSidebarFocusableElements();

    if (!focusable.length) {
      event.preventDefault();
      return;
    }

    const first =
      focusable[0];

    const last =
      focusable[focusable.length - 1];

    const active =
      document.activeElement;

    if (!focusable.includes(active)) {
      event.preventDefault();

      if (event.shiftKey) {
        last.focus();
      } else {
        first.focus();
      }

      return;
    }

    if (event.shiftKey && active === first) {
      event.preventDefault();
      last.focus();
      return;
    }

    if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  }

  function bindSidebarGlobalEvents() {
    if (sidebarEventsBound) {
      return;
    }

    sidebarEventsBound = true;

    document.addEventListener(
      "keydown",
      handleSidebarKeydown
    );

    const handleViewportChange = () => {
      const {
        sidebar,
        toggle
      } = getSidebarElements();

      const active =
        document.activeElement;

      const focusWasInSidebar =
        Boolean(sidebar?.contains(active));

      const focusWasOnToggle =
        active === toggle;

      closeSidebar({
        restoreFocus: false
      });

      if (
        sidebarMediaQuery.matches &&
        focusWasInSidebar
      ) {
        toggle?.focus({
          preventScroll: true
        });
      }

      if (
        !sidebarMediaQuery.matches &&
        (focusWasOnToggle || focusWasInSidebar)
      ) {
        const activeLink =
          sidebar?.querySelector(
            '[aria-current="page"]'
          );

        const firstLink =
          sidebar?.querySelector(
            "[data-portal-section-link]"
          );

        (activeLink || firstLink)?.focus({
          preventScroll: true
        });
      }
    };

    if (
      typeof sidebarMediaQuery.addEventListener === "function"
    ) {
      sidebarMediaQuery.addEventListener(
        "change",
        handleViewportChange
      );
    } else {
      sidebarMediaQuery.addListener(
        handleViewportChange
      );
    }
  }

  function bindSidebar() {
    bind(
      "portal-sidebar-toggle",
      toggleSidebar
    );

    bind(
      "portal-sidebar-close",
      () => closeSidebar()
    );

    bind(
      "portal-sidebar-backdrop",
      () => closeSidebar()
    );

    const { sidebar } =
      getSidebarElements();

    if (sidebar) {
      sidebar
        .querySelectorAll("a[href^='#']")
        .forEach(link => {
          link.addEventListener("click", () => {
            if (sidebarOpen) {
              closeSidebar();
            }
          });
        });
    }

    bindSidebarGlobalEvents();

    syncSidebar();
  }

  /* --------------------------------------------------
     Portal navigation
  -------------------------------------------------- */

  function focusMainContent() {
    const main =
      document.getElementById("portal-main-content");

    if (!main) {
      return;
    }

    main.setAttribute("tabindex", "-1");

    main.focus({
      preventScroll: true
    });
  }

  function bindPortalNavigation() {
    document
      .querySelectorAll("[data-portal-section-link]")
      .forEach(link => {
        if (link.dataset.navBound === "true") {
          return;
        }

        link.dataset.navBound = "true";

        link.addEventListener("click", () => {
          if (
            link.hash === window.location.hash
          ) {
            closeSidebar({
              restoreFocus: false
            });

            window.setTimeout(() => {
              render();
              focusMainContent();
            }, 0);
          }
        });
      });
  }

  function bindHashChange() {
    if (hashChangeBound) {
      return;
    }

    hashChangeBound = true;

    window.addEventListener("hashchange", () => {
      closeSidebar({
        restoreFocus: false
      });

      render();

      focusMainContent();
    });
  }

  return {
    closeProfileMenu,
    bindProfileMenu,
    closeSidebar,
    bindSidebar,
    bindPortalNavigation,
    bindHashChange
  };
}
