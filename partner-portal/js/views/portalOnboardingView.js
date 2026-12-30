// partner-portal/js/views/portalOnboardingView.js

import {
  PORTAL_ACTION
} from "../integrationPortalState.js";

import {
  TARGET_DESTINATION_MARKET_OPTIONS
} from "../partnerQuestionnaireOptions.js";

const FINANCIAL_CAPABILITY_OPTIONS = [
  {
    value: "global_payouts",
    label: "Global Payouts",
    description: "Send funds to destination markets.",
    icon: "payouts"
  },
  {
    value: "fiat_collection",
    label: "Fiat Collection",
    description: "Collect funds from source markets.",
    icon: "collection"
  }
];

const COLLECTION_MARKET_OPTIONS = [
  ["US", "United States"],
  ["EU", "Europe"],
  ["GB", "United Kingdom"],
  ["AE", "United Arab Emirates"]
];

export function createPortalOnboardingView({
  shared,
  can
} = {}) {
  if (!shared) {
    throw new Error(
      "Shared portal view dependency is required."
    );
  }

  if (typeof can !== "function") {
    throw new Error(
      "Permission checker dependency is required."
    );
  }

  const {
    text,
    humanize,
    renderBadge,
    renderCard,
    renderPageHeader,
    renderEmptyState
  } = shared;

  function renderCapabilityIcon(type) {
    if (type === "payouts") {
      return `
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.7"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
          focusable="false"
        >
          <path d="M22 2 7 17"/>
          <path d="m22 2-9 20-6-5-5-6 20-9Z"/>
        </svg>
      `;
    }

    return `
      <svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.7"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
        focusable="false"
      >
        <path d="M12 3v12"/>
        <path d="m7 10 5 5 5-5"/>
        <path d="M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/>
      </svg>
    `;
  }

  function renderCapabilityOptions() {
    return FINANCIAL_CAPABILITY_OPTIONS
      .map(capability => `
        <label class="questionnaire-capability-card">

          <span class="questionnaire-capability-icon">
            ${renderCapabilityIcon(capability.icon)}
          </span>

          <span class="questionnaire-capability-content">

            <strong class="questionnaire-capability-title">
              ${text(capability.label)}
            </strong>

            <span class="questionnaire-capability-description">
              ${text(capability.description)}
            </span>

          </span>

          <input
            class="questionnaire-capability-checkbox"
            type="checkbox"
            name="questionnaire-requested-capabilities"
            value="${text(capability.value)}"
          />

        </label>
      `)
      .join("");
  }

  function renderMarketOptions({
    name,
    options
  }) {
    return options
      .filter(([value]) => value)
      .map(([value, label]) => `
        <label
          class="questionnaire-market-option"
          data-questionnaire-market-option
          data-market-label="${text(label)}"
        >

          <input
            type="checkbox"
            name="${text(name)}"
            value="${text(value)}"
            data-market-label="${text(label)}"
          />

          <span>${text(label)}</span>

        </label>
      `)
      .join("");
  }

  function renderPayoutDestinations() {
    return `
      <div
        id="questionnaire-payout-destinations-field"
        class="questionnaire-market-field"
        hidden
      >

        <label
          class="portal-field-label"
          for="questionnaire-payout-market-search"
        >
          Payout destinations
        </label>

        <div class="questionnaire-market-selector">

          <div
            id="questionnaire-selected-payout-destinations"
            class="questionnaire-selected-markets"
            aria-live="polite"
            hidden
          ></div>

          <div class="questionnaire-market-search">

            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.7"
              stroke-linecap="round"
              aria-hidden="true"
              focusable="false"
            >
              <circle cx="11" cy="11" r="7"/>
              <path d="m16 16 4 4"/>
            </svg>

            <input
              id="questionnaire-payout-market-search"
              type="search"
              placeholder="Search destination markets"
              autocomplete="off"
            />

          </div>

          <div
            id="questionnaire-payout-destinations"
            class="questionnaire-market-options"
            role="group"
            aria-label="Payout destinations"
          >
            ${renderMarketOptions({
              name: "questionnaire-payout-destinations",
              options: TARGET_DESTINATION_MARKET_OPTIONS
            })}
          </div>

          <p
            id="questionnaire-payout-markets-empty"
            class="questionnaire-market-empty"
            hidden
          >
            No matching markets.
          </p>

        </div>

      </div>
    `;
  }

  function renderCollectionMarkets() {
    return `
      <div
        id="questionnaire-collection-markets-field"
        class="questionnaire-market-field"
        hidden
      >

        <span
          id="questionnaire-collection-markets-label"
          class="portal-field-label"
        >
          Collection markets
        </span>

        <div
          id="questionnaire-collection-markets"
          class="questionnaire-collection-options"
          role="group"
          aria-labelledby="questionnaire-collection-markets-label"
        >
          ${renderMarketOptions({
            name: "questionnaire-collection-markets",
            options: COLLECTION_MARKET_OPTIONS
          })}
        </div>

      </div>
    `;
  }

  function renderMarketsSection() {
    return `
      <section
        id="questionnaire-markets-section"
        class="questionnaire-section"
        aria-labelledby="questionnaire-markets-heading"
        hidden
      >

        <div class="questionnaire-section-heading">

          <h3 id="questionnaire-markets-heading">
            Markets
          </h3>

          <p>
            Where do you want to send or collect funds?
          </p>

        </div>

        <div class="questionnaire-markets-grid">

          ${renderPayoutDestinations()}

          ${renderCollectionMarkets()}

        </div>

        <p class="questionnaire-field-hint">
          Select the markets your business needs.
          Requested markets are subject to availability.
        </p>

      </section>
    `;
  }

  function renderFinancialEstimate({
    id,
    label,
    placeholder
  }) {
    return `
      <div class="questionnaire-estimate-field">

        <label
          class="portal-field-label"
          for="${text(id)}"
        >
          ${text(label)}
        </label>

        <div class="questionnaire-currency-input">

          <span
            class="questionnaire-currency-prefix"
            aria-hidden="true"
          >
            $
          </span>

          <input
            id="${text(id)}"
            type="number"
            inputmode="decimal"
            min="0.01"
            step="any"
            placeholder="${text(placeholder)}"
            autocomplete="off"
          />

          <span
            class="questionnaire-currency-suffix"
            aria-hidden="true"
          >
            USD
          </span>

        </div>

        <label class="questionnaire-unknown-option">

          <input
            id="${text(id)}-unknown"
            type="checkbox"
            data-questionnaire-unknown="${text(id)}"
          />

          <span>Not sure yet</span>

        </label>

      </div>
    `;
  }

  function renderFinancialEstimatesSection() {
    return `
      <section
        class="questionnaire-section"
        aria-labelledby="questionnaire-volume-heading"
      >

        <div class="questionnaire-section-heading">

          <h3 id="questionnaire-volume-heading">
            Expected transaction volume
          </h3>

          <p>
            Estimates are fine. If you are not sure yet,
            you can let us know.
          </p>

        </div>

        <div class="questionnaire-estimates-grid">

          ${renderFinancialEstimate({
            id: "questionnaire-monthly-volume",
            label: "Estimated monthly volume (USD)",
            placeholder: "e.g. 250000"
          })}

          ${renderFinancialEstimate({
            id: "questionnaire-transaction-size",
            label: "Average transaction size (USD)",
            placeholder: "e.g. 1500"
          })}

        </div>

      </section>
    `;
  }

  function renderOrganizationContext(state) {
    if (!state.organization || !state.application) {
      return "";
    }

    const organizationName =
      state.organization.name ||
      state.organization.legal_name ||
      "Organization";

    const applicationName =
      state.application.name ||
      "Application";

    const integrationType =
      state.application.integration_type;

    const applicationLabel =
      integrationType
        ? `${applicationName} (${humanize(integrationType)})`
        : applicationName;

    return `
      <div class="questionnaire-organization-context">

        <div class="questionnaire-context-item">

          <span class="portal-field-label">
            Organization
          </span>

          <strong>
            ${text(organizationName)}
          </strong>

        </div>

        <div class="questionnaire-context-item">

          <span class="portal-field-label">
            Application
          </span>

          <strong>
            ${text(applicationLabel)}
          </strong>

        </div>

      </div>
    `;
  }

  function getQuestionnaireStatus(state) {
    return (
      state.organization?.onboarding_profile?.status ||
      state.organization?.onboarding_status ||
      "not_started"
    );
  }

  function renderContinueOrganizationForm(state) {
    if (state.organization) {
      return "";
    }

    return renderCard({
      title: "Continue existing organization",
      description:
        "Enter the owner email for your organization. If the email has access, we will send a secure portal link.",
      className: "onboarding-access-card",
      body: `
        <div class="portal-form">
          <input
            id="continue-owner-email"
            placeholder="Owner email"
            type="email"
          />

          <button
            id="continue-organization"
            class="portal-primary-button"
            type="button"
            ${state.loading ? "disabled" : ""}
          >
            Send portal link
          </button>
        </div>
      `
    });
  }

  function renderOrganizationForm(state) {
    if (state.organization) {
      return "";
    }

    return renderCard({
      title: "Create organization",
      description:
        "Create the company profile that owns applications, onboarding, KYB, pilot access, corridors, and API keys.",
      className: "onboarding-organization-card",
      body: `
        <div class="portal-form two-column-form">
          <input
            id="organization-owner-email"
            placeholder="Owner email"
            type="email"
          />

          <input
            id="organization-name"
            placeholder="Organization name"
          />

          <input
            id="organization-legal-name"
            placeholder="Legal name"
          />

          <input
            id="organization-country"
            placeholder="Country"
          />

          <input
            id="organization-website"
            placeholder="Website"
          />

          <textarea
            id="organization-business-model"
            placeholder="Business model"
          ></textarea>

          <div class="portal-form-actions">
            <button
              id="create-organization"
              class="portal-primary-button"
              type="button"
              ${state.loading || !can(PORTAL_ACTION.create_organization) ? "disabled" : ""}
            >
              Create organization
            </button>
          </div>
        </div>
      `
    });
  }

  function renderApplicationForm(state) {
    if (!state.organization || state.application) {
      return "";
    }

    return renderCard({
      title: "Create application",
      description:
        "Choose how this application will integrate with UniBridge.",
      className: "onboarding-application-card",
      body: `
        <div class="portal-form">
          <input
            id="application-name"
            placeholder="Application name"
          />

          <select id="application-integration-type">
            <option value="api">API</option>
            <option value="hosted_checkout">Hosted checkout</option>
            <option value="embedded">Embedded</option>
          </select>

          <div id="application-allowed-origins-field" hidden>
            <textarea
              id="application-allowed-origins"
              placeholder="Allowed origins, one per line"
            ></textarea>
          </div>

          <button
            id="create-application"
            class="portal-primary-button"
            type="button"
            ${state.loading || !can(PORTAL_ACTION.create_application) ? "disabled" : ""}
          >
            Create application
          </button>
        </div>
      `
    });
  }

  function normalizeProfileArray(value) {
    if (!Array.isArray(value)) {
      return [];
    }

    return [
      ...new Set(
        value
          .filter(item => typeof item === "string")
          .map(item => item.trim())
          .filter(Boolean)
      )
    ];
  }

  function getProfileCapabilities(
    profile = {},
    organization = {}
  ) {
    const capabilities =
      normalizeProfileArray(
        profile.requested_capabilities
      );

    if (capabilities.length) {
      return capabilities;
    }

    const legacyCorridors =
      normalizeProfileArray(
        profile.requested_corridors
      );

    const organizationCorridors =
      normalizeProfileArray(
        organization.requested_corridors
      );

    const legacyUseCase =
      String(profile.use_case || "")
        .trim()
        .toLowerCase();

    if (
      legacyCorridors.length ||
      organizationCorridors.length ||
      legacyUseCase === "payouts" ||
      legacyUseCase === "pay_with_unibridge"
    ) {
      return ["global_payouts"];
    }

    return [];
  }

  function getProfilePayoutDestinations(
    profile = {},
    organization = {}
  ) {
    const destinations =
      normalizeProfileArray(
        profile.requested_payout_destinations
      );

    if (destinations.length) {
      return destinations;
    }

    const legacyCorridors =
      normalizeProfileArray(
        profile.requested_corridors
      );

    if (legacyCorridors.length) {
      return legacyCorridors;
    }

    return normalizeProfileArray(
      organization.requested_corridors
    );
  }

  function getProfileCollectionMarkets(
    profile = {}
  ) {
    const markets =
      normalizeProfileArray(
        profile.requested_collection_markets
      );

    if (markets.length) {
      return markets;
    }

    return normalizeProfileArray(
      profile.source_countries
    );
  }

  function renderSummaryTags(
    values = [],
    options = []
  ) {
    const normalizedValues =
      normalizeProfileArray(values);

    if (!normalizedValues.length) {
      return `
        <span class="questionnaire-summary-empty">
          Not provided
        </span>
      `;
    }

    const labels =
      new Map(options);

    return `
      <div class="questionnaire-summary-tags">

        ${normalizedValues
          .map(value => `
            <span class="questionnaire-summary-tag">
              ${text(labels.get(value) || value)}
            </span>
          `)
          .join("")}

      </div>
    `;
  }

  function formatFinancialEstimate(
    value,
    isCurrentProfile
  ) {
    if (
      value === null ||
      value === undefined ||
      value === ""
    ) {
      return isCurrentProfile
        ? "Not sure yet"
        : "Not provided";
    }

    const amount =
      Number(value);

    if (
      !Number.isFinite(amount) ||
      amount <= 0
    ) {
      return "Not provided";
    }

    if (!isCurrentProfile) {
      return String(value);
    }

    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 2
    }).format(amount);
  }

  function renderSubmittedField({
    label,
    value,
    fullWidth = false
  }) {
    return `
      <div
        class="questionnaire-summary-field${fullWidth ? " questionnaire-summary-field-full" : ""}"
      >

        <span class="portal-field-label">
          ${text(label)}
        </span>

        <strong class="questionnaire-summary-value">
          ${text(value)}
        </strong>

      </div>
    `;
  }

  function renderSubmittedQuestionnaire(state) {
    const organization =
      state.organization || {};

    const profile =
      organization.onboarding_profile || {};

    const capabilities =
      getProfileCapabilities(
        profile,
        organization
      );

    const isCurrentProfile =
      normalizeProfileArray(
        profile.requested_capabilities
      ).length > 0;

    const capabilityLabels =
      FINANCIAL_CAPABILITY_OPTIONS.map(
        capability => [
          capability.value,
          capability.label
        ]
      );

    const payoutDestinations =
      getProfilePayoutDestinations(
        profile,
        organization
      );

    const collectionMarkets =
      getProfileCollectionMarkets(profile);

    const businessUseCase =
      profile.business_use_case ||
      humanize(
        profile.use_case || "Not provided"
      );

    const monthlyVolume =
      formatFinancialEstimate(
        profile.expected_monthly_volume,
        isCurrentProfile
      );

    const transactionSize =
      formatFinancialEstimate(
        profile.expected_transaction_size,
        isCurrentProfile
      );

    return renderCard({
      title: "Tell us what your business needs.",
      description:
        "Your business requirements have been submitted and are available for UniBridge review.",
      className:
        "onboarding-submitted-card business-requirements-card",
      actions: renderBadge("submitted"),
      body: `
        <div class="questionnaire-summary">

          <section class="questionnaire-summary-section">

            <div class="questionnaire-summary-field">

              <span class="portal-field-label">
                Financial capabilities
              </span>

              ${renderSummaryTags(
                capabilities,
                capabilityLabels
              )}

            </div>

          </section>

          ${
            capabilities.includes("global_payouts") ||
            capabilities.includes("fiat_collection")
              ? `
                <section class="questionnaire-summary-section">

                  <div class="questionnaire-summary-grid">

                    ${
                      capabilities.includes("global_payouts")
                        ? `
                          <div class="questionnaire-summary-field">

                            <span class="portal-field-label">
                              Payout destinations
                            </span>

                            ${renderSummaryTags(
                              payoutDestinations,
                              TARGET_DESTINATION_MARKET_OPTIONS
                            )}

                          </div>
                        `
                        : ""
                    }

                    ${
                      capabilities.includes("fiat_collection")
                        ? `
                          <div class="questionnaire-summary-field">

                            <span class="portal-field-label">
                              Collection markets
                            </span>

                            ${renderSummaryTags(
                              collectionMarkets,
                              COLLECTION_MARKET_OPTIONS
                            )}

                          </div>
                        `
                        : ""
                    }

                  </div>

                </section>
              `
              : ""
          }

          <section class="questionnaire-summary-section">

            ${renderSubmittedField({
              label: "Business use case",
              value: businessUseCase,
              fullWidth: true
            })}

          </section>

          <section class="questionnaire-summary-section">

            <div class="questionnaire-summary-grid">

              ${renderSubmittedField({
                label: isCurrentProfile
                  ? "Estimated monthly volume (USD)"
                  : "Estimated monthly volume",
                value: monthlyVolume
              })}

              ${renderSubmittedField({
                label: isCurrentProfile
                  ? "Average transaction size (USD)"
                  : "Average transaction size",
                value: transactionSize
              })}

            </div>

          </section>

          <div class="questionnaire-summary-footer">

            <p>
              Your submitted requirements help UniBridge
              understand your business and requested markets.
            </p>

          </div>

        </div>
      `
    });
  }

  function renderQuestionnairePanel(state) {
    if (!state.organization || !state.application) {
      return renderEmptyState({
        title: "Create an organization and application first",
        description:
          "The onboarding questionnaire becomes available after the partner organization and application are created."
      });
    }

    const status =
      getQuestionnaireStatus(state);

    if (status === "submitted") {
      return renderSubmittedQuestionnaire(state);
    }

    return renderCard({
      title: "Tell us what your business needs.",
      description:
        "Help us understand your business and the markets you want to reach.",
      className:
        "onboarding-questionnaire-card business-requirements-card",
      actions: renderBadge(status),
      body: `
        <div
          id="business-requirements-questionnaire"
          class="portal-form business-requirements-form"
        >

          <section
            class="questionnaire-section"
            aria-labelledby="questionnaire-capabilities-heading"
          >

            <div class="questionnaire-section-heading">

              <h3 id="questionnaire-capabilities-heading">
                What would you like to do?
              </h3>

              <p>
                Select one or both financial capabilities.
              </p>

            </div>

            <div
              id="questionnaire-capabilities"
              class="questionnaire-capabilities-grid"
              role="group"
              aria-labelledby="questionnaire-capabilities-heading"
            >

              ${renderCapabilityOptions()}

            </div>

          </section>

          ${renderMarketsSection()}

          <section
            class="questionnaire-section"
            aria-labelledby="questionnaire-use-case-heading"
          >

            <div class="questionnaire-section-heading">

              <h3 id="questionnaire-use-case-heading">

                <label for="questionnaire-business-use-case">
                  Business use case
                </label>

              </h3>

            </div>

            <textarea
              id="questionnaire-business-use-case"
              class="questionnaire-business-use-case"
              placeholder="What are you building?"
              rows="4"
              required
            ></textarea>

          </section>

          ${renderFinancialEstimatesSection()}

          <div
            id="questionnaire-validation-message"
            class="questionnaire-validation-message"
            role="alert"
            hidden
          ></div>

          <div class="questionnaire-form-footer">

            <p class="questionnaire-field-hint">
              Your requirements will help us understand
              your business and requested markets.
            </p>

            <div class="portal-form-actions">

              <button
                id="submit-questionnaire"
                class="portal-primary-button"
                type="button"
                ${state.loading || !can(PORTAL_ACTION.submit_questionnaire) ? "disabled" : ""}
              >
                Submit questionnaire
              </button>

            </div>

          </div>

        </div>
      `
    });
  }

  function renderOnboarding(state) {
    return `
      <div class="portal-onboarding-page">

        ${renderPageHeader({
          eyebrow: "Onboarding",
          title: "Partner onboarding",
          description:
            state.organization && state.application
              ? "Define your business requirements so UniBridge can understand your needs."
              : "Create your organization, application, and onboarding profile."
        })}

        ${
          !state.organization
            ? `
              <div class="onboarding-access-grid">

                ${renderContinueOrganizationForm(state)}

                ${renderOrganizationForm(state)}

              </div>
            `
            : ""
        }

        ${renderApplicationForm(state)}

        ${renderOrganizationContext(state)}

        ${renderQuestionnairePanel(state)}

      </div>
    `;
  }

  return {
    renderOnboarding,
    renderContinueOrganizationForm,
    renderOrganizationForm,
    renderApplicationForm,
    renderQuestionnairePanel
  };
}
