// partner-portal/js/portalQuestionnaire.js

const CAPABILITIES = "questionnaire-requested-capabilities";
const PAYOUT_DESTINATIONS = "questionnaire-payout-destinations";
const COLLECTION_MARKETS = "questionnaire-collection-markets";

const ESTIMATE_FIELDS = {
  expected_monthly_volume: "questionnaire-monthly-volume",
  expected_transaction_size: "questionnaire-transaction-size"
};

function getElement(id) {
  return document.getElementById(id);
}

function getForm() {
  return getElement("business-requirements-questionnaire");
}

function getCheckedValues(name) {
  return Array.from(
    getForm()?.querySelectorAll(`input[name="${name}"]:checked`) || []
  ).map(input => input.value).filter(Boolean);
}

function getCapabilities() {
  const values = getCheckedValues(CAPABILITIES);

  return {
    values,
    payouts: values.includes("global_payouts"),
    collection: values.includes("fiat_collection")
  };
}

/* --------------------------------------------------
   Validation
-------------------------------------------------- */

function clearValidation() {
  getForm()?.querySelectorAll('[aria-invalid="true"]')
    .forEach(element => element.removeAttribute("aria-invalid"));

  const message = getElement("questionnaire-validation-message");

  if (message) {
    message.textContent = "";
    message.hidden = true;
  }
}

function showValidation(message, fieldId) {
  const messageNode = getElement("questionnaire-validation-message");
  const field = getElement(fieldId);

  if (messageNode) {
    messageNode.textContent = message;
    messageNode.hidden = false;
  }

  if (field) {
    field.setAttribute("aria-invalid", "true");

    const target = field.matches("input, textarea, select, button")
      ? field
      : field.querySelector("input:not([disabled]), button:not([disabled])");

    target?.focus();
  }

  return null;
}

/* --------------------------------------------------
   Financial estimates
-------------------------------------------------- */

function readEstimate(id) {
  const input = getElement(id);
  const unknown = getElement(`${id}-unknown`);

  if (!input || unknown?.checked) {
    return null;
  }

  if (input.validity.badInput) {
    return NaN;
  }

  if (!input.value.trim()) {
    return null;
  }

  const amount = Number(input.value);

  return Number.isFinite(amount) &&
    amount >= 0.01 &&
    input.validity.valid
      ? amount
      : NaN;
}

function syncEstimate(toggle) {
  const input = getElement(toggle.dataset.questionnaireUnknown);

  if (input) {
    input.disabled = toggle.checked;
  }
}

/* --------------------------------------------------
   Conditional markets
-------------------------------------------------- */

function syncMarkets() {
  const { payouts, collection } = getCapabilities();
  const section = getElement("questionnaire-markets-section");

  if (section) {
    section.hidden = !payouts && !collection;
  }

  [
    ["questionnaire-payout-destinations-field", payouts],
    ["questionnaire-collection-markets-field", collection]
  ].forEach(([id, enabled]) => {
    const field = getElement(id);

    if (!field) {
      return;
    }

    field.hidden = !enabled;

    field.querySelectorAll("input, button").forEach(element => {
      element.disabled = !enabled;
    });
  });
}

/* --------------------------------------------------
   Selected payout markets
-------------------------------------------------- */

function syncSelectedMarkets() {
  const container = getElement(
    "questionnaire-selected-payout-destinations"
  );

  if (!container) {
    return;
  }

  const selected = Array.from(
    getForm()?.querySelectorAll(
      `input[name="${PAYOUT_DESTINATIONS}"]:checked`
    ) || []
  );

  container.replaceChildren();
  container.hidden = !selected.length;

  selected.forEach(input => {
    const label = input.dataset.marketLabel || input.value;

    const chip = document.createElement("span");
    chip.className = "questionnaire-market-chip";

    const text = document.createElement("span");
    text.textContent = label;

    const button = document.createElement("button");
    button.type = "button";
    button.className = "questionnaire-market-chip-remove";
    button.textContent = "×";
    button.disabled = input.disabled;
    button.setAttribute("aria-label", `Remove ${label}`);

    button.addEventListener("click", () => {
      input.checked = false;
      input.dispatchEvent(new Event("change", { bubbles: true }));

      getElement("questionnaire-payout-market-search")?.focus();
    });

    chip.append(text, button);
    container.append(chip);
  });
}

/* --------------------------------------------------
   Market search
-------------------------------------------------- */

function filterMarkets() {
  const search = getElement("questionnaire-payout-market-search");
  const container = getElement("questionnaire-payout-destinations");
  const empty = getElement("questionnaire-payout-markets-empty");

  if (!search || !container) {
    return;
  }

  const query = search.value.trim().toLowerCase();
  let visibleCount = 0;

  container.querySelectorAll("[data-questionnaire-market-option]")
    .forEach(option => {
      const label = (option.dataset.marketLabel || "").toLowerCase();
      const value = (option.querySelector("input")?.value || "").toLowerCase();

      const matches = !query ||
        label.includes(query) ||
        value.includes(query);

      option.hidden = !matches;

      if (matches) {
        visibleCount += 1;
      }
    });

  container.hidden = visibleCount === 0;

  if (empty) {
    empty.hidden = visibleCount > 0;
  }
}

