import { type FilterContainer } from "@dashboard/components/ConditionalFilter/FilterElement/FilterElement";
import { useInventoryStocksQuery, type WarehouseFragment } from "@dashboard/graphql";
import usePaginator, {
  createPaginationState,
  type PageInfo,
  type PaginationState,
  type PaginatorContextValues,
} from "@dashboard/hooks/usePaginator";
import { createInventoryFilter, type StockPredicate } from "@dashboard/inventory/filters";
import { paginateItems } from "@dashboard/inventory/pagination";
import { type InventoryStock } from "@dashboard/inventory/types";
import { type InventoryListUrlQueryParams } from "@dashboard/inventory/urls";
import { mapEdgesToItems } from "@dashboard/utils/maps";
import { useMemo } from "react";

import { useAllInventoryStocks } from "./useAllInventoryStocks";

interface InventoryStocksPage {
  warehouse: WarehouseFragment | undefined;
  /** Undefined until the selected warehouse has loaded. */
  stocks: InventoryStock[] | undefined;
  /** The warehouse does not exist or its stock failed to load. */
  unavailable: boolean;
  loading: boolean;
}

interface InventoryStocks extends InventoryStocksPage {
  filtered: boolean;
  paginationValues: PaginatorContextValues;
}

type PageWithInfo = InventoryStocksPage & { pageInfo: PageInfo | undefined };

const useStocksPage = (
  warehouseId: string | undefined,
  paginationState: PaginationState,
  skip: boolean,
): PageWithInfo => {
  const isSkipped = skip || !warehouseId;
  const { data, loading } = useInventoryStocksQuery({
    displayLoader: true,
    skip: isSkipped,
    variables: { ...paginationState, warehouseId: warehouseId ?? "" },
  });
  const connection = data?.warehouse?.stocks;
  const isPending = isSkipped || (loading && !data);

  return {
    warehouse: data?.warehouse ?? undefined,
    stocks: isPending ? undefined : (mapEdgesToItems(connection) ?? []),
    unavailable: !isPending && !connection,
    loading,
    pageInfo: connection?.pageInfo,
  };
};

const useFilteredStocksPage = (
  warehouseId: string | undefined,
  paginationState: PaginationState,
  matchesFilters: StockPredicate | null,
): PageWithInfo => {
  const all = useAllInventoryStocks({ warehouseId, skip: !matchesFilters });
  const page = useMemo(
    () =>
      all && matchesFilters
        ? paginateItems(all.stocks.filter(matchesFilters), paginationState)
        : undefined,
    [all, matchesFilters, paginationState],
  );

  return {
    warehouse: all?.warehouse,
    stocks: page?.items,
    unavailable: all?.unavailable ?? false,
    loading: !all,
    pageInfo: page?.pageInfo,
  };
};

/**
 * Without filters the API returns one page at a time. It can't filter the stock of a warehouse,
 * so with filters all of it is loaded, then filtered and paged here.
 */
export const useInventoryStocks = ({
  params,
  filterContainer,
  rowNumber,
}: {
  params: InventoryListUrlQueryParams;
  filterContainer: FilterContainer;
  rowNumber: number;
}): InventoryStocks => {
  const paginationState = useMemo(
    () => createPaginationState(rowNumber, params),
    [rowNumber, params],
  );
  const matchesFilters = useMemo(() => createInventoryFilter(filterContainer), [filterContainer]);
  const filtered = matchesFilters !== null;
  // The filter provider reads the URL after the first render. Filters have numeric keys there.
  const areFiltersPending = "0" in params && filterContainer.length === 0;

  const stocksPage = useStocksPage(
    params.warehouse,
    paginationState,
    filtered || areFiltersPending,
  );
  const filteredPage = useFilteredStocksPage(params.warehouse, paginationState, matchesFilters);
  const { pageInfo, ...page } = filtered ? filteredPage : stocksPage;
  const paginationValues = usePaginator({ pageInfo, paginationState, queryString: params });

  return { ...page, filtered, paginationValues };
};
