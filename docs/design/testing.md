[Index](./index.md)

# Testing

The focus is functional testing. As a general guideline, no feature or complex logic should be left untested.
Optimally, test at the lowest possible level, to save time and resources, and also to reduce test complexity.
Also keep in mind that:

- reducing duplication is advantageous in test code and test setup code as well
- complex testing utilities might need their own unit tests
- don't forget error paths and edge cases
- test (and assert) the right thing
- the goal is to provide sufficient confidence in the system

## Test levels

- Unit tests: Small scope (component, function, hook). Not absolutely necessary for presentational components. Strongly recommended for any component used by multiple pages.
- Component-Integration tests: Integration of multiple components, data passed in via props.
- Page tests: Test a whole page, with its requests answered by MSW handlers.
- Application (Cypress) tests: Test the whole application loaded in a browser. For navigation / changing urls.
- E2E tests (Cypress): Test the integration with the backend, including the auth setups (Keycloak, OIDC, local auth).

## Tooling

- `Vitest` runs the unit, component and page tests, one project per package (see [Builds and tests](./folder-structure.md#builds-and-tests)).
- `React Testing Library` renders (partial) component trees and queries them the way a user would, and `@testing-library/user-event` drives them.
- `MSW` answers the requests of the tests. Create a server with `setupTestServer` from `@inmanta/web-console-test-utils/Utils/setupTestServer`, never with msw's `setupServer` (lint enforces this): a request without a handler fails the test instead of reaching the network.
- `jest-axe` checks a rendered page for accessibility violations (`const results = await axe(container); expect(results).toHaveNoViolations();`).
- `Cypress` tests the whole application in a browser, against a running orchestrator (`cypress/e2e`).

## Test helpers

`packages/test-utils` (`@inmanta/web-console-test-utils`) holds what tests in several packages share:

- `MockedDependencyProvider` provides the `DependencyContext` with test implementations; `TestMemoryRouter` the router; `testClient` a React Query client that doesn't retry.
- `baseSetup` renders a page inside all three.
- `Data/` holds the shared fixtures, `Mock/` mock implementations such as `MockEnvironmentHandler`.
