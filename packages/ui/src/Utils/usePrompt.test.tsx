import React, { useState } from "react";
import { BlockerFunction, Link, Route, Routes, useLocation } from "react-router";
import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { TestMemoryRouter } from "@inmanta/web-console-test-utils/Utils/TestMemoryRouter";
import { usePrompt } from "./usePrompt";

const setup = (shouldPrompt?: BlockerFunction) => {
  const Component: React.FC = () => {
    const [promptValue, setPromptValue] = useState(false);

    usePrompt("Prompt message", promptValue, shouldPrompt);

    return (
      <>
        <button onClick={() => setPromptValue(true)}>Click</button>
        <Link to="/page">
          <span>Link</span>
        </Link>
        <Link to="/?search=text">
          <span>Same page link</span>
        </Link>
        <SearchText />
      </>
    );
  };
  const component = (
    <TestMemoryRouter initialEntries={["/"]}>
      <Routes>
        <Route path="/" element={<Component />} />
        <Route
          path="/page"
          element={
            <div>
              <span>new page</span>
              <Link to="/">
                <span>Home</span>
              </Link>
            </div>
          }
        />
      </Routes>
    </TestMemoryRouter>
  );

  return component;
};

const SearchText: React.FC = () => <span>{useLocation().search}</span>;

const isPathnameChange: BlockerFunction = ({ currentLocation, nextLocation }) =>
  currentLocation.pathname !== nextLocation.pathname;

afterEach(() => {
  vi.unstubAllGlobals();
});

test("GIVEN usePrompt WHEN hook's parameter is equal true and user cancel alert window THEN page doesn't change", async () => {
  // prompt window isn't reachable through testing library, so I had to mock user input
  const prompt = vi.fn(() => false);
  vi.stubGlobal("confirm", prompt);

  render(setup());
  const button = screen.getByText("Click");

  await userEvent.click(button);

  const link = screen.getByText("Link");

  await userEvent.click(link);

  expect(prompt).toHaveBeenCalledTimes(1);
  expect(screen.getByText("Click")).toBeInTheDocument(); // Still on the same page
});

test("GIVEN usePrompt WHEN hook's parameter is equal false THEN page is changed", async () => {
  const prompt = vi.fn();
  vi.stubGlobal("confirm", prompt);

  render(setup());

  const link = screen.getByText("Link");

  await userEvent.click(link);

  expect(prompt).toHaveBeenCalledTimes(0);
  expect(screen.getByText("new page")).toBeInTheDocument();
});

test("GIVEN usePrompt WHEN hook's parameter is equal true and user confirm alert window THEN page is changed", async () => {
  const prompt = vi.fn(() => true);
  vi.stubGlobal("confirm", prompt);

  render(setup());

  const button = screen.getByText("Click");

  await userEvent.click(button);

  const link = screen.getByText("Link");

  await userEvent.click(link);

  expect(prompt).toHaveBeenCalledTimes(1);
  expect(screen.getByText("new page")).toBeInTheDocument();
});

test("GIVEN usePrompt with shouldPrompt WHEN only the search changes THEN it navigates without a prompt", async () => {
  const prompt = vi.fn(() => false);
  vi.stubGlobal("confirm", prompt);

  render(setup(isPathnameChange));

  await userEvent.click(screen.getByText("Click"));
  await userEvent.click(screen.getByText("Same page link"));

  expect(prompt).not.toHaveBeenCalled();
  expect(screen.getByText("?search=text")).toBeInTheDocument();

  await userEvent.click(screen.getByText("Link"));

  expect(prompt).toHaveBeenCalledTimes(1);
  expect(screen.getByText("Click")).toBeInTheDocument();
});
