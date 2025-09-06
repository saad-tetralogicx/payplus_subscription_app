import React, { useCallback, useContext, useEffect, useRef, useState } from "react";
import {
  Page,
  LegacyCard,
  Layout,
  BlockStack,
  Card,
  Box,
  ActionList,
  Icon,
  Text,
  InlineStack,
  LegacyStack,
  Divider,
  Button,
  Link,
  SkeletonPage,
  SkeletonBodyText,
  SkeletonDisplayText,
  Badge,
  Grid,
  IndexFilters,
  IndexTable,
  useIndexResourceState,
  TextField,
  ChoiceList,
  RangeSlider,
  useSetIndexFiltersMode,
  useBreakpoints,
  Popover,
  InlineGrid,
  Select,
} from "@shopify/polaris";
import DateRangePicker from "../../../components/global/DateRangePicker";
import ReusableAutocomplete from "../../../components/global/ReusableAutocomplete";
import BreadCrumbs from "../../../components/BreadCrumbs";
import { AppContext } from "../../../components";
import { useAppBridge, useNavigate } from "@shopify/app-bridge-react";
import { getSessionToken } from "@shopify/app-bridge-utils";
import axios from "axios";
import { SkeltonPageForTable } from "../../../components/global/SkeltonPage";
import dateFormat from "dateformat";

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

