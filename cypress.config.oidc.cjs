const { cypressConfig } = require("./cypress.config.shared.cjs");

module.exports = cypressConfig({
  expose: { edition: "oss", oidc: true },
  e2e: { specPattern: "cypress/e2e/Oidc/**" },
});
