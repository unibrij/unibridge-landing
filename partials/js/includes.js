(function () {
  "use strict";

  const COMMON_CSS = "/partials/css/common.css";
  const FOOTER_CSS = "/partials/css/footer.css";
  const HEADER_HTML = "/partials/header.html";
  const FOOTER_HTML = "/partials/footer.html";

  function loadStylesheetOnce(href) {
    const existing = document.querySelector(
      `link[rel="stylesheet"][href="${href}"]`
    );

    if (existing) return existing;

    const link = document.createElement("link");

    link.rel = "stylesheet";
    link.href = href;

    document.head.appendChild(link);

    return link;
  }

  function waitForStylesheet(href) {
    const link = loadStylesheetOnce(href);

    if (link.sheet) {
      return Promise.resolve();
    }

    return new Promise((resolve, reject) => {
      function cleanup() {
        link.removeEventListener("load", onLoad);
        link.removeEventListener("error", onError);
      }

      function onLoad() {
        cleanup();
        resolve();
      }

      function onError() {
        cleanup();

        reject(
          new Error(`Stylesheet load failed: ${href}`)
        );
      }

      link.addEventListener("load", onLoad);
      link.addEventListener("error", onError);

      if (link.sheet) {
        onLoad();
      }
    });
  }

  async function fetchPartial(url) {
    const response = await fetch(url, {
      cache: "no-cache"
    });

    if (!response.ok) {
      throw new Error(`Partial load failed: ${url}`);
    }

    return response.text();
  }

  async function loadPartial(targetId, url) {
    const target = document.getElementById(targetId);

    if (!target) return;

    try {
      target.innerHTML = await fetchPartial(url);
    } catch (error) {
      console.error(error);
    }
  }

  /*
   * Developer Platform: keep its independent header and
   * navigation. Upgrade the existing footer in-place only
   * when both the shared markup and isolated stylesheet load.
   */

  async function loadDeveloperFooter() {
    const target = document.querySelector(
      "footer.developers-footer"
    );

    if (
      !target ||
      target.dataset.sharedFooterLoading === "true"
    ) {
      return;
    }

    target.dataset.sharedFooterLoading = "true";

    try {
      const [markup] = await Promise.all([
        fetchPartial(FOOTER_HTML),
        waitForStylesheet(FOOTER_CSS)
      ]);

      const template = document.createElement(
        "template"
      );

      template.innerHTML = markup.trim();

      const footer = template.content.querySelector(
        "footer.footer"
      );

      if (
        !footer ||
        !footer.querySelector(".footer-container")
      ) {
        throw new Error(
          "Unexpected shared footer structure"
        );
      }

      if (!target.isConnected) return;

      /*
       * Preserve the existing footer element itself, including
       * an inert state set by the developer mobile menu.
       * Do not nest or duplicate footer landmarks.
       */

      const active = target.contains(
        document.activeElement
      )
        ? document.activeElement
        : null;

      const activeHref = active
        ?.closest("a[href]")
        ?.getAttribute("href");

      target.replaceChildren(...footer.childNodes);

      target.classList.remove("developers-footer");
      target.classList.add(...footer.classList);

      const label = footer.getAttribute("aria-label");

      if (label) {
        target.setAttribute("aria-label", label);
      }

      if (active && !target.inert) {
        const matchingLink = activeHref
          ? Array.from(
              target.querySelectorAll("a[href]")
            ).find(
              link =>
                link.getAttribute("href") === activeHref
            )
          : null;

        if (matchingLink) {

          matchingLink.focus({
            preventScroll: true
          });

        } else {

          target.setAttribute("tabindex", "-1");

          target.focus({
            preventScroll: true
          });

        }
      }

    } catch (error) {

      /*
       * Keep the original developer footer fully functional
       * if either network request or markup validation fails.
       */

      console.error(
        "Shared developer footer could not be loaded:",
        error
      );

    } finally {

      delete target.dataset.sharedFooterLoading;

    }
  }

  function initPartials() {
    const isDeveloperPlatform = Boolean(

      document.querySelector(
        'link[href="/developers/assets/developers.css"]'
      ) ||

      document.querySelector(".developers-header") ||

      document.querySelector(
        "footer.developers-footer"
      )

    );

    if (isDeveloperPlatform) {

      void loadDeveloperFooter();

      return;

    }

    /*
     * Existing public pages retain their original partials
     * and common stylesheet. common.css imports footer.css.
     */

    loadStylesheetOnce(COMMON_CSS);

    void loadPartial("site-header", HEADER_HTML);

    void loadPartial("site-footer", FOOTER_HTML);
  }

  if (document.readyState === "loading") {

    document.addEventListener(
      "DOMContentLoaded",
      initPartials,
      {
        once: true
      }
    );

  } else {

    initPartials();

  }

})();
