export interface BaseUrlManager {
  /**
   * @returns pathname (includes anchor, excludes origin)
   */
  getBasePathname(): string;

  /**
   * @returns url (includes origin and pathname, excludes anchor)
   */
  getBaseUrl(): string;
}
