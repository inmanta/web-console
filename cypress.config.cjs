const { createCypressConfig, separateSuiteSpecs } = require("./cypress.config.shared.cjs");

module.exports = createCypressConfig({
  expose: { edition: "iso" },
  e2e: { excludeSpecPattern: separateSuiteSpecs },
});
