import { act } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { configureAxe } from "jest-axe";
import { HttpResponse, http } from "msw";
import { words } from "@inmanta/web-console-core";
import { lsmFeature } from "@inmanta/web-console-feature-lsm";
import {
  getBooleanFieldOption,
  MockedDependencyProvider,
  Service,
  ServiceInstance,
} from "@inmanta/web-console-test-utils";
import { TestMemoryRouter } from "@inmanta/web-console-test-utils/Utils/TestMemoryRouter";
import { testClient } from "@inmanta/web-console-test-utils/Utils/react-query-setup";
import { setupTestServer } from "@inmanta/web-console-test-utils/Utils/setupTestServer";
import { CreateInstance } from "./CreateInstance";

const axe = configureAxe({
  rules: {
    // disable landmark rules when testing isolated components.
    region: { enabled: false },
  },
});

// Mock usePost before the test
const postMock = vi.fn();
vi.mock("@inmanta/web-console-core/Queries/Helpers/requestHooks", async (importActual) => {
  const actual =
    await importActual<typeof import("@inmanta/web-console-core/Queries/Helpers/requestHooks")>();

  return {
    ...actual,
    usePost: () => postMock,
  };
});

function setup(service) {
  const component = (
    <QueryClientProvider client={testClient}>
      <TestMemoryRouter>
        <MockedDependencyProvider features={[lsmFeature]}>
          <CreateInstance serviceEntity={service} />
        </MockedDependencyProvider>
      </TestMemoryRouter>
    </QueryClientProvider>
  );

  return { component };
}

const getDictValue = (testId: string, container: HTMLElement = document.body) => {
  const dictContainer = within(container).getByTestId(testId);
  const content = within(dictContainer).getByTestId("code-editor-content");

  return JSON.parse(content.textContent ?? "{}");
};

