import React from "react";
import { act, renderHook, screen } from "@testing-library/react";
import { CreateModifierHandler, FieldCreator } from "@inmanta/web-console-core/FormState";
import { lsmFeature } from "@inmanta/web-console-feature-lsm";
import {
  EnvironmentDetails,
  MockedDependencyProvider,
  Service,
  ServiceInstance,
} from "@inmanta/web-console-test-utils";
import { TestMemoryRouter } from "@inmanta/web-console-test-utils/Utils/TestMemoryRouter";
import { useInstanceForm } from "./useInstanceForm";

const mockNavigate = vi.hoisted(() => vi.fn());
vi.mock("react-router", async (importOriginal) => {
  const actual = await importOriginal<typeof import("react-router")>();

  return { ...actual, useNavigate: () => mockNavigate };
});

const failedTitle = "Submitting failed";

const instanceUrl = `/lsm/catalog/${Service.a.name}/inventory/${ServiceInstance.a.service_identity_attribute_value}/${ServiceInstance.a.id}/details?env=aaa`;

const setup = (params: Partial<Parameters<typeof useInstanceForm>[0]> = {}, halted = false) =>
  renderHook(
    () =>
      useInstanceForm({
        serviceEntity: Service.a,
        fieldCreator: new FieldCreator(new CreateModifierHandler()),
        failedTitle,
        ...params,
      }),
    {
      wrapper: ({ children }: React.PropsWithChildren) => (
        <TestMemoryRouter>
          <MockedDependencyProvider
            features={[lsmFeature]}
            env={{ ...EnvironmentDetails.env, halted }}
          >
            {children}
          </MockedDependencyProvider>
        </TestMemoryRouter>
      ),
    }
  );

describe("useInstanceForm", () => {
  beforeEach(() => mockNavigate.mockClear());

  test("GIVEN a service THEN the form props hold its fields and identity", () => {
    const { result } = setup();

    const { formProps } = result.current;

    expect(formProps.service_entity).toBe(Service.a.name);
    expect(formProps.fields.map((field) => field.name)).toEqual(
      new FieldCreator(new CreateModifierHandler()).create(Service.a).map((field) => field.name)
    );
    expect(formProps.identifyingAttributeName).toBe(Service.a.service_identity);
    expect(formProps.isDirty).toBe(false);
    expect(formProps.isSubmitDisabled).toBe(false);
  });

  test("GIVEN a halted environment THEN submit is disabled", () => {
    const { result } = setup({}, true);

    expect(result.current.formProps.isSubmitDisabled).toBe(true);
  });

  test("GIVEN no instance WHEN cancelling THEN it goes to the service inventory", () => {
    const { result } = setup();

    result.current.formProps.onCancel();

    expect(mockNavigate).toHaveBeenCalledWith(`/lsm/catalog/${Service.a.name}/inventory?env=aaa`);
  });

  test("GIVEN an instance WHEN cancelling THEN it goes back to the details of the instance", () => {
    const { result } = setup({ instance: ServiceInstance.a });

    result.current.formProps.onCancel();

    expect(mockNavigate).toHaveBeenCalledWith(instanceUrl);
  });

  test("WHEN the form re-renders THEN onCancel keeps the same reference", () => {
    const { result, rerender } = setup();
    const { onCancel } = result.current.formProps;

    rerender();

    expect(result.current.formProps.onCancel).toBe(onCancel);
  });

  test("WHEN redirecting to an instance THEN it opens the details of that instance", () => {
    const { result } = setup();

    result.current.redirectToInstance(ServiceInstance.a);

    expect(mockNavigate).toHaveBeenCalledWith(instanceUrl);
  });

  test("WHEN submitting THEN the dirty state is cleared before the submit", () => {
    const { result } = setup();
    const calls: string[] = [];
    const submit = vi.fn(() => calls.push("submit"));
    const setFormDirty = vi.fn(() => calls.push("clear"));

    result.current.handleSubmit(submit)({ order_id: 1 }, setFormDirty, "acknowledged");

    expect(setFormDirty).toHaveBeenCalledWith(false);
    expect(submit).toHaveBeenCalledWith({ order_id: 1 }, "acknowledged");
    expect(calls).toEqual(["clear", "submit"]);
  });

  test("WHEN the submit fails THEN the form is dirty again and a toast shows the error", async () => {
    const { result } = setup();

    act(() => result.current.onError(new Error("Something went wrong")));

    expect(result.current.formProps.isDirty).toBe(true);

    const toast = await screen.findByTestId("ToastAlert");

    expect(toast).toHaveTextContent(failedTitle);
    expect(toast).toHaveTextContent("Something went wrong");
  });

  test("WHEN the submit fails attribute validation THEN the form is dirty again without a toast", () => {
    const { result } = setup();
    const error = Object.assign(new Error("Invalid request"), {
      details: {
        attribute_validation_errors: [
          { type: "int_type", loc: ["order_id"], msg: "Input should be a valid integer" },
        ],
      },
    });

    act(() => result.current.onError(error));

    expect(result.current.formProps.isDirty).toBe(true);
    expect(screen.queryByTestId("ToastAlert")).not.toBeInTheDocument();
  });
});
