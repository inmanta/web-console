import React from "react";
import { UseQueryResult } from "@tanstack/react-query";
import { words } from "@inmanta/web-console-core";
import { CustomError } from "@inmanta/web-console-core/Queries/Helpers";
import { Description } from "@inmanta/web-console-ui/Components/Description";
import { ErrorView } from "@inmanta/web-console-ui/Components/ErrorView";
import { LoadingView } from "@inmanta/web-console-ui/Components/LoadingView";
import { PageContainer } from "@inmanta/web-console-ui/Components/PageContainer";

interface Props {
  pageTitle: string;
  ariaLabel: string;
  header?: string;
  queries: UseQueryResult<unknown, CustomError>[];
  children?: React.ReactNode;
}

/**
 * The page around a form: the failed state when a query failed, the form once every query
 * succeeded, the loading state until then.
 *
 * @props {Props} props - The properties of the frame.
 * @prop {string} props.pageTitle - The title of the page.
 * @prop {string} props.ariaLabel - The prefix of the aria labels of the loading, failed and success states.
 * @prop {string} [props.header] - The description shown above the state.
 * @prop {UseQueryResult[]} props.queries - The queries the form needs.
 * @prop {React.ReactNode} [props.children] - The form, shown once every query succeeded.
 * @returns {React.FC<Props>} The page with the state of the queries.
 */
export const FormPageFrame: React.FC<Props> = ({
  pageTitle,
  ariaLabel,
  header,
  queries,
  children,
}) => {
  const failedQuery = queries.find((query) => query.isError);

  return (
    <PageContainer pageTitle={pageTitle}>
      {header && <Description withSpace>{header}</Description>}
      {failedQuery ? (
        <ErrorView
          message={failedQuery.error?.message || words("error.unknown")}
          ariaLabel={`${ariaLabel}-Failed`}
          retry={failedQuery.refetch}
        />
      ) : queries.every((query) => query.isSuccess) ? (
        <div aria-label={`${ariaLabel}-Success`}>{children}</div>
      ) : (
        <LoadingView ariaLabel={`${ariaLabel}-Loading`} />
      )}
    </PageContainer>
  );
};
