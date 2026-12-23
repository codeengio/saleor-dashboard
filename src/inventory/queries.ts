import { gql } from "@apollo/client";

export const inventoryStocks = gql`
  query InventoryStocks(
    $warehouseId: ID!
    $first: Int
    $after: String
    $last: Int
    $before: String
  ) {
    warehouse(id: $warehouseId) {
      ...Warehouse
      stocks(first: $first, after: $after, last: $last, before: $before) {
        edges {
          node {
            id
            quantity
            quantityAllocated
            productVariant {
              id
              name
              sku
              trackInventory
              product {
                id
                name
                thumbnail(size: 64) {
                  url
                }
              }
            }
          }
        }
        pageInfo {
          ...PageInfo
        }
      }
    }
  }
`;
