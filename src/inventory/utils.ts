import { type InventoryStock } from "./types";

/** Products without options usually have one variant named like the product. */
export const getProductName = ({ name, product }: InventoryStock["productVariant"]): string =>
  name && name !== product.name ? `${product.name} (${name})` : product.name;

/** Null when inventory is not tracked, because such a variant never runs out. */
export const getAvailableQuantity = ({
  quantity,
  quantityAllocated,
  productVariant,
}: InventoryStock): number | null =>
  productVariant.trackInventory ? quantity - quantityAllocated : null;
