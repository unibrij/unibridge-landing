
// partner-portal/js/portalControls.js

export function createPortalControls({
  root,
  getState,
  closeProfileMenu
} = {}) {
  let outsideDropdownClickBound = false;

  /* --------------------------------------------------
     Clipboard controls
  -------------------------------------------------- */

  async function copySecret() {
    const state = getState();

    if (!state.one_time_secret) {
      return;
    }

    try {
      await navigator.clipboard.writeText(
        state.one_time_secret
      );

      const button =
        document.getElementById("copy-secret");

      if (button) {
        button.textContent = "Copied";
      }
    } catch {
      window.prompt(
        "Copy this secret:",
        state.one_time_secret
      );
    }
  }

  function bindEnvironmentCopy() {
    root
      .querySelectorAll("[data-copy-environment-id]")
      .forEach(button => {
        button.addEventListener("click", async () => {
          const environmentId =
            button.dataset.copyEnvironmentId;

          if (!environmentId) {
            return;
          }

          try {
            await navigator.clipboard.writeText(
              environmentId
            );

            button.textContent = "Copied";
          } catch {
            window.prompt(
              "Copy this environment ID:",
              environmentId
            );
          }
        });
      });
  }

  /* --------------------------------------------------
     Dropdown controls
  -------------------------------------------------- */

  function closeAllDropdowns(exceptShell = null) {
    document
      .querySelectorAll(".country-select-shell.is-open")
      .forEach(shell => {
        if (shell !== exceptShell) {
          shell.classList.remove("is-open");
        }
      });
  }

  /* --------------------------------------------------
     Single-select dropdown
  -------------------------------------------------- */

  function bindSingleDropdown(shell) {
    if (shell.dataset.bound === "true") {
      return;
    }

    shell.dataset.bound = "true";

    const trigger =
      shell.querySelector(".country-select-trigger");

    const hiddenInput =
      shell.querySelector("input[type='hidden']");

    const valueNode =
      shell.querySelector(".country-select-value");

    const options =
      shell.querySelectorAll("[data-dropdown-value]");

    if (!trigger || !hiddenInput || !valueNode) {
      return;
    }

    trigger.addEventListener("click", event => {
      event.preventDefault();
      event.stopPropagation();

      const isOpen =
        shell.classList.contains("is-open");

      closeAllDropdowns(shell);

      shell.classList.toggle("is-open", !isOpen);
    });

    options.forEach(option => {
      option.addEventListener("click", event => {
        event.preventDefault();
        event.stopPropagation();

        const nextValue =
          option.dataset.dropdownValue || "";

        const nextLabel =
          option.dataset.dropdownLabel ||
          option.textContent.trim();

        hiddenInput.value = nextValue;
        valueNode.textContent = nextLabel;

        shell.classList.toggle(
          "has-value",
          Boolean(nextValue)
        );

        shell.classList.remove("is-open");
      });
    });
  }

  /* --------------------------------------------------
     Multi-select dropdown
  -------------------------------------------------- */

  function bindMultiDropdown(shell) {
    if (shell.dataset.bound === "true") {
      return;
    }

    shell.dataset.bound = "true";

    const trigger =
      shell.querySelector(".country-select-trigger");

    const valueNode =
      shell.querySelector(".country-select-value");

    const menu =
      shell.querySelector(".country-select-menu");

    const checkboxes =
      shell.querySelectorAll(
        'input[type="checkbox"][data-dropdown-checkbox="true"]'
      );

    if (!trigger || !valueNode) {
      return;
    }

    const syncLabel = () => {
      const selected =
        Array.from(checkboxes)
          .filter(input => input.checked)
          .map(input =>
            input.dataset.dropdownLabel || input.value
          );

      if (!selected.length) {
        valueNode.textContent =
          shell.dataset.placeholder ||
          "Select options";

        shell.classList.remove("has-value");
        return;
      }

      valueNode.textContent =
        selected.length === 1
          ? selected[0]
          : `${selected.length} selected`;

      shell.classList.add("has-value");
    };

    trigger.addEventListener("click", event => {
      event.preventDefault();
      event.stopPropagation();

      const isOpen =
        shell.classList.contains("is-open");

      closeAllDropdowns(shell);

      shell.classList.toggle("is-open", !isOpen);
    });

    if (menu) {
      menu.addEventListener("click", event => {
        event.stopPropagation();
      });
    }

    checkboxes.forEach(input => {
      input.addEventListener("change", syncLabel);
    });

    syncLabel();
  }

  function bindDropdownOutsideClick() {
    if (outsideDropdownClickBound) {
      return;
    }

    outsideDropdownClickBound = true;

    document.addEventListener("click", () => {
      closeAllDropdowns();
      closeProfileMenu();
    });
  }

  function bindDropdowns() {
    document
      .querySelectorAll("[data-dropdown='single']")
      .forEach(bindSingleDropdown);

    document
      .querySelectorAll("[data-dropdown='multi']")
      .forEach(bindMultiDropdown);

    bindDropdownOutsideClick();
  }

  /* --------------------------------------------------
     Application form
  -------------------------------------------------- */

  function bindApplicationTypeChange() {
    const select =
      document.getElementById("application-integration-type");

    const field =
      document.getElementById("application-allowed-origins-field");

    if (!select || !field) {
      return;
    }

    const sync = () => {
      field.hidden =
        select.value !== "embedded";
    };

    select.addEventListener("change", sync);
    sync();
  }

  return {
    copySecret,
    bindEnvironmentCopy,
    closeAllDropdowns,
    bindDropdowns,
    bindApplicationTypeChange
  };
}
