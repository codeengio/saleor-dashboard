import {
  ExpressionFilterPanel,
  ExpressionFilters,
} from "@dashboard/components/AppLayout/ListFilters/components/ExpressionFilters";
import { TopNav } from "@dashboard/components/AppLayout/TopNav";
import { DashboardCard } from "@dashboard/components/Card";
import { ListPageLayout } from "@dashboard/components/Layouts/List/Root";
import { MicrocopyLink } from "@dashboard/components/MicrocopyLink";
import { sectionNames } from "@dashboard/intl";
import { InventoryListDatagrid } from "@dashboard/inventory/components/InventoryListDatagrid/InventoryListDatagrid";
import { WarehousePicker } from "@dashboard/inventory/components/WarehousePicker/WarehousePicker";
import { inventoryMessages } from "@dashboard/inventory/messages";
import { warehouseListUrl } from "@dashboard/warehouses/urls";
import { Box, Text } from "@saleor/macaw-ui-next";
import { type ComponentProps, type ReactNode } from "react";
import { FormattedMessage, useIntl } from "react-intl";

interface InventoryListPageProps {
  picker: ComponentProps<typeof WarehousePicker>;
  datagrid: ComponentProps<typeof InventoryListDatagrid>;
  /** The shop has no warehouses, so there is nothing to pick or list. */
  hasNoWarehouses: boolean;
}

export const InventoryListPage = ({
  picker,
  datagrid,
  hasNoWarehouses,
}: InventoryListPageProps): ReactNode => {
  const intl = useIntl();

  return (
    <ListPageLayout>
      <TopNav withoutBorder title={intl.formatMessage(sectionNames.inventory)} />
      <DashboardCard>
        {hasNoWarehouses ? (
          <Box paddingX={6}>
            <Text color="default2" data-test-id="inventory-no-warehouses">
              <FormattedMessage
                {...inventoryMessages.noWarehouses}
                values={{
                  link: (
                    <MicrocopyLink to={warehouseListUrl()}>
                      <FormattedMessage {...sectionNames.warehouses} />
                    </MicrocopyLink>
                  ),
                }}
              />
            </Text>
          </Box>
        ) : (
          <>
            <Box display="flex" flexDirection="column" gap={3} paddingX={6} paddingBottom={2}>
              <Box display="flex" alignItems="center" gap={4}>
                <ExpressionFilters />
                <WarehousePicker {...picker} />
              </Box>
              <ExpressionFilterPanel />
            </Box>
            <InventoryListDatagrid {...datagrid} />
          </>
        )}
      </DashboardCard>
    </ListPageLayout>
  );
};

InventoryListPage.displayName = "InventoryListPage";
