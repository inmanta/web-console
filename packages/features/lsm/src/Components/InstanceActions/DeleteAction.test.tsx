import { QueryClientProvider } from "@tanstack/react-query";
import { act, render, screen, waitFor } from "@testing-library/react";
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
import { DeleteAction } from "./DeleteAction";

const mockedMutate = vi.hoisted(() => vi.fn());

vi.mock("@inmanta/web-console-core/Queries/Slices/ServiceInstance", () => ({
  useDeleteInstance: () => ({ mutate: mockedMutate }),
}));

const displayIdentity = ServiceInstance.a.service_identity_attribute_value ?? ServiceInstance.a.id;

function setup(halted: boolean = false) {
  return {
    component: ({
      isDisabled = false,
      webConfirm,
      onModalOpen,
    }: { isDisabled?: boolean; webConfirm?: string; onModalOpen?: () => void } = {}) => (
      <QueryClientProvider client={testClient}>
        <MockedDependencyProvider env={{ ...EnvironmentDetails.env, halted }}>
          <ModalProvider>
            <DeleteAction
              instanceId={ServiceInstance.a.id}
              serviceName={ServiceInstance.a.service_entity}
              instanceVersion={ServiceInstance.a.version}
              displayIdentity={displayIdentity}
              serviceTitle={Service.EntityAnnotations.valid.web_title}
              isDisabled={isDisabled}
              webConfirm={webConfirm}
              onModalOpen={onModalOpen}
            />
          </ModalProvider>
        </MockedDependencyProvider>
      </QueryClientProvider>
    ),
  };
}

describe("DeleteAction", () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it("Shows form when clicking on modal button", async () => {
    const { component } = setup();
    const onModalOpen = vi.fn();

    render(component({ onModalOpen }));
    const modalButton = await screen.findByText(words("delete"));

    await userEvent.click(modalButton);

    expect(await screen.findByText(words("yes"))).toBeVisible();
    expect(await screen.findByText(words("no"))).toBeVisible();
    expect(
      screen.getByText(
        words("inventory.deleteInstance.header")(
          displayIdentity,
          Service.EntityAnnotations.valid.web_title
        ),
        { exact: false }
      )
    ).toBeVisible();
    expect(onModalOpen).toHaveBeenCalledTimes(1);
  });

  it("Shows the web_confirm annotation instead of the default prompt", async () => {
    const { component } = setup();

    render(component({ webConfirm: "Really delete?" }));

    await userEvent.click(await screen.findByText(words("delete")));

    expect(await screen.findByText("Really delete?")).toBeVisible();
    expect(
      screen.queryByText(
        words("inventory.deleteInstance.header")(
          displayIdentity,
          Service.EntityAnnotations.valid.web_title
        )
      )
    ).not.toBeInTheDocument();
  });

  it("Closes modal when cancelled", async () => {
    const { component } = setup();

    render(component());

    const modalButton = await screen.findByText(words("delete"));

    await userEvent.click(modalButton);

    const noButton = await screen.findByText(words("no"));

    await userEvent.click(noButton);

    await waitFor(() => expect(screen.queryByText(words("yes"))).not.toBeInTheDocument());
    expect(mockedMutate).not.toHaveBeenCalled();
  });

  it("Sends request when submitted", async () => {
    const { component } = setup();

    render(component());

    const modalButton = await screen.findByText(words("delete"));

    await userEvent.click(modalButton);

    const yesButton = await screen.findByText(words("yes"));

    await userEvent.click(yesButton);

    expect(mockedMutate).toHaveBeenCalled();
  });

  it("Is disabled when the instance can't be deleted, with a tooltip that keyboard users reach", async () => {
    const { component } = setup();

    render(component({ isDisabled: true }));

    const item = await screen.findByRole("menuitem", { name: words("delete") });

    expect(item).toHaveAttribute("aria-disabled", "true");

    act(() => item.focus());

    expect(item).toHaveFocus();
    expect(await screen.findByRole("tooltip")).toHaveTextContent(
      words("inventory.statustab.actionDisabled")
    );

    await userEvent.click(item);

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("Takes environment halted status in account", async () => {
    const { component } = setup(true);

    render(component());

    const item = await screen.findByRole("menuitem", { name: words("delete") });

    expect(item).toHaveAttribute("aria-disabled", "true");

    await userEvent.hover(item);

    expect(await screen.findByRole("tooltip")).toHaveTextContent(words("environment.halt.tooltip"));
  });
});
