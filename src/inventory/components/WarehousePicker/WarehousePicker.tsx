import { iconSize, iconStrokeWidth } from "@dashboard/components/icons";
import { type WarehouseFragment } from "@dashboard/graphql";
import { inventoryMessages } from "@dashboard/inventory/messages";
import { Box, DynamicCombobox, type Option } from "@saleor/macaw-ui-next";
import { Warehouse } from "lucide-react";
import { type ReactNode, useRef, useState } from "react";
import { useIntl } from "react-intl";

interface WarehousePickerProps {
  warehouses: WarehouseFragment[];
  selectedWarehouse: WarehouseFragment | undefined;
  loading: boolean;
  disabled?: boolean;
  onChange: (warehouseId: string) => void;
  onSearchChange: (query: string) => void;
  onLoadMore: () => void;
}

const toOption = ({ id, name }: WarehouseFragment): Option => ({ value: id, label: name });

export const WarehousePicker = ({
  warehouses,
  selectedWarehouse,
  loading,
  disabled = false,
  onChange,
  onSearchChange,
  onLoadMore,
}: WarehousePickerProps): ReactNode => {
  const intl = useIntl();
  const label = intl.formatMessage(inventoryMessages.warehousePickerLabel);
  const isInputCleared = useRef(false);
  const [resetCount, setResetCount] = useState(0);

  // A warehouse always stays selected, so leaving the input empty puts its name back.
  const restoreClearedInput = (): void => {
    if (isInputCleared.current) {
      isInputCleared.current = false;
      setResetCount(count => count + 1);
    }
  };

  return (
    <Box __width="360px" __maxWidth="100%">
      <DynamicCombobox
        key={resetCount}
        data-test-id="inventory-warehouse-picker"
        size="small"
        placeholder={label}
        disabled={disabled}
        loading={loading}
        options={warehouses.map(toOption)}
        value={selectedWarehouse ? toOption(selectedWarehouse) : null}
        startAdornment={() => (
          <Box display="flex" alignItems="center" height="100%" marginRight={2}>
            <Warehouse
              role="img"
              aria-label={label}
              size={iconSize.small}
              strokeWidth={iconStrokeWidth}
              color="var(--mu-colors-text-default2)"
            />
          </Box>
        )}
        onChange={option => {
          isInputCleared.current = option === null;

          if (option && option.value !== selectedWarehouse?.id) {
            onChange(option.value);
          }
        }}
        onInputValueChange={onSearchChange}
        // The input holds the selected name, so opening it must bring back the full list.
        onFocus={() => onSearchChange("")}
        onBlur={restoreClearedInput}
        onScrollEnd={onLoadMore}
      />
    </Box>
  );
};

WarehousePicker.displayName = "WarehousePicker";
