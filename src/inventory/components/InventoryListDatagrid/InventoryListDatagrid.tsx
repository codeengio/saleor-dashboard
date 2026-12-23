import { ColumnPicker } from "@dashboard/components/Datagrid/ColumnPicker/ColumnPicker";
import { useColumns } from "@dashboard/components/Datagrid/ColumnPicker/useColumns";
import { Datagrid } from "@dashboard/components/Datagrid/Datagrid";
import {
  DatagridChangeStateContext,
  useDatagridChangeState,
} from "@dashboard/components/Datagrid/hooks/useDatagridChange";
import { useEmptyColumn } from "@dashboard/components/Datagrid/hooks/useEmptyColumn";
import { DatagridPagination } from "@dashboard/components/TablePagination/DatagridPagination";
import { getPrevLocationState } from "@dashboard/hooks/useBackLinkWithState";
import useNavigator from "@dashboard/hooks/useNavigator";
import { inventoryMessages } from "@dashboard/inventory/messages";
import { type InventoryStock } from "@dashboard/inventory/types";
import { productVariantEditUrl } from "@dashboard/products/urls";
import { type ListProps } from "@dashboard/types";
import { type Item } from "@glideapps/glide-data-grid";
import { useTheme } from "@saleor/macaw-ui-next";
import { type ReactNode, useCallback, useMemo } from "react";
import { useIntl } from "react-intl";
import { useLocation } from "react-router";

import { createGetCellContent, inventoryListStaticColumnsAdapter } from "./datagrid";

interface InventoryListDatagridProps extends Pick<
  ListProps,
  "disabled" | "settings" | "onUpdateListSettings"
> {
  stocks: InventoryStock[] | undefined;
  loading: boolean;
  /** The warehouse does not exist or its stock failed to load. */
  unavailable?: boolean;
  /** Filters are applied, so an empty table means that nothing matches them. */
  filtered?: boolean;
}

const noStocks: InventoryStock[] = [];

export const InventoryListDatagrid = ({
  stocks = noStocks,
  unavailable = false,
  filtered = false,
  disabled,
  settings,
  onUpdateListSettings,
  loading,
}: InventoryListDatagridProps): ReactNode => {
  const intl = useIntl();
  const { themeValues } = useTheme();
  const navigate = useNavigator();
  const location = useLocation();
  const datagrid = useDatagridChangeState();
  const emptyColumn = useEmptyColumn();
  const inventoryListStaticColumns = useMemo(
    () => inventoryListStaticColumnsAdapter(intl, emptyColumn),
    [intl, emptyColumn],
  );
  const handleColumnChange = useCallback(
    (picked: string[]) => onUpdateListSettings?.("columns", picked.filter(Boolean)),
    [onUpdateListSettings],
  );
  const { handlers, visibleColumns, staticColumns, selectedColumns, recentlyAddedColumn } =
    useColumns({
      gridName: "inventory_list",
      staticColumns: inventoryListStaticColumns,
      selectedColumns: settings?.columns ?? [],
      onSave: handleColumnChange,
    });
  const getCellContent = useMemo(
    () =>
      createGetCellContent({
        stocks,
        columns: visibleColumns,
        intl,
        colors: themeValues.colors,
      }),
    [stocks, visibleColumns, intl, themeValues],
  );
  const getRowUrl = useCallback(
    ([, row]: Item): string => {
      const stock = stocks[row];

      return stock ? productVariantEditUrl(stock.productVariant.id) : "";
    },
    [stocks],
  );
  const handleRowClick = useCallback(
    (item: Item): void => {
      const url = getRowUrl(item);

      if (url) {
        navigate(url, { state: getPrevLocationState(location) });
      }
    },
    [getRowUrl, navigate, location],
  );

  const noRowsMessage = filtered ? inventoryMessages.noMatches : inventoryMessages.noStock;
  const emptyMessage = unavailable ? inventoryMessages.warehouseUnavailable : noRowsMessage;

  return (
    <DatagridChangeStateContext.Provider value={datagrid}>
      <Datagrid
        readonly
        loading={loading}
        rowMarkers="none"
        columnSelect="single"
        hasRowHover
        onColumnMoved={handlers.onMove}
        onColumnResize={handlers.onResize}
        verticalBorder={false}
        rows={stocks.length}
        availableColumns={visibleColumns}
        emptyText={intl.formatMessage(emptyMessage)}
        getCellContent={getCellContent}
        getCellError={() => false}
        selectionActions={() => null}
        menuItems={() => []}
        onRowClick={handleRowClick}
        rowAnchor={getRowUrl}
        recentlyAddedColumn={recentlyAddedColumn}
        renderColumnPicker={() => (
          <ColumnPicker
            staticColumns={staticColumns}
            selectedColumns={selectedColumns}
            onToggle={handlers.onToggle}
          />
        )}
        navigatorOpts={{ state: getPrevLocationState(location) }}
      />
      <DatagridPagination
        component="div"
        settings={settings}
        disabled={disabled}
        onUpdateListSettings={onUpdateListSettings}
      />
    </DatagridChangeStateContext.Provider>
  );
};

InventoryListDatagrid.displayName = "InventoryListDatagrid";
