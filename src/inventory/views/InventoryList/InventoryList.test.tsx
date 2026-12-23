import { MockedProvider } from "@apollo/client/testing";
import { ConditionalInventoryFilterProvider } from "@dashboard/components/ConditionalFilter/context/provider";
import { InventoryStocksDocument, useInventoryStocksQuery } from "@dashboard/graphql";
import { inventoryStock, soldOutInventoryStock } from "@dashboard/inventory/fixtures";
import { inventoryListUrl, type InventoryListUrlQueryParams } from "@dashboard/inventory/urls";
import useWarehouseSearch from "@dashboard/searches/useWarehouseSearch";
import Wrapper from "@test/wrapper";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { type ComponentProps } from "react";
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

const renderView = (
  params: InventoryListUrlQueryParams,
  batches: ComponentProps<typeof MockedProvider>["mocks"] = [],
): ReturnType<typeof render> => {
  const url = inventoryListUrl(params);

  return render(
    <Wrapper>
      <MockedProvider mocks={batches}>
        <MemoryRouter initialEntries={[url]}>
          <ConditionalInventoryFilterProvider locationSearch={url.split("?")[1] ?? ""}>
            <InventoryList params={params} />
          </ConditionalInventoryFilterProvider>
        </MemoryRouter>
      </MockedProvider>
    </Wrapper>,
  );
};

const getStocksBatch = (
  node: typeof inventoryStock,
  { after, endCursor }: { after?: string; endCursor?: string },
): NonNullable<ComponentProps<typeof MockedProvider>["mocks"]>[number] => ({
  request: {
    query: InventoryStocksDocument,
    variables: { warehouseId: "warehouse-1", first: 100, ...(after ? { after } : {}) },
  },
  result: {
    data: {
      warehouse: {
        ...warehouses[0],
        stocks: {
          __typename: "StockCountableConnection",
          edges: [{ __typename: "StockCountableEdge", node }],
          pageInfo: {
            __typename: "PageInfo",
            endCursor: endCursor ?? null,
            startCursor: null,
            hasNextPage: !!endCursor,
            hasPreviousPage: false,
          },
        },
      },
    },
  },
});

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

  it("filters the complete stock of the warehouse, not only the first batch", async () => {
    // Arrange
    mockWarehouses(warehouses);
    mockStocks({ loading: false });

    const params = { warehouse: "warehouse-1", 0: { "s4.stockAvailable": "0" } };

    // Act
    renderView(params, [
      getStocksBatch(inventoryStock, { endCursor: "cursor-1" }),
      getStocksBatch(soldOutInventoryStock, { after: "cursor-1" }),
    ]);

    // Assert
    expect(await screen.findByText("1 rows")).toBeInTheDocument();
    expect(useInventoryStocksQuery).not.toHaveBeenCalledWith(
      expect.objectContaining({ skip: false }),
    );
  });

  it("explains when nothing matches the filters", async () => {
    // Arrange
    mockWarehouses(warehouses);
    mockStocks({ loading: false });

    // Act
    renderView({ warehouse: "warehouse-1", ...{ 0: { "s6.stockSku": "missing" } } }, [
      getStocksBatch(inventoryStock, {}),
    ]);

    // Assert
    expect(await screen.findByText("No products match the filters")).toBeInTheDocument();
  });

  it("keeps the filters and returns to the first page when the warehouse changes", async () => {
    // Arrange
    mockWarehouses(warehouses);
    mockStocks({ loading: false });

    const filter = { 0: { "s6.stockSku": "lash" } };

    renderView({ warehouse: "warehouse-1", after: "19", ...filter }, [
      getStocksBatch(inventoryStock, {}),
    ]);

    // Act
    await userEvent.click(screen.getByRole("combobox"));
    await userEvent.click(await screen.findByText("Storage"));

    // Assert
    expect(mockNavigate).toHaveBeenLastCalledWith(
      inventoryListUrl({ warehouse: "warehouse-2", ...filter }),
    );
  });
});
