import { createContext } from "react";
import { PageSize, ParsedNumber } from "@inmanta/web-console-core";
import {
  CurrentPage,
  initialCurrentPage,
} from "@inmanta/web-console-core/Common/UrlState/useUrlStateWithCurrentPage";
import { FilterWithDefaultHandling } from "@inmanta/web-console-core/Domain/desiredStateFilter";
import { CompareSelection } from "./utils";

interface GetDesiredStatesProvider {
  filter: FilterWithDefaultHandling;
  pageSize: PageSize.Type;
  currentPage: CurrentPage;
  compareSelection: CompareSelection;
  setCompareSelection(selection: CompareSelection): void;
  setDeleteModal: (version: ParsedNumber, modalState: boolean) => void;
}

export const GetDesiredStatesContext = createContext<GetDesiredStatesProvider>({
  filter: {},
  pageSize: PageSize.initial,
  currentPage: initialCurrentPage,
  compareSelection: undefined,
  setCompareSelection: () => undefined,
  setDeleteModal: () => undefined,
});
