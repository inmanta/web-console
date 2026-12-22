import { screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { ServiceInstance } from "@inmanta/web-console-test-utils";
import { renderWithProviders } from "@inmanta/web-console-test-utils/Utils/renderWithProviders";
import { setupTestServer } from "@inmanta/web-console-test-utils/Utils/setupTestServer";
import { MultiLinkCell } from "./MultiLinkCell";

function setupMultiLinkCell(props: { value: string; serviceName: string }) {
  const onClickFn = vi.fn();

  renderWithProviders(<MultiLinkCell {...props} onClick={onClickFn} />);

  return { onClickFn };
}

describe("MultiLinkCell", () => {
  const server = setupTestServer(
    http.get("/lsm/v1/service_inventory/test_service/someValue", () => {
      return HttpResponse.json({
        data: {
          ...ServiceInstance.a,
          service_identity_attribute_value: "someValue",
          name: "test_service",
          id: "someValue",
        },
      });
    }),
    http.get("/lsm/v1/service_inventory/test_service/someOtherValue", () => {
      return HttpResponse.json({
        data: {
          ...ServiceInstance.a,
          service_identity_attribute_value: "someOtherValue",
          name: "test_service2",
          id: "someOtherValue",
        },
      });
    })
  );

  beforeAll(() => {
    server.listen();
  });
  afterAll(() => {
    server.close();
  });

  test("Given MultiLinkCell When a cell has entity and on click Then it is rendered as a link", async () => {
    const props = { value: "someValue", serviceName: "test_service" };
    const { onClickFn } = setupMultiLinkCell(props);

    const cell = await screen.findByText(props.value);

    expect(cell).toBeVisible();

    await userEvent.click(cell);

    expect(onClickFn).toHaveBeenCalledWith(props.value, props.serviceName, props.value);
  });

  test("Given MultiLinkCell When a cell has entity, multiple values and on click Then multiple links are rendered", async () => {
    const [someValue, someOtherValue] = ["someValue", "someOtherValue"];
    const props = { value: "someValue,someOtherValue", serviceName: "test_service" };
    const { onClickFn } = setupMultiLinkCell(props);

    const firstCell = await screen.findByText(someValue);

    expect(firstCell).toBeVisible();

    await userEvent.click(firstCell);

    expect(onClickFn).toHaveBeenCalledWith(someValue, props.serviceName, someValue);

    const otherCell = await screen.findByText(someOtherValue);

    expect(otherCell).toBeVisible();

    await userEvent.click(otherCell);

    expect(onClickFn).toHaveBeenCalledWith(someOtherValue, props.serviceName, someOtherValue);
  });
});
