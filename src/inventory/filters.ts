import {
  type FilterContainer,
  FilterElement,
} from "@dashboard/components/ConditionalFilter/FilterElement/FilterElement";

import { type InventoryStock } from "./types";
import { getAvailableQuantity, getProductName } from "./utils";

export type StockPredicate = (stock: InventoryStock) => boolean;

const textFields: Partial<Record<string, (stock: InventoryStock) => string[]>> = {
  stockProduct: ({ productVariant }) => [
    getProductName(productVariant),
    productVariant.product.name,
  ],
  stockSku: ({ productVariant }) => [productVariant.sku ?? ""],
};

const numberFields: Partial<Record<string, (stock: InventoryStock) => number | null>> = {
  stockQuantity: ({ quantity }) => quantity,
  stockAllocated: ({ quantityAllocated }) => quantityAllocated,
  stockAvailable: getAvailableQuantity,
};

const normalizeText = (text: string): string => text.trim().toLocaleLowerCase();

const createTextPredicate = (
  getTexts: (stock: InventoryStock) => string[],
  condition: string,
  value: unknown,
): StockPredicate | null => {
  const searched = typeof value === "string" ? normalizeText(value) : "";

  if (!searched) {
    return null;
  }

  return stock =>
    getTexts(stock)
      .map(normalizeText)
      .some(text => (condition === "contains" ? text.includes(searched) : text === searched));
};

const parseBound = (value: unknown): number | null => {
  const parsed = typeof value === "string" ? parseFloat(value) : NaN;

  return Number.isNaN(parsed) ? null : parsed;
};

/** Bounds are inclusive, like in the other lists. A missing bound leaves that side open. */
const getBounds = (condition: string, value: unknown): [number | null, number | null] => {
  if (condition === "between") {
    return Array.isArray(value) ? [parseBound(value[0]), parseBound(value[1])] : [null, null];
  }

  const bound = parseBound(value);

  return [condition === "lower" ? null : bound, condition === "greater" ? null : bound];
};

const createNumberPredicate = (
  getNumber: (stock: InventoryStock) => number | null,
  condition: string,
  value: unknown,
): StockPredicate | null => {
  const [min, max] = getBounds(condition, value);

  if (min === null && max === null) {
    return null;
  }

  return stock => {
    const number = getNumber(stock);

    return number !== null && (min === null || number >= min) && (max === null || number <= max);
  };
};

const createPredicate = (element: FilterElement): StockPredicate | null => {
  const { value, conditionValue } = element.condition.selected;
  const field = element.value.value;
  const getTexts = textFields[field];
  const getNumber = numberFields[field];

  if (!conditionValue) {
    return null;
  }

  if (getTexts) {
    return createTextPredicate(getTexts, conditionValue.label, value);
  }

  return getNumber ? createNumberPredicate(getNumber, conditionValue.label, value) : null;
};

/**
 * Turns the filters into a check that a stock matches all of them.
 * Null when no filter has a value, so the list doesn't need filtering.
 */
export const createInventoryFilter = (container: FilterContainer): StockPredicate | null => {
  const predicates = container
    .filter(FilterElement.isFilterElement)
    .map(createPredicate)
    .filter(predicate => predicate !== null);

  return predicates.length > 0 ? stock => predicates.every(matches => matches(stock)) : null;
};
