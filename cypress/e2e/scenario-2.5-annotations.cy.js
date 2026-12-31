import environmentHelpers from "../support/environmentHelpers.js";

const { clearEnvironment, forceUpdateEnvironment, selectEnvironment } = environmentHelpers;

/**
 * Scenario 2.5 - Annotation-driven service form improvements (epic #7007, coverage #7127).
 *
 * Runs against the `suggestions-showcase-service` from the front-end-lsm-test-model, which
 * exercises every form-annotation variant in one generated form:
 *   T1 label/value split ......... bandwidth + tags (label/value pairs), encapsulation (bare)
 *   T2 parameter variables ....... region (static), template_name (${entity_type})
 *   T3 graphql flavor ............ environment_ref (graphql over environments)
 *   T4 cascading fields .......... site -> uplink (${form.site})
 *   T5 form tabs ................. General / Network / Advanced / Errors
 *   §6 unit input fields ......... memory_limit / disk_quota / bandwidth_limit / transfer_rate /
 *                                  session_timeout / average_throughput (issue #7022)
 *   §7 model-error examples ...... the "Errors" tab (broken annotations, one error each)
 * 2.5.8 shows the same service in the Attributes tab of the Service Details.
 *
 * The exact suggestion values (e.g. "10 Gbps" -> "10000") and field-to-tab assignments come
 * straight from the model, so they are asserted literally here.
 */

const SERVICE = "suggestions-showcase-service";

beforeEach(() => {
  localStorage.setItem("theme-preference", "light");
});

const isIso = Cypress.expose("edition") === "iso";

/**
 * Open the Service Catalog and start the "Add instance" form for the showcase service.
 */
const openAddInstanceForm = () => {
  cy.visit("/console/");
  selectEnvironment();
  cy.get('[aria-label="Sidebar-Navigation-Item"]').contains("Service Catalog").click();
  cy.get(`#${SERVICE}`, { timeout: 60000 }).contains("Inventory").click();
  cy.get("#add-instance-button", { timeout: 60000 }).click();
};

/**
 * Open a form tab by name. Each call site names the tab the field's `web_tab` annotation promises,
 * so a field on the wrong tab fails the test rather than being searched for and found anyway.
 *
 * @param {string} name - the tab label (e.g. "Network")
 */
const openTab = (name) => {
  cy.contains('[aria-label="Instance-Form-Tabs"] [role="tab"]', name).click();
};

/**
 * Open the suggestions popover on a single-text field and clear its current value so the full,
 * unfiltered option list is shown (fields with a default would otherwise filter to that value).
 *
 * @param {string} selector - the field selector (e.g. "#bandwidth")
 */
const openSuggestions = (selector) => {
  // The popover opens on focus only once suggestions are loaded, and never reopens later. Wait for
  // the "Loading suggestions..." spinner to clear, then focus. If suggestions had not started
  // loading yet (nothing to wait on), the popover won't open on that first focus - blur and refocus
  // once it has, so this holds even at call sites with no preceding network wait.
  cy.get(selector)
    .closest(".pf-v6-c-form__group")
    .find('[aria-label="Loading suggestions..."]')
    .should("not.exist");
  cy.get(selector).click();
  cy.get(selector).clear();
  cy.get("body").then(($body) => {
    if (!$body.find('h3:contains("Suggested values")').length) {
      cy.get(selector).blur();
      cy.get(selector).click();
    }
  });
  cy.contains("h3", "Suggested values").should("be.visible");
};

/**
 * The unit `<select>` that sits next to a unit field's number input (both share one InputGroup).
 *
 * @param {string} name - the attribute name (e.g. "memory_limit")
 */
const unitSelect = (name) =>
  cy.get(`#${name}`).closest(".pf-v6-c-input-group").find('[aria-label="Unit"]');

/**
 * The row of an attribute or embedded entity in the list of the Attributes tab.
 *
 * @param {string} name - the exact name of the attribute or embedded entity (e.g. "bandwidth")
 */
