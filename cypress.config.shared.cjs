const { defineConfig } = require("cypress");
const { config } = require("dotenv");

config();

/**
 * The settings every Cypress suite shares. Each `cypress.config.<suite>.cjs` adds what sets it
 * apart: what its specs read with `Cypress.expose` (`edition`, the auth method) and its e2e
 * options (which specs, the url).
 */
const createCypressConfig = ({ expose, e2e }) =>
  defineConfig({
    env: {
      GITLAB_TOKEN: process.env.GITLAB_TOKEN,
    },
    expose,
    video: false,
    reporter: "junit",
    viewportWidth: 1500,
    viewportHeight: 900,
    reporterOptions: {
      mochaFile: "cypress/reports/junit/test-report-[hash].xml",
    },
    e2e: {
      baseUrl: "http://127.0.0.1:8888",
      supportFile: "cypress/support/e2e.js",
      defaultCommandTimeout: 10000,
      requestTimeout: 10000,
      ...e2e,
    },
  });

/** The specs that only run in their own suite, which the ISO and OSS suites leave out. */
const separateSuiteSpecs = [
  "cypress/e2e/Keycloak/**",
  "cypress/e2e/LocalAuth/**",
  "cypress/e2e/Oidc/**",
  "cypress/e2e/ShipModes/**",
];

module.exports = { createCypressConfig, separateSuiteSpecs };
