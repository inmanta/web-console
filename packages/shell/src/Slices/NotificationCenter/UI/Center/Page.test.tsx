import React, { act } from "react";
import { Page } from "@patternfly/react-core";
import { QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { configureAxe } from "jest-axe";
import { http, HttpResponse } from "msw";
import { words } from "@inmanta/web-console-core";
import * as Mock from "@inmanta/web-console-shell/Slices/NotificationCenter/Test/mockData";
import { MockedDependencyProvider } from "@inmanta/web-console-test-utils";
import { links, metadata } from "@inmanta/web-console-test-utils/Data/Pagination";
import { TestMemoryRouter } from "@inmanta/web-console-test-utils/Utils/TestMemoryRouter";
import { testClient } from "@inmanta/web-console-test-utils/Utils/react-query-setup";
import { setupTestServer } from "@inmanta/web-console-test-utils/Utils/setupTestServer";
import { NotificationCenterPage } from ".";

const axe = configureAxe({
  rules: {
    // disable landmark rules when testing isolated components.
    region: { enabled: false },
  },
});

const setup = (entries?: string[]) => {
  const component = (
    <QueryClientProvider client={testClient}>
      <TestMemoryRouter initialEntries={entries}>
        <MockedDependencyProvider>
          <Page>
            <NotificationCenterPage />
          </Page>
        </MockedDependencyProvider>
      </TestMemoryRouter>
    </QueryClientProvider>
  );

  return { component };
};

// The toggle's name is its count plus "Filters"; a plain /Filters/ also matches Reset Filters.
const filterToggle = () => screen.getByRole("button", { name: /^\d+\s*Filters$/i });

const openFilters = async () => {
  await userEvent.click(filterToggle());
};

const server = setupTestServer();

describe("NotificationCenterPage", () => {
  beforeAll(() => server.listen());
  afterEach(() => server.resetHandlers());
  afterAll(() => server.close());

  test("Given Notification Center page THEN fetches notifications", async () => {
    server.use(
      http.get("/api/v2/notification", () => {
        return HttpResponse.json({ data: Mock.notifications, links, metadata });
      })
    );
    const { component } = setup();

    render(component);

    expect(await screen.findAllByRole("listitem", { name: "NotificationItem" })).toHaveLength(4);

    await act(async () => {
      const results = await axe(document.body);

      expect(results).toHaveNoViolations();
    });
  });

  test("Given Notification Center page When user filters on severity Then executes correct request", async () => {
    server.use(
      http.get("/api/v2/notification", ({ request }) => {
        if (request.url.includes("filter.severity=message")) {
          return HttpResponse.json({
            data: [Mock.readNotification, Mock.unreadNotification],
            links,
            metadata,
          });
        }

        return HttpResponse.json({ data: Mock.notifications, links, metadata });
      })
    );
    const { component } = setup();

    render(component);

    expect(await screen.findAllByRole("listitem", { name: "NotificationItem" })).toHaveLength(4);

    await openFilters();

    await userEvent.click(screen.getByRole("combobox", { name: "SeverityFilterInput" }));

    await userEvent.click(screen.getByRole("option", { name: "message" }));

    await waitFor(() =>
      expect(screen.getAllByRole("listitem", { name: "NotificationItem" })).toHaveLength(2)
    );

    // Removing the chip also clears the select.
    await userEvent.click(screen.getByRole("button", { name: /close message/i }));

    await waitFor(() =>
      expect(screen.getAllByRole("listitem", { name: "NotificationItem" })).toHaveLength(4)
    );
    expect(screen.getByRole("combobox", { name: "SeverityFilterInput" })).toHaveValue("");

    await userEvent.click(screen.getByRole("combobox", { name: "SeverityFilterInput" }));

    await userEvent.click(screen.getByRole("option", { name: "message" }));

    await waitFor(() =>
      expect(screen.getAllByRole("listitem", { name: "NotificationItem" })).toHaveLength(2)
    );

    await userEvent.click(screen.getByRole("combobox", { name: "SeverityFilterInput" }));

    await userEvent.click(screen.getByRole("button", { name: "Clear input value" }));

    await waitFor(() =>
      expect(screen.getAllByRole("listitem", { name: "NotificationItem" })).toHaveLength(4)
    );

    await act(async () => {
      const results = await axe(document.body);

      expect(results).toHaveNoViolations();
    });
  });

  test("Given Notification Center page When user filters on read THEN executes correct request", async () => {
    server.use(
      http.get("/api/v2/notification", ({ request }) => {
        if (request.url.includes("filter.read=true")) {
          return HttpResponse.json({
            data: [Mock.readNotification, Mock.unreadNotification],
            links,
            metadata,
          });
        }

        return HttpResponse.json({ data: Mock.notifications, links, metadata });
      })
    );
    const { component } = setup();

    render(component);

    expect(await screen.findAllByRole("listitem", { name: "NotificationItem" })).toHaveLength(4);

    await openFilters();

    const readToggle = screen.getByRole("button", { name: "Read" });

    await userEvent.click(readToggle);

    await waitFor(() =>
      expect(screen.getAllByRole("listitem", { name: "NotificationItem" })).toHaveLength(2)
    );

    expect(readToggle).toHaveAttribute("aria-pressed", "true");
    expect(within(filterToggle()).getByText("1")).toBeVisible();

    // Clicking the active option again clears the filter.
    await userEvent.click(readToggle);

    await waitFor(() =>
      expect(screen.getAllByRole("listitem", { name: "NotificationItem" })).toHaveLength(4)
    );

    await act(async () => {
      const results = await axe(document.body);

      expect(results).toHaveNoViolations();
    });
  });

  test("Given Notification Center page When user filters on unread THEN requests read false and the badge counts it", async () => {
    server.use(
      http.get("/api/v2/notification", ({ request }) => {
        if (request.url.includes("filter.read=false")) {
          return HttpResponse.json({ data: [Mock.unreadNotification], links, metadata });
        }

        return HttpResponse.json({ data: Mock.notifications, links, metadata });
      })
    );
    const { component } = setup();

    render(component);

    expect(await screen.findAllByRole("listitem", { name: "NotificationItem" })).toHaveLength(4);

    await openFilters();

    await userEvent.click(screen.getByRole("button", { name: "Unread" }));

    await waitFor(() =>
      expect(screen.getAllByRole("listitem", { name: "NotificationItem" })).toHaveLength(1)
    );
    expect(within(filterToggle()).getByText("1")).toBeVisible();
    expect(screen.getByRole("button", { name: /close unread/i })).toBeInTheDocument();
  });

  test("Given Notification Center page When user filters on message Then executes correct request", async () => {
    server.use(
      http.get("/api/v2/notification", ({ request }) => {
        if (request.url.includes("filter.message=abc")) {
          return HttpResponse.json({
            data: [Mock.readNotification, Mock.unreadNotification],
            links,
            metadata,
          });
        }

        return HttpResponse.json({ data: Mock.notifications, links, metadata });
      })
    );
    const { component } = setup();

    render(component);

    expect(await screen.findAllByRole("listitem", { name: "NotificationItem" })).toHaveLength(4);

    await openFilters();

    const messageInput = screen.getByPlaceholderText(words("notification.message.placeholder"));

    await userEvent.type(messageInput, "abc{enter}");

    await waitFor(() =>
      expect(screen.getAllByRole("listitem", { name: "NotificationItem" })).toHaveLength(2)
    );

    // The page keeps showing the list while the new filter loads, so the panel isn't remounted.
    expect(messageInput).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: /close abc/i }));

    await waitFor(() =>
      expect(screen.getAllByRole("listitem", { name: "NotificationItem" })).toHaveLength(4)
    );

    await act(async () => {
      const results = await axe(document.body);

      expect(results).toHaveNoViolations();
    });
  });

  test("Given Notification Center page When user filters on title Then executes correct request", async () => {
    server.use(
      http.get("/api/v2/notification", ({ request }) => {
        if (request.url.includes("filter.title=abc")) {
          return HttpResponse.json({
            data: [Mock.readNotification, Mock.unreadNotification],
            links,
            metadata,
          });
        }

        return HttpResponse.json({ data: Mock.notifications, links, metadata });
      })
    );
    const { component } = setup();

    render(component);

    expect(await screen.findAllByRole("listitem", { name: "NotificationItem" })).toHaveLength(4);

    await openFilters();

    await userEvent.type(
      screen.getByPlaceholderText(words("notification.title.placeholder")),
      "abc{enter}"
    );

    await waitFor(() =>
      expect(screen.getAllByRole("listitem", { name: "NotificationItem" })).toHaveLength(2)
    );

    await userEvent.click(screen.getByRole("button", { name: /close abc/i }));

    await waitFor(() =>
      expect(screen.getAllByRole("listitem", { name: "NotificationItem" })).toHaveLength(4)
    );

    await act(async () => {
      const results = await axe(document.body);

      expect(results).toHaveNoViolations();
    });
  });

  test("Given Notification Center page filtered on unread THEN the badge counts it and Reset Filters clears it", async () => {
    server.use(
      http.get("/api/v2/notification", ({ request }) => {
        if (request.url.includes("filter.read=false")) {
          return HttpResponse.json({ data: [Mock.unreadNotification], links, metadata });
        }

        return HttpResponse.json({ data: Mock.notifications, links, metadata });
      })
    );
    const { component } = setup(["/?state.NotificationCenter.filter.read=false"]);

    render(component);

    expect(await screen.findAllByRole("listitem", { name: "NotificationItem" })).toHaveLength(1);

    const toggle = filterToggle();

    expect(within(toggle).getByText("1")).toBeInTheDocument();

    await userEvent.click(toggle);

    expect(screen.getByRole("button", { name: /close unread/i })).toBeInTheDocument();

    await userEvent.click(
      screen.getByRole("button", { name: words("resources.filters.active.resetFilters") })
    );

    await waitFor(() =>
      expect(screen.getAllByRole("listitem", { name: "NotificationItem" })).toHaveLength(4)
    );
    expect(screen.getByRole("button", { name: "Unread" })).toHaveAttribute("aria-pressed", "false");
    expect(within(toggle).getByText("0")).toBeInTheDocument();
  });

  test("Given Notification Center page When user clicks next page Then fetches next page", async () => {
    const { component } = setup(["/?state.NotificationCenter.pageSize=20"]);

    server.use(
      http.get("/api/v2/notification", ({ request }) => {
        if (request.url.includes("end=fake-param")) {
          return HttpResponse.json({
            data: [Mock.readNotification, Mock.unreadNotification],
            links,
            metadata,
          });
        }

        return HttpResponse.json({ data: Mock.notifications, links, metadata });
      })
    );

    render(component);

    const button = await screen.findByRole("button", {
      name: "Go to next page",
    });

    expect(button).toBeEnabled();

    await userEvent.click(button);

    await waitFor(() =>
      expect(screen.getAllByRole("listitem", { name: "NotificationItem" })).toHaveLength(2)
    );

    await act(async () => {
      const results = await axe(document.body);

      expect(results).toHaveNoViolations();
    });
  });

  test("Given Notification Center page filtered on unread When nothing matches Then the empty view resets the filter", async () => {
    server.use(
      http.get("/api/v2/notification", ({ request }) => {
        if (request.url.includes("filter.read=false")) {
          return HttpResponse.json({ data: [], links, metadata });
        }

        return HttpResponse.json({ data: Mock.notifications, links, metadata });
      })
    );
    const { component } = setup(["/?state.NotificationCenter.filter.read=false"]);

    render(component);

    await userEvent.click(
      await screen.findByRole("button", { name: words("resources.filters.active.resetFilters") })
    );

    expect(await screen.findAllByRole("listitem", { name: "NotificationItem" })).toHaveLength(4);
  });
});
