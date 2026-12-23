import { type FilterContainer } from "@dashboard/components/ConditionalFilter/FilterElement/FilterElement";
import { TokenArray } from "@dashboard/components/ConditionalFilter/ValueProvider/TokenArray";
import { prepareStructure } from "@dashboard/components/ConditionalFilter/ValueProvider/utils";
import { stringify } from "qs";

import { createInventoryFilter } from "./filters";
import { inventoryStock, soldOutInventoryStock, untrackedInventoryStock } from "./fixtures";

const stocks = [inventoryStock, soldOutInventoryStock, untrackedInventoryStock];

// Keys as stored in the URL: the number is the condition (0 is, 3 between, 4 lower, 5 greater, 6 contains).
const fromUrl = (...filters: Array<Record<string, string | string[]>>): FilterContainer =>
  new TokenArray(
    stringify(filters.flatMap((filter, index) => (index ? ["AND", filter] : [filter]))),
  ).asFilterValueFromEmpty();

const getMatchingNames = (container: FilterContainer): string[] | null => {
  const matches = createInventoryFilter(container);

  return matches && stocks.filter(matches).map(stock => stock.productVariant.product.name);
};

describe("createInventoryFilter", () => {
  it.each([
    ["product contains, ignoring case", { "s6.stockProduct": " LASH " }, ["Eye lashes"]],
    ["product contains the variant name", { "s6.stockProduct": "9 mm" }, ["Eye lashes"]],
    ["product is", { "s0.stockProduct": "eye lashes" }, ["Eye lashes"]],
    ["product is, not only a part", { "s0.stockProduct": "eye" }, []],
    ["SKU contains", { "s6.stockSku": "lash" }, ["Eye lashes"]],
    ["SKU is", { "s0.stockSku": "wrap" }, ["Gift wrapping"]],
    ["quantity is zero", { "s0.stockQuantity": "0" }, ["Gift wrapping"]],
    ["quantity greater, inclusive", { "s5.stockQuantity": "290" }, ["Eye lashes"]],
    ["quantity between", { "s3.stockQuantity": ["1", "10"] }, ["Lip balm"]],
    [
      "quantity between without an end",
      { "s3.stockQuantity": ["3", ""] },
      ["Eye lashes", "Lip balm"],
    ],
    [
      "quantity between without a start",
      { "s3.stockQuantity": ["", "3"] },
      ["Lip balm", "Gift wrapping"],
    ],
    ["allocated is", { "s0.stockAllocated": "2" }, ["Eye lashes"]],
    ["available lower, without untracked products", { "s4.stockAvailable": "0" }, ["Lip balm"]],
  ])("filters by %s", (_, filter, expected) => {
    // Arrange & Act
    const names = getMatchingNames(fromUrl(filter as Record<string, string | string[]>));

    // Assert
    expect(names).toEqual(expected);
  });

  it("requires every filter to match", () => {
    // Arrange
    const container = fromUrl({ "s6.stockProduct": "l" }, { "s4.stockQuantity": "5" });

    // Act
    const names = getMatchingNames(container);

    // Assert
    expect(names).toEqual(["Lip balm"]);
  });

  it.each([
    ["no filters", []],
    ["an empty text", [{ "s6.stockSku": " " }]],
    ["an empty range", [{ "s3.stockQuantity": ["", ""] }]],
  ])("does not filter with %s", (_, filters) => {
    // Arrange & Act
    const matches = createInventoryFilter(
      fromUrl(...(filters as Array<Record<string, string | string[]>>)),
    );

    // Assert
    expect(matches).toBeNull();
  });

  it("keeps the condition and value when filters are saved to the URL again", () => {
    // Arrange
    const filters: Array<Record<string, string | string[]>> = [
      { "s6.stockProduct": "lash" },
      { "s3.stockAvailable": ["1", "300"] },
    ];

    // Act
    const structure = prepareStructure(fromUrl(...filters));

    // Assert
    expect(structure).toEqual([filters[0], "AND", filters[1]]);
  });
});
