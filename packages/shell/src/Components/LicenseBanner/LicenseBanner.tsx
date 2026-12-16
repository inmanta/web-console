import React, { useContext } from "react";
import { Banner, Flex } from "@patternfly/react-core";
import { words } from "@inmanta/web-console-core";
import { DependencyContext } from "@inmanta/web-console-core/Dependency";

/**
 * @returns A banner when the license expired or the certificate expires within 15 days, else null.
 */
export const LicenseBanner: React.FC = () => {
  const { orchestratorProvider } = useContext(DependencyContext);
  const status = orchestratorProvider.getLicenseInformation();
  const expirationMessage = getExpirationMessage(
    status?.entitlement_valid_until,
    status?.cert_valid_until
  );

  return expirationMessage ? (
    <Banner isSticky color="red" aria-label="licenceExpired">
      <Flex justifyContent={{ default: "justifyContentCenter" }}>{expirationMessage}</Flex>
    </Banner>
  ) : null;
};

/**
 * Returns the number of days from today until validUntilDate, negative once it has expired.
 */
const checkExpiration = (validUntilDate: string) => {
  const today = new Date();
  const validityDate = new Date(validUntilDate);

  const timeDifference = validityDate.getTime() - today.getTime();

  return Math.round(timeDifference / 86400000);
};

/**
 * Returns the banner message when the certificate has expired or expires within 15 days, or the
 * entitlement has expired; otherwise null.
 */
const getExpirationMessage = (entitlementDate, certificateDate) => {
  if (!entitlementDate || !certificateDate) {
    return null;
  }

  const diffTimeCertificate = checkExpiration(certificateDate);
  const diffTimeEntitlement = checkExpiration(entitlementDate);

  if (diffTimeCertificate < 0) {
    return words("banner.license.expired")(Math.abs(diffTimeCertificate));
  }

  if (diffTimeCertificate < 15) {
    return words("banner.certificate.will.expire")(Math.abs(diffTimeCertificate));
  } else if (diffTimeEntitlement < 0) {
    return words("banner.license.expired")(Math.abs(diffTimeEntitlement));
  }

  return null;
};
