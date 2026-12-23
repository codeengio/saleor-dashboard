import { type WarehouseFragment } from "@dashboard/graphql";
import Wrapper from "@test/wrapper";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { WarehousePicker } from "./WarehousePicker";

const warehouses: WarehouseFragment[] = [
  { __typename: "Warehouse", id: "warehouse-1", name: "Shop" },
  { __typename: "Warehouse", id: "warehouse-2", name: "Storage" },
];

const renderPicker = (onChange: jest.Mock): ReturnType<typeof render> =>
  render(
    <Wrapper>
      <WarehousePicker
        warehouses={warehouses}
        selectedWarehouse={warehouses[0]}
        loading={false}
        onChange={onChange}
        onSearchChange={jest.fn()}
        onLoadMore={jest.fn()}
      />
      <p>Outside</p>
    </Wrapper>,
  );

describe("WarehousePicker", () => {
  it("reports the picked warehouse", async () => {
    // Arrange
    const onChange = jest.fn();

    renderPicker(onChange);

    // Act
    await userEvent.click(screen.getByRole("combobox"));
    await userEvent.click(await screen.findByText("Storage"));

    // Assert
    expect(onChange).toHaveBeenCalledWith("warehouse-2");
  });

  it("puts the selected name back when the input is left empty", async () => {
    // Arrange
    const onChange = jest.fn();

    renderPicker(onChange);

    // Act
    await userEvent.clear(screen.getByRole("combobox"));
    await userEvent.click(screen.getByText("Outside"));

    // Assert
    expect(screen.getByRole("combobox")).toHaveValue("Shop");
    expect(onChange).not.toHaveBeenCalled();
  });
});
