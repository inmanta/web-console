const { createCypressConfig } = require("./cypress.config.shared.cjs");

module.exports = createCypressConfig({
  expose: { edition: "oss", oidc: true },
  e2e: { specPattern: "cypress/e2e/Oidc/**" },
});
