import {
  Bleed,
  BlockStack,
  Box,
  ButtonGroup,
  Card,
  Divider,
  Grid,
  IndexTable,
  Layout,
  Loading,
  Page,
  SkeletonBodyText,
  SkeletonDisplayText,
  SkeletonPage,
  SkeletonTabs,
  Tabs,
  Text,
} from "@shopify/polaris";
import React, { useCallback, useContext, useEffect, useState } from "react";
import BreadCrumbs from "../../../components/BreadCrumbs";
import { useNavigate } from "react-router-dom";
import { useAppBridge } from "@shopify/app-bridge-react";
import { AppContext } from "../../../components";
import { AnalyticsMenu } from "../../../components/AnalyticsMenu";
import { DateRangeSelector } from "../../../components/DateRangeSelector";
import axios from "axios";
import { getSessionToken } from "@shopify/app-bridge-utils";
import dateFormat from "dateformat";
import DynamicBarChart from "../../../components/DynamicBarChart";

function SkeletonLoadig() {
  return (
    <SkeletonPage primaryAction>
      <Layout>
        <Layout.Section>
          <BlockStack gap={"400"}>
            <SkeletonDisplayText />
            <Card padding={"0"}>
              <Box padding={"400"}>
                <SkeletonDisplayText size="small" />
              </Box>
              <Divider />
              <Box padding={"400"} background="bg-surface-secondary">
                <BlockStack gap={"400"}>
                  <Grid
                    gap={{
                      xs: "1rem",
                      sm: "1rem",
                      md: "1rem",
                      lg: "1rem",
                      xl: "1rem",
                    }}
                  >
                    <Grid.Cell
                      columnSpan={{
                        xs: 6,
                        sm: 6,
                        md: 2,
                        lg: 4,
                        xl: 4,
                      }}
                    >
                      <Card>
                        <BlockStack gap={"200"}>
                          <SkeletonDisplayText size="small" />
                          <SkeletonBodyText lines={2} />
                        </BlockStack>
                      </Card>
                    </Grid.Cell>
                    <Grid.Cell
                      columnSpan={{
                        xs: 6,
                        sm: 6,
                        md: 2,
                        lg: 4,
                        xl: 4,
                      }}
                    >
                      <Card>
                        <BlockStack gap={"200"}>
                          <SkeletonDisplayText size="small" />
                          <SkeletonBodyText lines={2} />
                        </BlockStack>
                      </Card>
                    </Grid.Cell>
                    <Grid.Cell
                      columnSpan={{
                        xs: 6,
                        sm: 6,
                        md: 2,
                        lg: 4,
                        xl: 4,
                      }}
                    >
                      <Card>
                        <BlockStack gap={"200"}>
                          <SkeletonDisplayText size="small" />
                          <SkeletonBodyText lines={2} />
                        </BlockStack>
                      </Card>
                    </Grid.Cell>
                  </Grid>
                  <Card padding={"0"}>
                    <Box padding={"400"}>
                      <SkeletonDisplayText size="small" />
                    </Box>
                    <Divider />
                    <SkeletonTabs count={3} />
                    <Divider />
                    <Box padding={"400"}>
                      <SkeletonBodyText lines={12} />
                    </Box>
                  </Card>
                </BlockStack>
              </Box>
            </Card>
            <Card padding={"0"}>
              <Box padding={"400"}>
                <SkeletonDisplayText size="small" />
              </Box>
              <Divider />
              <Box padding={"400"}>
                <SkeletonBodyText lines={12} />
              </Box>
            </Card>
          </BlockStack>
        </Layout.Section>
        <Layout.Section></Layout.Section>
      </Layout>
    </SkeletonPage>
  );
}

