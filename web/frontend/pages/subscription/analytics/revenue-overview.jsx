import {
  Bleed,
  BlockStack,
  Box,
  ButtonGroup,
  Card,
  Divider,
  Grid,
  Icon,
  InlineStack,
  Layout,
  Loading,
  Page,
  SkeletonBodyText,
  SkeletonDisplayText,
  SkeletonPage,
  Tabs,
  Text,
} from "@shopify/polaris";
import React, { useCallback, useContext, useEffect, useState } from "react";
import BreadCrumbs from "../../../components/BreadCrumbs";
import { DonutChart } from "@shopify/polaris-viz";
import { useNavigate } from "react-router-dom";
import { useAppBridge } from "@shopify/app-bridge-react";
import { AppContext } from "../../../components";
import { AnalyticsMenu } from "../../../components/AnalyticsMenu";
import { DateRangeSelector } from "../../../components/DateRangeSelector";
import axios from "axios";
import { getSessionToken } from "@shopify/app-bridge-utils";
import dateFormat from "dateformat";
import DynamicLineChart from "../../../components/DynamicLineChart";
import DynamicBarChart from "../../../components/DynamicBarChart";

function SkeletonLoading() {
  return (
    <SkeletonPage primaryAction>
      <Layout>
        <Layout.Section>
          <BlockStack gap={"400"}>
            <SkeletonDisplayText />
            <Card padding={"0"}>
              <Box padding={"400"}>
                <BlockStack gap={"200"}>
                  <SkeletonDisplayText size="small" />
                  <SkeletonBodyText lines={1} />
                </BlockStack>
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
                        md: 3,
                        lg: 4,
                        xl: 4,
                      }}
                    >
                      <Card>
                        <BlockStack gap={"200"}>
                          <SkeletonDisplayText size="small" />
                          <SkeletonBodyText lines={1} />
                          <SkeletonDisplayText size="small" maxWidth="100%" />
                          <SkeletonDisplayText size="small" maxWidth="100%" />
                        </BlockStack>
                      </Card>
                    </Grid.Cell>
                    <Grid.Cell
                      columnSpan={{
                        xs: 6,
                        sm: 6,
                        md: 3,
                        lg: 4,
                        xl: 4,
                      }}
                    >
                      <Card>
                        <BlockStack gap={"200"}>
                          <SkeletonDisplayText size="small" />
                          <SkeletonBodyText lines={1} />
                          <SkeletonDisplayText size="small" maxWidth="100%" />
                          <SkeletonDisplayText size="small" maxWidth="100%" />
                        </BlockStack>
                      </Card>
                    </Grid.Cell>
                    <Grid.Cell
                      columnSpan={{
                        xs: 6,
                        sm: 6,
                        md: 3,
                        lg: 4,
                        xl: 4,
                      }}
                    >
                      <Card>
                        <BlockStack gap={"200"}>
                          <SkeletonDisplayText size="small" />
                          <SkeletonBodyText lines={1} />
                          <SkeletonDisplayText size="small" maxWidth="100%" />
                          <SkeletonDisplayText size="small" maxWidth="100%" />
                        </BlockStack>
                      </Card>
                    </Grid.Cell>
                  </Grid>
                  <Card>
                    <BlockStack gap={"300"}>
                      <Bleed marginBlockStart={"400"} marginInline={"400"}>
                        <Box paddingBlockStart={"400"} paddingBlockEnd={"100"} paddingInline={"400"}>
                          <SkeletonDisplayText size="small" />
                        </Box>
                      </Bleed>
                      <DonutChart
                        theme="DonutChart"
                        isAnimated
                        data={[
                          {
                            data: [],
                            name: "Subscription",
                          },
                          {
                            data: [],
                            name: "Non-subscription",
                          },
                        ]}
                        legendPosition="right"
                        showLegend={false}
                        state="Loading"
                      />
                    </BlockStack>
                  </Card>
                  <Card>
                    <BlockStack gap={"100"}>
                      <Bleed marginBlockStart={"400"} marginInline={"400"}>
                        <Box paddingBlockStart={"400"} paddingBlockEnd={"100"} paddingInline={"400"}>
                          <SkeletonDisplayText size="small" />
                        </Box>
                      </Bleed>
                      <Bleed marginInline={"400"}>
                        <Divider />
                        <Box padding={"400"}>
                          <SkeletonBodyText lines={1} />
                        </Box>
                        <Divider />
                      </Bleed>
                      <Box paddingBlockStart={"400"}>
                        <SkeletonBodyText lines={12} />
                      </Box>
                    </BlockStack>
                  </Card>
                </BlockStack>
              </Box>
            </Card>
          </BlockStack>
        </Layout.Section>
        <Layout.Section></Layout.Section>
      </Layout>
    </SkeletonPage>
  );
}

