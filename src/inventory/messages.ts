import { defineMessages } from "react-intl";

export const inventoryMessages = defineMessages({
  warehousePickerLabel: {
    id: "Ay/Gml",
    defaultMessage: "Warehouse",
    description: "inventory page, label of the warehouse picker",
  },
  product: {
    id: "m5/muw",
    defaultMessage: "Product",
    description: "inventory table, column header",
  },
  sku: {
    id: "VUigK+",
    defaultMessage: "SKU",
    description: "inventory table, column header",
  },
  quantity: {
    id: "gNd2t5",
    defaultMessage: "Quantity",
    description: "inventory table, column header, all items held in the warehouse",
  },
  allocated: {
    id: "aghZou",
    defaultMessage: "Allocated",
    description: "inventory table, column header, items reserved for unfulfilled orders",
  },
  available: {
    id: "8aBC+S",
    defaultMessage: "Available",
    description: "inventory table, column header, quantity minus allocated",
  },
  notTracked: {
    id: "BMJ0mO",
    defaultMessage: "Not tracked",
    description: "inventory table, shown instead of available when inventory tracking is off",
  },
  noStock: {
    id: "S5UMIK",
    defaultMessage: "No products are stocked in this warehouse",
    description: "inventory table, empty state",
  },
  noMatches: {
    id: "n4X8lk",
    defaultMessage: "No products match the filters",
    description: "inventory table, empty state when filters are applied",
  },
  warehouseUnavailable: {
    id: "jdZ4Bi",
    defaultMessage:
      "Couldn't load stock for this warehouse. Select another warehouse or try again.",
    description: "inventory table, shown when the warehouse does not exist or failed to load",
  },
  noWarehouses: {
    id: "UFzTSR",
    defaultMessage: "There are no warehouses yet. Create one in {link}.",
    description: "inventory page, shown when the shop has no warehouses",
  },
});