export default function UpcomingOrders() {
  const navigate = useNavigate();
  const appBridge = useAppBridge();
  const { apiUrl, selectedApp, setSelectedApp } = useContext(AppContext);
  const [loading, setLoading] = useState(true);
  const [btnLoading, setBtnLoading] = useState(false);
  const [toggleData, setToggleData] = useState(true);

  const today = new Date(new Date().setHours(0, 0, 0, 0));
  const tomorrow = new Date(new Date(new Date().setDate(today.getDate() + 1)).setHours(0, 0, 0, 0));

  const ranges = [
    {
      title: "Tomorrow",
      alias: "tomorrow",
      period: {
        since: tomorrow,
        until: tomorrow,
      },
    },
    {
      title: "Next 7 days",
      alias: "next7days",
      period: {
        since: tomorrow,
        until: new Date(new Date(new Date().setDate(today.getDate() + 7)).setHours(0, 0, 0, 0)),
      },
    },
    {
      title: "Next 30 days",
      alias: "next30days",
      period: {
        since: tomorrow,
        until: new Date(new Date(new Date().setDate(today.getDate() + 30)).setHours(0, 0, 0, 0)),
      },
    },
    {
      title: "Next 60 days",
      alias: "next60days",
      period: {
        since: tomorrow,
        until: new Date(new Date(new Date().setDate(today.getDate() + 60)).setHours(0, 0, 0, 0)),
      },
    },
    {
      title: "Next 90 days",
      alias: "next90days",
      period: {
        since: tomorrow,
        until: new Date(new Date(new Date().setDate(today.getDate() + 90)).setHours(0, 0, 0, 0)),
      },
    },
    {
      title: "Custom",
      alias: "custom",
      period: {
        since: tomorrow,
        until: tomorrow,
      },
    },
  ];
  const [activeDateRange, setActiveDateRange] = useState(ranges[2]);
  const [selectedUpcomingOverTimeTab, setSelectedUpcomingOverTimeTab] = useState(0);

  const [upcomingOrdersOverallData, setUpcomingOrdersOverallData] = useState(null);
  const [upcomingOrdersOverTimeRevenue, setUpcomingOrdersOverTimeRevenue] = useState([]);
  const [upcomingOrdersOverTimeItems, setUpcomingOrdersOverTimeItems] = useState([]);
  const [upcomingOrdersOverTimeOrders, setUpcomingOrdersOverTimeOrders] = useState([]);
  const [upcomingOrdersByVariants, setUpcomingOrdersByVariants] = useState([]);

  useEffect(() => {
    if (selectedApp !== "Subscription") {
      setSelectedApp("Subscription");
    }
  }, [selectedApp]);

  const fetchDetails = async () => {
    let sessionToken = await getSessionToken(appBridge);
    try {
      const response = await axios.get(
        `${apiUrl}subscription-upcoming-orders-analytics?date_filter=${
          activeDateRange?.title
        }&search_start_date=${dateFormat(activeDateRange?.period?.since, "isoDate")}&search_end_date=${dateFormat(
          activeDateRange?.period?.until,
          "isoDate",
        )}`,
        {
          headers: {
            Authorization: `Bearer ${sessionToken}`,
          },
        },
      );

      const { upcoming_orders_overall, upcoming_orders_over_time, upcoming_orders_by_variant } = response?.data;

      const transformData = (data, type) => {
        return [
          {
            name: type === "revenue" ? "Revenue" : type === "items" ? "Items" : "Orders",
            data: data?.map((entry) => ({
              key: entry.period,
              value: entry?.[`${type}`],
            })),
          },
        ];
      };

      const formattedDataByUpcomingOverTimeRevenue = transformData(upcoming_orders_over_time, "revenue");
      const formattedDataByUpcomingOverTimeItems = transformData(upcoming_orders_over_time, "items");
      const formattedDataByUpcomingOverTimeOrders = transformData(upcoming_orders_over_time, "order_count");

      setUpcomingOrdersOverallData(upcoming_orders_overall || null);
      setUpcomingOrdersOverTimeRevenue(formattedDataByUpcomingOverTimeRevenue || []);
      setUpcomingOrdersOverTimeItems(formattedDataByUpcomingOverTimeItems || []);
      setUpcomingOrdersOverTimeOrders(formattedDataByUpcomingOverTimeOrders || []);
      setUpcomingOrdersByVariants(upcoming_orders_by_variant || []);
    } catch (error) {
      setLoading(false);
    } finally {
      setLoading(false);
      setToggleData(false);
      setBtnLoading(false);
    }
  };

  useEffect(() => {
    if (toggleData) fetchDetails();
  }, [toggleData]);

  const upcomingOverTimeTabs = [
    {
      id: "revenue-1",
      content: "Revenue",
      panelID: "revenue-content-1",
    },
    {
      id: "items-1",
      content: "Items",
      panelID: "items-content-1",
    },
    {
      id: "orders-1",
      content: "Orders",
      panelID: "orders-content-1",
    },
  ];

  const handleUpcomingOverTimeTabTabChange = useCallback(
    (selectedTabIndex) => setSelectedUpcomingOverTimeTab(selectedTabIndex),
    [],
  );

  const orders = [
    {
      id: "1",
      product: "Product 1",
      variant: "Variant 1",
      revenue: "$100",
      total: 10,
      orders: 5,
    },
    {
      id: "2",
      product: "Product 2",
      variant: "Variant 2",
      revenue: "$200",
      total: 20,
      orders: 10,
    },
    // Add more orders as needed
  ];

  const rowMarkup = upcomingOrdersByVariants?.map(
    ({ variant_id, product_id, title, variant_title, revenue, items, order_count }, index) => (
      <IndexTable.Row id={variant_id} key={variant_id} position={index}>
        <IndexTable.Cell>
          <Text variant="bodyMd" fontWeight="bold" as="span">
            {title}
          </Text>
        </IndexTable.Cell>
        <IndexTable.Cell>{variant_title || ""}</IndexTable.Cell>
        <IndexTable.Cell>
          <Text as="span" alignment="end" numeric>
            {window.SHOPCURRENCY || '$'}{revenue.toFixed(2)}
          </Text>
        </IndexTable.Cell>
        <IndexTable.Cell>{items}</IndexTable.Cell>
        <IndexTable.Cell>{order_count}</IndexTable.Cell>
      </IndexTable.Row>
    ),
  );

  const pages = [
    { name: "Subscription", href: "/", current: false },
    { name: "Analytics", href: "/subscription/analytics/checkout", current: false },
    { name: "Upcoming Orders", href: "#", current: true },
  ];

  return (
    <>
       {/*<BreadCrumbs pages={pages} />*/}
      {btnLoading && <Loading />}
      {loading ? (
        <SkeletonLoadig />
      ) : (
        <Page title="Upcoming orders" secondaryActions={<AnalyticsMenu activeMenu="upcoming-orders" />}>
          <Layout>
            <Layout.Section>
              <BlockStack gap={"400"}>
                <ButtonGroup>
                  <DateRangeSelector
                    activeDateRange={activeDateRange}
                    setActiveDateRange={setActiveDateRange}
                    ranges={ranges}
                    onApply={() => {
                      setToggleData(true);
                      setBtnLoading(true);
                    }}
                    loading={btnLoading}
                    disableDatesAfter={new Date(new Date().setDate(new Date().getDate() + 90))}
                  />
                </ButtonGroup>
                <Card padding={"0"}>
                  <Box padding={"400"}>
                    <BlockStack>
                      <Text as="h2" variant="headingMd">
                        Upcoming orders
                      </Text>
                    </BlockStack>
                  </Box>
                  <Divider />
                  <Box padding={"400"} background="bg-surface-secondary">
                    <BlockStack gap={"400"}>
                      <Grid gap={{ xs: "1rem", sm: "1rem", md: "1rem", lg: "1rem", xl: "1rem" }}>
                        <Grid.Cell columnSpan={{ xs: 6, sm: 6, md: 2, lg: 4, xl: 4 }}>
                          <Card>
                            <BlockStack gap={"200"}>
                              <Text as="h3" variant="headingSm">
                                Gross Revenue
                              </Text>
                              <Text as="span" variant="headingLg" fontWeight="regular">
                                {window.SHOPCURRENCY || '$'}{upcomingOrdersOverallData?.sales || 0.0}
                              </Text>
                            </BlockStack>
                          </Card>
                        </Grid.Cell>
                        <Grid.Cell columnSpan={{ xs: 6, sm: 6, md: 2, lg: 4, xl: 4 }}>
                          <Card>
                            <BlockStack gap={"200"}>
                              <Text as="h3" variant="headingSm">
                                Items
                              </Text>
                              <Text as="span" variant="headingLg" fontWeight="regular">
                                {upcomingOrdersOverallData?.items || 0}
                              </Text>
                            </BlockStack>
                          </Card>
                        </Grid.Cell>
                        <Grid.Cell columnSpan={{ xs: 6, sm: 6, md: 2, lg: 4, xl: 4 }}>
                          <Card>
                            <BlockStack gap={"200"}>
                              <Text as="h3" variant="headingSm">
                                Orders
                              </Text>
                              <Text as="span" variant="headingLg" fontWeight="regular">
                                {upcomingOrdersOverallData?.order_count || 0}
                              </Text>
                            </BlockStack>
                          </Card>
                        </Grid.Cell>
                      </Grid>
                      <Card>
                        <BlockStack gap={"100"}>
                          <Bleed marginBlockStart={"400"} marginInline={"400"}>
                            <Box paddingBlockStart={"400"} paddingBlockEnd={"100"} paddingInline={"400"}>
                              <Text as="p" variant="headingSm" tone="subdued">
                                Upcoming - over time
                              </Text>
                            </Box>
                          </Bleed>
                          <Bleed marginInline={"400"}>
                            <Divider />
                            <Tabs
                              tabs={upcomingOverTimeTabs}
                              selected={selectedUpcomingOverTimeTab}
                              onSelect={handleUpcomingOverTimeTabTabChange}
                            />
                            <Divider />
                          </Bleed>
                          <Box paddingBlockStart={"400"}>
                            <DynamicBarChart
                              data={
                                selectedUpcomingOverTimeTab === 0
                                  ? upcomingOrdersOverTimeRevenue
                                  : selectedUpcomingOverTimeTab === 1
                                  ? upcomingOrdersOverTimeItems
                                  : upcomingOrdersOverTimeOrders
                              }
                              type={
                                selectedUpcomingOverTimeTab === 0
                                  ? "price"
                                  : selectedUpcomingOverTimeTab === 1
                                  ? "number"
                                  : "number"
                              }
                              showLegend={false}
                            />
                          </Box>
                        </BlockStack>
                      </Card>
                    </BlockStack>
                  </Box>
                </Card>
                <Card padding={"0"}>
                  <Box padding={"400"}>
                    <BlockStack>
                      <Text as="h2" variant="headingMd">
                        Upcoming by product
                      </Text>
                    </BlockStack>
                  </Box>
                  <Divider />
                  <IndexTable
                    resourceName={{
                      singular: "order",
                      plural: "orders",
                    }}
                    itemCount={orders.length}
                    selectable={false}
                    headings={[
                      { title: "Product" },
                      { title: "Variant" },
                      { title: "Gross revenue", alignment: "end" },
                      { title: "Items" },
                      { title: "Orders" },
                    ]}
                  >
                    {rowMarkup}
                  </IndexTable>
                </Card>
              </BlockStack>
            </Layout.Section>
            <Layout.Section></Layout.Section>
          </Layout>
        </Page>
      )}
    </>
  );
}
