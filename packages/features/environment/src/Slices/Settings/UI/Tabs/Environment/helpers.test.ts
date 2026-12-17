import { words } from "@inmanta/web-console-core";
import { formatRepositoryUrlWithMaskedCredentials, getRepositoryLocation } from "./helpers";

describe("formatRepositoryUrlWithMaskedCredentials", () => {
  const maskedCredentials = words("settings.environment.repository.maskedCredentials");

  it.each`
    repositoryUrl                                                                     | maskedRepositoryUrl
    ${"https://deploy:secret@github.com/inmanta/project.git"}                         | ${`https://deploy:${maskedCredentials}@github.com/inmanta/project.git`}
    ${"https://oauth2:p@ss:w@code.inmanta.com/infra/project"}                         | ${`https://oauth2:${maskedCredentials}@code.inmanta.com/infra/project`}
    ${"https://token@github.com/inmanta/project.git"}                                 | ${`https://${maskedCredentials}@github.com/inmanta/project.git`}
    ${"ssh://git:secret@code.inmanta.com:2222/infra/project"}                         | ${`ssh://git:${maskedCredentials}@code.inmanta.com:2222/infra/project`}
    ${" https://deploy:secret@github.com/inmanta/project.git "}                       | ${`https://deploy:${maskedCredentials}@github.com/inmanta/project.git`}
    ${"https://code.inmanta.com/infra/project.git?private_token=abc&ref=main#readme"} | ${`https://code.inmanta.com/infra/project.git?private_token=${maskedCredentials}&ref=${maskedCredentials}#readme`}
    ${"https://deploy:secret@code.inmanta.com/infra/project?private_token=abc"}       | ${`https://deploy:${maskedCredentials}@code.inmanta.com/infra/project?private_token=${maskedCredentials}`}
  `("masks the credentials of $repositoryUrl", ({ repositoryUrl, maskedRepositoryUrl }) => {
    expect(formatRepositoryUrlWithMaskedCredentials(repositoryUrl)).toBe(maskedRepositoryUrl);
  });

  it.each([
    "git@code.inmanta.com:infra/project.git",
    "ssh://git@code.inmanta.com:2222/infra/project",
    "https://github.com/inmanta/project.git",
    "https://github.com/inmanta/project@v1.git",
    "/srv/repositories/project",
    "",
  ])("keeps %j as it is", (repositoryUrl) => {
    expect(formatRepositoryUrlWithMaskedCredentials(repositoryUrl)).toBe(repositoryUrl);
  });
});

describe("getRepositoryLocation", () => {
  it.each`
    repositoryUrl                                              | host                       | path
    ${"git@code.inmanta.com:inmanta-infra/project.git"}        | ${"code.inmanta.com"}      | ${"inmanta-infra/project"}
    ${"git@code.inmanta.com:/srv/repositories/project.git"}    | ${"code.inmanta.com"}      | ${"srv/repositories/project"}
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