describe("CreateInstance", () => {
  const server = setupTestServer();

  beforeAll(() => {
    server.listen();
  });

  afterEach(() => {
    server.resetHandlers();
  });

  afterAll(() => server.close());

  beforeEach(() => {
    postMock.mockClear();
  });

  test.each`
    case                   | service                                                                  | serviceTitle
    ${"with web_title"}    | ${{ ...Service.a, entity_annotations: Service.EntityAnnotations.valid }} | ${Service.EntityAnnotations.valid.web_title}
    ${"without web_title"} | ${Service.a}                                                             | ${Service.a.name}
  `(
    "Given the CreateInstance View $case Then the header names the service by $serviceTitle",
    ({ service, serviceTitle }) => {
      const { component } = setup(service);

      render(component);

      expect(screen.getByText(words("inventory.addInstance.title")(serviceTitle))).toBeVisible();
    }
  );

  test("Given the CreateInstance View When creating an instance with attributes Then the correct request is fired", async () => {
    const { component } = setup(Service.a);

    render(component);

    const bandwidthField = screen.getByText("bandwidth");

    expect(bandwidthField).toBeVisible();

    await userEvent.type(bandwidthField, "2");

    const customerLocationsField = screen.getByText("customer_locations");

    await userEvent.type(customerLocationsField, "5");

    const orderIdField = screen.getByText("order_id");

    await userEvent.type(orderIdField, "7007");

    const networkField = screen.getByText("network");

    expect(networkField).toBeValid();

    await act(async () => {
      const results = await axe(document.body);

      expect(results).toHaveNoViolations();
    });

    await userEvent.click(screen.getByText(words("confirm")));
    expect(postMock).toHaveBeenCalledWith(`/lsm/v1/service_inventory/${Service.a.name}`, {
      attributes: {
        bandwidth: "2",
        circuits: [
          {
            csp_endpoint: {
              attributes: null,
              cloud_service_provider: "",
              ipx_access: null,
              region: "",
            },
            customer_endpoint: {
              encapsulation: "",
              inner_vlan: null,
              ipx_access: null,
              outer_vlan: null,
            },
            service_id: null,
          },
        ],
        customer_locations: "5",
        iso_release: "",
        network: "local",
        order_id: "12347007",
      },
    });
  });

  test("Given the CreateInstance View When creating an instance with Inter-service-relations only Then the correct request is fired", async () => {
    server.use(
      http.get("/lsm/v1/service_catalog/service_name_a", () => {
        return HttpResponse.json({ data: Service.withRelationsOnly });
      }),
      http.get("/lsm/v1/service_catalog/test_entity", () => {
        return HttpResponse.json({
          data: {
            ...Service.withRelationsOnly,
            name: "test_entity",
            entity_annotations: Service.EntityAnnotations.valid,
          },
        });
      }),
      http.get("/lsm/v1/service_inventory/test_entity", () => {
        return HttpResponse.json({
          data: [ServiceInstance.a],
          metadata: {
            total: 1,
            before: 0,
            after: 0,
            page_size: 250,
          },
        });
      })
    );
    const { component } = setup(Service.withRelationsOnly);

    render(component);

    // await for the relation input be rendered, named by the web_title of the related service
    await screen.findByPlaceholderText(
      words("common.serviceInstance.relations")(Service.EntityAnnotations.valid.web_title)
    );

    const relationInputField = await screen.findByRole("button", {
      name: "test_entity-select-toggle",
    });

    await userEvent.click(relationInputField);

    const options = screen.getAllByRole("option");

    expect(options.length).toBe(1);

    await userEvent.click(await screen.findByRole("option", { name: "service_instance_id_a" }));

    expect(options[0]).toHaveClass("pf-m-selected");

    await act(async () => {
      const results = await axe(document.body);

      expect(results).toHaveNoViolations();
    });

    await userEvent.click(screen.getByText(words("confirm")));

    expect(postMock).toHaveBeenCalledWith(
      `/lsm/v1/service_inventory/${Service.withRelationsOnly.name}`,
      {
        attributes: {
          test_entity: ["service_instance_id_a"],
        },
      }
    );
  });

  test("Given the CreateInstance View When creating entity with default values Then the inputs have correct values set", async () => {
    const { component } = setup(Service.ServiceWithAllAttrs);

    render(component);

    await act(async () => {
      const results = await axe(document.body);

      expect(results).toHaveNoViolations();
    });

    //check if direct attributes have correct default value
    expect(screen.queryByLabelText("TextInput-string")).toHaveValue("default_string");
    expect(screen.queryByLabelText("TextInput-editableString")).toHaveValue("default_string");
    expect(screen.queryByLabelText("TextInput-string?")).toHaveValue("default_string");
    expect(screen.queryByLabelText("TextInput-editableString?")).toHaveValue("default_string");

    expect(screen.queryByLabelText("Toggle-bool")).toBeChecked();
    expect(screen.queryByLabelText("Toggle-editableBool")).toBeChecked();
    expect(getBooleanFieldOption("bool?", "true")).toHaveAttribute("aria-pressed", "true");
    expect(getBooleanFieldOption("editableBool?", "true")).toHaveAttribute("aria-pressed", "true");

    expect(screen.queryByLabelText("TextFieldInput-string[]")).toHaveTextContent("1.1.1.1");
    expect(screen.queryByLabelText("TextFieldInput-string[]")).toHaveTextContent("8.8.8.8");
    expect(screen.queryByLabelText("TextFieldInput-editableString[]")).toHaveTextContent("1.1.1.1");
    expect(screen.queryByLabelText("TextFieldInput-editableString[]")).toHaveTextContent("8.8.8.8");
    expect(screen.queryByLabelText("TextFieldInput-string[]?")).toHaveTextContent("1.1.1.1");
    expect(screen.queryByLabelText("TextFieldInput-string[]?")).toHaveTextContent("8.8.8.8");
    expect(screen.queryByLabelText("TextFieldInput-editableString[]?")).toHaveTextContent(
      "1.1.1.1"
    );
    expect(screen.queryByLabelText("TextFieldInput-editableString[]?")).toHaveTextContent(
      "8.8.8.8"
    );

    expect(screen.getByTestId("enum-select-toggle")).toHaveTextContent("OPTION_ONE");
    expect(screen.getByTestId("editableEnum?-select-toggle")).toHaveTextContent("OPTION_ONE");

    expect(screen.getByTestId("editableEnum-select-toggle")).toHaveTextContent("OPTION_ONE");
    expect(screen.getByTestId("enum?-select-toggle")).toHaveTextContent("OPTION_ONE");

    expect(getDictValue("DictInput-dict")).toEqual({ default: "value" });
    expect(getDictValue("DictInput-editableDict")).toEqual({ default: "value" });
    expect(getDictValue("DictInput-dict?")).toEqual({ default: "value" });
    expect(getDictValue("DictInput-editableDict?")).toEqual({ default: "value" });

    //check if embedded entities buttons are correctly displayed
    const embedded_base = screen.getByLabelText("DictListFieldInput-embedded_base");

    await userEvent.click(screen.getByRole("button", { name: "embedded_base" }));

    //check if direct attributes for embedded entities have correct default values

    await userEvent.click(within(embedded_base).getByRole("button", { name: "#1" }));

    expect(within(embedded_base).queryByLabelText("TextInput-string")).toHaveValue(
      "default_string"
    );
    expect(within(embedded_base).queryByLabelText("TextInput-editableString")).toHaveValue(
      "default_string"
    );
    expect(within(embedded_base).queryByLabelText("TextInput-string?")).toHaveValue(
      "default_string"
    );
    expect(within(embedded_base).queryByLabelText("TextInput-editableString?")).toHaveValue(
      "default_string"
    );

    expect(within(embedded_base).queryByLabelText("Toggle-bool")).toBeChecked();
    expect(within(embedded_base).queryByLabelText("Toggle-editableBool")).toBeChecked();
    expect(getBooleanFieldOption("bool?", "true", embedded_base)).toHaveAttribute(
      "aria-pressed",
      "true"
    );
    expect(getBooleanFieldOption("editableBool?", "true", embedded_base)).toHaveAttribute(
      "aria-pressed",
      "true"
    );

    expect(within(embedded_base).queryByLabelText("TextFieldInput-string[]")).toHaveTextContent(
      "1.1.1.1"
    );
    expect(within(embedded_base).queryByLabelText("TextFieldInput-string[]")).toHaveTextContent(
      "8.8.8.8"
    );
    expect(
      within(embedded_base).queryByLabelText("TextFieldInput-editableString[]")
    ).toHaveTextContent("1.1.1.1");
    expect(
      within(embedded_base).queryByLabelText("TextFieldInput-editableString[]")
    ).toHaveTextContent("8.8.8.8");
    expect(within(embedded_base).queryByLabelText("TextFieldInput-string[]?")).toHaveTextContent(
      "1.1.1.1"
    );
    expect(within(embedded_base).queryByLabelText("TextFieldInput-string[]?")).toHaveTextContent(
      "8.8.8.8"
    );
    expect(
      within(embedded_base).queryByLabelText("TextFieldInput-editableString[]?")
    ).toHaveTextContent("1.1.1.1");
    expect(
      within(embedded_base).queryByLabelText("TextFieldInput-editableString[]?")
    ).toHaveTextContent("8.8.8.8");

    expect(within(embedded_base).getByTestId("enum-select-toggle")).toHaveTextContent("OPTION_ONE");
    expect(within(embedded_base).getByTestId("editableEnum-select-toggle")).toHaveTextContent(
      "OPTION_ONE"
    );
    expect(within(embedded_base).getByTestId("enum?-select-toggle")).toHaveTextContent(
      "OPTION_ONE"
    );
    expect(within(embedded_base).getByTestId("editableEnum?-select-toggle")).toHaveTextContent(
      "OPTION_ONE"
    );

    expect(getDictValue("DictInput-dict", embedded_base)).toEqual({ default: "value" });
    expect(getDictValue("DictInput-editableDict", embedded_base)).toEqual({ default: "value" });
    expect(getDictValue("DictInput-dict?", embedded_base)).toEqual({ default: "value" });
    expect(getDictValue("DictInput-editableDict?", embedded_base)).toEqual({ default: "value" });
  });

  test("Given the CreateInstance View When creating an instance with alternative initial states Then dropdown is shown and initial_state is passed", async () => {
    const serviceWithInitialStates = {
      ...Service.a,
      lifecycle: {
        ...Service.a.lifecycle,
        alternative_initial_states: ["state1", "state2", "state3"],
      },
    };

    const { component } = setup(serviceWithInitialStates);

    render(component);

    const bandwidthField = screen.getByText("bandwidth");
    await userEvent.type(bandwidthField, "2");

    // Should show dropdown instead of regular button
    const dropdownToggle = screen.getByLabelText("SubmitDropdownToggle");
    expect(dropdownToggle).toBeVisible();

    // Click on an initial state option
    await userEvent.click(dropdownToggle);
    const stateOption = screen.getByLabelText("Initial-State-Option-state2");
    await userEvent.click(stateOption);

    expect(postMock).toHaveBeenCalledWith(`/lsm/v1/service_inventory/${Service.a.name}`, {
      attributes: {
        bandwidth: "2",
        circuits: [
          {
            csp_endpoint: {
              attributes: null,
              cloud_service_provider: "",
              ipx_access: null,
              region: "",
            },
            customer_endpoint: {
              encapsulation: "",
              inner_vlan: null,
              ipx_access: null,
              outer_vlan: null,
            },
            service_id: null,
          },
        ],
        customer_locations: "",
        iso_release: "",
        network: "local",
        order_id: "1234",
      },
      initial_state: "state2",
    });
  });

  test("Given the CreateInstance View When the submit fails attribute validation Then the form shows it instead of a toast", async () => {
    const attributeName = Service.a.attributes[0].name;
    const validationMessage = "Input should be a valid integer";

    postMock.mockRejectedValueOnce(
      Object.assign(new Error("Invalid request: 1 validation error for service_name_a"), {
        details: {
          attribute_validation_errors: [
            { type: "int_type", loc: [attributeName], msg: validationMessage },
          ],
        },
      })
    );

    const { component } = setup(Service.a);

    render(component);

    await userEvent.click(screen.getByText(words("confirm")));

    const alert = await screen.findByTestId("ValidationErrors-Alert");

    expect(within(alert).getByText(attributeName)).toBeVisible();
    expect(
      within(screen.getByRole("generic", { name: `TextFieldInput-${attributeName}` })).getByText(
        validationMessage
      )
    ).toBeVisible();
    expect(screen.queryByTestId("ToastAlert")).not.toBeInTheDocument();
  });

  test("Given the CreateInstance View When the submit fails for another reason Then a toast shows the error", async () => {
    const errorMessage = "Invalid request: The attribute order_id is read-only";

    postMock.mockRejectedValueOnce(new Error(errorMessage));

    const { component } = setup(Service.a);

    render(component);

    await userEvent.click(screen.getByText(words("confirm")));

    expect(await screen.findByTestId("ToastAlert")).toHaveTextContent(errorMessage);
    expect(screen.queryByTestId("ValidationErrors-Alert")).not.toBeInTheDocument();
  });
});