export default function RevenueOverview() {
  const navigate = useNavigate();
  const appBridge = useAppBridge();
  const { apiUrl, selectedApp, setSelectedApp } = useContext(AppContext);
  const [loading, setLoading] = useState(true);
  const [btnLoading, setBtnLoading] = useState(false);
  const [toggleData, setToggleData] = useState(true);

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
      title: "Last 7 days",
      alias: "last7days",
      period: {
        since: new Date(new Date(new Date().setDate(today.getDate() - 7)).setHours(0, 0, 0, 0)),
        until: yesterday,
      },
    },
    {
      title: "Last 30 days",
      alias: "last30days",
      period: {
        since: new Date(new Date(new Date().setDate(today.getDate() - 30)).setHours(0, 0, 0, 0)),
        until: yesterday,
      },
    },
    {
      title: "Last 60 days",
      alias: "last60days",
      period: {
        since: new Date(new Date(new Date().setDate(today.getDate() - 60)).setHours(0, 0, 0, 0)),
        until: yesterday,
      },
    },
    {
      title: "Last 90 days",
      alias: "last90days",
      period: {
        since: new Date(new Date(new Date().setDate(today.getDate() - 90)).setHours(0, 0, 0, 0)),
        until: yesterday,
      },
    },
    {
      title: "Last 6 months",
      alias: "last6months",
      period: {
        since: new Date(new Date(today).setMonth(today.getMonth() - 6)),
        until: new Date(yesterday),
      },
    },
    {
      title: "Last 9 months",
      alias: "last9months",
      period: {
        since: new Date(new Date(today).setMonth(today.getMonth() - 9)),
        until: new Date(yesterday),
      },
    },
    {
      title: "Custom",
      alias: "custom",
      period: {
        since: today,
        until: today,
      },
    },
  ];

  const [activeDateRange, setActiveDateRange] = useState(ranges[2]);
  const [selectedRevenueTab, setSelectedRevenueTab] = useState(0);
  const [selectedActivityTab, setSelectedActivityTab] = useState(0);
  const [selectedSubscriptionOrderItemsTabs, setSelectedSubscriptionOrderItemsTabs] = useState(0);

  const [allOrders, setAllOrders] = useState(null);
  const [totalRevenueOverTimeTotal, setTotalRevenueOverTimeTotal] = useState([]);
  const [totalRevenueOverTimeOrders, setTotalRevenueOverTimeOrders] = useState([]);
  const [totalRevenueOverTimeAov, setTotalRevenueOverTimeAov] = useState([]);

  const [nonSubscriptionData, setNonSubscriptionData] = useState(null);
  const [subscriptionData, setSubscriptionData] = useState(null);
  const [subscriptionAllOrdersData, setSubscriptionAllOrdersData] = useState(null);
  const [subscriptionCheckoutOrdersData, setSubscriptionCheckoutOrdersData] = useState(null);
  const [subscriptionRecurringOrdersData, setSubscriptionRecurringOrdersData] = useState(null);

  const [activityOverTimeRevenue, setActivityOverTimeRevenue] = useState([]);
  const [activityOverTimeOrders, setActivityOverTimeOrders] = useState([]);
  const [activityOverTimeAov, setActivityOverTimeAov] = useState([]);

  const [subscriptionCheckoutAllItemsMetrics, setSubscriptionCheckoutAllItemsMetrics] = useState(null);
  const [subscriptionRecurringAllItemsMetrics, setSubscriptionRecurringAllItemsMetrics] = useState(null);
  const [subscriptionOnetimeAllItemsMetrics, setSubscriptionOnetimeAllItemsMetrics] = useState(null);

  const [activityOverTimeGrossSales, setActivityOverTimeGrossSales] = useState([]);
  const [activityOverTimeQuantity, setActivityOverTimeQuantity] = useState([]);
  const [activityOverTimeAvgSales, setActivityOverTimeAvgSales] = useState([]);

  useEffect(() => {
    if (selectedApp !== "Subscription") {
      setSelectedApp("Subscription");
    }
  }, [selectedApp]);

  const fetchDetails = async () => {
    let sessionToken = await getSessionToken(appBridge);
    try {
      const response = await axios.get(
        `${apiUrl}subscription-revenue?date_filter=${activeDateRange?.title}&search_start_date=${dateFormat(
          activeDateRange?.period?.since,
          "isoDate",
        )}&search_end_date=${dateFormat(activeDateRange?.period?.until, "isoDate")}`,
        {
          headers: {
            Authorization: `Bearer ${sessionToken}`,
          },
        },
      );

      const {
        all_orders,
        total_revenue_over_time,
        non_subscription,
        subscription,
        subscription_all_orders,
        subscription_checkout_orders,
        subscription_recurring_orders,
        subscription_orders_total_revenue_over_time,
        subscription_checkout_all_items_metrics,
        subscription_recurring_all_items_metrics,
        subscription_onetime_all_items_metrics,
        subscription_order_items_metrics_over_time,
      } = response?.data;

      const transformData = (data, type) => {
        return [
          {
            name: "Subscripton",
            data: data?.map((entry) => ({
              key: entry.name,
              value: entry?.[`subscription_${type}`],
            })),
          },
          {
            name: "Non-subscription",
            data: data?.map((entry) => ({
              key: entry.name,
              value: entry?.[`non_subscription_${type}`],
            })),
          },
        ];
      };

      const formattedDataByTotalRevenueOverTimeTotal = transformData(total_revenue_over_time, "revenue");
      const formattedDataByTotalRevenueOverTimeOrders = transformData(total_revenue_over_time, "orders");
      const formattedDataByTotalRevenueOverTimeAOV = transformData(total_revenue_over_time, "aov");

      const transformDataSubscriptionOrders = (data, type) => {
        return [
          {
            name: "Recurring orders",
            data: data?.map((entry) => ({
              key: entry.name,
              value: entry?.[`subscription_recurring_${type}`],
            })),
          },
          {
            name: "Checkout orders",
            data: data?.map((entry) => ({
              key: entry.name,
              value: entry?.[`subscription_checkout_${type}`],
            })),
          },
        ];
      };

      const formattedDataActivityOverTimeRevenue = transformDataSubscriptionOrders(
        subscription_orders_total_revenue_over_time,
        "revenue",
      );
      const formattedDataActivityOverTimeOrders = transformDataSubscriptionOrders(
        subscription_orders_total_revenue_over_time,
        "orders",
      );
      const formattedDataActivityOverTimeAOV = transformDataSubscriptionOrders(
        subscription_orders_total_revenue_over_time,
        "aov",
      );

      const transformDataSubscriptionOrdersItems = (data, type, subType) => {
        return [
          {
            name: "Subscription - Chceckout",
            data: data[`${type}`]?.map((entry) => ({
              key: entry.period,
              value: entry?.[`checkout_${subType}`],
            })),
          },
          {
            name: "One-time",
            data: data[`${type}`]?.map((entry) => ({
              key: entry.period,
              value: entry?.[`onetime_${subType}`],
            })),
          },
          {
            name: "Subscription - Recurring",
            data: data[`${type}`]?.map((entry) => ({
              key: entry.period,
              value: entry?.[`recurring_${subType}`],
            })),
          },
        ];
      };

      const formattedDataActivityOverTimeGrossSales = transformDataSubscriptionOrdersItems(
        subscription_order_items_metrics_over_time,
        "gross_sales",
        "sales",
      );
      const formattedDataActivityOverTimeQuantity = transformDataSubscriptionOrdersItems(
        subscription_order_items_metrics_over_time,
        "quantity",
        "units",
      );
      const formattedDataActivityOverTimeAvgSales = transformDataSubscriptionOrdersItems(
        subscription_order_items_metrics_over_time,
        "avg_sales",
        "avg_gross_sale",
      );

      setAllOrders(all_orders || null);
      setTotalRevenueOverTimeTotal(formattedDataByTotalRevenueOverTimeTotal || []);
      setTotalRevenueOverTimeOrders(formattedDataByTotalRevenueOverTimeOrders || []);
      setTotalRevenueOverTimeAov(formattedDataByTotalRevenueOverTimeAOV || []);
      setNonSubscriptionData(non_subscription || null);
      setSubscriptionData(subscription || null);
      setSubscriptionAllOrdersData(subscription_all_orders || null);
      setSubscriptionCheckoutOrdersData(subscription_checkout_orders || null);
      setSubscriptionRecurringOrdersData(subscription_recurring_orders || null);
      setActivityOverTimeRevenue(formattedDataActivityOverTimeRevenue || []);
      setActivityOverTimeOrders(formattedDataActivityOverTimeOrders || []);
      setActivityOverTimeAov(formattedDataActivityOverTimeAOV || []);
      setSubscriptionCheckoutAllItemsMetrics(subscription_checkout_all_items_metrics || null);
      setSubscriptionRecurringAllItemsMetrics(subscription_recurring_all_items_metrics || null);
      setSubscriptionOnetimeAllItemsMetrics(subscription_onetime_all_items_metrics || null);
      setActivityOverTimeGrossSales(formattedDataActivityOverTimeGrossSales || []);
      setActivityOverTimeQuantity(formattedDataActivityOverTimeQuantity || []);
      setActivityOverTimeAvgSales(formattedDataActivityOverTimeAvgSales || []);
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

  const revenueTabs = [
    {
      id: "total-1",
      content: "Total",
      panelID: "total-content-1",
    },
    {
      id: "orders-1",
      content: "Orders",
      panelID: "orders-content-1",
    },
    {
      id: "aov-1",
      content: "AOV",
      panelID: "aov-content-1",
    },
  ];

  const handleRevenueTabChange = useCallback((selectedTabIndex) => setSelectedRevenueTab(selectedTabIndex), []);
  const handleActivityTabChange = useCallback((selectedTabIndex) => setSelectedActivityTab(selectedTabIndex), []);
  const handlSubscriptionOrderItemsTabChange = useCallback(
    (selectedTabIndex) => setSelectedSubscriptionOrderItemsTabs(selectedTabIndex),
    [],
  );

  const activityOverTimeTabs = [
    {
      id: "revenue-1",
      content: "Revenue",
      panelID: "revenue-content-1",
    },
    {
      id: "orders-1",
      content: "Orders",
      panelID: "orders-content-1",
    },
    {
      id: "aov-1",
      content: "AOV",
      panelID: "aov-content-1",
    },
  ];

  const subscriptionOrderItemsTabs = [
    {
      id: "gross-sales-1",
      content: "Gross sales",
      panelID: "gross-sales-content-1",
    },
    {
      id: "quantity-1",
      content: "Quantity",
      panelID: "quantity-content-1",
    },
    {
      id: "avg-sales-1",
      content: "Avg sales",
      panelID: "avg-sales-content-1",
    },
  ];

  const pages = [
    { name: "Subscription", href: "/", current: false },
    { name: "Analytics", href: "/subscription/analytics/checkout", current: false },
    { name: "Revenue overview", href: "#", current: true },
  ];

  return (
    <>
       {/*<BreadCrumbs pages={pages} />*/}
      {btnLoading && <Loading />}
      {loading ? (
        <SkeletonLoading />
      ) : (
        <Page title="Revenue overview" secondaryActions={<AnalyticsMenu activeMenu="revenue-overview" />}>
          <Layout>
            <Layout.Section>
              <BlockStack gap={"400"}>
                <ButtonGroup>
                  <DateRangeSelector
                    type="days"
                    activeDateRange={activeDateRange}
                    setActiveDateRange={setActiveDateRange}
                    ranges={ranges}
                    onApply={() => {
                      setToggleData(true);
                      setBtnLoading(true);
                    }}
                    loading={btnLoading}
                  />
                </ButtonGroup>
                <Card padding={"0"}>
                  <Box padding={"400"}>
                    <BlockStack>
                      <Text as="h2" variant="headingMd">
                        Subscription vs. non-subscription revenue
                      </Text>
                      <Text as="span" tone="subdued">
                        See how your Recharge subscription orders contribute to your overall store sales.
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
                                All revenue
                              </Text>
                              <Text as="span" variant="headingLg" fontWeight="regular">
                                {window.SHOPCURRENCY || '$'}{allOrders?.metrics?.sales?.toFixed(2) || "0.00"}
                              </Text>
                              <Box padding={"200"} background="bg-surface-secondary" borderRadius="200">
                                <InlineStack gap={"200"} align="space-between" blockAlign="center">
                                  <Text as="span" variant="headingSm" fontWeight="regular">
                                    Orders
                                  </Text>
                                  <InlineStack blockAlign="center" gap={"200"}>
                                    <Text as="span" variant="headingSm" fontWeight="regular">
                                      {allOrders?.metrics?.count || "0"}
                                    </Text>
                                  </InlineStack>
                                </InlineStack>
                              </Box>
                              <Box padding={"200"} background="bg-surface-secondary" borderRadius="200">
                                <InlineStack gap={"200"} align="space-between" blockAlign="center">
                                  <Text as="span" variant="headingSm" fontWeight="regular">
                                    AOV
                                  </Text>
                                  <InlineStack blockAlign="center" gap={"200"}>
                                    <Text as="span" variant="headingSm" fontWeight="regular">
                                      {window.SHOPCURRENCY || '$'}{allOrders?.metrics?.aov?.toFixed(2) || "0.00"}
                                    </Text>
                                  </InlineStack>
                                </InlineStack>
                              </Box>
                            </BlockStack>
                          </Card>
                        </Grid.Cell>
                        <Grid.Cell columnSpan={{ xs: 6, sm: 6, md: 2, lg: 4, xl: 4 }}>
                          <Card>
                            <BlockStack gap={"200"}>
                              <Text as="h3" variant="headingSm">
                                Subscription
                              </Text>
                              <Text as="span" variant="headingLg" fontWeight="regular">
                                {window.SHOPCURRENCY || '$'}{subscriptionData?.metrics?.sales?.toFixed(2) || "0.00"}
                              </Text>
                              <Box padding={"200"} background="bg-surface-secondary" borderRadius="200">
                                <InlineStack gap={"200"} align="space-between" blockAlign="center">
                                  <Text as="span" variant="headingSm" fontWeight="regular">
                                    Orders
                                  </Text>
                                  <InlineStack blockAlign="center" gap={"200"}>
                                    <Text as="span" variant="headingSm" fontWeight="regular">
                                      {subscriptionData?.metrics?.count || "0"}
                                    </Text>
                                  </InlineStack>
                                </InlineStack>
                              </Box>
                              <Box padding={"200"} background="bg-surface-secondary" borderRadius="200">
                                <InlineStack gap={"200"} align="space-between" blockAlign="center">
                                  <Text as="span" variant="headingSm" fontWeight="regular">
                                    AOV
                                  </Text>
                                  <InlineStack blockAlign="center" gap={"200"}>
                                    <Text as="span" variant="headingSm" fontWeight="regular">
                                      {window.SHOPCURRENCY || '$'}{subscriptionData?.metrics?.aov?.toFixed(2) || "0.00"}
                                    </Text>
                                  </InlineStack>
                                </InlineStack>
                              </Box>
                            </BlockStack>
                          </Card>
                        </Grid.Cell>
                        <Grid.Cell columnSpan={{ xs: 6, sm: 6, md: 2, lg: 4, xl: 4 }}>
                          <Card>
                            <BlockStack gap={"200"}>
                              <Text as="h3" variant="headingSm">
                                Non Subscription
                              </Text>
                              <Text as="span" variant="headingLg" fontWeight="regular">
                                {window.SHOPCURRENCY || '$'}{nonSubscriptionData?.metrics?.sales?.toFixed(2) || "0.00"}
                              </Text>
                              <Box padding={"200"} background="bg-surface-secondary" borderRadius="200">
                                <InlineStack gap={"200"} align="space-between" blockAlign="center">
                                  <Text as="span" variant="headingSm" fontWeight="regular">
                                    Orders
                                  </Text>
                                  <InlineStack blockAlign="center" gap={"200"}>
                                    <Text as="span" variant="headingSm" fontWeight="regular">
                                      {nonSubscriptionData?.metrics?.count || "0"}
                                    </Text>
                                  </InlineStack>
                                </InlineStack>
                              </Box>
                              <Box padding={"200"} background="bg-surface-secondary" borderRadius="200">
                                <InlineStack gap={"200"} align="space-between" blockAlign="center">
                                  <Text as="span" variant="headingSm" fontWeight="regular">
                                    AOV
                                  </Text>
                                  <InlineStack blockAlign="center" gap={"200"}>
                                    <Text as="span" variant="headingSm" fontWeight="regular">
                                      {window.SHOPCURRENCY || '$'}{nonSubscriptionData?.metrics?.aov?.toFixed(2) || "0.00"}
                                    </Text>
                                  </InlineStack>
                                </InlineStack>
                              </Box>
                            </BlockStack>
                          </Card>
                        </Grid.Cell>
                      </Grid>
                      <Card>
                        <BlockStack gap={"300"}>
                          <Bleed marginBlockStart={"400"} marginInline={"400"}>
                            <Box paddingBlockStart={"400"} paddingBlockEnd={"100"} paddingInline={"400"}>
                              <Text as="p" variant="headingSm" tone="subdued">
                                Revenue by type
                              </Text>
                            </Box>
                          </Bleed>
                          <DonutChart
                            theme="DonutChart"
                            isAnimated
                            data={[
                              {
                                data: [
                                  {
                                    key: "Subscription",
                                    value: subscriptionData?.metrics?.sales || 0,
                                  },
                                ],
                                name: "Subscription",
                              },
                              {
                                data: [
                                  {
                                    key: "Non-subscription",
                                    value: nonSubscriptionData?.metrics?.sales || 0,
                                  },
                                ],
                                name: "Non-subscription",
                              },
                            ]}
                            legendPosition="right"
                            showLegend
                            renderInnerValueContent={(value) => {
                              const activeValue = value?.activeValue?.toFixed(2) || 0;
                              const totalValue = value?.totalValue?.toFixed(2) || 0;
                              return (
                                <BlockStack gap={"100"}>
                                  <Text
                                    as="span"
                                    variant="headingXl"
                                    fontWeight="medium"
                                    tone="subdued"
                                    alignment="center"
                                  >
                                    {window.SHOPCURRENCY || '$'}{activeValue || totalValue}
                                  </Text>
                                  <Text
                                    as="span"
                                    variant="headingMd"
                                    fontWeight="regular"
                                    tone="subdued"
                                    alignment="center"
                                  >
                                    Total revenue
                                  </Text>
                                </BlockStack>
                              );
                            }}
                            renderLegendContent={() => (
                              <table class="_Table_1h9pq_1" style={{ maxWidth: "250px", width: "100%" }}>
                                <tbody>
                                  <tr
                                    data-color-vision-event-watch="true"
                                    data-color-vision-event-type="singleItem"
                                    data-color-vision-event-index="0"
                                    style={{ opacity: 1, transition: "opacity 100ms" }}
                                  >
                                    <td class="_ColorPreview_bcym0_1">
                                      <span
                                        class="_ColorPreview_t4h1x_144"
                                        style={{
                                          background:
                                            "linear-gradient(305deg, rgb(7, 158, 225) 0%, rgb(46, 185, 245) 100%)",
                                          height: "12px",
                                          width: "12px",
                                        }}
                                      ></span>
                                    </td>
                                    <td
                                      class="_Name_bcym0_5"
                                      title="Subscription"
                                      style={{ color: "rgb(112, 112, 123)" }}
                                    >
                                      <span>Subscription</span>
                                    </td>
                                    <td class="_alignRight_bcym0_17" width="70">
                                      <span style={{ color: "rgb(112, 112, 123)" }}>
                                        {window.SHOPCURRENCY || '$'}{subscriptionData?.metrics?.sales || 0}
                                      </span>
                                    </td>
                                    <td
                                      class="_alignLeft_bcym0_13"
                                      width="34"
                                      style={{ minWidth: "34px", paddingLeft: "4px" }}
                                    >
                                      <span style={{ color: "rgb(112, 112, 123)" }}>
                                        ({`${subscriptionData?.percentage}%`})
                                      </span>
                                    </td>
                                  </tr>
                                  <tr
                                    data-color-vision-event-watch="true"
                                    data-color-vision-event-type="singleItem"
                                    data-color-vision-event-index="1"
                                    style={{ opacity: 1, transition: "opacity 100ms" }}
                                  >
                                    <td class="_ColorPreview_bcym0_1">
                                      <span
                                        class="_ColorPreview_t4h1x_144"
                                        style={{
                                          background:
                                            "linear-gradient(305deg, rgb(106, 66, 233) 0%, rgb(143, 113, 239) 100%)",
                                          height: "12px",
                                          width: "12px",
                                        }}
                                      ></span>
                                    </td>
                                    <td
                                      class="_Name_bcym0_5"
                                      title="Non-subscription"
                                      style={{ color: "rgb(112, 112, 123)" }}
                                    >
                                      <span>Non-subscription</span>
                                    </td>
                                    <td class="_alignRight_bcym0_17" width="54.18000000000001">
                                      <span style={{ color: "rgb(112, 112, 123)" }}>
                                        {window.SHOPCURRENCY || '$'}{nonSubscriptionData?.metrics?.sales || 0}
                                      </span>
                                    </td>
                                    <td
                                      class="_alignLeft_bcym0_13"
                                      width="34"
                                      style={{ minWidth: "34px", paddingLeft: "4px" }}
                                    >
                                      <span style={{ color: "rgb(112, 112, 123)" }}>
                                        ({`${nonSubscriptionData?.percentage}%`})
                                      </span>
                                    </td>
                                  </tr>
                                </tbody>
                              </table>
                            )}
                          />
                        </BlockStack>
                      </Card>
                      <Card>
                        <BlockStack gap={"100"}>
                          <Bleed marginBlockStart={"400"} marginInline={"400"}>
                            <Box paddingBlockStart={"400"} paddingBlockEnd={"100"} paddingInline={"400"}>
                              <Text as="p" variant="headingSm" tone="subdued">
                                Total revenue - over time
                              </Text>
                            </Box>
                          </Bleed>
                          <Bleed marginInline={"400"}>
                            <Divider />
                            <Tabs tabs={revenueTabs} selected={selectedRevenueTab} onSelect={handleRevenueTabChange} />
                            <Divider />
                          </Bleed>
                          <Box paddingBlockStart={"400"}>
                            {selectedRevenueTab === 0 ? (
                              <DynamicBarChart data={totalRevenueOverTimeTotal} type="price" />
                            ) : selectedRevenueTab === 1 ? (
                              <DynamicBarChart data={totalRevenueOverTimeOrders} type="number" />
                            ) : (
                              <DynamicLineChart data={totalRevenueOverTimeAov} type="price" />
                            )}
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
                        Subscription orders
                      </Text>
                      <Text as="span" tone="subdued">
                        Track subscription order activity and revenue across checkout and recurring subscription orders.
                      </Text>
                    </BlockStack>
                  </Box>
                  <Divider />
                  <Box padding={"400"} background="bg-surface-secondary">
                    <BlockStack gap={"400"}>
                      <Grid gap={{ xs: "1rem", sm: "1rem", md: "1rem", lg: "1rem", xl: "1rem" }}>
                        <Grid.Cell columnSpan={{ xs: 6, sm: 6, md: 3, lg: 4, xl: 4 }}>
                          <Card>
                            <BlockStack gap={"200"}>
                              <Text as="h3" variant="headingSm">
                                All orders
                              </Text>
                              <Text as="span" variant="headingLg" fontWeight="regular">
                                {window.SHOPCURRENCY || '$'}{subscriptionAllOrdersData?.sales || "0.00"}
                              </Text>
                              <Box padding={"200"} background="bg-surface-secondary" borderRadius="200">
                                <InlineStack gap={"200"} align="space-between" blockAlign="center">
                                  <Text as="span" variant="headingSm" fontWeight="regular">
                                    Orders
                                  </Text>
                                  <InlineStack blockAlign="center" gap={"200"}>
                                    <Text as="span" variant="headingSm" fontWeight="regular">
                                      {subscriptionAllOrdersData?.count || "0"}
                                    </Text>
                                  </InlineStack>
                                </InlineStack>
                              </Box>
                              <Box padding={"200"} background="bg-surface-secondary" borderRadius="200">
                                <InlineStack gap={"200"} align="space-between" blockAlign="center">
                                  <Text as="span" variant="headingSm" fontWeight="regular">
                                    AOV
                                  </Text>
                                  <InlineStack blockAlign="center" gap={"200"}>
                                    <Text as="span" variant="headingSm" fontWeight="regular">
                                      {window.SHOPCURRENCY || '$'}{subscriptionAllOrdersData?.aov || "0.00"}
                                    </Text>
                                  </InlineStack>
                                </InlineStack>
                              </Box>
                            </BlockStack>
                          </Card>
                        </Grid.Cell>
                        <Grid.Cell columnSpan={{ xs: 6, sm: 6, md: 3, lg: 4, xl: 4 }}>
                          <Card>
                            <BlockStack gap={"200"}>
                              <Text as="h3" variant="headingSm">
                                Checkout orders
                              </Text>
                              <Text as="span" variant="headingLg" fontWeight="regular">
                                {window.SHOPCURRENCY || '$'}{subscriptionCheckoutOrdersData?.sales || "0.00"}
                              </Text>
                              <Box padding={"200"} background="bg-surface-secondary" borderRadius="200">
                                <InlineStack gap={"200"} align="space-between" blockAlign="center">
                                  <Text as="span" variant="headingSm" fontWeight="regular">
                                    Orders
                                  </Text>
                                  <InlineStack blockAlign="center" gap={"200"}>
                                    <Text as="span" variant="headingSm" fontWeight="regular">
                                      {subscriptionCheckoutOrdersData?.count || "0"}
                                    </Text>
                                  </InlineStack>
                                </InlineStack>
                              </Box>
                              <Box padding={"200"} background="bg-surface-secondary" borderRadius="200">
                                <InlineStack gap={"200"} align="space-between" blockAlign="center">
                                  <Text as="span" variant="headingSm" fontWeight="regular">
                                    AOV
                                  </Text>
                                  <InlineStack blockAlign="center" gap={"200"}>
                                    <Text as="span" variant="headingSm" fontWeight="regular">
                                      {window.SHOPCURRENCY || '$'}{subscriptionCheckoutOrdersData?.aov || "0.00"}
                                    </Text>
                                  </InlineStack>
                                </InlineStack>
                              </Box>
                            </BlockStack>
                          </Card>
                        </Grid.Cell>
                        <Grid.Cell columnSpan={{ xs: 6, sm: 6, md: 3, lg: 4, xl: 4 }}>
                          <Card>
                            <BlockStack gap={"200"}>
                              <Text as="h3" variant="headingSm">
                                Recurring orders
                              </Text>
                              <Text as="span" variant="headingLg" fontWeight="regular">
                                {window.SHOPCURRENCY || '$'}{subscriptionRecurringOrdersData?.sales || "0.00"}
                              </Text>
                              <Box padding={"200"} background="bg-surface-secondary" borderRadius="200">
                                <InlineStack gap={"200"} align="space-between" blockAlign="center">
                                  <Text as="span" variant="headingSm" fontWeight="regular">
                                    Orders
                                  </Text>
                                  <InlineStack blockAlign="center" gap={"200"}>
                                    <Text as="span" variant="headingSm" fontWeight="regular">
                                      {subscriptionRecurringOrdersData?.count || "0"}
                                    </Text>
                                  </InlineStack>
                                </InlineStack>
                              </Box>
                              <Box padding={"200"} background="bg-surface-secondary" borderRadius="200">
                                <InlineStack gap={"200"} align="space-between" blockAlign="center">
                                  <Text as="span" variant="headingSm" fontWeight="regular">
                                    AOV
                                  </Text>
                                  <InlineStack blockAlign="center" gap={"200"}>
                                    <Text as="span" variant="headingSm" fontWeight="regular">
                                      {window.SHOPCURRENCY || '$'}{subscriptionRecurringOrdersData?.aov || "0.00"}
                                    </Text>
                                  </InlineStack>
                                </InlineStack>
                              </Box>
                            </BlockStack>
                          </Card>
                        </Grid.Cell>
                      </Grid>
                      <Card>
                        <BlockStack gap={"100"}>
                          <Bleed marginBlockStart={"400"} marginInline={"400"}>
                            <Box paddingBlockStart={"400"} paddingBlockEnd={"100"} paddingInline={"400"}>
                              <Text as="p" variant="headingSm" tone="subdued">
                                Activity over time
                              </Text>
                            </Box>
                          </Bleed>
                          <Bleed marginInline={"400"}>
                            <Divider />
                            <Tabs
                              tabs={activityOverTimeTabs}
                              selected={selectedActivityTab}
                              onSelect={handleActivityTabChange}
                            />
                            <Divider />
                          </Bleed>
                          <Box paddingBlockStart={"400"}>
                            {selectedActivityTab === 0 ? (
                              <DynamicBarChart data={activityOverTimeRevenue} type="price" />
                            ) : selectedActivityTab === 1 ? (
                              <DynamicBarChart data={activityOverTimeOrders} type="number" />
                            ) : (
                              <DynamicLineChart data={activityOverTimeAov} type="price" />
                            )}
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
                        Subscription order items
                      </Text>
                      <Text as="span" tone="subdued">
                        See how the contents of your subscription orders break down across subscription and one-time
                        purchase items.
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
                                Subscription - Checkout
                              </Text>
                              <Text as="span" variant="headingLg" fontWeight="regular">
                                {window.SHOPCURRENCY || '$'}{subscriptionCheckoutAllItemsMetrics?.sales || "0.00"}
                              </Text>
                              <Box padding={"200"} background="bg-surface-secondary" borderRadius="200">
                                <InlineStack gap={"200"} align="space-between" blockAlign="center">
                                  <Text as="span" variant="headingSm" fontWeight="regular">
                                    Units
                                  </Text>
                                  <InlineStack blockAlign="center" gap={"200"}>
                                    <Text as="span" variant="headingSm" fontWeight="regular">
                                      {subscriptionCheckoutAllItemsMetrics?.units || "0"}
                                    </Text>
                                  </InlineStack>
                                </InlineStack>
                              </Box>
                              <Box padding={"200"} background="bg-surface-secondary" borderRadius="200">
                                <InlineStack gap={"200"} align="space-between" blockAlign="center">
                                  <Text as="span" variant="headingSm" fontWeight="regular">
                                    Orders
                                  </Text>
                                  <InlineStack blockAlign="center" gap={"200"}>
                                    <Text as="span" variant="headingSm" fontWeight="regular">
                                      {subscriptionCheckoutAllItemsMetrics?.orders_count || "0"}
                                    </Text>
                                  </InlineStack>
                                </InlineStack>
                              </Box>
                              <Box padding={"200"} background="bg-surface-secondary" borderRadius="200">
                                <InlineStack gap={"200"} align="space-between" blockAlign="center">
                                  <Text as="span" variant="headingSm" fontWeight="regular">
                                    Avg sales
                                  </Text>
                                  <InlineStack blockAlign="center" gap={"200"}>
                                    <Text as="span" variant="headingSm" fontWeight="regular">
                                      {window.SHOPCURRENCY || '$'}{subscriptionCheckoutAllItemsMetrics?.avg_gross_sale || "0.00"}
                                    </Text>
                                  </InlineStack>
                                </InlineStack>
                              </Box>
                            </BlockStack>
                          </Card>
                        </Grid.Cell>
                        <Grid.Cell columnSpan={{ xs: 6, sm: 6, md: 2, lg: 4, xl: 4 }}>
                          <Card>
                            <BlockStack gap={"200"}>
                              <Text as="h3" variant="headingSm">
                                Subscription - recurring
                              </Text>
                              <Text as="span" variant="headingLg" fontWeight="regular">
                                {window.SHOPCURRENCY || '$'}{subscriptionRecurringAllItemsMetrics?.sales || "0.00"}
                              </Text>
                              <Box padding={"200"} background="bg-surface-secondary" borderRadius="200">
                                <InlineStack gap={"200"} align="space-between" blockAlign="center">
                                  <Text as="span" variant="headingSm" fontWeight="regular">
                                    Units
                                  </Text>
                                  <InlineStack blockAlign="center" gap={"200"}>
                                    <Text as="span" variant="headingSm" fontWeight="regular">
                                      {subscriptionRecurringAllItemsMetrics?.units || "0"}
                                    </Text>
                                  </InlineStack>
                                </InlineStack>
                              </Box>
                              <Box padding={"200"} background="bg-surface-secondary" borderRadius="200">
                                <InlineStack gap={"200"} align="space-between" blockAlign="center">
                                  <Text as="span" variant="headingSm" fontWeight="regular">
                                    Orders
                                  </Text>
                                  <InlineStack blockAlign="center" gap={"200"}>
                                    <Text as="span" variant="headingSm" fontWeight="regular">
                                      {subscriptionRecurringAllItemsMetrics?.orders_count || "0"}
                                    </Text>
                                  </InlineStack>
                                </InlineStack>
                              </Box>
                              <Box padding={"200"} background="bg-surface-secondary" borderRadius="200">
                                <InlineStack gap={"200"} align="space-between" blockAlign="center">
                                  <Text as="span" variant="headingSm" fontWeight="regular">
                                    Avg sales
                                  </Text>
                                  <InlineStack blockAlign="center" gap={"200"}>
                                    <Text as="span" variant="headingSm" fontWeight="regular">
                                      {window.SHOPCURRENCY || '$'}{subscriptionRecurringAllItemsMetrics?.avg_gross_sale || "0.00"}
                                    </Text>
                                  </InlineStack>
                                </InlineStack>
                              </Box>
                            </BlockStack>
                          </Card>
                        </Grid.Cell>
                        <Grid.Cell columnSpan={{ xs: 6, sm: 6, md: 2, lg: 4, xl: 4 }}>
                          <Card>
                            <BlockStack gap={"200"}>
                              <Text as="h3" variant="headingSm">
                                One-time
                              </Text>
                              <Text as="span" variant="headingLg" fontWeight="regular">
                                {window.SHOPCURRENCY || '$'}{subscriptionOnetimeAllItemsMetrics?.sales || "0.00"}
                              </Text>
                              <Box padding={"200"} background="bg-surface-secondary" borderRadius="200">
                                <InlineStack gap={"200"} align="space-between" blockAlign="center">
                                  <Text as="span" variant="headingSm" fontWeight="regular">
                                    Units
                                  </Text>
                                  <InlineStack blockAlign="center" gap={"200"}>
                                    <Text as="span" variant="headingSm" fontWeight="regular">
                                      {subscriptionOnetimeAllItemsMetrics?.units || "0"}
                                    </Text>
                                  </InlineStack>
                                </InlineStack>
                              </Box>
                              <Box padding={"200"} background="bg-surface-secondary" borderRadius="200">
                                <InlineStack gap={"200"} align="space-between" blockAlign="center">
                                  <Text as="span" variant="headingSm" fontWeight="regular">
                                    Orders
                                  </Text>
                                  <InlineStack blockAlign="center" gap={"200"}>
                                    <Text as="span" variant="headingSm" fontWeight="regular">
                                      {subscriptionOnetimeAllItemsMetrics?.orders_count || "0"}
                                    </Text>
                                  </InlineStack>
                                </InlineStack>
                              </Box>
                              <Box padding={"200"} background="bg-surface-secondary" borderRadius="200">
                                <InlineStack gap={"200"} align="space-between" blockAlign="center">
                                  <Text as="span" variant="headingSm" fontWeight="regular">
                                    Avg sales
                                  </Text>
                                  <InlineStack blockAlign="center" gap={"200"}>
                                    <Text as="span" variant="headingSm" fontWeight="regular">
                                      {window.SHOPCURRENCY || '$'}{subscriptionOnetimeAllItemsMetrics?.avg_gross_sale || "0.00"}
                                    </Text>
                                  </InlineStack>
                                </InlineStack>
                              </Box>
                            </BlockStack>
                          </Card>
                        </Grid.Cell>
                      </Grid>
                      <Card>
                        <BlockStack gap={"100"}>
                          <Bleed marginBlockStart={"400"} marginInline={"400"}>
                            <Box paddingBlockStart={"400"} paddingBlockEnd={"100"} paddingInline={"400"}>
                              <Text as="p" variant="headingSm" tone="subdued">
                                Activity over time
                              </Text>
                            </Box>
                          </Bleed>
                          <Bleed marginInline={"400"}>
                            <Divider />
                            <Tabs
                              tabs={subscriptionOrderItemsTabs}
                              selected={selectedSubscriptionOrderItemsTabs}
                              onSelect={handlSubscriptionOrderItemsTabChange}
                            />
                            <Divider />
                          </Bleed>
                          <Box paddingBlockStart={"400"}>
                            {selectedSubscriptionOrderItemsTabs === 0 ? (
                              <DynamicBarChart data={activityOverTimeGrossSales} type="price" />
                            ) : selectedSubscriptionOrderItemsTabs === 1 ? (
                              <DynamicBarChart data={activityOverTimeQuantity} type="number" />
                            ) : (
                              <DynamicLineChart data={activityOverTimeAvgSales} type="price" />
                            )}
                          </Box>
                        </BlockStack>
                      </Card>
                    </BlockStack>
                  </Box>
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
