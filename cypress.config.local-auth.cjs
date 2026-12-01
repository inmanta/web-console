const { cypressConfig } = require("./cypress.config.shared.cjs");

module.exports = cypressConfig({
  expose: { edition: "oss", localAuth: true },
  e2e: { baseUrl: "https://127.0.0.1:8888", specPattern: "cypress/e2e/LocalAuth/**" },
});
