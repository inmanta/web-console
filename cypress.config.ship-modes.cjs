const { join } = require("path");
const { pathToFileURL } = require("url");
const { createCypressConfig } = require("./cypress.config.shared.cjs");

/**
 * The tests of the composer's ship modes (cypress/e2e/ShipModes), against the ISO web console.
 * They put the web console they run against in each mode with the `setComposerShipMode` task
 * (scripts/composer-ship-mode.js): the one the orchestrator's container serves
 * (`ORCHESTRATOR_CONTAINER`, by default inmanta_orchestrator, as set up by
 * `yarn install:orchestrator:iso`), or the folder in `WEB_CONSOLE_DIR`, e.g. one served by
 * `vite preview`.
 */
module.exports = createCypressConfig({
  expose: { edition: "iso" },
  e2e: {
    specPattern: "cypress/e2e/ShipModes/**",
    setupNodeEvents(on) {
      on("task", {
        async setComposerShipMode(mode) {
          const { setComposerShipMode } = await import(
            pathToFileURL(join(__dirname, "scripts/composer-ship-mode.js")).href
          );

          return setComposerShipMode(
            mode,
            process.env.WEB_CONSOLE_DIR
              ? { dir: process.env.WEB_CONSOLE_DIR }
              : { container: process.env.ORCHESTRATOR_CONTAINER || "inmanta_orchestrator" }
          );
        },
      });
    },
  },
});
