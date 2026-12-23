import { readonlyTextCell, thumbnailCell } from "@dashboard/components/Datagrid/customCells/cells";
import { type AvailableColumn } from "@dashboard/components/Datagrid/types";
import { inventoryMessages } from "@dashboard/inventory/messages";
import { type InventoryStock } from "@dashboard/inventory/types";
import { type GridCell, type Item, type TextCell } from "@glideapps/glide-data-grid";
import { type ThemeTokensValues } from "@saleor/macaw-ui-next";
import { type IntlShape } from "react-intl";

export const inventoryListStaticColumnsAdapter = (
  intl: IntlShape,
  emptyColumn: AvailableColumn,
): AvailableColumn[] => [
  emptyColumn,
  {
    id: "product",
    title: intl.formatMessage(inventoryMessages.product),
    width: 350,
    grow: 1,
  },
  {
    id: "sku",
    title: intl.formatMessage(inventoryMessages.sku),
    width: 200,
  },
  {
    id: "quantity",
    title: intl.formatMessage(inventoryMessages.quantity),
    width: 140,
    headerAlign: "right",
  },
  {
    id: "allocated",
    title: intl.formatMessage(inventoryMessages.allocated),
    width: 140,
    headerAlign: "right",
  },
  {
    id: "available",
    title: intl.formatMessage(inventoryMessages.available),
    width: 140,
    headerAlign: "right",
  },
];

/** Products without options usually have one variant named like the product. */
const getProductName = ({ name, product }: InventoryStock["productVariant"]): string =>
  name && name !== product.name ? `${product.name} (${name})` : product.name;

const rightAlignedCell = (value: string, textColor?: string): TextCell => ({
  ...readonlyTextCell(value, true, "normal", textColor ? { textDark: textColor } : undefined),
  contentAlign: "right",
});

const getAvailableCell = (
  { quantity, quantityAllocated, productVariant }: InventoryStock,
  intl: IntlShape,
  colors: ThemeTokensValues["colors"],
): TextCell => {
  if (!productVariant.trackInventory) {
    return rightAlignedCell(intl.formatMessage(inventoryMessages.notTracked), colors.text.default2);
  }

  const available = quantity - quantityAllocated;

  return rightAlignedCell(
    intl.formatNumber(available),
    available > 0 ? undefined : colors.text.critical1,
  );
};

export const createGetCellContent =
  ({
    stocks,
    columns,
    intl,
    colors,
  }: {
    stocks: InventoryStock[];
    columns: AvailableColumn[];
    intl: IntlShape;
    colors: ThemeTokensValues["colors"];
  }) =>
  ([column, row]: Item): GridCell => {
    const stock = stocks[row];

    if (!stock) {
      return readonlyTextCell("");
    }

    switch (columns[column]?.id) {
      case "product":
        return thumbnailCell(
          getProductName(stock.productVariant),
          stock.productVariant.product.thumbnail?.url ?? "",
          { cursor: "pointer" },
        );
      case "sku":
        return readonlyTextCell(stock.productVariant.sku || "-");
      case "quantity":
        return rightAlignedCell(intl.formatNumber(stock.quantity));
      case "allocated":
        return rightAlignedCell(intl.formatNumber(stock.quantityAllocated));
      case "available":
        return getAvailableCell(stock, intl, colors);
      default:
        return readonlyTextCell("");
    }
  };
