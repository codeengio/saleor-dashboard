import {
  inventoryStock,
  soldOutInventoryStock,
  untrackedInventoryStock,
} from "@dashboard/inventory/fixtures";
import { type InventoryStock } from "@dashboard/inventory/types";
import { type ThemeTokensValues } from "@saleor/macaw-ui-next";
import { renderHook } from "@testing-library/react";
import { useIntl } from "react-intl";

import { createGetCellContent, inventoryListStaticColumnsAdapter } from "./datagrid";

const colors = {
  text: { default2: "grey", critical1: "red" },
} as ThemeTokensValues["colors"];

const getRow = (stock: InventoryStock): ReturnType<ReturnType<typeof createGetCellContent>>[] => {
  const intl = renderHook(() => useIntl()).result.current;
  const columns = inventoryListStaticColumnsAdapter(intl, { id: "empty", title: "", width: 20 });
  const getCellContent = createGetCellContent({
    stocks: [stock],
    columns,
    intl: { ...intl, formatNumber: value => String(value) },
    colors,
  });

  return columns.map((_, column) => getCellContent([column, 0])).slice(1);
};

describe("Inventory datagrid", () => {
  it("shows available stock as quantity minus allocated", () => {
    // Arrange & Act
    const [product, ...cells] = getRow(inventoryStock);

    // Assert
    expect(product).toMatchObject({ data: { name: "Eye lashes (9 mm)" } });
    expect(cells).toMatchObject([
      { data: "LASH-9" },
      { data: "290" },
      { data: "2" },
      { data: "288", themeOverride: undefined },
    ]);
  });

  it("marks sold out stock and skips a variant name equal to the product name", () => {
    // Arrange & Act
    const [product, sku, , , available] = getRow(soldOutInventoryStock);

    // Assert
    expect(product).toMatchObject({ data: { name: "Lip balm" } });
    expect(sku).toMatchObject({ data: "-" });
    expect(available).toMatchObject({ data: "0", themeOverride: { textDark: "red" } });
  });

  it("does not count available stock when inventory is not tracked", () => {
    // Arrange & Act
    const available = getRow(untrackedInventoryStock)[4];

    // Assert
    expect(available).toMatchObject({ data: "Not tracked", themeOverride: { textDark: "grey" } });
  });
});
