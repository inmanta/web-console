const localAuth = Cypress.expose("localAuth");

/**
 * Logs in as the admin user of the local authentication setup, and waits for the start page.
 */
const loginAsAdmin = () => {
  cy.visit("/console/");

  cy.get('[id="pf-login-username-id"]').type("admin");
  cy.get('[id="pf-login-password-id"]').type("Str0ng-Pass!{enter}");

  cy.get("h1").contains("Environment Health").should("be.visible");
};

if (localAuth) {
  it("should be able to login and logout", () => {
    loginAsAdmin();

    cy.get("[id=toggle-button]", { timeout: 20000 }).should("contain", "admin");
    cy.get("[id=toggle-button]").click();

    cy.get('[role="menuitem"]').contains("Logout").click();

    cy.get('[id="pf-login-username-id"]').should("be.visible");
    cy.get('[id="pf-login-password-id"]').should("be.visible");
  });

  it("should create a token with a custom expiry and revoke it", () => {
    // Under 3 days, so the token is labelled "Expires soon".
    const customExpiryDays = 2;

    cy.intercept("POST", "/api/v2/environment_auth").as("createToken");
    loginAsAdmin();

    cy.get('[aria-label="Sidebar-Navigation-Item"]').contains("Settings").click();
    cy.contains('[role="tab"]', "Tokens").click();

    cy.get("#token-expiry").select("Custom");
    cy.get('[aria-label="UnitInput-token-expiry-custom"]').type(String(customExpiryDays));
    cy.get("#settings-create-token").contains("button", "Create token").click();

    cy.wait("@createToken").then(({ request }) => {
      expect(JSON.parse(request.body)).to.deep.equal({
        client_types: ["api"],
        expire: customExpiryDays * 24 * 60 * 60,
      });
    });
    cy.get("#settings-create-token").should("contain", "Your new token");

    // The Active tokens table labels the token created last as New.
    cy.get('[aria-label="active-tokens-table"]')
      .contains("tr", "New")
      .should("contain", "Expires soon")
      .invoke("attr", "aria-label")
      .then((rowLabel) => {
        const jti = rowLabel.replace("token-row-", "");

        cy.get(`[aria-label="revoke-${jti}"]`).click();
        cy.get('[aria-label="confirm-revoke"]').click();

        cy.get(`[aria-label="active-tokens-table"] [aria-label="${rowLabel}"]`).should("not.exist");
        cy.get(`[aria-label="inactive-tokens-table"] [aria-label="${rowLabel}"]`).should(
          "contain",
          "Revoked"
        );
      });
  });
}
