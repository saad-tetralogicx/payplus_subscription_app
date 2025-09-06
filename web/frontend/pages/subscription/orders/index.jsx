import React, { useCallback, useContext, useEffect, useState } from "react";
import {
  Page,
  LegacyCard,
  Layout,
  BlockStack,
  Card,
  Text,
  Link,
  Badge,
  IndexFilters,
  IndexTable,
  ChoiceList,
  useSetIndexFiltersMode,
  useBreakpoints,
  Button,
  InlineStack,
} from "@shopify/polaris";
import DateRangePicker from "../../../components/global/DateRangePicker";
import BreadCrumbs from "../../../components/BreadCrumbs";
import { AppContext } from "../../../components";
import { useAppBridge, useNavigate } from "@shopify/app-bridge-react";
import { getSessionToken } from "@shopify/app-bridge-utils";
import axios from "axios";
import dateFormat from "dateformat";
import { SkeltonPageForTable } from "../../../components/global/SkeltonPage";
import { ViewMajor } from "@shopify/polaris-icons";

const formatDate = (dateString) => {
  // Create a Date object from the input date string
  const date = new Date(dateString);

  // Format the date to "Sep 23, 2024"
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

const capitalize = (str) => {
  return str
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};

export default function Orders() {
  const navigate = useNavigate();
  const appBridge = useAppBridge();
  const { apiUrl, shop, selectedApp, setSelectedApp } = useContext(AppContext);
  const [toggleLoadData, setToggleLoadData] = useState(true);
  const [loading, setLoading] = useState(true);
  const [tableLoading, setTableLoading] = useState(false);
  const [ordersListing, setOrdersListing] = useState([]);
  const [selected, setSelected] = useState(0);
  const [itemStrings, setItemStrings] = useState([
    "All",
    "Pending",
    "Paid",
    "Partially paid",
    "Voided",
    "Partially refunded",
    "Refunded",
    "Unpaid",
    "Authorized",
  ]);

  const { mode, setMode } = useSetIndexFiltersMode();
  const [createdDate, setCreatedDate] = useState(undefined);
  const [processedDate, setProcessedDate] = useState(undefined);
  const [prepaid, setPrepaid] = useState(undefined);
  const [orderType, setOrderType] = useState(undefined);
  const [queryValue, setQueryValue] = useState("");
  const [hasNextPage, setHasNextPage] = useState(true);
  const [hasPreviousPage, setHasPreviousPage] = useState(true);
  const [paginationValue, setPaginationValue] = useState(1);

  useEffect(() => {
    if (selectedApp !== "Subscription") {
      setSelectedApp("Subscription");
    }
  }, [selectedApp]);

  const fetchOrders = async () => {
    let sessionToken = await getSessionToken(appBridge);
    try {
      const response = await axios.get(
        `${apiUrl}all-subscription-orders?search=${queryValue.replace(
          /#/g,
          "",
        )}&page=${paginationValue}&financial_status=${
          selected == 0
            ? ""
            : selected == 1
            ? "pending"
            : selected == 2
            ? "paid"
            : selected == 3
            ? "partially_paid"
            : selected == 4
            ? "voided"
            : selected == 5
            ? "partially_refunded"
            : selected == 6
            ? "refunded"
            : selected == 7
            ? "unpaid"
            : selected == 8
            ? "authorized"
            : ""
        }&orderCreatedAtFilter=${createdDate?.title || ""}&orderCreateStartDate=${dateFormat(
          createdDate?.period?.since,
          "isoDate",
        )}&orderCreateEndDate=${dateFormat(createdDate?.period?.until, "isoDate") || ""}`,
        {
          headers: {
            Authorization: `Bearer ${sessionToken}`,
          },
        },
      );
      const { orders } = response?.data;
      setOrdersListing(orders?.data || []);
      setHasNextPage(orders?.last_page > paginationValue);
      setHasPreviousPage(paginationValue > 1);
    } catch (error) {
      setLoading(false);
    } finally {
      setTableLoading(false);
      setLoading(false);
      setToggleLoadData(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [selected, queryValue, createdDate, paginationValue]);

  const handlePagination = (value) => {
    if (value == "next") {
      setPaginationValue(paginationValue + 1);
    } else {
      setPaginationValue(paginationValue - 1);
    }
    setTableLoading(true);
    setToggleLoadData(true);
  };

  const tabs = itemStrings.map((item, index) => ({
    content: item,
    index,
    onAction: () => {},
    id: `${item}-${index}`,
    isLocked: index === 0,
  }));

  const onHandleCancel = () => {};

  const handleCreatedDateChange = useCallback((newRange) => {
    setCreatedDate({
      title: newRange.title, // Set the title
      period: newRange.period, // Set the period
    });
  }, []);
  const handleProcessedDateChange = useCallback((newRange) => {
    setProcessedDate({
      title: newRange.title, // Set the title
      period: newRange.period, // Set the period
    });
  }, []);

  const handlePrepaidChange = useCallback((value) => setPrepaid(value), []);
  const handleOrderTypeChange = useCallback((value) => setOrderType(value), []);
  const handleFiltersQueryChange = useCallback((value) => {
    setQueryValue(value);
    setToggleLoadData(true);
    setTableLoading(true);
  }, []);

  const handleCreatedDateRemove = useCallback(() => setCreatedDate(undefined), []);
  const handleProcessedDateRemove = useCallback(() => setProcessedDate(undefined), []);
  const handlePrepaidRemove = useCallback(() => setPrepaid(""), []);
  const handleOrderTypeRemove = useCallback(() => setOrderType(""), []);
  const handleQueryValueRemove = useCallback(() => setQueryValue(""), []);
  const handleFiltersClearAll = useCallback(() => {
    handleCreatedDateRemove();
    handleProcessedDateRemove();
    handlePrepaidRemove();
    handleOrderTypeRemove();
    handleQueryValueRemove();
  }, [
    handleCreatedDateRemove,
    handleProcessedDateRemove,
    handlePrepaidRemove,
    handleOrderTypeRemove,
    handleQueryValueRemove,
  ]);

  const filters = [
    {
      key: "createdDate",
      label: "Created date",
      filter: (
        <DateRangePicker selectedDate={createdDate} onRangeChange={(newRange) => handleCreatedDateChange(newRange)} />
      ),
      shortcut: true,
    },
    // {
    //   key: "processedDate",
    //   label: "Processed date",
    //   filter: <DateRangePicker onRangeChange={handleProcessedDateChange} />,
    //   shortcut: true,
    // },
    // {
    //   key: "prepaid",
    //   label: "Prepaid",
    //   filter: (
    //     <ChoiceList
    //       choices={[
    //         { label: "Prepaid", value: "Prepaid" },
    //         { label: "Not prepaid", value: "Not prepaid" },
    //       ]}
    //       selected={prepaid || []}
    //       onChange={handlePrepaidChange}
    //     />
    //   ),
    //   shortcut: true,
    // },
    // {
    //   key: "orderType",
    //   label: "Order type",
    //   filter: (
    //     <ChoiceList
    //       choices={[
    //         { label: "Checkout", value: "Checkout" },
    //         { label: "Recurring", value: "Recurring" },
    //       ]}
    //       selected={orderType || []}
    //       onChange={handleOrderTypeChange}
    //     />
    //   ),
    //   shortcut: true,
    // },
  ];

  const appliedFilters = [];
  if (createdDate && !isEmpty(createdDate)) {
    const key = "createdDate";
    appliedFilters.push({
      key,
      label: disambiguateLabel(key, createdDate),
      onRemove: handleCreatedDateRemove,
    });
  }
  if (processedDate && !isEmpty(processedDate)) {
    const key = "processedDate";
    appliedFilters.push({
      key,
      label: disambiguateLabel(key, processedDate),
      onRemove: handleProcessedDateRemove,
    });
  }
  if (prepaid && !isEmpty(prepaid)) {
    const key = "prepaid";
    appliedFilters.push({
      key,
      label: disambiguateLabel(key, prepaid),
      onRemove: handlePrepaidRemove,
    });
  }
  if (orderType && !isEmpty(orderType)) {
    const key = "orderType";
    appliedFilters.push({
      key,
      label: disambiguateLabel(key, orderType),
      onRemove: handleOrderTypeRemove,
    });
  }

  const resourceName = {
    singular: "order",
    plural: "orders",
  };

  const rowMarkup = ordersListing.map(
    (
      { id, name, shopify_order_id, shopify_address_id, created_at, customer, financial_status, total_price, currency },
      index,
    ) => {
      const customerData = JSON.parse(customer);
      return (
        <IndexTable.Row id={id} key={id} position={index}>
          <IndexTable.Cell>
            <Link removeUnderline monochrome url={`/subscription/orders/${shopify_order_id}`}>
              <Text variant="headingSm">{shopify_order_id}</Text>
            </Link>
          </IndexTable.Cell>
          <IndexTable.Cell>
            <Link
              removeUnderline
              target="_blank"
              monochrome
              url={`https://${shop || window.CURRENTSHOP}/admin/orders/${shopify_order_id}`}
            >
              <Text variant="headingSm">{name}</Text>
            </Link>
          </IndexTable.Cell>
          <IndexTable.Cell>{formatDate(created_at)}</IndexTable.Cell>
          <IndexTable.Cell>
            <BlockStack gap={"050"}>
              <Text>
                {customerData?.first_name} {customerData?.last_name}
              </Text>
              <Text>{customerData?.email}</Text>
            </BlockStack>
          </IndexTable.Cell>
          <IndexTable.Cell>
            <Badge>{capitalize(financial_status)}</Badge>
          </IndexTable.Cell>
          <IndexTable.Cell>
            {window.SHOPCURRENCY || '$'}{total_price}
          </IndexTable.Cell>
        </IndexTable.Row>
      );
    },
  );

  const pages = [
    { name: "Subscription", href: "/", current: false },
    { name: "Orders", href: "#", current: false },
  ];

  return (
    <>
       {/*<BreadCrumbs pages={pages} />*/}
      {loading ? (
        <SkeltonPageForTable />
      ) : (
        <Page title="Orders"
              // subtitle={
            //     <BlockStack style={{justifyContent:'start'}}>
            // <img style={{width:'10px'}} src={'/web/frontend/assets/userGuid.svg'} /> <Link url={'https://script-and-theory.gitbook.io/all-in-one-commerce-docs/subscription/orders'}   removeUnderline={true} monochrome={'6d7175'}   external={'6d7175'} target={'_blank'}>User guide</Link>
            //     </BlockStack>
            //   }
        >
          <Layout>
            <Layout.Section>
              <Card padding={"0"}>
                <IndexFilters
                  loading={tableLoading}
                  queryValue={queryValue}
                  queryPlaceholder="Searching in all"
                  onQueryChange={handleFiltersQueryChange}
                  onQueryClear={() => {
                    setQueryValue("");
                    setToggleLoadData(true);
                    setTableLoading(true);
                  }}
                  cancelAction={{
                    onAction: onHandleCancel,
                    disabled: false,
                    loading: false,
                  }}
                  tabs={tabs}
                  selected={selected}
                  onSelect={(selected) => {
                    setTableLoading(true);
                    setSelected(selected);
                    setToggleLoadData(true);
                  }}
                  canCreateNewView={false}
                  filters={filters}
                  appliedFilters={appliedFilters}
                  onClearAll={handleFiltersClearAll}
                  mode={mode}
                  setMode={setMode}
                />
                <IndexTable
                  resourceName={resourceName}
                  itemCount={ordersListing.length}
                  selectable={false}
                  headings={[
                    { title: "Order ID" },
                    { title: "External order #" },
                    { title: "Date" },
                    { title: "Customer" },
                    { title: "Financial status" },
                    { title: "Total" },
                  ]}
                  pagination={{
                    hasNext: hasNextPage ? true : false,
                    onNext: () => handlePagination("next"),
                    hasPrevious: hasPreviousPage ? true : false,
                    onPrevious: () => handlePagination("prev"),
                  }}
                >
                  {rowMarkup}
                </IndexTable>
              </Card>
            </Layout.Section>
            <Layout.Section></Layout.Section>
          </Layout>
        </Page>
      )}
    </>
  );
}

function disambiguateLabel(key, value) {
  switch (key) {
    case "createdDate":
      return `Created date: ${formatDate(value?.period?.since)} - ${formatDate(value?.period?.until)}`;
    case "processedDate":
      return `Processed date: ${formatDate(value?.period?.since)} - ${formatDate(value?.period?.until)}`;
    case "prepaid":
      return `Prepaid status: ${value}`;
    case "orderType":
      return `Order type: ${value}`;
    default:
      return value;
  }
}

function isEmpty(value) {
  if (Array.isArray(value)) {
    return value.length === 0;
  } else {
    return value === "" || value == null;
  }
}
