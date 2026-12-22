import environmentHelpers from "../support/environmentHelpers.js";

const {
  selectEnvironment,
  getDefaultEnvName,
  getEnvironmentId,
  getSettingRow,
  clickSettingSwitch,
  saveSettingChanges,
} = environmentHelpers;

const testProjectName = (id) => "Test Project Name " + id;
const testName = (id) => "TestName " + id;

/**
 * Selects an environment in the header and yields its id once the app has saved it as the last
 * selected environment. A reload before that save would redirect the root path to the previously
 * selected environment.
 *
 * @param {string} displayName - the environment as `<name> (<project>)`, used to look up its id
 * @param {string} [menuItemText] - text to click in the selector, which truncates long names
 */
const selectEnvironmentAndWaitUntilSaved = (displayName, menuItemText = displayName) => {
  selectEnvironment(menuItemText);

  return getEnvironmentId(displayName).then((environmentId) => {
    cy.location("search").should("include", `env=${environmentId}`);
    cy.window()
      .its("localStorage")
      .invoke("getItem", "lastSelectedEnvironment")
      .should("eq", environmentId);

    return cy.wrap(environmentId);
  });
};

beforeEach(() => {
  cy.fixture("test-icon.png", { encoding: null }).as("icon");
  cy.intercept("POST", "/api/v2/environment_settings/**").as("postEnvConfigEdit");

  // delete projects excluding test one before each test to have unified conditions for each test case
  cy.intercept("/api/v2/environment").as("createEnv");
  cy.request("/api/v1/project").as("projects");
  cy.get("@projects").then((response) => {
    response.body.projects.map((project) => {
      if (!/frontend/.test(project.name)) {
        cy.request("DELETE", `api/v1/project/${project.id}`);
      }
    });
  });
});

/**
 * Function is responsible for creating Environment process without submitting it.
 * it accepts object that holds:
 *
 * @param {*} envName -string
 * @param {*} projectName -string
 * @param {*} shouldPassEnvName -boolean - default value - true
 * @param {*} fillOptionalInputs -boolean - default value - false
 */
const fillCreateEnvForm = ({
  envName,
  projectName,
  shouldPassEnvName = true,
  fillOptionalInputs = false,
}) => {
  cy.get('[aria-label="Project Name-select-toggleFilterInput"]').type(projectName);
  cy.get('[role="option"]').contains(projectName).click();

  if (shouldPassEnvName) {
    cy.get('[aria-label="Name-input"]').type(envName);
  }

  if (!fillOptionalInputs) {
    cy.get('[aria-label="Description-input"]').type("Test description");
    cy.get('[aria-label="Repository-input"]').type("repository");
    cy.get('[aria-label="Branch-input"]').type("branch");
    cy.get('input[type="file"]').selectFile(
      {
        contents: "@icon",
        fileName: "icon.png",
        mimeType: "image/png",
      },
      { force: true }
    );
  }
};

/**
 * Function is responsible for going through delete Environment process with assertions selection that covers test cases
 * @param {*} name - string
 */
const deleteEnv = (name) => {
  cy.get("#settings-danger-zone").contains("button", "Delete").click();
  cy.get('[role="dialog"]').contains("button", "Delete environment").should("be.disabled");

  cy.get("#danger-zone-environment-name").type(name);
  cy.get('[role="dialog"]').contains("button", "Delete environment").click();

  cy.get('[data-testid="env-selector-toggle"]').click();
  cy.contains('[role="menuitem"]', getDefaultEnvName()).should("be.visible");
  cy.contains('[role="menuitem"]', name).should("not.exist");
};

/**
 * Function handle going into Settings tab, and checks if we chosen correct environment
 * @param {*} envName - string
 */
const openSettings = (envName) => {
  cy.wait(2000);

  cy.get('[aria-label="Sidebar-Navigation-Item"]').contains("Settings").click();
  cy.url().should("contain", "/console/settings?env=");
  cy.get("#settings-overview-title").should("contain", envName);
};

const isIso = Cypress.expose("edition") === "iso";

