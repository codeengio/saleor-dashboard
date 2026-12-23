import { DEFAULT_INITIAL_SEARCH_DATA } from "@dashboard/config";
import { type WarehouseFragment } from "@dashboard/graphql";
import useWarehouseSearch from "@dashboard/searches/useWarehouseSearch";
import { mapEdgesToItems } from "@dashboard/utils/maps";

interface InventoryWarehouses {
  warehouses: WarehouseFragment[];
  loading: boolean;
  /** The shop has no warehouses at all, as opposed to none matching the search. */
  isShopWithoutWarehouses: boolean;
  search: (query: string) => void;
  loadMore: () => void;
}

export const useInventoryWarehouses = (): InventoryWarehouses => {
  const { result, query, search, loadMore } = useWarehouseSearch({
    variables: DEFAULT_INITIAL_SEARCH_DATA,
  });
  const warehouses = mapEdgesToItems(result.data?.search);

  return {
    warehouses: warehouses ?? [],
    loading: result.loading,
    isShopWithoutWarehouses: !query && !result.loading && warehouses?.length === 0,
    search,
    loadMore,
  };
};
