import { act } from "react";
import { useParams } from "react-router";
import { QueryClientProvider } from "@tanstack/react-query";
import { render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { configureAxe } from "jest-axe";
import { http, HttpResponse } from "msw";
import { words } from "@inmanta/web-console-core";
import { cloneDeep } from "@inmanta/web-console-core/Language/collection";
import { lsmFeature } from "@inmanta/web-console-feature-lsm";
import {
  getBooleanFieldOption,
  Service,
  ServiceInstance,
  MockedDependencyProvider,
} from "@inmanta/web-console-test-utils";
import { multiNestedEditable } from "@inmanta/web-console-test-utils/Data/Service/EmbeddedEntity";
import { TestMemoryRouter } from "@inmanta/web-console-test-utils/Utils/TestMemoryRouter";
import { testClient } from "@inmanta/web-console-test-utils/Utils/react-query-setup";
import { setupTestServer } from "@inmanta/web-console-test-utils/Utils/setupTestServer";
import { Page } from "./Page";

// Mock usePatch and usePut before the test
const mockPatchFn = vi.fn();
const mockPutFn = vi.fn();
vi.mock("@inmanta/web-console-core/Queries/Helpers/requestHooks", async (importActual) => {
  const actual =
    await importActual<typeof import("@inmanta/web-console-core/Queries/Helpers/requestHooks")>();

  return {
    ...actual,
    usePatch: () => mockPatchFn,
    usePut: () => mockPutFn,
  };
});

vi.mock("react-router", async (importOriginal) => {
  const actual = await importOriginal<typeof import("react-router")>();

  return {
    ...actual,
    useParams: vi.fn(),
  };
});

const mockedUseParams = vi.mocked(useParams);

const axe = configureAxe({
  rules: {
    // disable landmark rules when testing isolated components.
    region: { enabled: false },
  },
});

/**
 * @note This configuration for the two last tests cases.
 * Because of redundant data with same id, we need to disable the duplicate-id-aria rule.
 * The fields are already tested in the previous tests.
 * The id's and aria-labels are set using the field name.
 *
 * Todo: Remove this configuration when the test data is updated.
 */
const axeLimited = configureAxe({
  rules: {
    // disable landmark rules when testing isolated components.
    region: { enabled: false },
    "duplicate-id-aria": { enabled: false },
  },
});

function setup() {
  const component = (
    <QueryClientProvider client={testClient}>
      <TestMemoryRouter>
        <MockedDependencyProvider features={[lsmFeature]}>
          <Page />
        </MockedDependencyProvider>
      </TestMemoryRouter>
    </QueryClientProvider>
  );

  return { component };
}

describe("EditInstancePage", () => {
  const instance = "4a4a6d14-8cd0-4a16-bc38-4b768eb004e3";

  const server = setupTestServer(
    http.get("/lsm/v1/service_catalog/service_name_a", () => {
      return HttpResponse.json({ data: Service.a });
    }),
    http.get("/lsm/v1/service_catalog/service_name_b", () => {
      return HttpResponse.json({ data: Service.b });
    }),
    http.get("/lsm/v1/service_catalog/service_name_c", () => {
      return HttpResponse.json({ data: { ...Service.c, embedded_entities: multiNestedEditable } });
    }),
    http.get("/lsm/v1/service_catalog/service_name_d", () => {
      return HttpResponse.json({ data: Service.d });
    }),
    http.get("/lsm/v1/service_catalog/service_name_all_attrs", () => {
      return HttpResponse.json({ data: Service.ServiceWithAllAttrs });
    }),
    http.get(
      "/lsm/v1/service_inventory/service_name_a/4a4a6d14-8cd0-4a16-bc38-4b768eb004e3",
      () => {
        return HttpResponse.json({ data: ServiceInstance.a });
      }
    ),
    http.get(
      "/lsm/v1/service_inventory/service_name_b/4a4a6d14-8cd0-4a16-bc38-4b768eb004e3",
      () => {
        return HttpResponse.json(
          {
            message: "Something went wrong",
          },
          { status: 500 }
        );
      }
    ),
    http.get(
      "/lsm/v1/service_inventory/service_name_c/4a4a6d14-8cd0-4a16-bc38-4b768eb004e3",
      () => {
        return HttpResponse.json({
          data: ServiceInstance.c,
        });
      }
    ),
    http.get(
      "/lsm/v1/service_inventory/service_name_d/4a4a6d14-8cd0-4a16-bc38-4b768eb004e3",
      () => {
        return HttpResponse.json({
          data: ServiceInstance.d,
        });
      }
    ),
    http.get(
      "/lsm/v1/service_inventory/service_name_all_attrs/4a4a6d14-8cd0-4a16-bc38-4b768eb004e3",
      () => {
        return HttpResponse.json({
          data: ServiceInstance.allAttrs,
        });
      }
    ),
    http.patch("/lsm/v1/service_inventory/service_name_a/service_instance_id_a", async () => {}),
    http.put("/lsm/v1/service_inventory/service_name_d/service_instance_id_a", async () => {})
  );

  beforeAll(() => {
    server.listen();
  });
  beforeEach(() => {
    vi.clearAllMocks();
    mockPatchFn.mockClear();
    mockPutFn.mockClear();
  });

  afterAll(() => {
    server.close();
    vi.clearAllMocks();
  });

  test("Edit Instance View shows failed state", async () => {
    mockedUseParams.mockReturnValue({ service: "service_name_b", instanceId: instance });

    const { component } = setup();

    render(component);

    expect(screen.getByRole("region", { name: "EditInstance-Loading" })).toBeInTheDocument();

    expect(await screen.findByRole("region", { name: "EditInstance-Failed" })).toBeInTheDocument();

    await act(async () => {
      const results = await axe(document.body);

      expect(results).toHaveNoViolations();
    });
  });

  test("EditInstance View shows success form", async () => {
    mockedUseParams.mockReturnValue({ service: "service_name_a", instanceId: instance });

    const { component } = setup();

    render(component);

    expect(
      await screen.findByRole("generic", { name: "EditInstance-Success" })
    ).toBeInTheDocument();

    const bandwidthField = screen.getByText("bandwidth");

    expect(bandwidthField).toBeVisible();

    await userEvent.type(bandwidthField, "2");

    await userEvent.click(screen.getByText(words("confirm")));

    await act(async () => {
      const results = await axe(document.body);

      expect(results).toHaveNoViolations();
    });
  });

  test("Given the EditInstance View When changing a v1 embedded entity Then the correct request is fired", async () => {
    mockedUseParams.mockReturnValue({ service: "service_name_a", instanceId: instance });

    const { component } = setup();

    render(component);

    expect(
      await screen.findByRole("generic", { name: "EditInstance-Success" })
    ).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "circuits" }));

    await userEvent.click(screen.getByRole("button", { name: "#1" }));

    expect(screen.getByLabelText("TextInput-service_id")).toBeDisabled();

    const bandwidthField = screen.getByText("bandwidth");

    expect(bandwidthField).toBeVisible();

    await userEvent.type(bandwidthField, "22");

    await userEvent.click(screen.getByText(words("confirm")));

    expect(mockPatchFn).toHaveBeenCalledWith(
      "/lsm/v1/service_inventory/service_name_a/service_instance_id_a?current_version=3",
      { attributes: { bandwidth: "22" } }
    );

    await act(async () => {
      const results = await axe(document.body);

      expect(results).toHaveNoViolations();
    });
  });

  test("Given the EditInstance View When changing a strict-enforcement embedded entity Then the correct PUT request with correct body is fired", async () => {
    mockedUseParams.mockReturnValue({ service: "service_name_d", instanceId: instance });

    const { component } = setup();

    render(component);

    expect(
      await screen.findByRole("generic", { name: "EditInstance-Success" })
    ).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "circuits" }));

    await userEvent.click(screen.getByRole("button", { name: "#1" }));

    expect(screen.getByLabelText("TextInput-service_id")).toBeDisabled();

    const bandwidthField = screen.getByText("bandwidth");

    expect(bandwidthField).toBeVisible();

    await userEvent.type(bandwidthField, "24");

    await userEvent.click(screen.getByText(words("confirm")));

    if (!ServiceInstance.d.active_attributes) {
      throw Error("Active attributes for this instance should be defined");
    }

    const expectedInstance = cloneDeep(ServiceInstance.d.active_attributes) as Record<
      string,
      unknown
    >;

    expectedInstance.bandwidth = "24";

    const body = {
      put_id: expect.any(String),
      current_version: 3,
      attributes: expectedInstance,
      ignore_read_only_attributes: true,
    };

    expect(mockPutFn).toHaveBeenCalledWith(
      "/lsm/v1/service_inventory/service_name_d/service_instance_id_a",
      body
    );

    await act(async () => {
      const results = await axe(document.body);

      expect(results).toHaveNoViolations();
    });
  });

  test("Given the EditInstance View When changing an embedded entity Then the inputs are displayed correctly", async () => {
    mockedUseParams.mockReturnValue({ service: "service_name_all_attrs", instanceId: instance });
    const { component } = setup();

    render(component);

    expect(
      await screen.findByRole("generic", { name: "EditInstance-Success" })
    ).toBeInTheDocument();

    //check if direct attributes are correctly displayed
    expect(screen.queryByText("string")).not.toBeInTheDocument();
    expect(screen.queryByText("editableString")).toBeEnabled();

    expect(screen.queryByText("string?")).not.toBeInTheDocument();
    expect(screen.queryByText("editableString?")).toBeEnabled();

    expect(screen.queryByText("bool")).not.toBeInTheDocument();
    expect(screen.queryByText("editableBool")).toBeEnabled();

    expect(screen.queryByText("bool?")).not.toBeInTheDocument();
    expect(screen.queryByText("editableBool?")).toBeEnabled();

    expect(screen.queryByText("string[]")).not.toBeInTheDocument();
    expect(screen.queryByText("editableString[]")).toBeEnabled();

    expect(screen.queryByText("string[]?")).not.toBeInTheDocument();
    expect(screen.queryByText("editableString[]?")).toBeEnabled();

    expect(screen.queryByText("enum")).not.toBeInTheDocument();
    expect(screen.queryByText("editableEnum")).toBeEnabled();

    expect(screen.queryByText("enum?")).not.toBeInTheDocument();
    expect(screen.queryByText("editableEnum?")).toBeEnabled();

    expect(screen.queryByText("dict")).not.toBeInTheDocument();
    expect(screen.queryByText("editableDict")).toBeEnabled();

    expect(screen.queryByText("dict?")).not.toBeInTheDocument();
    expect(screen.queryByText("editableDict?")).toBeEnabled();

    //check if embedded entities buttons are correctly displayed
    const embedded_base = screen.getByLabelText("DictListFieldInput-embedded_base");
    const editableEmbedded_base = screen.getByLabelText("DictListFieldInput-editableEmbedded_base");
    const optionalEmbedded_base = screen.getByLabelText("DictListFieldInput-optionalEmbedded_base");
    const editableOptionalEmbedded_base = screen.getByLabelText(
      "DictListFieldInput-editableOptionalEmbedded_base"
    );

    await userEvent.click(screen.getByRole("button", { name: "embedded_base" }));

    await userEvent.click(screen.getByRole("button", { name: "editableEmbedded_base" }));

    await userEvent.click(screen.getByRole("button", { name: "optionalEmbedded_base" }));

    await userEvent.click(screen.getByRole("button", { name: "editableOptionalEmbedded_base" }));

    expect(within(embedded_base).queryByRole("button", { name: "Add" })).toBeDisabled();
    expect(within(embedded_base).queryByRole("button", { name: "Delete" })).toBeDisabled();

    expect(within(editableEmbedded_base).queryByRole("button", { name: "Add" })).toBeEnabled();
    expect(within(editableEmbedded_base).queryByRole("button", { name: "Delete" })).toBeDisabled();

    expect(within(optionalEmbedded_base).queryByRole("button", { name: "Add" })).toBeDisabled();
    expect(within(optionalEmbedded_base).queryByRole("button", { name: "Delete" })).toBeDisabled();

    expect(
      within(editableOptionalEmbedded_base).queryByRole("button", {
        name: "Add",
      })
    ).toBeEnabled();
    expect(
      within(editableOptionalEmbedded_base).queryByRole("button", {
        name: "Delete",
      })
    ).toBeEnabled();

    //check if direct attributes for embedded entities are correctly displayed
    await userEvent.click(within(embedded_base).getByRole("button", { name: "#1" }));

    expect(within(embedded_base).queryByDisplayValue("string")).toBeDisabled();
    expect(within(embedded_base).queryByDisplayValue("editableString")).toBeEnabled();

    expect(within(embedded_base).queryByDisplayValue("string?")).toBeDisabled();
    expect(within(embedded_base).queryByDisplayValue("editableString?")).toBeEnabled();

    expect(within(embedded_base).queryByLabelText("Toggle-bool")).toBeDisabled();
    expect(within(embedded_base).queryByLabelText("Toggle-editableBool")).toBeEnabled();

    expect(getBooleanFieldOption("bool?", "true", embedded_base)).toBeDisabled();
    expect(getBooleanFieldOption("bool?", "false", embedded_base)).toBeDisabled();

    expect(getBooleanFieldOption("editableBool?", "true", embedded_base)).toBeEnabled();
    expect(getBooleanFieldOption("editableBool?", "false", embedded_base)).toBeEnabled();

    expect(within(embedded_base).queryByLabelText("TextFieldInput-string[]")).toHaveClass(
      "is-disabled"
    );
    expect(
      within(embedded_base).queryByLabelText("TextFieldInput-editableString[]")
    ).not.toHaveClass("is-disabled");

    expect(within(embedded_base).queryByLabelText("TextFieldInput-string[]?")).toHaveClass(
      "is-disabled"
    );
    expect(
      within(embedded_base).queryByLabelText("TextFieldInput-editableString[]?")
    ).not.toHaveClass("is-disabled");

    expect(within(embedded_base).queryByTestId("enum-select-toggle")).toHaveClass("pf-m-disabled");
    expect(within(embedded_base).queryByTestId("editableEnum-select-toggle")).not.toHaveClass(
      "pf-m-disabled"
    );

    expect(within(embedded_base).queryByTestId("enum?-select-toggle")).toHaveClass("pf-m-disabled");
    expect(within(embedded_base).queryByTestId("editableEnum?-select-toggle")).not.toHaveClass(
      "pf-m-disabled"
    );

    expect(within(embedded_base).getByTestId("DictInput-dict")).toHaveAttribute(
      "aria-disabled",
      "true"
    );
    expect(within(embedded_base).getByTestId("DictInput-editableDict")).not.toHaveAttribute(
      "aria-disabled"
    );

    expect(within(embedded_base).getByTestId("DictInput-dict?")).toHaveAttribute(
      "aria-disabled",
      "true"
    );
    expect(within(embedded_base).getByTestId("DictInput-editableDict?")).not.toHaveAttribute(
      "aria-disabled"
    );

    //check controls of nested entities

    const nested_embedded_base = within(embedded_base).getByLabelText(
      "DictListFieldInput-embedded_base.0.embedded"
    );
    const nested_editableEmbedded_base = within(embedded_base).getByLabelText(
      "DictListFieldInput-embedded_base.0.editableEmbedded"
    );
    const nested_optionalEmbedded_base = within(embedded_base).getByLabelText(
      "DictListFieldInput-embedded_base.0.embedded?"
    );
    const nested_editableOptionalEmbedded_base = screen.getByLabelText(
      "DictListFieldInput-embedded_base.0.editableEmbedded?"
    );

    await userEvent.click(within(embedded_base).getByRole("button", { name: "embedded" }));

    await userEvent.click(
      within(embedded_base).getByRole("button", {
        name: "editableEmbedded",
      })
    );

    await userEvent.click(
      within(embedded_base).getByRole("button", {
        name: "embedded?",
      })
    );

    await userEvent.click(
      within(embedded_base).getByRole("button", {
        name: "editableEmbedded?",
      })
    );

    expect(within(nested_embedded_base).queryByRole("button", { name: "Add" })).toBeDisabled();
    expect(within(nested_embedded_base).queryByRole("button", { name: "Delete" })).toBeDisabled();

    expect(
      within(nested_editableEmbedded_base).queryByRole("button", {
        name: "Add",
      })
    ).toBeEnabled();
    expect(
      within(nested_editableEmbedded_base).queryByRole("button", {
        name: "Delete",
      })
    ).toBeDisabled();

    expect(
      within(nested_optionalEmbedded_base).queryByRole("button", {
        name: "Add",
      })
    ).toBeDisabled();
    expect(
      within(nested_optionalEmbedded_base).queryByRole("button", {
        name: "Delete",
      })
    ).toBeDisabled();

    expect(
      within(nested_editableOptionalEmbedded_base).queryByRole("button", {
        name: "Add",
      })
    ).toBeEnabled();
    expect(
      within(nested_editableOptionalEmbedded_base).queryByRole("button", {
        name: "Delete",
      })
    ).toBeEnabled();

    await act(async () => {
      const results = await axeLimited(document.body);

      expect(results).toHaveNoViolations();
    });
  }, 30000);

  test("Given the EditInstance View When adding new nested embedded entity Then the inputs for it are displayed correctly", async () => {
    mockedUseParams.mockReturnValue({ service: "service_name_all_attrs", instanceId: instance });
    const { component } = setup();

    render(component);

    expect(
      await screen.findByRole("generic", { name: "EditInstance-Success" })
    ).toBeInTheDocument();
    //add new entity an verify if all are enabled
    const editableOptionalEmbedded_base = screen.getByLabelText(
      "DictListFieldInput-editableOptionalEmbedded_base"
    );

    await userEvent.click(screen.getByRole("button", { name: "editableOptionalEmbedded_base" }));

    await userEvent.click(within(editableOptionalEmbedded_base).getByText("Add"));

    await userEvent.click(
      within(editableOptionalEmbedded_base).getByRole("button", { name: "#2" })
    );

    const addedOptionalEmbedded = screen.getByLabelText(
      "DictListFieldInputItem-editableOptionalEmbedded_base.1"
    );

    //check if direct attributes are correctly displayed
    expect(within(addedOptionalEmbedded).queryByText("string")).toBeEnabled();
    expect(within(addedOptionalEmbedded).queryByText("editableString")).toBeEnabled();

    expect(within(addedOptionalEmbedded).queryByText("string?")).toBeEnabled();
    expect(within(addedOptionalEmbedded).queryByText("editableString?")).toBeEnabled();

    expect(within(addedOptionalEmbedded).queryByText("bool")).toBeEnabled();
    expect(within(addedOptionalEmbedded).queryByText("editableBool")).toBeEnabled();

    expect(within(addedOptionalEmbedded).queryByText("bool?")).toBeEnabled();
    expect(within(addedOptionalEmbedded).queryByText("editableBool?")).toBeEnabled();

    expect(within(addedOptionalEmbedded).queryByText("string[]")).toBeEnabled();
    expect(within(addedOptionalEmbedded).queryByText("editableString[]")).toBeEnabled();

    expect(within(addedOptionalEmbedded).queryByText("string[]?")).toBeEnabled();
    expect(within(addedOptionalEmbedded).queryByText("editableString[]?")).toBeEnabled();

    expect(within(addedOptionalEmbedded).queryByText("enum")).toBeEnabled();
    expect(within(addedOptionalEmbedded).queryByText("editableEnum")).toBeEnabled();

    expect(within(addedOptionalEmbedded).queryByText("enum?")).toBeEnabled();
    expect(within(addedOptionalEmbedded).queryByText("editableEnum?")).toBeEnabled();

    expect(within(addedOptionalEmbedded).queryByText("dict")).toBeEnabled();
    expect(within(addedOptionalEmbedded).queryByText("editableDict")).toBeEnabled();

    expect(within(addedOptionalEmbedded).queryByText("dict?")).toBeEnabled();
    expect(within(addedOptionalEmbedded).queryByText("editableDict?")).toBeEnabled();

    const nested_embedded_base = within(addedOptionalEmbedded).getByLabelText(
      "DictListFieldInput-editableOptionalEmbedded_base.1.embedded"
    );
    const nested_editableEmbedded_base = within(addedOptionalEmbedded).getByLabelText(
      "DictListFieldInput-editableOptionalEmbedded_base.1.editableEmbedded"
    );
    const nested_optionalEmbedded_base = within(addedOptionalEmbedded).getByLabelText(
      "DictListFieldInput-editableOptionalEmbedded_base.1.embedded?"
    );
    const nested_editableOptionalEmbedded_base = screen.getByLabelText(
      "DictListFieldInput-editableOptionalEmbedded_base.1.editableEmbedded?"
    );

    await userEvent.click(within(addedOptionalEmbedded).getByRole("button", { name: "embedded" }));

    await userEvent.click(
      within(addedOptionalEmbedded).getByRole("button", {
        name: "editableEmbedded",
      })
    );

    await userEvent.click(
      within(addedOptionalEmbedded).getByRole("button", {
        name: "embedded?",
      })
    );

    await userEvent.click(
      within(addedOptionalEmbedded).getByRole("button", {
        name: "editableEmbedded?",
      })
    );

    expect(within(nested_embedded_base).queryByRole("button", { name: "Add" })).toBeEnabled();
    expect(within(nested_embedded_base).queryByRole("button", { name: "Delete" })).toBeDisabled();

    expect(
      within(nested_editableEmbedded_base).queryByRole("button", {
        name: "Add",
      })
    ).toBeEnabled();
    expect(
      within(nested_editableEmbedded_base).queryByRole("button", {
        name: "Delete",
      })
    ).toBeDisabled();

    expect(
      within(nested_optionalEmbedded_base).queryByRole("button", {
        name: "Add",
      })
    ).toBeEnabled();

    await userEvent.click(within(nested_optionalEmbedded_base).getByText("Add"));

    expect(
      within(nested_optionalEmbedded_base).queryByRole("button", {
        name: "Delete",
      })
    ).toBeEnabled();

    expect(
      within(nested_editableOptionalEmbedded_base).queryByRole("button", {
        name: "Add",
      })
    ).toBeEnabled();

    await userEvent.click(within(nested_editableOptionalEmbedded_base).getByText("Add"));

    expect(
      within(nested_editableOptionalEmbedded_base).queryByRole("button", {
        name: "Delete",
      })
    ).toBeEnabled();

    await act(async () => {
      const results = await axeLimited(document.body);

      expect(results).toHaveNoViolations();
    });
  });

  test("GIVEN the EditInstance View WHEN changing an embedded entity with nested embedded entities THEN the new fields are enabled", async () => {
    mockedUseParams.mockReturnValue({ service: "service_name_c", instanceId: instance });

    const { component } = setup();

    render(component);

    expect(await screen.findByLabelText("EditInstance-Success")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "embedded" }));

    await userEvent.click(screen.getByText("Add"));

    await userEvent.click(screen.getByRole("button", { name: "#1" }));

    await userEvent.click(screen.getAllByText("Add")[1]);

    await userEvent.click(screen.getByRole("button", { name: "embedded_single" }));

    await userEvent.click(screen.getAllByText("Add")[2]);

    const another_embedded_group = screen.getByLabelText(
      "DictListFieldInput-embedded.0.embedded_single.another_embedded"
    );

    await userEvent.click(screen.getByRole("button", { name: "another_embedded" }));

    await userEvent.click(within(another_embedded_group).getByRole("button", { name: "#1" }));

    const deep_nested_group = screen.getByLabelText(
      "DictListFieldInput-embedded.0.embedded_single.another_embedded.0.another_deeper_embedded"
    );

    await userEvent.click(within(deep_nested_group).getByText("Add"));

    await userEvent.click(screen.getByRole("button", { name: "another_deeper_embedded" }));

    await userEvent.click(within(deep_nested_group).getByRole("button", { name: "#1" }));

    // expect all fields in deep_nested_group to be enabled
    const deep_nested_group_fields = within(deep_nested_group).getAllByRole("textbox");

    deep_nested_group_fields.forEach((field) => {
      expect(field).toBeEnabled();
    });
  });
});
