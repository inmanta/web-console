const { cypressConfig, separateSuites } = require("./cypress.config.shared.cjs");

module.exports = cypressConfig({
  expose: { edition: "iso" },
  e2e: { excludeSpecPattern: separateSuites },
});
