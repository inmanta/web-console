import React from "react";
import { render, screen } from "@testing-library/react";
import { PageContainer } from "./PageContainer";

test("Given a PageContainer without actions, then only the title is rendered", () => {
  render(
    <PageContainer pageTitle="My Page">
      <div>content</div>
    </PageContainer>
  );

  expect(screen.getByRole("heading", { level: 1, name: "My Page" })).toBeVisible();
  expect(screen.queryByRole("button")).not.toBeInTheDocument();
  expect(screen.getByText("content")).toBeVisible();
});

test("Given a PageContainer with actions, then the title and actions are rendered side by side", () => {
  render(
    <PageContainer pageTitle="My Page" actions={<button>Actions</button>}>
      <div>content</div>
    </PageContainer>
  );

  const title = screen.getByRole("heading", { level: 1, name: "My Page" });
  const actionsButton = screen.getByRole("button", { name: "Actions" });

  expect(title).toBeVisible();
  expect(actionsButton).toBeVisible();
  // Title and actions should be siblings within the same flex row, not nested inside each other.
  expect(title.parentElement?.parentElement).toBe(actionsButton.parentElement?.parentElement);
});

test("Given a PageContainer with actions and a description, then the description sits in the title column", () => {
  render(
    <PageContainer pageTitle="My Page" actions={<button>Actions</button>} description={<p>Info</p>}>
      <div>content</div>
    </PageContainer>
  );

  const title = screen.getByRole("heading", { level: 1, name: "My Page" });
  const description = screen.getByText("Info");

  expect(description.parentElement).toBe(title.parentElement);
  expect(screen.getByRole("button", { name: "Actions" }).parentElement).not.toBe(
    title.parentElement
  );
});

test("Given a PageContainer with a sticky header, then it renders in the title section, outside the scrolling content", () => {
  render(
    <PageContainer pageTitle="My Page" stickyHeader={<div>toolbar</div>}>
      <div>content</div>
    </PageContainer>
  );

  const titleSection = screen
    .getByRole("heading", { level: 1, name: "My Page" })
    .closest("section");
  const toolbar = screen.getByText("toolbar");

  expect(titleSection).toContainElement(toolbar);
  expect(titleSection).not.toContainElement(screen.getByText("content"));
});

test("Given a PageContainer with a title addon, then it renders next to the h1, not inside it", () => {
  render(
    <PageContainer pageTitle="My Page" titleAddon={<span>42</span>}>
      <div>content</div>
    </PageContainer>
  );

  const title = screen.getByRole("heading", { level: 1, name: "My Page" });

  expect(screen.getByText("42")).toBeVisible();
  expect(title).not.toContainElement(screen.getByText("42"));
});
