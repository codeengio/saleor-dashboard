import { type ApolloClient, useApolloClient } from "@apollo/client";
import {
  InventoryStocksDocument,
  type InventoryStocksQuery,
  type InventoryStocksQueryVariables,
  type WarehouseFragment,
} from "@dashboard/graphql";
import { type InventoryStock } from "@dashboard/inventory/types";
import { mapEdgesToItems } from "@dashboard/utils/maps";
import { useEffect, useState } from "react";

/** The most the API returns at once. */
const BATCH_SIZE = 100;

interface AllInventoryStocks {
  warehouseId: string;
  warehouse: WarehouseFragment | undefined;
  stocks: InventoryStock[];
  unavailable: boolean;
}

const fetchAllStocks = async (
  client: ApolloClient<object>,
  warehouseId: string,
  isCancelled: () => boolean,
): Promise<AllInventoryStocks> => {
  const stocks: InventoryStock[] = [];
  let warehouse: WarehouseFragment | undefined;
  let after: string | null | undefined;

  do {
    const { data } = await client.query<InventoryStocksQuery, InventoryStocksQueryVariables>({
      query: InventoryStocksDocument,
      variables: { warehouseId, first: BATCH_SIZE, ...(after ? { after } : {}) },
      fetchPolicy: "network-only",
    });
    const connection = data.warehouse?.stocks;

    if (!data.warehouse || !connection) {
      return { warehouseId, warehouse: undefined, stocks: [], unavailable: true };
    }

    warehouse = data.warehouse;
    stocks.push(...(mapEdgesToItems(connection) ?? []));
    after = connection.pageInfo.hasNextPage ? connection.pageInfo.endCursor : null;
  } while (after && !isCancelled());

  return { warehouseId, warehouse, stocks, unavailable: false };
};

/**
 * Loads the complete stock of a warehouse. The API can't filter it, so filters need every row.
 * Undefined until everything has loaded.
 */
export const useAllInventoryStocks = ({
  warehouseId,
  skip,
}: {
  warehouseId: string | undefined;
  skip: boolean;
}): AllInventoryStocks | undefined => {
  const client = useApolloClient();
  const [result, setResult] = useState<AllInventoryStocks>();

  useEffect(
    function loadAllStocks() {
      if (skip || !warehouseId) {
        return;
      }

      let cancelled = false;
      const isCancelled = (): boolean => cancelled;
      const showResult = (loaded: AllInventoryStocks): void => {
        if (!cancelled) {
          setResult(loaded);
        }
      };

      fetchAllStocks(client, warehouseId, isCancelled)
        .then(showResult)
        .catch(() =>
          showResult({ warehouseId, warehouse: undefined, stocks: [], unavailable: true }),
        );

      return () => {
        cancelled = true;
      };
    },
    [client, warehouseId, skip],
  );

  return !skip && result?.warehouseId === warehouseId ? result : undefined;
};
