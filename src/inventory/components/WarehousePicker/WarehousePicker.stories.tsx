import { type WarehouseFragment } from "@dashboard/graphql";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";

import { WarehousePicker } from "./WarehousePicker";

const warehouses: WarehouseFragment[] = [
  { __typename: "Warehouse", id: "warehouse-1", name: "Shop" },
  { __typename: "Warehouse", id: "warehouse-2", name: "Storage" },
];

const meta: Meta<typeof WarehousePicker> = {
  title: "Inventory/WarehousePicker",
  component: WarehousePicker,
  args: {
    warehouses,
    selectedWarehouse: warehouses[0],
    loading: false,
    onChange: fn(),
    onSearchChange: fn(),
    onLoadMore: fn(),
  },
};

export default meta;
type Story = StoryObj<typeof WarehousePicker>;

export const Default: Story = {};

export const Loading: Story = {
  args: { warehouses: [], selectedWarehouse: undefined, loading: true },
};

export const Disabled: Story = {
  args: { warehouses: [], selectedWarehouse: undefined, disabled: true },
};
