import { type InventoryStock } from "./types";

export const inventoryStock: InventoryStock = {
  __typename: "Stock",
  id: "U3RvY2s6MQ==",
  quantity: 290,
  quantityAllocated: 2,
  productVariant: {
    __typename: "ProductVariant",
    id: "UHJvZHVjdFZhcmlhbnQ6MQ==",
    name: "9 mm",
    sku: "LASH-9",
    trackInventory: true,
    product: {
      __typename: "Product",
      id: "UHJvZHVjdDox",
      name: "Eye lashes",
      thumbnail: null,
    },
  },
};

export const soldOutInventoryStock: InventoryStock = {
  ...inventoryStock,
  id: "U3RvY2s6Mg==",
  quantity: 3,
  quantityAllocated: 3,
  productVariant: {
    ...inventoryStock.productVariant,
    id: "UHJvZHVjdFZhcmlhbnQ6Mg==",
    name: "Lip balm",
    sku: null,
    product: { ...inventoryStock.productVariant.product, id: "UHJvZHVjdDoy", name: "Lip balm" },
  },
};

export const untrackedInventoryStock: InventoryStock = {
  ...inventoryStock,
  id: "U3RvY2s6Mw==",
  quantity: 0,
  quantityAllocated: 0,
  productVariant: {
    ...inventoryStock.productVariant,
    id: "UHJvZHVjdFZhcmlhbnQ6Mw==",
    name: "Gift wrapping",
    sku: "WRAP",
    trackInventory: false,
    product: {
      ...inventoryStock.productVariant.product,
      id: "UHJvZHVjdDoz",
      name: "Gift wrapping",
    },
  },
};
