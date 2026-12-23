import { type Pagination } from "@dashboard/types";
import { withQuery } from "@dashboard/utils/urls";

export const inventoryListPath = "/inventory/";

export type InventoryListUrlQueryParams = Pagination & {
  /** Id of the warehouse whose stock is listed. */
  warehouse?: string;
};

export const inventoryListUrl = (params?: InventoryListUrlQueryParams): string =>
  withQuery(inventoryListPath, params);