/* --------------------------------------------------
   Synchronize questionnaire controls
-------------------------------------------------- */

function syncQuestionnaire() {
  getForm()?.querySelectorAll("[data-questionnaire-unknown]")
    .forEach(syncEstimate);

  syncMarkets();
  syncSelectedMarkets();
  filterMarkets();
}

/* --------------------------------------------------
   Bind questionnaire events
-------------------------------------------------- */

export function bindQuestionnaire() {
  const form = getForm();

  if (!form || form.dataset.questionnaireBound === "true") {
    return;
  }

  form.dataset.questionnaireBound = "true";

  form.addEventListener("change", event => {
    const target = event.target;

    clearValidation();

    if (target.name === CAPABILITIES) {
      syncMarkets();
    }

    if (target.name === PAYOUT_DESTINATIONS) {
      syncSelectedMarkets();
    }

    if (target.matches("[data-questionnaire-unknown]")) {
      syncEstimate(target);
    }
  });

  form.addEventListener("input", event => {
    if (event.target.id === "questionnaire-payout-market-search") {
      filterMarkets();
      return;
    }

    clearValidation();
  });

  syncQuestionnaire();
}

/* --------------------------------------------------
   Build business requirements payload
-------------------------------------------------- */

export function buildQuestionnairePayload(applicationId) {
  if (!getForm() || !applicationId) {
    return null;
  }

  clearValidation();

  const { values, payouts, collection } = getCapabilities();

  const payoutDestinations = payouts
    ? getCheckedValues(PAYOUT_DESTINATIONS)
    : [];

  const collectionMarkets = collection
    ? getCheckedValues(COLLECTION_MARKETS)
    : [];

  const businessUseCase = (
    getElement("questionnaire-business-use-case")?.value || ""
  ).trim();

  if (!payouts && !collection) {
    return showValidation(
      "Select at least one financial capability.",
      "questionnaire-capabilities"
    );
  }

  if (payouts && !payoutDestinations.length) {
    return showValidation(
      "Select at least one payout destination.",
      "questionnaire-payout-destinations-field"
    );
  }

  if (collection && !collectionMarkets.length) {
    return showValidation(
      "Select at least one collection market.",
      "questionnaire-collection-markets-field"
    );
  }

  if (!businessUseCase) {
    return showValidation(
      "Tell us what your business is building.",
      "questionnaire-business-use-case"
    );
  }

  const monthlyVolume = readEstimate(
    ESTIMATE_FIELDS.expected_monthly_volume
  );

  const transactionSize = readEstimate(
    ESTIMATE_FIELDS.expected_transaction_size
  );

  if (Number.isNaN(monthlyVolume)) {
    return showValidation(
      "Enter a valid monthly volume or select Not sure yet.",
      ESTIMATE_FIELDS.expected_monthly_volume
    );
  }

  if (Number.isNaN(transactionSize)) {
    return showValidation(
      "Enter a valid transaction size or select Not sure yet.",
      ESTIMATE_FIELDS.expected_transaction_size
    );
  }

  return {
    application_id: applicationId,
    requested_capabilities: values,
    requested_payout_destinations: payoutDestinations,
    requested_collection_markets: collectionMarkets,
    business_use_case: businessUseCase,
    expected_monthly_volume: monthlyVolume,
    expected_transaction_size: transactionSize
  };
}

/* --------------------------------------------------
   Restore questionnaire after submission failure
-------------------------------------------------- */

export function restoreQuestionnairePayload(payload) {
  const form = getForm();

  if (!form || !payload) {
    return;
  }

  const selections = {
    [CAPABILITIES]: payload.requested_capabilities,
    [PAYOUT_DESTINATIONS]: payload.requested_payout_destinations,
    [COLLECTION_MARKETS]: payload.requested_collection_markets
  };

  Object.entries(selections).forEach(([name, values]) => {
    form.querySelectorAll(`input[name="${name}"]`)
      .forEach(input => {
        input.checked = (values || []).includes(input.value);
      });
  });

  const useCase = getElement("questionnaire-business-use-case");

  if (useCase) {
    useCase.value = payload.business_use_case || "";
  }

  Object.entries(ESTIMATE_FIELDS).forEach(([key, id]) => {
    const input = getElement(id);
    const unknown = getElement(`${id}-unknown`);
    const value = payload[key];

    if (input) {
      input.value = value ?? "";
    }

    if (unknown) {
      unknown.checked = value === null;
    }
  });

  syncQuestionnaire();
}