const getAttributeListRow = (name) =>
  cy
    .get('table[aria-label="Attributes"]')
    .contains('[data-testid="attribute-name"]', new RegExp(`^${name}$`))
    .closest("tr");

/**
 * The value next to a term in the detail panel of the Attributes tab.
 *
 * @param {string} term - the term (e.g. "Default value" or "web_tab")
 */
const getAttributeDetail = (term) => cy.contains("dt", term).siblings("dd");

/**
 * Expects the element's center point to be in the viewport and not covered by another element.
 * Cypress's `be.visible` also passes for a table row that is scrolled out of its list.
 *
 * @param {JQuery<HTMLElement>} $element - the element that `should` yields
 */
const expectInView = ($element) => {
  const [element] = $element;
  const { left, top, width, height } = element.getBoundingClientRect();
  const elementAtCenter = element.ownerDocument.elementFromPoint(
    left + width / 2,
    top + height / 2
  );

  expect(element.contains(elementAtCenter), "element is in view").to.equal(true);
};

if (isIso) {
  describe("Scenario 2.5 Service Catalog - annotation-driven form (suggestions-showcase-service)", () => {
    before(() => {
      clearEnvironment();
      forceUpdateEnvironment();
    });

    it("2.5.1 - the form is split into tabs, unassigned fields fall on the default tab", () => {
      openAddInstanceForm();

      // Four tabs, in model `order`: General (default), Network, Advanced, Errors.
      cy.get('[aria-label="Instance-Form-Tabs"]').should("be.visible");
      cy.get('[aria-label="Instance-Form-Tabs"]').find('[role="tab"]').should("have.length", 4);
      cy.contains('[role="tab"]', "General").should("be.visible");
      cy.contains('[role="tab"]', "Network").should("be.visible");
      cy.contains('[role="tab"]', "Advanced").should("be.visible");
      cy.contains('[role="tab"]', "Errors").should("be.visible");

      // General is the default tab and is active on open: the fields with no web_tab assignment
      // (name, service_id) render there without any tab switching.
      cy.get("#name").should("be.visible");
      cy.get("#service_id").should("be.visible");

      // A network-tab field is hidden until its tab is active (its panel stays in the DOM), then
      // it becomes visible.
      cy.get("#bandwidth:visible").should("not.exist");
      cy.contains('[role="tab"]', "Network").click();
      cy.get("#bandwidth").should("be.visible");

      cy.get("button").contains("Cancel").click();
    });

    it("2.5.2 - the dropdown shows friendly labels while the form submits the machine values (single + list)", () => {
      // Stub the create so the assertion runs on the request without persisting an instance.
      cy.intercept("POST", `/lsm/v1/service_inventory/${SERVICE}`, (req) =>
        req.reply({ statusCode: 400, body: { message: "e2e stub - not persisted" } })
      ).as("CreateInstance");

      openAddInstanceForm();

      // bandwidth carries {label, value} pairs: the option and the input show the label, the form
      // stores the value.
      openTab("Network");
      openSuggestions("#bandwidth");
      cy.contains('[role="menuitem"]', "10 Gbps").click();
      cy.get("#bandwidth").should("have.value", "10 Gbps");

      // encapsulation uses bare strings, so label === value.
      openSuggestions("#encapsulation");
      cy.contains('[role="menuitem"]', "qinq").click();
      cy.get("#encapsulation").should("have.value", "qinq");

      // tags is a multi-value list with {label, value} pairs: selecting a suggestion fills the
      // input with its label, and Enter then commits it as a chip (storing the value "prod").
      cy.get('[aria-label="TextFieldInput-tags"]').find("input").first().click();
      cy.contains('[role="menuitem"]', "Production").click();
      cy.get('[aria-label="TextFieldInput-tags"]').find("input").first().type("{enter}");
      cy.get('[aria-label="TextFieldInput-tags"]').should("contain", "Production");

      // Fill the required identifiers and submit. name and service_id carry no web_tab, so they fall
      // on the default General tab.
      openTab("General");
      cy.get("#name").type("annotations-showcase");
      cy.get("#service_id").type("0001");
      cy.get('[aria-label="submit"]').should("be.enabled").click();

      // The submitted attributes hold the values, not the shown labels. Cypress only auto-parses a
      // JSON request body when it recognizes the content-type, so parse it ourselves if it is a string.
      cy.wait("@CreateInstance").then(({ request }) => {
        const body = typeof request.body === "string" ? JSON.parse(request.body) : request.body;

        expect(body.attributes.bandwidth).to.equal("10000");
        expect(body.attributes.encapsulation).to.equal("qinq");
        expect(body.attributes.tags).to.deep.equal(["prod"]);
      });
    });

    it("2.5.3 - parameter suggestions, static and templated with ${entity_type}", () => {
      // The popover opens only on focus, and only once suggestions have loaded - it never reopens
      // when they arrive later. So wait for each parameter fetch before focusing, otherwise the
      // field can be focused too early and its popover never opens (proven flaky, issue #7127).
      cy.intercept("GET", "**/parameter/showcase_regions*").as("regionParam");
      cy.intercept("GET", "**/parameter/showcase_templates_*").as("templateParam");

      openAddInstanceForm();

      // region: static parameter name `showcase_regions`, populated in the model. web_tab "general",
      // the default tab, so it is visible on open without switching (as is template_name below).
      cy.wait("@regionParam");
      openSuggestions("#region");
      cy.contains('[role="menuitem"]', "us-east").click();
      cy.get("#region").should("have.value", "us-east");

      // template_name: parameter name `showcase_templates_${entity_type}`, resolved from the form's
      // entity type to `showcase_templates_suggestions-showcase-service` (populated in the model).
      cy.wait("@templateParam");
      openSuggestions("#template_name");
      cy.contains('[role="menuitem"]', "standard.j2").click();
      cy.get("#template_name").should("have.value", "standard.j2");

      cy.get("button").contains("Cancel").click();
    });

    it("2.5.4 - the graphql flavor pulls options from live data", () => {
      // Alias environment_ref's own suggestion query so we can wait for it. The env selector also
      // queries `environments`, but with extra fields (isCompiling); the suggestion query selects
      // only name/id, so match on the absence of isCompiling.
      cy.intercept("POST", "/api/v2/graphql", (req) => {
        const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body;
        const query = typeof body?.query === "string" ? body.query : "";
        if (query.includes("environments") && !query.includes("isCompiling")) {
          req.alias = "EnvRefSuggestions";
        }
      });

      openAddInstanceForm();

      // environment_ref queries the `environments` root and projects name/id into the dropdown.
      // The DOM is identical to the parameter flavor; only the data source differs.
      openTab("Advanced");
      cy.wait("@EnvRefSuggestions");
      openSuggestions("#environment_ref");
      cy.get('[role="menuitem"]').should("have.length.greaterThan", 0);

      cy.get("button").contains("Cancel").click();
    });

    it("2.5.5 - a dependent field waits on its source, stays editable, and refreshes when the source changes", () => {
      // Once site resolves, uplink's re-query carries the value into its `resourceIdValue` filter
      // (`%test%`); the query is disabled until then, so the first `%test%` request is the refresh.
      cy.intercept("POST", "/api/v2/graphql", (req) => {
        const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body;
        const query = typeof body?.query === "string" ? body.query : "";
        if (query.includes("%test%")) {
          req.alias = "UplinkRequery";
        }
      });

      openAddInstanceForm();

      // uplink depends on ${form.site}. With site still empty it shows a neutral "waiting" hint and
      // stays editable (never hard-disabled, free typing is always allowed). site and uplink share
      // the Network tab, so both are visible together.
      openTab("Network");
      cy.contains("Waiting on site before suggestions become available").should("be.visible");
      cy.get("#uplink").should("not.be.disabled");
      cy.get("#uplink").type("free-text");
      cy.get("#uplink").should("have.value", "free-text");
      cy.get("#uplink").clear();

      // Giving site a value clears the hint and re-queries uplink. Waiting on the aliased request
      // proves the refresh fired with `site=test`, guarding the stale-key regression.
      openSuggestions("#site");
      cy.contains('[role="menuitem"]', "test").click();
      cy.get("#site").should("have.value", "test");
      cy.contains("Waiting on site before suggestions become available").should("not.exist");
      cy.wait("@UplinkRequery");

      cy.get("button").contains("Cancel").click();
    });

    it("2.5.6 - broken annotations surface as per-field and form-level errors, without breaking the form", () => {
      openAddInstanceForm();

      // Dependency-graph errors render as a form-level alert at the top, regardless of active tab.
      cy.get('[data-testid="FieldDependencies-Error"]').should("be.visible");
      cy.contains('[data-testid="FieldDependencies-Error"]', "not a field in scope").should(
        "exist"
      );
      cy.contains('[data-testid="FieldDependencies-Error"]', "dependency cycle").should("exist");

      // The per-field annotation errors live on the Errors tab, each on its own control.
      cy.contains('[role="tab"]', "Errors").click();
      cy.contains("Unknown variable(s) in the suggested values parameter name").should(
        "be.visible"
      );
      cy.contains("Unsupported jsonpath in the suggested values projection").should("be.visible");
      cy.contains("Invalid filter field(s) in the suggested values query").should("be.visible");
      cy.contains("The graphql suggested values annotation is malformed").should("be.visible");
      cy.contains("Unsupported jsonpath in a cascading field reference").should("be.visible");

      cy.get("button").contains("Cancel").click();
    });

    it("2.5.7 - unit fields store the API value and offer the annotated unit family", () => {
      openAddInstanceForm();

      // web_unit "B" with web_unit_scales "iec": stored in bytes, only IEC units offered (no metric).
      openTab("Network");
      cy.get("#memory_limit-helper").should("contain", "= 2147483648 B");
      unitSelect("memory_limit").find('option[value="GiB"]').should("exist");
      unitSelect("memory_limit").find('option[value="GB"]').should("not.exist");

      // web_unit "B" with web_unit_scales "metric": stored in bytes, only metric units offered.
      openTab("Network");
      cy.get("#disk_quota-helper").should("contain", "= 100000000000 B");
      unitSelect("disk_quota").find('option[value="GB"]').should("exist");
      unitSelect("disk_quota").find('option[value="GiB"]').should("not.exist");

      // web_unit "kbit/s" with web_unit_display "Mbit/s": stored in kbit/s, shown in Mbit/s.
      openTab("Network");
      cy.get("#bandwidth_limit-helper").should("contain", "= 100000 kbit/s");
      unitSelect("bandwidth_limit").should("have.value", "Mbit/s");

      // web_unit "B/s" with web_unit_scales omitted (defaults to "both"): metric and IEC offered.
      // web_tab "general", so switch back from the Network tab above.
      openTab("General");
      cy.get("#transfer_rate-helper").should("contain", "= 125000000 B/s");
      unitSelect("transfer_rate").find('option[value="MB/s"]').should("exist");
      unitSelect("transfer_rate").find('option[value="MiB/s"]').should("exist");

      // web_unit "s": duration ladder, units spelled out (ns..d), scale families do not apply.
      openTab("Advanced");
      cy.get("#session_timeout-helper").should("contain", "= 3600 s");
      unitSelect("session_timeout").find('option[value="h"]').should("exist");
      unitSelect("session_timeout").should("contain", "hours");

      // float attribute in a non-base IEC unit (MiB): stored in MiB, IEC-only units offered.
      // web_tab "general", so switch back from the Advanced tab above.
      openTab("General");
      cy.get("#average_throughput-helper").should("contain", "= 512 MiB");
      unitSelect("average_throughput").find('option[value="MiB"]').should("exist");
      unitSelect("average_throughput").find('option[value="MB"]').should("not.exist");

      cy.get("button").contains("Cancel").click();
    });

    it("2.5.8 - the Attributes tab shows the attributes, embedded entities, annotations and JSON schema", () => {
      cy.visit("/console/");
      selectEnvironment();
      cy.get('[aria-label="Sidebar-Navigation-Item"]').contains("Service Catalog").click();
      cy.get(`#${SERVICE}`, { timeout: 60000 }).find('[aria-label="Actions-dropdown"]').click();
      cy.get('[role="menuitem"]').contains("Show Details").click();
      cy.get('[role="tab"]').contains("Attributes").click();

      // bandwidth is grouped under its form tab "Network". Its default value shows both label and
      // stored value; its suggested values show their labels, and the stored values in the help.
      getAttributeListRow("bandwidth").closest("tbody").find("th").should("contain", "Network");
      getAttributeListRow("bandwidth").click();
      cy.contains("h2", "bandwidth").should("be.visible");
      getAttributeDetail("Default value").should("contain", "1 Gbps").and("contain", "1000");
      getAttributeDetail("web_tab").should("contain", "network").and("contain", "Network");
      getAttributeDetail("web_suggested_values").should("contain", "10 Gbps");
      cy.contains("dt", "web_suggested_values").find('[role="button"]').click();
      cy.get('[role="dialog"]')
        .should("contain", "10 Gbps: 10000")
        .find('[aria-label="Close"]')
        .click();
      cy.get('[role="dialog"]').should("not.exist");

      // Clicking an embedded entity lists its attributes and shows its arity and key attributes in
      // the panel.
      getAttributeListRow("endpoints").click();
      cy.contains("h2", "endpoints").should("be.visible");
      getAttributeDetail("Arity").should("contain", "[0:]");
      getAttributeDetail("Key attributes").should("contain", "name");

      // Next and Previous step through the attributes of the opened embedded entity, A to Z.
      getAttributeListRow("interface").click();
      cy.contains("button", "Next").click();
      cy.contains("h2", /^name$/).should("be.visible");
      cy.contains("button", "Previous").click();
      cy.contains("h2", "interface").should("be.visible");

      // The breadcrumb returns to the attributes of the service and keeps endpoints open in the panel.
      cy.get('[aria-label="Path to the listed attributes"]').contains("button", SERVICE).click();
      getAttributeListRow("bandwidth").should("exist");
      cy.contains("h2", "endpoints").should("be.visible");

      // The name filter also matches attributes inside embedded entities, marked "in endpoints".
      cy.get('input[aria-label="Filter by attribute name"]').type("region");
      cy.get('table[aria-label="Attributes"] tr:contains("in endpoints")')
        .should("have.length", 1)
        .click();
      cy.contains("h2", "region").should("be.visible");
      getAttributeDetail("web_suggested_values").should("contain", "test3");
      cy.get('input[aria-label="Filter by attribute name"]').clear();

      // A reload keeps the last attribute of the list selected and scrolls the list to it, while
      // the filter above the list stays in view.
      cy.get('[aria-label="Path to the listed attributes"]').contains("button", SERVICE).click();
      getAttributeListRow("err_unsupported_path").click();
      cy.location("search").should("contain", "err_unsupported_path");
      cy.reload();
      cy.contains("h2", "err_unsupported_path", { timeout: 20000 }).should("be.visible");
      getAttributeListRow("err_unsupported_path")
        .should("have.attr", "aria-selected", "true")
        .and(expectInView);
      cy.get('input[aria-label="Filter by attribute name"]').should(expectInView);

      // The JSON view replaces the list with the JSON schema of the service.
      cy.get('[aria-label="View of the attributes"]').contains("button", "JSON").click();
      cy.get(".monaco-editor", { timeout: 15000 }).should("be.visible");
      cy.get(".view-lines").should("contain.text", "endpoints");
      cy.get('table[aria-label="Attributes"]').should("not.exist");
    });
  });
}
