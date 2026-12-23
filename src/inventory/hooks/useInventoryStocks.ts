import { useInventoryStocksQuery, type WarehouseFragment } from "@dashboard/graphql";
import usePaginator, {
  createPaginationState,
  type PaginatorContextValues,
} from "@dashboard/hooks/usePaginator";
import { type InventoryStock } from "@dashboard/inventory/types";
import { type InventoryListUrlQueryParams } from "@dashboard/inventory/urls";
import { mapEdgesToItems } from "@dashboard/utils/maps";
import { useMemo } from "react";

interface InventoryStocks {
  warehouse: WarehouseFragment | undefined;
  /** Undefined until the selected warehouse has loaded. */
  stocks: InventoryStock[] | undefined;
  /** The warehouse does not exist or its stock failed to load. */
  unavailable: boolean;
  loading: boolean;
  paginationValues: PaginatorContextValues;
}

export const useInventoryStocks = ({
  params,
  rowNumber,
}: {
  params: InventoryListUrlQueryParams;
  rowNumber: number;
}): InventoryStocks => {
  const paginationState = useMemo(
    () => createPaginationState(rowNumber, params),
    [rowNumber, params],
  );
  const { data, loading } = useInventoryStocksQuery({
    displayLoader: true,
    skip: !params.warehouse,
    variables: { ...paginationState, warehouseId: params.warehouse ?? "" },
  });
  const connection = data?.warehouse?.stocks;
  const paginationValues = usePaginator({
    pageInfo: connection?.pageInfo,
    paginationState,
    queryString: params,
  });
  const isPending = !params.warehouse || (loading && !data);

  return {
    warehouse: data?.warehouse ?? undefined,
    stocks: isPending ? undefined : (mapEdgesToItems(connection) ?? []),
    unavailable: !isPending && !connection,
    loading,
    paginationValues,
  };
};
