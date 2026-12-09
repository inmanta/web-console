import { QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { words } from "@inmanta/web-console-core";
import {
  Service,
  ServiceInstance,
  MockedDependencyProvider,
  EnvironmentDetails,
  ModalProvider,
} from "@inmanta/web-console-test-utils";
import { testClient } from "@inmanta/web-console-test-utils/Utils/react-query-setup";
import { DestroyAction } from "./DestroyAction";

const mockedMutate = vi.hoisted(() => vi.fn());

vi.mock("@inmanta/web-console-core/Queries/Slices/ServiceInstance", () => ({
  useDestroyInstance: (
    _id: string,
    _service: string,
    _version: number,
    _message: string,
    options?: { onSuccess?: () => void }
  ) => ({
    mutate: () => {
      mockedMutate();
      options?.onSuccess?.();
    },
  }),
}));

const displayIdentity = ServiceInstance.a.service_identity_attribute_value ?? ServiceInstance.a.id;

function setup(halted: boolean = false) {
  return {
    component: ({
      onModalOpen,
      onDestroyed,
    }: { onModalOpen?: () => void; onDestroyed?: () => void } = {}) => (
      <QueryClientProvider client={testClient}>
        <MockedDependencyProvider env={{ ...EnvironmentDetails.env, halted }}>
          <ModalProvider>
            <DestroyAction
              instanceId={ServiceInstance.a.id}
              serviceName={ServiceInstance.a.service_entity}
              instanceVersion={ServiceInstance.a.version}
              displayIdentity={displayIdentity}
              serviceTitle={Service.EntityAnnotations.valid.web_title}
              onModalOpen={onModalOpen}
              onDestroyed={onDestroyed}
            />
          </ModalProvider>
        </MockedDependencyProvider>
      </QueryClientProvider>
    ),
  };
}

describe("DestroyAction", () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it("Shows form when clicking on modal button", async () => {
    const { component } = setup();
    const onModalOpen = vi.fn();

    render(component({ onModalOpen }));
    const modalButton = await screen.findByText(words("inventory.destroyInstance.button"));

    await userEvent.click(modalButton);

    expect(await screen.findByText(words("yes"))).toBeVisible();
    expect(await screen.findByText(words("no"))).toBeVisible();
    expect(
      screen.getByText(
        words("inventory.destroyInstance.header")(
          displayIdentity,
          Service.EntityAnnotations.valid.web_title
        )
      )
    ).toBeVisible();
    expect(screen.getByText(words("inventory.destroyInstance.text"))).toBeVisible();
    expect(onModalOpen).toHaveBeenCalledTimes(1);
  });

  it("Closes modal when cancelled", async () => {
    const { component } = setup();

    render(component());
    const modalButton = await screen.findByText(words("inventory.destroyInstance.button"));

    await userEvent.click(modalButton);

    const noButton = await screen.findByText(words("no"));

    await userEvent.click(noButton);

    await waitFor(() => expect(screen.queryByText(words("yes"))).not.toBeInTheDocument());
    expect(mockedMutate).not.toHaveBeenCalled();
  });

  it("Sends request when submitted, then closes the modal and calls onDestroyed", async () => {
    const { component } = setup();
    const onDestroyed = vi.fn();

    render(component({ onDestroyed }));
    const modalButton = await screen.findByText(words("inventory.destroyInstance.button"));

    await userEvent.click(modalButton);

    const yesButton = await screen.findByText(words("yes"));

    await userEvent.click(yesButton);

    await waitFor(() => expect(screen.queryByText(words("yes"))).not.toBeInTheDocument());
    expect(mockedMutate).toHaveBeenCalled();
    expect(onDestroyed).toHaveBeenCalledTimes(1);
  });

  it("Doesn't take environment halted status in account", async () => {
    const { component } = setup(true);

    render(component());

    expect(
      await screen.findByRole("menuitem", { name: words("inventory.destroyInstance.button") })
    ).toBeEnabled();
  });
});
