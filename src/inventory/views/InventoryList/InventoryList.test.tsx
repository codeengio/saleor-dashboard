import { useInventoryStocksQuery } from "@dashboard/graphql";
import { inventoryStock } from "@dashboard/inventory/fixtures";
import { inventoryListUrl, type InventoryListUrlQueryParams } from "@dashboard/inventory/urls";
import useWarehouseSearch from "@dashboard/searches/useWarehouseSearch";
import Wrapper from "@test/wrapper";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

import { InventoryList } from "./InventoryList";

const mockNavigate = jest.fn();

jest.mock("@dashboard/hooks/useNavigator", () => () => mockNavigate);
jest.mock("@dashboard/searches/useWarehouseSearch");
jest.mock("@dashboard/graphql", () => ({
  ...jest.requireActual<typeof import("@dashboard/graphql")>("@dashboard/graphql"),
  useInventoryStocksQuery: jest.fn(),
}));
jest.mock("@dashboard/components/Datagrid/Datagrid", () => ({
  Datagrid: ({ rows, emptyText }: { rows: number; emptyText: string }) => (
    <div data-test-id="inventory-datagrid">{rows ? `${rows} rows` : emptyText}</div>
  ),
}));
jest.mock("@dashboard/components/AppLayout/TopNav", () => ({ TopNav: () => null }));

const warehouses = [
  { __typename: "Warehouse", id: "warehouse-1", name: "Shop" },
  { __typename: "Warehouse", id: "warehouse-2", name: "Storage" },
];

const mockWarehouses = (nodes: typeof warehouses): void => {
  (useWarehouseSearch as jest.Mock).mockReturnValue({
    query: "",
    search: jest.fn(),
    loadMore: jest.fn(),
    result: { loading: false, data: { search: { edges: nodes.map(node => ({ node })) } } },
  });
};

const mockStocks = (result: { loading: boolean; data?: unknown }): void => {
  (useInventoryStocksQuery as jest.Mock).mockReturnValue(result);
};

const renderView = (params: InventoryListUrlQueryParams): ReturnType<typeof render> =>
  render(
    <Wrapper>
      <MemoryRouter>
        <InventoryList params={params} />
      </MemoryRouter>
    </Wrapper>,
  );

describe("InventoryList", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    localStorage.clear();
  });

  it("selects the first warehouse when the URL has none", () => {
    // Arrange
    mockWarehouses(warehouses);
    mockStocks({ loading: false });

    // Act
    renderView({});

    // Assert
    expect(mockNavigate).toHaveBeenLastCalledWith(inventoryListUrl({ warehouse: "warehouse-1" }), {
      replace: true,
    });
    expect(useInventoryStocksQuery).toHaveBeenLastCalledWith(
      expect.objectContaining({ skip: true }),
    );
  });

  it("lists the stock of the warehouse from the URL", () => {
    // Arrange
    mockWarehouses(warehouses);
    mockStocks({
      loading: false,
      data: {
        warehouse: {
          ...warehouses[1],
          stocks: {
            edges: [{ node: inventoryStock }],
            pageInfo: { hasNextPage: false, hasPreviousPage: false },
          },
        },
      },
    });

    // Act
    renderView({ warehouse: "warehouse-2" });

    // Assert
    expect(useInventoryStocksQuery).toHaveBeenLastCalledWith(
      expect.objectContaining({
        skip: false,
        variables: { first: 20, warehouseId: "warehouse-2" },
      }),
    );
    expect(screen.getByRole("combobox")).toHaveValue("Storage");
    expect(screen.getByText("1 rows")).toBeInTheDocument();
  });

  it("explains when the warehouse from the URL does not exist", () => {
    // Arrange
    mockWarehouses(warehouses);
    mockStocks({ loading: false, data: { warehouse: null } });

    // Act
    renderView({ warehouse: "deleted" });

    // Assert
    expect(screen.getByText(/Couldn't load stock for this warehouse/)).toBeInTheDocument();
  });

  it("links to warehouses when the shop has none", () => {
    // Arrange
    mockWarehouses([]);
    mockStocks({ loading: false });

    // Act
    renderView({});

    // Assert
    expect(screen.getByTestId("inventory-no-warehouses")).toBeInTheDocument();
    expect(screen.queryByTestId("inventory-datagrid")).not.toBeInTheDocument();
  });
});
