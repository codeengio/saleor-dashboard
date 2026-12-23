import { ConditionalInventoryFilterProvider } from "@dashboard/components/ConditionalFilter/context/provider";
import { Route } from "@dashboard/components/Router";
import { WindowTitle } from "@dashboard/components/WindowTitle";
import { sectionNames } from "@dashboard/intl";
import { parseQs } from "@dashboard/url-utils";
import { type ReactNode } from "react";
import { useIntl } from "react-intl";
import { type RouteComponentProps, Switch } from "react-router-dom";

import { inventoryListPath, type InventoryListUrlQueryParams } from "./urls";
import { InventoryList } from "./views/InventoryList/InventoryList";

const InventoryListRoute = ({ location }: RouteComponentProps): ReactNode => {
  const params: InventoryListUrlQueryParams = parseQs(location.search.substring(1));

  return (
    <ConditionalInventoryFilterProvider locationSearch={location.search}>
      <InventoryList params={params} />
    </ConditionalInventoryFilterProvider>
  );
};

const InventorySection = (): ReactNode => {
  const intl = useIntl();

  return (
    <>
      <WindowTitle title={intl.formatMessage(sectionNames.inventory)} />
      <Switch>
        <Route exact path={inventoryListPath} component={InventoryListRoute} />
      </Switch>
    </>
  );
};

export default InventorySection;
