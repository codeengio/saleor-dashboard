import { paginateItems } from "./pagination";

const items = ["a", "b", "c", "d", "e"];

describe("paginateItems", () => {
  it("goes through all pages forwards and back", () => {
    // Arrange
    const first = paginateItems(items, { first: 2 });

    // Act
    const second = paginateItems(items, { first: 2, after: first.pageInfo.endCursor ?? "" });
    const third = paginateItems(items, { first: 2, after: second.pageInfo.endCursor ?? "" });
    const back = paginateItems(items, { last: 2, before: third.pageInfo.startCursor ?? "" });

    // Assert
    expect([first, second, third].map(page => page.items)).toEqual([["a", "b"], ["c", "d"], ["e"]]);
    expect(first.pageInfo).toMatchObject({ hasPreviousPage: false, hasNextPage: true });
    expect(third.pageInfo).toMatchObject({ hasPreviousPage: true, hasNextPage: false });
    expect(back).toEqual(second);
  });

  it("starts from the first page when the cursor comes from the API", () => {
    // Arrange & Act
    const page = paginateItems(items, { first: 2, after: "YXJyYXljb25uZWN0aW9uOjE5" });

    // Assert
    expect(page.items).toEqual(["a", "b"]);
  });
});
