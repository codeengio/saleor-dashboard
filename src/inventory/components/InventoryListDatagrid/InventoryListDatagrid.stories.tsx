import { defaultListSettings } from "@dashboard/config";
import {
  inventoryStock,
  soldOutInventoryStock,
  untrackedInventoryStock,
} from "@dashboard/inventory/fixtures";
import { ListViews } from "@dashboard/types";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";

import { STORYBOOK_CHROMATIC_PARAMS } from "../../../storybook/chromatic";
import { InventoryListDatagrid } from "./InventoryListDatagrid";

const meta: Meta<typeof InventoryListDatagrid> = {
  title: "Inventory/InventoryListDatagrid",
  component: InventoryListDatagrid,
  args: {
    loading: false,
    disabled: false,
    settings: defaultListSettings[ListViews.INVENTORY_LIST],
    onUpdateListSettings: fn(),
    stocks: [inventoryStock, soldOutInventoryStock, untrackedInventoryStock],
  },
  parameters: {
    chromatic: STORYBOOK_CHROMATIC_PARAMS.datagrid,
  },
};

export default meta;
type Story = StoryObj<typeof InventoryListDatagrid>;

export const Default: Story = {};

export const Loading: Story = {
  args: { loading: true, disabled: true, stocks: undefined },
  parameters: {
    chromatic: { disableSnapshot: true },
  },
};

export const Empty: Story = {
  args: { stocks: [] },
};

export const Unavailable: Story = {
  args: { stocks: [], unavailable: true },
};

export const NoMatches: Story = {
  args: { stocks: [], filtered: true },
};
