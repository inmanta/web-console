import { getEnvironmentInitials, getRepositoryLocation } from "./helpers";

describe("getEnvironmentInitials", () => {
  it.each`
    environmentName             | initials
    ${"product-access_project"} | ${"PA"}
    ${"dev"}                    | ${"D"}
    ${"my env  three words"}    | ${"ME"}
  `("gets $initials from $environmentName", ({ environmentName, initials }) => {
    expect(getEnvironmentInitials(environmentName)).toBe(initials);
  });
});

describe("getRepositoryLocation", () => {
  it.each`
    repositoryUrl                                              | host                       | path
    ${"git@code.inmanta.com:inmanta-infra/project.git"}        | ${"code.inmanta.com"}      | ${"inmanta-infra/project"}
    ${"https://github.com/inmanta/quickstart.git"}             | ${"github.com"}            | ${"inmanta/quickstart"}
    ${"ssh://git@code.inmanta.com:2222/inmanta-infra/project"} | ${"code.inmanta.com:2222"} | ${"inmanta-infra/project"}
  `("gets $host and $path from $repositoryUrl", ({ repositoryUrl, host, path }) => {
    expect(getRepositoryLocation(repositoryUrl)).toEqual({ host, path });
  });

  it.each(["", "/srv/repositories/project", "file:///srv/repositories/project", "https://"])(
    "returns null for %j",
    (repositoryUrl) => {
      expect(getRepositoryLocation(repositoryUrl)).toBeNull();
    }
  );
});
