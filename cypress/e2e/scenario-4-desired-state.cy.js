import environmentHelpers from "../support/environmentHelpers.js";

const { clearEnvironment, forceUpdateEnvironment, selectEnvironment } = environmentHelpers;

const isIso = Cypress.expose("edition") === "iso";

const TEST_RESOURCE_ID = "frontend_model::TestResource[internal,name=default-0001]";

/**
 * Gets the resource list of the Desired State Compare and Compliance Check pages.
 */
const getResourceList = () => cy.get('table[aria-label="Resources"]');

/**
 * Gets the resource rows of the resource list, the rows that mark whether they are selected.
 */
const getResourceListRows = () => getResourceList().find("tr[aria-selected]");

/**
 * Opens the filter drawer of the resource list and ticks or unticks a status in its status select.
 */
const toggleStatusFilter = (statusName) => {
  cy.contains("button", "Filters").click();
  cy.get('[aria-label="Status"]').click();
  cy.contains('[role="option"]', statusName).click();
  cy.contains("button", "Filters").click();
};

describe("Scenario 4 Desired State", () => {
  if (isIso) {
    before(() => {
      clearEnvironment();
      forceUpdateEnvironment();
    });
  }

  it("4.1 Initial setup", () => {
    // Go from Home page to Service Inventory of Basic-service
    cy.visit("/console/");
    selectEnvironment();

    if (isIso) {
      cy.get('[aria-label="Sidebar-Navigation-Item"]').contains("Service Catalog").click();
      cy.get("#basic-service").contains("Inventory").click();
      cy.get('[aria-label="ServiceInventory-Empty"]').should("to.be.visible");

      // Add an instance and fill form
      cy.get("#add-instance-button").click();
      cy.get("#ip_r1").type("1.2.3.4");
      cy.get("#interface_r1_name").type("eth0");
      cy.get("#address_r1").type("1.2.3.5/32");
      cy.get("#vlan_id_r1").type("1");

      cy.get("#ip_r2").type("1.2.2.1");
      cy.get("#interface_r2_name").type("interface-vlan");
      cy.get("#address_r2").type("1.2.2.3/32");
      cy.get("#vlan_id_r2").type("2");
      cy.get("#service_id").type("0001");
      cy.get("#name").type("basic-service");
      cy.get("button").contains("Confirm").click();

      cy.get('[aria-label="Instance-Details-Success"]', {
        timeout: 20000,
      }).should("to.be.visible");

      cy.get('[aria-label="Sidebar-Navigation-Item"]').contains("Service Catalog").click();
      cy.get("#basic-service").contains("Inventory").click();

      // Should show the ServiceInventory-Success Component.
      cy.get('[aria-label="ServiceInventory-Success"]').should("to.be.visible");
      // Check if only one row has been added to the table.
      cy.get('[aria-label="InstanceRow-Intro"]').should("have.length", 1);

      // Should show the instance count in the toolbar
      cy.contains(/^1 instance$/).should("be.visible");
    }

    //got to desired stated page
    cy.get('[aria-label="Sidebar-Navigation-Item"]').contains("Desired State").click();

    if (!isIso) {
      // Hit the compile button; OSS don't get compiled on initial state.
      // TODO : Add cleanup of previous test runs. For now we need to manually delete the content of the desired state table to have a fresh start.
      cy.get("button", { timeout: 60000 }).contains("Recompile").click();

      cy.get('[aria-label="DesiredStatesView-Success"]', { timeout: 80000 })
        .find("tbody")
        .eq(0)
        .should("contain", "console")
        .and("contain", "active")
        .and("contain", "a few seconds ago");

      cy.get('[aria-label="DesiredStatesView-Success"]')
        .find("tbody", { timeout: 20000 })
        .then(($tbody) => {
          cy.wrap($tbody.length).as("TABLE_LENGTH");
        });
    } else {
      cy.get('[aria-label="DesiredStatesView-Success"]', { timeout: 60000 })
        .find("tbody", { timeout: 60000 })
        .should("have.length", 3);
      cy.get("tbody").eq(0).should("contain", "lsm_export").and("contain", "active");

      cy.wrap(3).as("TABLE_LENGTH");
    }

    cy.get('[data-label="Status"]').contains("active").should("have.length", 1);

    // Go from desired State to Resources
    cy.get("tbody").eq(0).contains("Show Resources").click();
    cy.get('[aria-label="VersionResourcesTable-Success"]')
      .find("tbody")
      .should("have.length", isIso ? 2 : 5);

    cy.get("tbody").eq(0).should("contain", "frontend_model::TestResource").and("contain", "0");

    if (isIso) {
      cy.get("tbody").eq(1).should("contain", "lsm::LifecycleTransfer").and("contain", "1");
    }

    // Open filter drawer and filter on value : default to have same table on iso and oss
    cy.contains("button", "Filters").click();
    cy.get('[aria-label="Value"]').type("default{enter}");

    // Wait for the filtered results to load before clicking
    cy.get('[aria-label="VersionResourcesTable-Success"]')
      .find("tbody")
      .eq(0)
      .should("contain", "default");

    // go to details of first resource
    cy.get("tbody").eq(0).contains("Show Details").click();
    cy.get(".pf-v6-c-content--small").should(
      "have.text",
      "frontend_model::TestResource[internal,name=default-0001]"
    );

    // Intercept the update filter call to make sure it is cleared before setting a new filter to avoid race condition.
    cy.intercept({
      method: "GET",
      url: /.*\/?limit=20&sort=resource_type.asc/,
    }).as("FILTER_UPDATE");

    // Go back and open details of second resource
    cy.get('[aria-label="BreadcrumbItem"]').contains("Details").click();

    // Open filter drawer and clear the filter
    cy.contains("button", "Filters", { timeout: 30000 }).click();
    cy.contains("button", "Reset Filters").click();

    cy.wait("@FILTER_UPDATE");

    // Update the filter to retrieve the right resource for lsm
    if (isIso) {
      // filter on type : lsm to have same table on iso and oss
      cy.get('[aria-label="Type"]').type("lsm{enter}");

      cy.get('[aria-label="VersionResourcesTable-Success"]').find("tbody").should("have.length", 1);

      cy.get("tbody").eq(0).contains("Show Details").click();

      // Check all values of the attributes
      cy.get('[data-testid="attribute-next_desired_state_version"]').should("have.text", "4");
      cy.get('[data-testid="attribute-next_version"]').should("have.text", "4");
      cy.get('[data-testid="attribute-purge_on_delete"]').should("have.text", "false");
      cy.get('[data-testid="attribute-purged"]').should("have.text", "false");
      cy.get('[data-testid="attribute-receive_events"]').should("include.text", "true");
      cy.get('[data-testid="attribute-requires"]').should(
        "include.text",
        "frontend_model::TestResource[internal,name=default-0001]"
      );
      cy.get('[data-testid="attribute-resources"]').should(
        "include.text",
        '"frontend_model::TestResource[internal,name=default-0001]"'
      );
      cy.get('[data-testid="attribute-service_entity"]').should("have.text", "basic-service");
    }

    // Go back to the Desired State page.
    cy.get('[aria-label="BreadcrumbItem"]').contains("Desired State").click();

    // For OSS, we need to recompile to actually have at least one retired version.
    if (!isIso) {
      cy.get("button", { timeout: 50000 }).contains("Recompile").click();

      cy.get("@TABLE_LENGTH").then((length) => {
        cy.get("tbody", { timeout: 50000 }).should("have.length", length + 1);
      });
    }

    // Delete the retired version.
    cy.get("tbody").eq(1).find('[aria-label="actions-toggle"]').click();
    cy.get('[role="menuitem"]').contains("Delete").click();
    cy.get("#cancel").click();

    cy.get("@TABLE_LENGTH").then((length) => {
      cy.get("tbody", { timeout: 30000 }).should("have.length", isIso ? length : length + 1);
    });

    cy.get("tbody").eq(1).find('[aria-label="actions-toggle"]').click();
    cy.get('[role="menuitem"]').contains("Delete").click();
    cy.get("#submit").click();

    // The active version should remain in the table.
    cy.get("@TABLE_LENGTH").then((length) => {
      cy.get("tbody", { timeout: 30000 }).should("have.length", isIso ? length - 1 : length);
    });

    cy.get("tbody").eq(0).find('[data-label="Status"]').should("have.text", "active");

    // Recompile to get at least one older version ready to promote.
    cy.get("button", { timeout: 60000 }).contains("Recompile").click();

    cy.get("@TABLE_LENGTH").then((length) => {
      cy.get("tbody", { timeout: 30000 }).should("have.length", isIso ? length : length + 1);

      // the first element in the table shouldn't be available to promote, since it is already active.
      cy.get("tbody").eq(0).find('[aria-label="actions-toggle"]').click();
      cy.get('[data-testid="promote"]').find("button").should("be.disabled");
    });

    // Update the settings to disable the auto-deploy setting.
    cy.get('[aria-label="Sidebar-Navigation-Item"]').contains("Settings").click();
    cy.get(".pf-v6-c-tabs__link").contains("Configuration").click();
    cy.get('[aria-label="Row-auto_deploy"]').find(".pf-v6-c-switch").click();
    cy.get('[aria-label="Row-auto_deploy"]').find('[aria-label="SaveAction"]').click();

    // Go back to the desired state page.
    cy.get('[aria-label="Sidebar-Navigation-Item"]').contains("Desired State").click();

    // Recompile, to get a candidate version.
    cy.get("button", { timeout: 30000 }).contains("Recompile").click();

    cy.get("@TABLE_LENGTH").then((length) => {
      cy.get("tbody", { timeout: 30000 }).should("have.length", length + 1);

      cy.get("tbody")
        .eq(0)
        .find('[data-label="Status"]', { timeout: 30000 })
        .should("have.text", "candidate");

      cy.get("tbody").eq(0).find('[aria-label="actions-toggle"]').click();
      cy.get('[role="menuitem"]').contains("Promote").click();
      cy.get("tbody").eq(0).find('[data-label="Status"]').should("have.text", "active");

      cy.get("tbody").eq(1).find('[data-label="Status"]').should("have.text", "retired");
    });

    // Turn back the auto-deploy setting to true.
    cy.get('[aria-label="Sidebar-Navigation-Item"]').contains("Settings").click();
    cy.get(".pf-v6-c-tabs__link").contains("Configuration").click();
    cy.get('[aria-label="Row-auto_deploy"]').find(".pf-v6-c-switch").click();
    cy.get('[aria-label="Row-auto_deploy"]').find('[aria-label="SaveAction"]').click();

    // Get back to the Desired State page.
    cy.get('[aria-label="Sidebar-Navigation-Item"]').contains("Desired State").click();

    cy.get("tbody").eq(0).find('[aria-label="actions-toggle"]').click();
    cy.get('[role="menuitem"]').contains("Select for compare").click();
    cy.get("tbody").eq(1).find('[aria-label="actions-toggle"]').click();
    cy.get('[role="menuitem"]').contains("Compare with selected").click();
    cy.get("h1").eq(0).should("have.text", "Compare");

    if (isIso) {
      // The two newest versions come from recompiles of the same instance, so they are the same.
      cy.get('[aria-label="CompareView-Empty"]').should("be.visible");

      // The oldest version is the catalog update without resources, so both resources are added.
      cy.get("#compare-from-model-version").click();
      cy.get('[role="option"]')
        .last()
        .contains(/^v\d+$/)
        .invoke("text")
        .as("FROM_VERSION", { type: "static" });
      cy.get('[role="option"]').last().click();

      cy.get("@FROM_VERSION").then((fromVersion) => {
        cy.get("#compare-from-model-version").should(
          "have.attr",
          "aria-label",
          `From version: ${fromVersion}`
        );
      });

      cy.contains('th[scope="rowgroup"]', "Added").should("contain", "2");
      getResourceListRows().should("have.length", 2);

      // The first resource is selected, and its diff has a column per version.
      getResourceListRows().eq(0).should("have.attr", "aria-selected", "true");
      cy.contains("h2", "default-0001").should("be.visible");
      cy.get("@FROM_VERSION").then((fromVersion) => {
        cy.get("#compare-to-model-version")
          .invoke("attr", "aria-label")
          .then((toVersionLabel) => {
            const toVersion = toVersionLabel.replace("To version: ", "");

            cy.get(`table[aria-label="Attributes of ${TEST_RESOURCE_ID}"]`)
              .find("thead")
              .should("contain", fromVersion)
              .and("contain", toVersion);
          });
      });

      // Clicking the other resource shows its diff, with its lists as a line diff.
      getResourceListRows().contains("lsm::LifecycleTransfer").click();
      getResourceListRows().eq(1).should("have.attr", "aria-selected", "true");
      cy.get('table[aria-label^="Attributes of lsm::LifecycleTransfer"]').should("be.visible");
      cy.get('[aria-label="Changes of resources"]').should("be.visible");

      cy.contains("button", "Previous").click();
      cy.contains("h2", "default-0001").should("be.visible");
      getResourceListRows().eq(0).should("have.attr", "aria-selected", "true");

      cy.contains("button", "Next").click();
      cy.get('table[aria-label^="Attributes of lsm::LifecycleTransfer"]').should("be.visible");
      getResourceListRows().eq(1).should("have.attr", "aria-selected", "true");
    }

    //go back
    cy.get('[aria-label="Sidebar-Navigation-Item"]').contains("Desired State").click();

    cy.get("tbody")
      .eq(isIso ? -2 : -1)
      .find('[aria-label="actions-toggle"]')
      .click();

    cy.get('[role="menuitem"]').contains("Compare with current state").click();

    cy.get("h1").should("have.text", "Compliance Check");
    cy.get('[aria-label="ReportListSelect"]').contains("No Dry runs exist").should("be.visible");
    cy.contains("button", /^Dry run$/).click();

    // go back to desired state page
    cy.get('[aria-label="Sidebar-Navigation-Item"]').contains("Desired State").click();

    // click on version latest kebab menu
    cy.get("tbody").eq(0).find('[aria-label="actions-toggle"]').click();

    // select Compare with current state
    cy.get('[role="menuitem"]').contains("Compare with current state").click();

    // expect to land on compliance check page
    cy.get("h1").should("have.text", "Compliance Check");

    // Expect no report to be shown
    cy.get('[aria-label="Scope"]').should("not.exist");
    cy.get('[aria-label="Resources"]').should("not.exist");

    cy.get('[aria-label="ReportListSelect"]').contains("No Dry runs exist").should("be.visible");

    // perform dry-run
    cy.contains("button", /^Dry run$/).click();

    // go back to desired state
    cy.get('[aria-label="Sidebar-Navigation-Item"]').contains("Desired State").click();

    // click again on kebab menu of version 5
    cy.get("tbody").eq(0).find('[aria-label="actions-toggle"]').click();

    // select again compare with current state
    cy.get('[role="menuitem"]').contains("Compare with current state").click();

    // click on Dry run
    cy.contains("button", /^Dry run$/).click();

    // click on the dropdown containing the different dry-runs
    cy.get('[aria-label="ReportListSelect"]').click();

    // expect it to have 2 options.
    cy.get('[aria-label="ReportList"]').find("li").should("have.length", 2);
    cy.get('[aria-label="ReportListSelect"]').click();
    cy.get('[aria-label="ReportList"]').should("not.exist");

    if (isIso) {
      // The test resources have nothing to change, so the dry run is compliant.
      cy.contains("0 resources shown · 2 hidden by status filters", { timeout: 60000 }).should(
        "be.visible"
      );
      cy.get('[aria-label="ComplianceCheck-Compliant"]', { timeout: 60000 })
        .should("be.visible")
        .and("contain", "This dry-run is compliant");

      toggleStatusFilter("Unmodified");
      cy.contains('th[scope="rowgroup"]', "Unmodified").should("contain", "2");
      getResourceListRows().should("have.length", 2);

      getResourceListRows().contains("default-0001").click();
      cy.contains("h2", "default-0001").should("be.visible");
      cy.contains("This resource has not been modified.").should("be.visible");

      toggleStatusFilter("Unmodified");
      getResourceList().should("not.exist");
      cy.get('[aria-label="ComplianceCheck-Compliant"]').should("be.visible");
    }

    // go back to Home.
    cy.visit("/console/");
  });
});
