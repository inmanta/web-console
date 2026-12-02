const { createCypressConfig, separateSuiteSpecs } = require("./cypress.config.shared.cjs");

module.exports = createCypressConfig({
  expose: { edition: "oss" },
  e2e: {
    excludeSpecPattern: [
      ...separateSuiteSpecs,
      "cypress/e2e/scenario-2.1-basic-service.cy.js",
      "cypress/e2e/scenario-2.2-child-parent-service.cy.js",
      "cypress/e2e/scenario-2.4-expert-mode.cy.js",
      "cypress/e2e/scenario-3-service-details.cy.js",
      "cypress/e2e/scenario-9-orders.cy.js",
    ],
  },
});
