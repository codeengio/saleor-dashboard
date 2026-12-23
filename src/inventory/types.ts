import { type InventoryStocksQuery } from "@dashboard/graphql";

export type InventoryStock = NonNullable<
  NonNullable<InventoryStocksQuery["warehouse"]>["stocks"]
>["edges"][number]["node"];
