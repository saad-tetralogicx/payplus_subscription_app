import {
  Bleed,
  BlockStack,
  Box,
  ButtonGroup,
  Card,
  Divider,
  Grid,
  InlineStack,
  Layout,
  Loading,
  Page,
  SkeletonBodyText,
  SkeletonDisplayText,
  SkeletonPage,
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
import DynamicLineChart from "../../../components/DynamicLineChart";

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
                  <Grid>
                    <Grid.Cell
                      columnSpan={{
                        xs: 6,
                        sm: 3,
                        md: 3,
                        lg: 6,
                        xl: 6,
                      }}
                    >
                      <Card>
                        <BlockStack gap={"200"}>
                          <SkeletonDisplayText size="small" />
                          <SkeletonBodyText lines={1} />
                        </BlockStack>
                      </Card>
                    </Grid.Cell>
                    <Grid.Cell
                      columnSpan={{
                        xs: 6,
                        sm: 3,
                        md: 3,
                        lg: 6,
                        xl: 6,
                      }}
                    >
                      <Card>
                        <BlockStack gap={"200"}>
                          <SkeletonDisplayText size="small" />
                          <SkeletonBodyText lines={1} />
                        </BlockStack>
                      </Card>
                    </Grid.Cell>
                  </Grid>
                  <Card>
                    <SkeletonBodyText lines={12} />
                  </Card>
                </BlockStack>
              </Box>
            </Card>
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
                  <Grid>
                    <Grid.Cell
                      columnSpan={{
                        xs: 6,
                        sm: 3,
                        md: 3,
                        lg: 6,
                        xl: 6,
                      }}
                    >
                      <Card>
                        <BlockStack gap={"200"}>
                          <SkeletonDisplayText size="small" />
                          <SkeletonBodyText lines={1} />
                        </BlockStack>
                      </Card>
                    </Grid.Cell>
                    <Grid.Cell
                      columnSpan={{
                        xs: 6,
                        sm: 3,
                        md: 3,
                        lg: 6,
                        xl: 6,
                      }}
                    >
                      <Card>
                        <BlockStack gap={"200"}>
                          <SkeletonDisplayText size="small" />
                          <SkeletonBodyText lines={1} />
                        </BlockStack>
                      </Card>
                    </Grid.Cell>
                  </Grid>
                  <Card>
                    <SkeletonBodyText lines={12} />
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

export default function LifetimeRevenue() {
  const navigate = useNavigate();
  const appBridge = useAppBridge();
  const { apiUrl, selectedApp, setSelectedApp } = useContext(AppContext);
  const [loading, setLoading] = useState(true);
  const [btnLoading, setBtnLoading] = useState(false);
  const [toggleData, setToggleData] = useState(true);

  const today = new Date(new Date().setHours(0, 0, 0, 0));
  const yesterday = new Date(new Date(new Date().setDate(today.getDate() - 1)).setHours(0, 0, 0, 0));
  const getStartDate = (months) => {
    const date = new Date(today);
    date.setDate(1); // Move to the first day of the current month
    date.setMonth(date.getMonth() - months); // Go back X full months
    date.setHours(0, 0, 0, 0);
    return date;
  };

  const getEndDate = (months) => {
    const date = new Date(today);
    date.setDate(1); // Move to the first day of the current month
    date.setMonth(date.getMonth() - months + 1); // Move to the next month after desired range
    date.setDate(0); // Move to the last day of the previous month
    date.setHours(23, 59, 59, 999); // Set to end of day
    return date;
  };

  const ranges = [
    {
      title: "Last 3 months",
      alias: "last3months",
      period: {
        since: getStartDate(3), // Start from the first day of 4 months ago
        until: getEndDate(1), // End on the last day of last month
      },
    },
    {
      title: "Last 6 months",
      alias: "last6months",
      period: {
        since: getStartDate(6), // Start from the first day of 7 months ago
        until: getEndDate(1),
      },
    },
    {
      title: "Last 12 months",
      alias: "last12months",
      period: {
        since: getStartDate(12), // Start from the first day of 13 months ago
        until: getEndDate(1),
      },
    },
    {
      title: "Last 24 months",
      alias: "last24months",
      period: {
        since: getStartDate(24), // Start from the first day of 25 months ago
        until: getEndDate(1),
      },
    },
    {
      title: "Last 36 months",
      alias: "last36months",
      period: {
        since: getStartDate(36), // Start from the first day of 37 months ago
        until: getEndDate(1),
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

  const [revenueMultiplier, setRevenueMultiplier] = useState(0);
  const [orderMultiplier, setOrderMultiplier] = useState(0);

  const [allMonthsRevenueData, setAllMonthsRevenueData] = useState([]);
  const [allMonthsOrderData, setAllMonthsOrderData] = useState([]);
  const [dateRange, setDateRange] = useState([]);
  const [nonSubscriberOrderCounts, setNonSubscriberOrderCounts] = useState(null);
  const [nonSubscriberRevenue, setNonSubscriberRevenue] = useState(null);
  const [subscriberOrderCounts, setSubscriberOrderCounts] = useState(null);
  const [subscriberRevenue, setSubscriberRevenue] = useState(null);

  console.log("revenueMultiplier", revenueMultiplier);
  console.log("orderMultiplier", orderMultiplier);

  useEffect(() => {
    if (selectedApp !== "Subscription") {
      setSelectedApp("Subscription");
    }
  }, [selectedApp]);

  const fetchDetails = async () => {
    let sessionToken = await getSessionToken(appBridge);
    try {
      const response = await axios.get(
        `${apiUrl}subscription-lifetime-revenue?date_filter=${activeDateRange?.title}&search_start_date=${dateFormat(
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
        allMonths,
        date_range,
        non_subscriber_order_counts,
        non_subscriber_revenue,
        subscriber_order_counts,
        subscriber_revenue,
      } = response?.data;

      // Compute revenue multiplier safely
      const newRevenueMultiplier =
        non_subscriber_revenue && parseFloat(non_subscriber_revenue) > 0
          ? (parseFloat(subscriber_revenue) / parseFloat(non_subscriber_revenue)).toFixed(2)
          : 0;

      // Compute order multiplier safely
      const newOrderMultiplier =
        non_subscriber_order_counts && parseFloat(non_subscriber_order_counts) > 0
          ? (parseFloat(subscriber_order_counts) / parseFloat(non_subscriber_order_counts)).toFixed(2)
          : 0;

      const transformData = (data) => {
        const revenueData = [
          {
            name: "Subscribers",
            data: data?.map((entry) => ({
              value: parseFloat(entry.subscriber_revenue.replace(/,/g, "")),
              key: entry.period,
            })),
          },
          {
            name: "Non-subscribers",
            data: data.map((entry) => ({
              value: parseFloat(entry.non_subscriber_revenue.replace(/,/g, "")),
              key: entry.period,
            })),
            color: "red",
            isComparison: true,
          },
        ];

        const orderData = [
          {
            name: "Subscribers",
            data: data.map((entry) => ({
              value: entry.subscriber_order_counts,
              key: entry.period,
            })),
          },
          {
            name: "Non-subscribers",
            data: data.map((entry) => ({
              value: entry.non_subscriber_order_counts,
              key: entry.period,
            })),
            color: "red",
            isComparison: true,
          },
        ];

        return { revenueData, orderData };
      };

      setRevenueMultiplier(newRevenueMultiplier);
      setOrderMultiplier(newOrderMultiplier);
      setAllMonthsRevenueData(transformData(allMonths)?.revenueData || []);
      setAllMonthsOrderData(transformData(allMonths)?.orderData || []);
      setDateRange(date_range || []);
      setNonSubscriberOrderCounts(non_subscriber_order_counts || null);
      setNonSubscriberRevenue(non_subscriber_revenue || null);
      setSubscriberOrderCounts(subscriber_order_counts || null);
      setSubscriberRevenue(subscriber_revenue || null);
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

  const getMetricDescription = useCallback(
    (type = "revenue") => {
      if (!activeDateRange?.title) return {};

      // Calculate months difference for custom date range
      const calculateMonthsDifference = (start, end) => {
        const startDate = new Date(start);
        const endDate = new Date(end);
        return (endDate.getFullYear() - startDate.getFullYear()) * 12 + (endDate.getMonth() - startDate.getMonth()) + 1; // +1 to include the current month
      };

      let months =
        activeDateRange.alias === "custom"
          ? calculateMonthsDifference(activeDateRange.period.since, activeDateRange.period.until)
          : {
              last3months: 3,
              last6months: 6,
              last12months: 12,
              last24months: 24,
              last36months: 36,
            }[activeDateRange.alias] || 12;

      if (type === "revenue") {
        if (revenueMultiplier > 1) {
          return {
            title: `${months}-month avg. lifetime revenue`,
            description: `Your subscribers spend on average ${revenueMultiplier}x more than non-subscribers over their first ${months} months.`,
          };
        } else if (revenueMultiplier < 1 && revenueMultiplier > 0) {
          return {
            title: `${months}-month avg. lifetime revenue`,
            description: `Non-subscribers spend on average ${(1 / revenueMultiplier).toFixed(
              2,
            )}x more than subscribers over their first ${months} months.`,
          };
        } else {
          return {
            title: `${months}-month avg. lifetime revenue`,
            description: `Revenue data is currently unavailable.`,
          };
        }
      } else {
        if (orderMultiplier > 1) {
          return {
            title: `${months}-month avg. lifetime orders`,
            description: `Your subscribers placed on average ${orderMultiplier}x more orders than non-subscribers over their first ${months} months.`,
          };
        } else if (orderMultiplier < 1 && orderMultiplier > 0) {
          return {
            title: `${months}-month avg. lifetime orders`,
            description: `Non-subscribers placed on average ${(1 / orderMultiplier).toFixed(
              2,
            )}x more orders than subscribers over their first ${months} months.`,
          };
        } else {
          return {
            title: `${months}-month avg. lifetime orders`,
            description: `Order data is currently unavailable.`,
          };
        }
      }
    },
    [activeDateRange, revenueMultiplier, orderMultiplier],
  );

  const revenueMetrics = getMetricDescription("revenue");
  const orderMetrics = getMetricDescription("orders");

  const pages = [
    { name: "Subscription", href: "/", current: false },
    { name: "Analytics", href: "/subscription/analytics/checkout", current: false },
    { name: "Lifetime revenue", href: "#", current: true },
  ];

  return (
    <>
       {/*<BreadCrumbs pages={pages} />*/}
      {btnLoading && <Loading />}
      {loading ? (
        <SkeletonLoading />
      ) : (
        <Page title="Lifetime revenue" secondaryActions={<AnalyticsMenu activeMenu="lifetime-revenue" />}>
          <Layout>
            <Layout.Section>
              <BlockStack gap={"400"}>
                <ButtonGroup>
                  <DateRangeSelector
                    type="months"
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
                        {revenueMetrics.title}
                      </Text>
                      <Text as="span" tone="subdued">
                        {revenueMetrics.description}
                      </Text>
                    </BlockStack>
                  </Box>
                  <Divider />
                  <Box padding={"400"} background="bg-surface-secondary">
                    <BlockStack gap={"400"}>
                      <Grid>
                        <Grid.Cell columnSpan={{ xs: 6, sm: 3, md: 3, lg: 6, xl: 6 }}>
                          <Card>
                            <BlockStack gap={"200"}>
                              <Text as="h3" variant="headingSm">
                                Subscribers
                              </Text>
                              <Text as="span" variant="headingXl" fontWeight="regular">
                                {window.SHOPCURRENCY || '$'}{subscriberRevenue}
                              </Text>
                            </BlockStack>
                          </Card>
                        </Grid.Cell>
                        <Grid.Cell columnSpan={{ xs: 6, sm: 3, md: 3, lg: 6, xl: 6 }}>
                          <Card>
                            <BlockStack gap={"200"}>
                              <Text as="h3" variant="headingSm">
                                Non-subscribers
                              </Text>
                              <Text as="span" variant="headingXl" fontWeight="regular">
                                {window.SHOPCURRENCY || '$'}{nonSubscriberRevenue}
                              </Text>
                            </BlockStack>
                          </Card>
                        </Grid.Cell>
                      </Grid>
                      <Card>
                        <DynamicLineChart data={allMonthsRevenueData} type="price" showLegend={true} />
                      </Card>
                    </BlockStack>
                  </Box>
                </Card>
                <Card padding={"0"}>
                  <Box padding={"400"}>
                    <BlockStack>
                      <Text as="h2" variant="headingMd">
                        {orderMetrics.title}
                      </Text>
                      <Text as="span" tone="subdued">
                        {orderMetrics.description}
                      </Text>
                    </BlockStack>
                  </Box>
                  <Divider />
                  <Box padding={"400"} background="bg-surface-secondary">
                    <BlockStack gap={"400"}>
                      <Grid>
                        <Grid.Cell columnSpan={{ xs: 6, sm: 3, md: 3, lg: 6, xl: 6 }}>
                          <Card>
                            <BlockStack gap={"200"}>
                              <Text as="h3" variant="headingSm">
                                Subscribers
                              </Text>
                              <Text as="span" variant="headingXl" fontWeight="regular">
                                {subscriberOrderCounts}
                              </Text>
                            </BlockStack>
                          </Card>
                        </Grid.Cell>
                        <Grid.Cell columnSpan={{ xs: 6, sm: 3, md: 3, lg: 6, xl: 6 }}>
                          <Card>
                            <BlockStack gap={"200"}>
                              <Text as="h3" variant="headingSm">
                                Non-subscribers
                              </Text>
                              <Text as="span" variant="headingXl" fontWeight="regular">
                                {nonSubscriberOrderCounts}
                              </Text>
                            </BlockStack>
                          </Card>
                        </Grid.Cell>
                      </Grid>
                      <Card>
                        <DynamicLineChart data={allMonthsOrderData} type="number" showLegend={true} />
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