export default function Customers() {
  const navigate = useNavigate();
  const appBridge = useAppBridge();
  const { apiUrl, selectedApp, setSelectedApp } = useContext(AppContext);

  const [loading, setLoading] = useState(true);
  const [tableLoading, setTableLoading] = useState(false);

  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const [itemStrings, setItemStrings] = useState(["All"]);
  const deleteView = (index) => {
    const newItemStrings = [...itemStrings];
    newItemStrings.splice(index, 1);
    setItemStrings(newItemStrings);
    setSelected(0);
  };

  const duplicateView = async (name) => {
    setItemStrings([...itemStrings, name]);
    setSelected(itemStrings.length);
    await sleep(1);
    return true;
  };

  const tabs = itemStrings.map((item, index) => ({
    content: item,
    index,
    onAction: () => {},
    id: `${item}-${index}`,
    isLocked: index === 0,
    actions:
      index === 0
        ? []
        : [
            {
              type: "rename",
              onAction: () => {},
              onPrimaryAction: async (value) => {
                const newItemsStrings = tabs.map((item, idx) => {
                  if (idx === index) {
                    return value;
                  }
                  return item.content;
                });
                await sleep(1);
                setItemStrings(newItemsStrings);
                return true;
              },
            },
            {
              type: "duplicate",
              onPrimaryAction: async (value) => {
                await sleep(1);
                duplicateView(value);
                return true;
              },
            },
            {
              type: "edit",
            },
            {
              type: "delete",
              onPrimaryAction: async () => {
                await sleep(1);
                deleteView(index);
                return true;
              },
            },
          ],
  }));
  const [selected, setSelected] = useState(0);
  const onCreateNewView = async (value) => {
    await sleep(500);
    setItemStrings([...itemStrings, value]);
    setSelected(itemStrings.length);
    return true;
  };

  const { mode, setMode } = useSetIndexFiltersMode();
  const onHandleCancel = () => {};

  const today = new Date(new Date().setHours(0, 0, 0, 0));
  const yesterday = new Date(new Date(new Date().setDate(today.getDate() - 1)).setHours(0, 0, 0, 0));
  const ranges = [
    {
      title: "Today",
      alias: "today",
      period: {
        since: today,
        until: today,
      },
    },
    {
      title: "Yesterday",
      alias: "yesterday",
      period: {
        since: yesterday,
        until: yesterday,
      },
    },
    {
      title: "Last 7 days",
      alias: "last7days",
      period: {
        since: new Date(new Date(new Date().setDate(today.getDate() - 7)).setHours(0, 0, 0, 0)),
        until: yesterday,
      },
    },
  ];

  const [createdDate, setCreatedDate] = useState(undefined);
  const [updatedDate, setUpdatedDate] = useState(undefined);
  const [customersListing, setCustomersListing] = useState([]);
  const [activeSubscriptions, setActiveSubscriptions] = useState(undefined);
  const [totalSubscriptions, setTotalSubscriptions] = useState(undefined);
  const [hasValidPaymentType, setHasValidPaymentType] = useState(undefined);
  const [acceptMarketing, setAcceptMarketing] = useState(undefined);
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [zipCode, setZipCode] = useState("");
  const [country, setCountry] = useState("");
  const [queryValue, setQueryValue] = useState("");

  useEffect(() => {
    if (selectedApp !== "Subscription") {
      setSelectedApp("Subscription");
    }
  }, [selectedApp]);

  const handleCreatedDateChange = useCallback((newRange) => {
    setCreatedDate({
      title: newRange.title, // Set the title
      period: newRange.period, // Set the period
    });
  }, []);
  const handleUpdatedDateChange = useCallback((newRange) => {
    setUpdatedDate({
      title: newRange.title, // Set the title
      period: newRange.period, // Set the period
    });
  }, []);

  const handleActiveSubscriptionsChange = useCallback((fieldName, value) => {
    setActiveSubscriptions((prevFieldObject) => ({
      ...prevFieldObject,
      [fieldName]: value,
    }));
  }, []);
  const handleTotalSubscriptionsChange = useCallback((fieldName, value) => {
    setTotalSubscriptions((prevFieldObject) => ({
      ...prevFieldObject,
      [fieldName]: value,
    }));
  }, []);
  const handleHasValidPaymentTypeChange = useCallback((value) => setHasValidPaymentType(value), []);
  const handleAcceptMarketingChange = useCallback((value) => setAcceptMarketing(value), []);
  const handleCityChange = useCallback((value) => setCity(value), []);
  const handleStateChange = useCallback((value) => setState(value), []);
  const handleZipCodeChange = useCallback((value) => setZipCode(value), []);
  const handleCountryChange = useCallback((value) => setCountry(value), []);
  const handleFiltersQueryChange = useCallback((value) => setQueryValue(value), []);

  const handleCreatedDateRemove = useCallback(() => setCreatedDate(undefined), []);
  const handleUpdatedDateRemove = useCallback(() => setUpdatedDate(undefined), []);
  const handleActiveSubscriptionsRemove = useCallback(() => setActiveSubscriptions(undefined), []);
  const handleTotalSubscriptionsRemove = useCallback(() => setTotalSubscriptions(undefined), []);
  const handleHasValidPaymentTypeRemove = useCallback(() => setHasValidPaymentType(""), []);
  const handleAcceptMarketingRemove = useCallback(() => setAcceptMarketing(""), []);
  const handleCityValueRemove = useCallback(() => setCity(""), []);
  const handleStateValueRemove = useCallback(() => setState(""), []);
  const handleZipCodeValueRemove = useCallback(() => setZipCode(""), []);
  const handleCountryValueRemove = useCallback(() => setCountry(""), []);
  const handleQueryValueRemove = useCallback(() => setQueryValue(""), []);
  const handleFiltersClearAll = useCallback(() => {
    handleCreatedDateRemove();
    handleUpdatedDateRemove();
    handleActiveSubscriptionsRemove();
    handleTotalSubscriptionsRemove();
    handleHasValidPaymentTypeRemove();
    handleAcceptMarketingRemove();
    handleCityValueRemove();
    handleStateValueRemove();
    handleZipCodeValueRemove();
    handleCountryValueRemove();
    handleQueryValueRemove();
  }, [
    handleCreatedDateRemove,
    handleUpdatedDateRemove,
    handleActiveSubscriptionsRemove,
    handleTotalSubscriptionsRemove,
    handleHasValidPaymentTypeRemove,
    handleAcceptMarketingRemove,
    handleCityValueRemove,
    handleStateValueRemove,
    handleZipCodeValueRemove,
    handleCountryValueRemove,
    handleQueryValueRemove,
  ]);

  // const filters = [
  //     {
  //         key: "createdDate",
  //         label: "Created date",
  {
    /*        filter: <DateRangePicker onRangeChange={handleCreatedDateChange}/>,*/
  }
  {
    /*        shortcut: true,*/
  }
  {
    /*    },*/
  }
  {
    /*    {*/
  }
  {
    /*        key: "updatedDate",*/
  }
  {
    /*        label: "Updated date",*/
  }
  {
    /*        filter: <DateRangePicker onRangeChange={handleUpdatedDateChange}/>,*/
  }
  {
    /*        shortcut: true,*/
  }
  {
    /*    },*/
  }
  {
    /*    {*/
  }
  {
    /*        key: "activeSubscriptions",*/
  }
  {
    /*        label: "Active subscriptions",*/
  }
  //         filter: (
  //             <Box paddingBlockStart={"100"}>
  //                 <BlockStack gap={"300"}>
  {
    /*                    <ReusableAutocomplete*/
  }
  {
    /*                        initialOptions={[*/
  }
  {
    /*                            {label: "Equals", value: "Equals"},*/
  }
  {
    /*                            {label: "Greater than", value: "Greater than"},*/
  }
  {
    /*                            {label: "Greater than or equal to", value: "Greater than or equal to"},*/
  }
  {
    /*                            {label: "Less than", value: "Less than"},*/
  }
  //                             {label: "Less than or equal to", value: "Less than or equal to"},
  //                             {label: "Within this range", value: "Within this range"},
  //                         ]}
  //                         label=""
  //                         placeholder="Select"
  //                         onSelectionChange={(value) => handleActiveSubscriptionsChange("type", value)}
  //                         selectedDefaultValue={activeSubscriptions?.type ? [activeSubscriptions?.type] : []}
  {
    /*                    />*/
  }
  //                     {activeSubscriptions &&
  //                     activeSubscriptions?.type &&
  //                     activeSubscriptions?.type[0] === "Within this range" ? (
  //                         <>
  //                             <TextField
  //                                 label="Greater than or equal to"
  //                                 type="number"
  //                                 min={0}
  //                                 value={activeSubscriptions?.greater_than_or_equal_to}
  //                                 onChange={(value) => handleActiveSubscriptionsChange("greater_than_or_equal_to", value)}
  //                                 autoComplete="off"
  //                             />
  //                             <TextField
  //                                 label="Less than or equal to"
  //                                 type="number"
  //                                 min={0}
  //                                 value={activeSubscriptions?.less_than_or_equal_to}
  //                                 onChange={(value) => handleActiveSubscriptionsChange("less_than_or_equal_to", value)}
  //                                 autoComplete="off"
  //                             />
  //                         </>
  //                     ) : (
  //                         <TextField
  //                             label="Active subscriptions"
  //                             labelHidden
  //                             type="number"
  //                             min={0}
  //                             value={activeSubscriptions?.value}
  //                             onChange={(value) => handleActiveSubscriptionsChange("value", value)}
  //                             autoComplete="off"
  //                         />
  //                     )}
  //                 </BlockStack>
  //             </Box>
  //         ),
  //     },
  //     {
  //         key: "totalSubscriptions",
  //         label: "Total subscriptions",
  //         filter: (
  //             <Box paddingBlockStart={"100"}>
  //                 <BlockStack gap={"300"}>
  //                     <ReusableAutocomplete
  //                         initialOptions={[
  //                             {label: "Equals", value: "Equals"},
  //                             {label: "Greater than", value: "Greater than"},
  //                             {label: "Greater than or equal to", value: "Greater than or equal to"},
  //                             {label: "Less than", value: "Less than"},
  //                             {label: "Less than or equal to", value: "Less than or equal to"},
  //                             {label: "Within this range", value: "Within this range"},
  //                         ]}
  //                         label=""
  //                         placeholder="Select"
  //                         onSelectionChange={(value) => handleTotalSubscriptionsChange("type", value)}
  //                         selectedDefaultValue={totalSubscriptions?.type ? [totalSubscriptions?.type] : []}
  //                     />
  //                     {totalSubscriptions && totalSubscriptions?.type && totalSubscriptions?.type[0] === "Within this range" ? (
  {
    /*                        <>*/
  }
  //                             <TextField
  //                                 label="Greater than or equal to"
  //                                 type="number"
  //                                 min={0}
  //                                 value={totalSubscriptions?.greater_than_or_equal_to}
  //                                 onChange={(value) => handleTotalSubscriptionsChange("greater_than_or_equal_to", value)}
  //                                 autoComplete="off"
  //                             />
  //                             <TextField
  //                                 label="Less than or equal to"
  //                                 type="number"
  //                                 min={0}
  {
    /*                                value={totalSubscriptions?.less_than_or_equal_to}*/
  }
  {
    /*                                onChange={(value) => handleTotalSubscriptionsChange("less_than_or_equal_to", value)}*/
  }
  {
    /*                                autoComplete="off"*/
  }
  //                             />
  //                         </>
  //                     ) : (
  //                         <TextField
  //                             label="Active subscriptions"
  //                             labelHidden
  //                             type="number"
  //                             min={0}
  //                             value={totalSubscriptions?.value}
  //                             onChange={(value) => handleTotalSubscriptionsChange("value", value)}
  //                             autoComplete="off"
  //                         />
  //                     )}
  //                 </BlockStack>
  //             </Box>
  //         ),
  //     },
  //     {
  //         key: "hasValidPaymentType",
  //         label: "Has valid payment type",
  //         filter: (
  //             <ChoiceList
  //                 choices={[
  //                     {label: "Yes", value: "Yes"},
  //                     {label: "No", value: "No"},
  //                 ]}
  //                 selected={hasValidPaymentType || []}
  //                 onChange={handleHasValidPaymentTypeChange}
  //             />
  //         ),
  //         shortcut: true,
  //     },
  //     {
  //         key: "acceptMarketing",
  //         label: "Accept marketing",
  //         filter: (
  //             <ChoiceList
  //                 choices={[
  //                     {label: "Yes", value: "Yes"},
  //                     {label: "No", value: "No"},
  //                     {label: "No response", value: "No response"},
  //                 ]}
  //                 selected={acceptMarketing || []}
  //                 onChange={handleAcceptMarketingChange}
  //             />
  {
    /*        ),*/
  }
  //         shortcut: true,
  //     },
  //     {
  //         key: "city",
  //         label: "City",
  //         filter: (
  //             <TextField
  //                 label="City"
  //                 value={city}
  //                 onChange={handleCityChange}
  //                 autoComplete="off"
  //                 helpText="Search will return partial or exact matches"
  {
    /*            />*/
  }
  {
    /*        ),*/
  }
  {
    /*        shortcut: true,*/
  }
  //     },
  //     {
  //         key: "state",
  //         label: "State/province",
  //         filter: (
  //             <TextField
  //                 label="State/province"
  //                 value={state}
  //                 onChange={handleStateChange}
  //                 autoComplete="off"
  //                 helpText="Search will return partial or exact matches"
  //             />
  //         ),
  //         shortcut: true,
  //     },
  //     {
  //         key: "zipCode",
  //         label: "Zip code",
  //         filter: (
  //             <TextField
  //                 label="Zip code"
  //                 value={zipCode}
  //                 onChange={handleZipCodeChange}
  //                 autoComplete="off"
  //                 helpText="Search will return partial or exact matches"
  //             />
  //         ),
  //         shortcut: true,
  //     },
  //     {
  //         key: "country",
  //         label: "Country",
  //         filter: (
  //             <TextField
  //                 label="Country"
  //                 value={country}
  //                 onChange={handleCountryChange}
  //                 autoComplete="off"
  //                 helpText="Search will return partial or exact matches"
  //             />
  //         ),
  //         shortcut: true,
  //     },
  // ];
  const filters = [];

  const appliedFilters = [];
  if (createdDate && !isEmpty(createdDate)) {
    const key = "createdDate";
    appliedFilters.push({
      key,
      label: disambiguateLabel(key, createdDate),
      onRemove: handleCreatedDateRemove,
    });
  }
  if (updatedDate && !isEmpty(updatedDate)) {
    const key = "updatedDate";
    appliedFilters.push({
      key,
      label: disambiguateLabel(key, updatedDate),
      onRemove: handleUpdatedDateRemove,
    });
  }
  if (activeSubscriptions && !isEmpty(activeSubscriptions)) {
    const key = "activeSubscriptions";
    appliedFilters.push({
      key,
      label: disambiguateLabel(key, activeSubscriptions),
      onRemove: handleActiveSubscriptionsRemove,
    });
  }
  if (totalSubscriptions && !isEmpty(totalSubscriptions)) {
    const key = "totalSubscriptions";
    appliedFilters.push({
      key,
      label: disambiguateLabel(key, totalSubscriptions),
      onRemove: handleTotalSubscriptionsRemove,
    });
  }
  if (hasValidPaymentType && !isEmpty(hasValidPaymentType)) {
    const key = "hasValidPaymentType";
    appliedFilters.push({
      key,
      label: disambiguateLabel(key, hasValidPaymentType),
      onRemove: handleHasValidPaymentTypeRemove,
    });
  }
  if (acceptMarketing && !isEmpty(acceptMarketing)) {
    const key = "acceptMarketing";
    appliedFilters.push({
      key,
      label: disambiguateLabel(key, acceptMarketing),
      onRemove: handleAcceptMarketingRemove,
    });
  }
  if (!isEmpty(city)) {
    const key = "city";
    appliedFilters.push({
      key,
      label: disambiguateLabel(key, city),
      onRemove: handleCityValueRemove,
    });
  }
  if (!isEmpty(state)) {
    const key = "state";
    appliedFilters.push({
      key,
      label: disambiguateLabel(key, state),
      onRemove: handleStateValueRemove,
    });
  }
  if (!isEmpty(zipCode)) {
    const key = "zipCode";
    appliedFilters.push({
      key,
      label: disambiguateLabel(key, zipCode),
      onRemove: handleZipCodeValueRemove,
    });
  }
  if (!isEmpty(country)) {
    const key = "country";
    appliedFilters.push({
      key,
      label: disambiguateLabel(key, country),
      onRemove: handleCountryValueRemove,
    });
  }

  const resourceName = {
    singular: "customer",
    plural: "customers",
  };

  const { selectedResources, allResourcesSelected, handleSelectionChange } = useIndexResourceState(customersListing);

  const pages = [
    { name: "Subscription", href: "/", current: false },
    { name: "Customers", href: "#", current: false },
  ];

  const [processedDate, setProcessedDate] = useState(undefined);
  const [prepaid, setPrepaid] = useState(undefined);
  const [customerType, setCustomerType] = useState(undefined);
  const [hasNextPage, setHasNextPage] = useState(true);

  const [toggleLoadData, setToggleLoadData] = useState(true);
  const [hasPreviousPage, setHasPreviousPage] = useState(true);
  const [paginationValue, setPaginationValue] = useState(1);

  const fetchCustomers = async () => {
    let sessionToken = await getSessionToken(appBridge);
    try {
      const response = await axios.get(
        `${apiUrl}subscription-customers?search=${queryValue}&page=${paginationValue}&financial_status=${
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
        }&customerCreatedAtFilter=${createdDate?.title || ""}&customerCreateStartDate=${dateFormat(
          createdDate?.period?.since,
          "isoDate",
        )}&customerCreateEndDate=${dateFormat(createdDate?.period?.until, "isoDate") || ""}`,
        {
          headers: {
            Authorization: `Bearer ${sessionToken}`,
          },
        },
      );
      const { all_customers } = response?.data;
      setCustomersListing(all_customers?.data || []);
      setHasNextPage(all_customers?.last_page > paginationValue);
      setHasPreviousPage(paginationValue > 1);
    } catch (error) {
      setLoading(false);
    } finally {
      setTableLoading(false);
      setLoading(false);
      setToggleLoadData(false);
    }
  };

  const handlePagination = (value) => {
    if (value == "next") {
      setPaginationValue(paginationValue + 1);
    } else {
      setPaginationValue(paginationValue - 1);
    }
    setTableLoading(true);
    setToggleLoadData(true);
  };

  useEffect(() => {
    fetchCustomers();
  }, [selected, queryValue, createdDate, paginationValue]);

  return (
    <>
       {/*<BreadCrumbs pages={pages} />*/}
      {loading ? (
        <SkeltonPageForTable />
      ) : (
        <Page title="Customers"
              // subtitle={
            //     <BlockStack style={{justifyContent:'start'}}>
            // <img style={{width:'10px'}} src={'/web/frontend/assets/userGuid.svg'} /> <Link url={'https://script-and-theory.gitbook.io/all-in-one-commerce-docs/subscription/customers'}   removeUnderline={true} monochrome={'6d7175'}   external={'6d7175'} target={'_blank'}>User guide</Link>
            //     </BlockStack>
            //   }
        >
          <Layout>
            <Layout.Section>
              <Card padding={"0"}>
                <IndexFilters
                  queryValue={queryValue}
                  queryPlaceholder="Searching in all"
                  onQueryChange={handleFiltersQueryChange}
                  onQueryClear={() => setQueryValue("")}
                  cancelAction={{
                    onAction: onHandleCancel,
                    disabled: false,
                    loading: false,
                  }}
                  tabs={tabs}
                  selected={selected}
                  onSelect={setSelected}
                  canCreateNewView={false}
                  onCreateNewView={onCreateNewView}
                  filters={filters}
                  appliedFilters={appliedFilters}
                  onClearAll={handleFiltersClearAll}
                  mode={mode}
                  setMode={setMode}
                />
                <IndexTable
                  resourceName={resourceName}
                  itemCount={customersListing.length}
                  selectable={false}
                  headings={[
                    { title: "Customer" },
                    { title: "Email" },
                    { title: "Active subscriptions" },
                    { title: "Created-at" },
                  ]}
                  pagination={{
                    hasNext: hasNextPage ? true : false,
                    onNext: () => handlePagination("next"),
                    hasPrevious: hasPreviousPage ? true : false,
                    onPrevious: () => handlePagination("prev"),
                  }}
                >
                  {customersListing?.length > 0 &&
                    customersListing?.map((customer, index) => {
                      return (
                        <IndexTable.Row
                          id={customer?.id}
                          key={customer?.id}
                          selected={selectedResources.includes(customer?.id)}
                          position={index}
                        >
                          <IndexTable.Cell>
                            <Link
                              removeUnderline
                              monochrome
                              url={`/subscription/customers/${customer?.shopify_customer_id}`}
                            >
                              <Text variant="headingSm">{customer?.name}</Text>
                            </Link>
                          </IndexTable.Cell>
                          <IndexTable.Cell>{customer?.email}</IndexTable.Cell>
                          <IndexTable.Cell>{customer?.has_subscriptions_count}</IndexTable.Cell>
                          <IndexTable.Cell>{formatDate(customer?.created_at)}</IndexTable.Cell>
                        </IndexTable.Row>
                      );
                    })}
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
  console.log("value", value);
  switch (key) {
    case "createdDate":
      return `Created date: ${formatDate(value?.period?.since)} - ${formatDate(value?.period?.until)}`;
    case "updatedDate":
      return `Updated date: ${formatDate(value?.period?.since)} - ${formatDate(value?.period?.until)}`;
    case "activeSubscriptions":
      return value && value?.type && value?.type[0] !== "Within this range"
        ? `Active subscriptions: ${value?.type || ""} ${value?.type == "Equals" ? "to" : ""} ${value?.value || ""}`
        : `Active subscriptions: ${value?.type || ""} ${value?.greater_than_or_equal_to || ""} - ${
            value?.less_than_or_equal_to || ""
          }`;
    case "totalSubscriptions":
      return value && value?.type && value?.type[0] !== "Within this range"
        ? `Total subscriptions: ${value?.type || ""} ${value?.type == "Equals" ? "to" : ""} ${value?.value || ""}`
        : `Total subscriptions: ${value?.type || ""} ${value?.greater_than_or_equal_to || ""} - ${
            value?.less_than_or_equal_to || ""
          }`;
    case "hasValidPaymentType":
      return `Has valid payment type: ${value}`;
    case "acceptMarketing":
      return `Accept marketing: ${value}`;
    case "city":
      return `City: ${value}`;
    case "state":
      return `State/province: ${value || ""}`;
    case "zipCode":
      return `Zipe code: ${value || ""}`;
    case "country":
      return `Country: ${value || ""}`;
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
