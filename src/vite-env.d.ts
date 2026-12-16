/// <reference types="vite/client" />
/// <reference types="vitest/globals" />
/// <reference types="@testing-library/jest-dom" />

declare global {
  // Global constants defined in vite.shared.ts
  const COMMITHASH: string;
  const APP_VERSION: string;

  const vi: (typeof import("vitest"))["vi"];
}

export {};
