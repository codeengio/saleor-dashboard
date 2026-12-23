import { type FilterAPIProvider } from "../FilterAPIProvider";
import { emptyAttributeChoicesPage, emptyChoicesPage } from "../filterChoicesPage";

/** Inventory filters take typed text and numbers only, so there are no options to fetch. */
export const useInventoryFilterAPIProvider = (): FilterAPIProvider => {
  const fetchRightOptions = async () => {
    return emptyChoicesPage();
  };

  const fetchAttributeOptions = async () => {
    return emptyAttributeChoicesPage();
  };

  return {
    fetchRightOptions,
    fetchAttributeOptions,
  };
};
