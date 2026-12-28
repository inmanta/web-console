import environmentHelpers from "../support/environmentHelpers.js";

const { clearEnvironment, forceUpdateEnvironment, selectEnvironment } = environmentHelpers;

const isIso = Cypress.expose("edition") === "iso";

if (isIso) {
  describe("Scenario 3 - Service Details", () => {
    before(() => {
      clearEnvironment();
      forceUpdateEnvironment();
    });

    it("3.1 Check empty state", () => {
      cy.visit("/console/");
      selectEnvironment();
      cy.get('[aria-label="Sidebar-Navigation-Item"]').contains("Service Catalog").click();

      // Click on kebab menu and select Show Details on basic-service
      cy.get("#basic-service", { timeout: 60000 }).find('[aria-label="Actions-dropdown"]').click();
      cy.get('[role="menuitem"]').contains("Show Details").click();

      // Expect to be redirected on Service Details: Basic service
      cy.get("h1").contains("Service Details: Basic service").should("to.exist");

      // Expect  the current tab to be Details
      cy.get(".pf-m-current").should("contain", "Details");

      // Expect 0 instances in the summary
      cy.contains(/^0 instances$/).should("be.visible");

      // Go to Attributes tab
      cy.get("button").contains("Attributes").click();

      // Expect the attribute list with each attribute's type
      [
        ["address_r1", "string"],
        ["address_r2", "string"],
        ["interface_r1_name", "string"],
        ["interface_r2_name", "string"],
        ["ip_r1", "string"],
        ["ip_r2", "string"],
        ["name", "string"],
        ["service_id", "string"],
        ["should_deploy_fail", "bool"],
        ["vlan_id_r1", "int"],
        ["vlan_id_r2", "int"],
      ].forEach(([attributeName, attributeType]) => {
        cy.get('table[aria-label="Attributes"]')
          .contains('[data-testid="attribute-name"]', new RegExp(`^${attributeName}$`))
          .parents("tr")
          .should("contain", attributeType);
      });

      // Select an attribute and expect its validation as the API sends it
      cy.get('table[aria-label="Attributes"]')
        .contains('[data-testid="attribute-name"]', /^vlan_id_r1$/)
        .click();
      cy.contains("dt", "Validation")
        .siblings("dd")
        .should("contain", "pydantic.conint")
        .and("contain", "ge: 0")
        .and("contain", "lt: 4096");

      // Expect the Modifier term to open its explanation
      cy.contains("dt", "Modifier").find('[role="button"]').click();
      cy.get('[role="dialog"]').should("contain", "rw+").find('[aria-label="Close"]').click();
      cy.get('[role="dialog"]').should("not.exist");

      // Go to Lifecycle states
      cy.get("button").contains("Lifecycle States").click();

      // Expect to find table with 17 different state rows.
      cy.get('[aria-label="Lifecycle"').should(($table) => {
        const $tableBody = $table.find("tbody");
        const $dataRows = $tableBody.find("tr");

        expect($dataRows).to.have.length(17);
      });

      // Go to Config tab
      cy.get("button").contains("Config").click();

      // Expect it to have setting in the config
      cy.get('[aria-label="ServiceConfig-Success"]').should("be.visible");
      cy.get('[aria-label="SettingsList"]').should("have.length", 1);

      // Go to Callback tab
      cy.get("button").contains("Callbacks").click();

      // Expect no callbacks to be configured.(When there are callbacks, a second tbody will be present.)
      cy.get('[aria-label="CallbacksTable"]').should(($table) => {
        const $tableBody = $table.find("tbody");

        expect($tableBody).to.have.length(1);
      });
    });

    it("3.2 Create success instance and check details", () => {
      // Select 'test' environment
      cy.visit("/console/");
      selectEnvironment();

      cy.get('[aria-label="Sidebar-Navigation-Item"]').contains("Service Catalog").click();

      // click on Inventory on basic-service
      cy.get("#basic-service", { timeout: 60000 }).contains("Inventory").click();
      cy.get('[aria-label="ServiceInventory-Empty"]').should("to.be.visible");

      cy.get("body").then(($body) => {
        const count = $body.find('[aria-label="InstanceRow-Intro"]').length;
        cy.wrap(count).as("previousCount");
      });

      // click on add instance
      cy.get("#add-instance-button").click();

      // Create instance on basic-service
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

      // expect newly created instance to be visible in table
      cy.get('[aria-label="ServiceInventory-Success"]', {
        timeout: 20000,
      }).should("to.be.visible");

      // Check if only one row has been added to the table.
      cy.get("@previousCount").then((previousCount) => {
        cy.get('[aria-label="InstanceRow-Intro"]').should("have.length", previousCount + 1);
      });

      // go back to Service Catalog
      cy.get('[aria-label="BreadcrumbItem"]').contains("Service Catalog").click();

      // click on kebab menu on basic-service
      cy.get("#basic-service", { timeout: 60000 }).find('[aria-label="Actions-dropdown"]').click();
      cy.get('[role="menuitem"]').contains("Show Details").click();

      // Expect to be redirected on Service Details: Basic service
      cy.get("h1", { timeout: 20000 })
        .contains("Service Details: Basic service")
        .should("to.exist");

      // Click on Details tab
      cy.get("button").contains("Details").click();

      // Expect 1 instance in the summary
      cy.contains(/^1 instance$/).should("be.visible");
    });

    it("3.3 Create a failed Instance by Duplicating and check details", () => {
      // Select 'test' environment
      cy.visit("/console/");
      selectEnvironment();

      cy.get('[aria-label="Sidebar-Navigation-Item"]').contains("Service Catalog").click();

      // click on Inventory on basic-service
      cy.get("#basic-service", { timeout: 60000 }).contains("Inventory").click();

      // Wait for the inventory to load, otherwise the rows are counted before they render.
      cy.get(
        '[aria-label="ServiceInventory-Success"], [aria-label="ServiceInventory-Empty"]'
      ).should("be.visible");

      cy.get("body").then(($body) => {
        const count = $body.find('[aria-label="InstanceRow-Intro"]').length;
        cy.wrap(count).as("previousCount");
      });

      // click on duplicate instance
      cy.get('[aria-label="row actions toggle"]', { timeout: 60000 }).eq(0).click();
      cy.get('[role="menuitem"]').contains("Duplicate").click();

      // Create a failed instance on basic-service
      cy.get("#service_id").type("0008");
      cy.get("#name").clear();
      cy.get("#name").type("failed");
      cy.get(".pf-v6-c-switch").first().click();
      cy.get("button").contains("Confirm").click();

      cy.get('[aria-label="Instance-Details-Success"]', {
        timeout: 20000,
      }).should("to.be.visible");

      cy.get('[aria-label="Sidebar-Navigation-Item"]').contains("Service Catalog").click();
      cy.get("#basic-service").contains("Inventory").click();

      // expect newly created instance to be visible in table
      cy.get('[aria-label="ServiceInventory-Success"]', {
        timeout: 20000,
      }).should("to.be.visible");

      // Expect 2 instances in the summary
      cy.contains(/^2 instances$/).should("be.visible");

      // Check if only one row has been added to the table.
      cy.get("@previousCount").then((previousCount) => {
        cy.get('[aria-label="InstanceRow-Intro"]').should("have.length", previousCount + 1);
      });

      // Check if the newly added instance has failed.
      // long timeout justified by the fact that a few compiles are already queued at this point and status change will only be changed after.
      // "Failed" (not "failed"): the failed state carries a web_label annotation (issue #7094).
      cy.get(".pf-v6-c-label", { timeout: 120000 }).should("contain", "Failed");

      // Check Instance Details page
      cy.get('a:contains("Show instance")', { timeout: 50000 }).first().click();

      // Check the state of the instance is failed in the history section.
      cy.get('[aria-label="History-Row"]').eq(0).should("contain", "Failed");

      // go back to Service Catalog
      cy.get('[aria-label="BreadcrumbItem"]').contains("Service Catalog").click();

      // click on kebab menu on basic-service
      cy.get("#basic-service", { timeout: 60000 }).find('[aria-label="Actions-dropdown"]').click();
      cy.get('[role="menuitem"]').contains("Show Details").click();

      // Expect to be redirected on Service Details: Basic service
      cy.get("h1").contains("Service Details: Basic service").should("to.exist");

      // Expect to be Details tab
      cy.get(".pf-m-current").should("contain", "Details");

      // Expect 2 instances in the summary
      cy.contains(/^2 instances$/).should("be.visible");
    });

    it("3.4 Callbacks", () => {
      // Select 'test' environment
      cy.visit("/console/");
      selectEnvironment();

      cy.get('[aria-label="Sidebar-Navigation-Item"]').contains("Service Catalog").click();

      // Click on kebab menu and select Show Details on basic-service
      cy.get("#basic-service", { timeout: 60000 }).find('[aria-label="Actions-dropdown"]').click();
      cy.get('[role="menuitem"]').contains("Show Details").click();

      // Expect to be redirected on Service Details: Basic service
      cy.get("h1", { timeout: 20000 })
        .contains("Service Details: Basic service")
        .should("to.exist");

      // Go to the callback tab
      cy.get("button").contains("Callbacks").click();

      cy.get('[aria-label="CallbacksTable"] tbody', { timeout: 30000 }).then(($rows) => {
        cy.wrap($rows.length).as("previousBodies");
      });

      // Fill in the fields
      cy.get('[aria-label="callbackUrl"]').type("wrongUrl");
      cy.get('[aria-label="callbackId"]').type("60b18097-1525-47f2-95ae-1d941d9c0c85");
      cy.get('[aria-label="MinimalLogLevelFilterInput"]').click();
      cy.get('[role="option"]').contains("INFO").click();
      cy.get('[aria-label="EventTypesFilterInput"]').click();
      cy.get('[role="option"]').contains("ALLOCATION_UPDATE").click();
      cy.get("button").contains("Add").click();

      // Expect an error to show up : Something went wrong
      cy.get('[data-testid="Alert Danger"]').should("to.be.visible");

      // Change the input field for url to : http://localhost:1234
      cy.get('[aria-label="callbackUrl"]').clear();
      cy.get('[aria-label="callbackUrl"]').type("http://localhost:1234");
      cy.get("button").contains("Add").click();

      // Expect new row to be added to the view.
      cy.get("@previousBodies").then((previousBodies) => {
        cy.get('[aria-label="CallbacksTable"]')
          .find("tbody")
          .should("have.length", previousBodies + 1);
      });

      // Expect the form to be cleared completely.
      cy.get('[aria-label="callbackUrl"]').should("have.value", "");
      cy.get('[aria-label="callbackId"]').should("have.value", "");

      // click on expand row
      cy.get('[aria-label="CallbacksTable"]')
        .contains("tr", "http://localhost:1234")
        .find('[aria-label="Details"]')
        .click();

      // Expect to see all values except ALLOCATION_UPDATE to have text-decoration: line-through
      cy.get(".pf-v6-c-description-list__description ul").should(($ul) => {
        const $list = $ul.find("li");

        expect($list).to.have.length(10);
      });

      cy.get('.pf-v6-c-description-list__description [role="list"] > li').then(($lis) => {
        $lis.each((i, el) => {
          const textDec = window.getComputedStyle(el).textDecoration;
          if (i === 0) {
            // First item should have normal text
            expect(textDec.toLowerCase()).to.contain("none");
          } else {
            // All other items should have line-through
            expect(textDec.toLowerCase()).to.contain("line-through");
          }
        });
      });

      // Expect the UUID to be truncated to 8 characters, have INFO level and 1 Event Type.
      cy.get('[aria-label="CallbacksTable"]').should(($table) => {
        const $tableBody = $table.find("tbody").eq(1);
        const $cells = $tableBody.find("td");

        expect($cells.eq(2), "Id").to.have.text("60b18097");
        expect($cells.eq(3), "Minimal Log Level").to.have.text("INFO");
        expect($cells.eq(4), "Event Types").to.have.text("1 Event Types");
      });

      // Delete Callback
      cy.get("button").contains("Delete", { timeout: 20000 }).click();

      // Confirm deletion
      cy.get("#submit").click();

      // Expect row to be gone. So there should only be one tbody left.
      cy.get('[aria-label="CallbacksTable"]').should(($table) => {
        const $tableBody = $table.find("tbody");

        expect($tableBody).to.have.length(1);
      });
    });

    it("3.5 Delete Service", () => {
      // Select 'test' environment
      cy.visit("/console/");
      selectEnvironment();

      cy.get('[aria-label="Sidebar-Navigation-Item"]').contains("Service Catalog").click();

      // Click on Delete button
      cy.get("#basic-service", { timeout: 60000 }).find('[aria-label="Actions-dropdown"]').click();
      cy.get("button", { timeout: 30000 }).contains("Delete").click();

      // Expect modal to confirm action and cancel it
      cy.get("#cancel").click();

      // Click again on Delete button
      cy.get("#basic-service", { timeout: 60000 }).find('[aria-label="Actions-dropdown"]').click();
      cy.get("button", { timeout: 20000 }).contains("Delete").click();

      // Confirm modal
      cy.get("#submit").click();

      // Expect Toast : Deleting service failed
      cy.get('[data-testid="ToastAlert"]').should("to.be.visible");

      // Click on Inventory on basic-service
      cy.get("#basic-service", { timeout: 60000 }).contains("Inventory").click();

      // Click on delete instance first row
      cy.get('[aria-label="row actions toggle"]', { timeout: 60000 }).eq(0).click();
      cy.get('[role="menuitem"]').contains("Delete").click();

      // Confirm deletion
      cy.get("#submit").click();

      // Click on delete instance second row
      cy.get('[aria-label="row actions toggle"]', { timeout: 60000 }).eq(1).click();
      cy.get('[role="menuitem"]').contains("Delete").click();

      // Confirm deletion
      cy.get("#submit", { timeout: 20000 }).click();

      // Expect to be redirected to Service Catalog after deletion
      cy.get('[aria-label="ServiceInventory-Empty"]', {
        timeout: 120000,
      }).should("to.be.visible");
    });
  });
}
