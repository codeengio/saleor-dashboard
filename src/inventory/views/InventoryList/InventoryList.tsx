import { useAnalytics } from "@dashboard/components/ProductAnalytics/useAnalytics";
import useListSettings from "@dashboard/hooks/useListSettings";
import useNavigator from "@dashboard/hooks/useNavigator";
import { usePaginationReset } from "@dashboard/hooks/usePaginationReset";
import { PaginatorContext } from "@dashboard/hooks/usePaginator";
import { InventoryListPage } from "@dashboard/inventory/components/InventoryListPage/InventoryListPage";
import { useInventoryStocks } from "@dashboard/inventory/hooks/useInventoryStocks";
import { useInventoryWarehouses } from "@dashboard/inventory/hooks/useInventoryWarehouses";
import { inventoryListUrl, type InventoryListUrlQueryParams } from "@dashboard/inventory/urls";
import { getById } from "@dashboard/misc";
import { ListViews } from "@dashboard/types";
import { type ReactNode, useEffect } from "react";

interface InventoryListProps {
  params: InventoryListUrlQueryParams;
}

export const InventoryList = ({ params }: InventoryListProps): ReactNode => {
  const navigate = useNavigator();
  const { trackEvent } = useAnalytics();
  const { settings, updateListSettings } = useListSettings(ListViews.INVENTORY_LIST);

  usePaginationReset(inventoryListUrl, params, settings.rowNumber);

  const { warehouses, isShopWithoutWarehouses, ...warehouseSearch } = useInventoryWarehouses();
  const { warehouse, stocks, unavailable, loading, paginationValues } = useInventoryStocks({
    params,
    rowNumber: settings.rowNumber,
  });
  const firstWarehouseId = warehouses[0]?.id;

  useEffect(
    function selectFirstWarehouseByDefault() {
      if (!params.warehouse && firstWarehouseId) {
        navigate(inventoryListUrl({ warehouse: firstWarehouseId }), { replace: true });
      }
    },
    [params.warehouse, firstWarehouseId],
  );

  const handleWarehouseChange = (warehouseId: string): void => {
    trackEvent("inventory_warehouse_changed");
    navigate(inventoryListUrl({ warehouse: warehouseId }));
  };

  return (
    <PaginatorContext.Provider value={paginationValues}>
      <InventoryListPage
        hasNoWarehouses={!params.warehouse && isShopWithoutWarehouses}
        picker={{
          warehouses,
          selectedWarehouse: warehouse ?? warehouses.find(getById(params.warehouse ?? "")),
          loading: warehouseSearch.loading,
          onChange: handleWarehouseChange,
          onSearchChange: warehouseSearch.search,
          onLoadMore: warehouseSearch.loadMore,
        }}
        datagrid={{
          stocks,
          loading: !stocks,
          unavailable,
          disabled: loading,
          settings,
          onUpdateListSettings: updateListSettings,
        }}
      />
    </PaginatorContext.Provider>
  );
};

InventoryList.displayName = "InventoryList";