describe("Environment", () => {
  it("1.1 cancel creation of an environment", function () {
    cy.visit("/console/environment/create");
    fillCreateEnvForm({
      envName: testName(1),
      projectName: testProjectName(1),
    });
    cy.get("button").contains("Cancel").click();
    cy.get('[data-testid="env-selector-toggle"]').click();
    cy.contains('[role="menuitem"]', getDefaultEnvName()).should("be.visible");
    cy.get('[data-testid="env-selector-toggle"]').click();
  });

  it("1.2 Create new  environment", function () {
    cy.intercept("/lsm/v1/service_catalog?instance_summary=True").as("getCatalog");

    //fill the form and submit
    cy.visit("/console/environment/create");
    fillCreateEnvForm({
      envName: testName(2),
      projectName: testProjectName(2),
      shouldPassEnvName: false,
    });

    cy.get('[aria-label="submit"]').should("be.disabled");
    cy.get('[aria-label="Name-input"]').type(testName(2));

    cy.get("button").contains("Submit").click();
    cy.wait(1000);

    // test to check redirection to right page. OSS it should be the Desired state page instead of the service catalog.
    if (isIso) {
      cy.get("h1").contains("Service Catalog").should("to.be.visible");
    } else {
      cy.get("h1").contains("Desired State").should("to.be.visible");
    }

    openSettings(testName(2));
    deleteEnv(testName(2), testProjectName(2));
  });

  it("1.3 Edit created environment", function () {
    //Fill The form and submit
    cy.visit("/console/environment/create");
    fillCreateEnvForm({
      envName: testName(3),
      projectName: testProjectName(3),
      shouldPassEnvName: true,
      fillOptionalInputs: true,
    });

    cy.get("button").contains("Submit").click();

    // ISO specific assertion
    if (isIso) {
      cy.url().should("contain", "/console/lsm/catalog?env=", {
        timeout: 10000,
      });
    }

    openSettings(testName(3));

    cy.get('[aria-label="Edit environment"]').click();
    cy.get('[aria-label="Name-input"]').clear();
    cy.get('[aria-label="Name-input"]').type("New Value Name");
    cy.get('[aria-label="Description-input"]').clear();
    cy.get('[aria-label="Description-input"]').type("New Value Description");
    cy.get('[aria-label="Project Name-select-toggleFilterInput"]').clear();
    cy.get('[aria-label="Project Name-select-toggleFilterInput"]').type("New Value Project Name");
    cy.get("button").contains('Create "New Value Project Name"').click();
    cy.get("#settings-overview").contains("button", "Save").should("be.enabled").click();
    cy.get("#settings-overview-title").should("contain", "New Value Name");
    cy.get("#settings-overview").should("contain", "New Value Description");

    cy.get('[aria-label="Edit model repository"]').click();
    cy.get('[aria-label="URL-input"]').clear();
    cy.get('[aria-label="URL-input"]').type("New Value Repo Url");
    cy.get('[aria-label="Branch-input"]').clear();
    cy.get('[aria-label="Branch-input"]').type("New Value Repo Branch");
    cy.get("#settings-repository").contains("button", "Save").click();
    cy.get("#settings-repository").should("contain", "New Value Repo Url");
    cy.get("#settings-repository").should("contain", "New Value Repo Branch");

    cy.get("#settings-operations").contains("button", "Halt").click();
    cy.get('[role="dialog"]').contains("button", "Yes").click();
    cy.get("#settings-operations").should("contain", "Halted");
    cy.contains("Operations halted").should("be.visible");

    cy.get("#settings-operations").contains("button", "Resume").click();
    cy.get('[role="dialog"]').contains("button", "Yes").click();
    cy.get("#settings-operations").should("contain", "Running");
    cy.contains("Operations halted").should("not.exist");

    openSettings("New Value Name");
    deleteEnv("New Value Name", testProjectName(3));
  });

  // specific to ISO
  if (isIso) {
    it("1.4 Clear environment", function () {
      // Fill The form and submit
      cy.visit("/console/");
      selectEnvironment();
      cy.get('[aria-label="Sidebar-Navigation-Item"]').contains("Service Catalog").click();
      cy.get('[aria-label="ServiceCatalog-Empty"]', {
        timeout: 10000,
      }).should("to.be.visible");

      // Go to settings
      openSettings("test");

      // Cancel Clear Env and expect nothing to change
      cy.get("#settings-danger-zone").contains("button", "Clear").click();
      cy.get('[role="dialog"]').contains("button", "Cancel").click();
      cy.visit("/console/");

      cy.get('[aria-label="Sidebar-Navigation-Item"]').contains("Service Catalog").click();

      cy.get('[aria-label="ServiceCatalog-Empty"]', {
        timeout: 10000,
      }).should("to.be.visible");

      // Go to settings and get Id of an environment
      openSettings("test");

      // Clear Env
      cy.get("#settings-danger-zone").contains("button", "Clear").click();
      cy.get("#danger-zone-environment-name").type("test");
      cy.get('[role="dialog"]').contains("button", "Clear environment").click();
      cy.visit("/console/");

      cy.get('[aria-label="Sidebar-Navigation-Item"]').contains("Service Catalog").click();
      cy.get('[aria-label="ServiceCatalog-Empty"]').should("to.be.visible");

      cy.get("button").contains("Update Service Catalog").click();
      //Update service catalog to restore instances
      cy.get("button", { timeout: 30000 }).contains("Yes").click();
      // exceeded timeout needed is to await continuous call to return services
      cy.get('[aria-label="ServiceCatalog-Success"]', {
        timeout: 30000,
      }).should("to.be.visible");
    });
  }

  it("1.5 Edit environment configuration", function () {
    cy.visit("/console/environment/create");
    fillCreateEnvForm({
      envName: testName(6),
      projectName: testProjectName(6),
      shouldPassEnvName: true,
      fillOptionalInputs: true,
    });
    cy.get('[aria-label="submit"]').click();

    // specific to ISO
    if (isIso) {
      cy.url().should("contain", "/console/lsm/catalog?env=", {
        timeout: 10000,
      });
    }

    openSettings(testName(6), testProjectName(6));
    cy.contains('[role="tab"]', "Configuration").click();

    cy.get('[aria-label="Search settings"]').type("action log");
    getSettingRow("resource_action_logs_retention").should("be.visible");
    getSettingRow("notification_retention").should("not.exist");
    cy.get('[aria-label="Search settings"]').clear();
    getSettingRow("notification_retention").should("be.visible");

    cy.get('[aria-label="Setting categories"]').contains("button", "Compiler").click();
    getSettingRow("server_compile").should("be.visible");
    getSettingRow("notification_retention").should("not.exist");
    cy.get('[aria-label="Setting categories"]').contains("button", "All categories").click();

    // An invalid value can't be saved.
    getSettingRow("notification_retention").find("input").type("{selectAll}1.5");
    cy.contains("Fix invalid values to save").should("be.visible");
    cy.contains("button", "Review & save").should("be.disabled");
    cy.contains("button", "Discard").click();
    getSettingRow("notification_retention").should("not.contain", "Unsaved");

    // With unsaved changes, leaving the page or the tab asks to discard them first.
    clickSettingSwitch("auto_deploy");
    cy.window().then((win) => {
      cy.stub(win, "confirm").as("confirmLeave").returns(false);
    });
    cy.get('[aria-label="Sidebar-Navigation-Item"]').contains("Desired State").click();
    cy.get("@confirmLeave").should("have.been.calledOnce");
    cy.url().should("contain", "/console/settings?env=");
    cy.contains('[role="tab"]', "Environment").click();
    cy.get("@confirmLeave").should("have.been.calledTwice");
    cy.contains('[role="tab"]', "Configuration").should("have.attr", "aria-selected", "true");
    getSettingRow("auto_deploy").should("contain", "Unsaved");
    cy.get("button").contains("Discard").click();
    getSettingRow("auto_deploy").should("not.contain", "Unsaved");

    const switchedSettings = [
      "auto_deploy",
      "autostart_on_start",
      "reset_deploy_progress_on_start",
      "server_compile",
      ...(isIso
        ? [
            "enable_batched_partial_compiles",
            "enable_lsm_expert_mode",
            "enable_lsm_transfer_optimization",
            "lsm_partial_compile",
          ]
        : []),
    ];
    const typedValues = {
      auto_full_compile: "1 2 3 4 5",
      autostart_agent_deploy_interval: "610",
      autostart_agent_repair_interval: "86410",
      available_versions_to_keep: "110",
      environment_metrics_retention: "375",
      notification_retention: "375",
      recompile_backoff: "2",
      resource_action_logs_retention: "8",
    };

    switchedSettings.forEach((settingName) => {
      clickSettingSwitch(settingName);
      getSettingRow(settingName).should("contain", "Unsaved");
    });
    Object.entries(typedValues).forEach(([settingName, value]) => {
      getSettingRow(settingName).find("input").type(`{selectAll}${value}`);
      getSettingRow(settingName).should("contain", "Unsaved");
    });

    const changedSettingCount = switchedSettings.length + Object.keys(typedValues).length;

    saveSettingChanges(changedSettingCount);
    cy.get("body").should("not.contain", "Unsaved");
    Object.entries(typedValues).forEach(([settingName, value]) => {
      getSettingRow(settingName).find("input").should("have.value", value);
      getSettingRow(settingName).should("contain", "Modified");
    });

    getSettingRow("notification_retention").contains("button", "Reset to default").click();
    getSettingRow("notification_retention").should("contain", "Unsaved");
    saveSettingChanges(1);
    getSettingRow("notification_retention").should("not.contain", "Modified");
    getSettingRow("notification_retention").find("input").should("have.value", "365");
    const modifiedSettingCount = changedSettingCount - 1;

    // A protected environment can't be cleared or deleted.
    clickSettingSwitch("protected_environment");
    saveSettingChanges(1);
    cy.contains('[role="tab"]', "Environment").click();
    cy.get("#settings-overview").should("contain", "Protected");
    cy.get("#settings-danger-zone").contains("button", "Clear").should("be.disabled");
    cy.get("#settings-danger-zone").contains("button", "Delete").should("be.disabled");
    cy.get("#settings-danger-zone").contains("Protection settings").click();
    cy.get('[aria-label="Search settings"]').should("have.value", "protected_environment");
    clickSettingSwitch("protected_environment");
    saveSettingChanges(1);

    cy.contains('[role="tab"]', "Environment").click();
    cy.get("#settings-overview").should("not.contain", "Protected");

    cy.get('[aria-labelledby="settings-operations-title"]')
      .should("contain", `${modifiedSettingCount} of `)
      .find("a")
      .contains("Review")
      .click();
    cy.contains('[role="tab"]', "Configuration").should("have.attr", "aria-selected", "true");
    cy.contains("button", "Modified").should("have.attr", "aria-pressed", "true");
    getSettingRow("auto_deploy").should("be.visible");
    getSettingRow("protected_environment").should("not.exist");

    cy.contains('[role="tab"]', "Environment").click();
    deleteEnv(testName(6), testProjectName(6));
  });

  it("1.6 Last selected environment is loaded when navigating to root path", function () {
    const envName = testName(7);
    const projectName = testProjectName(7);

    // Create environment 7
    cy.visit("/console/environment/create");
    fillCreateEnvForm({
      envName,
      projectName,
      shouldPassEnvName: true,
      fillOptionalInputs: true,
    });
    cy.get("button").contains("Submit").click();

    // Select the default environment, then load the base path and confirm the redirect to it
    selectEnvironmentAndWaitUntilSaved(getDefaultEnvName()).then((defaultEnvId) => {
      cy.visit("/console/");
      cy.url().should("include", `env=${defaultEnvId}`);
    });

    // Select environment 7, then load the base path and confirm the redirect to it
    selectEnvironmentAndWaitUntilSaved(`${envName} (${projectName})`, envName).then((env7Id) => {
      cy.visit("/console/");
      cy.url().should("include", `env=${env7Id}`);
    });

    // Clean up environment 7
    openSettings(envName);
    deleteEnv(envName);
  });
});
