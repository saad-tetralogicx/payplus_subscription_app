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
    Page,
    Tabs,
    Text,
  } from "@shopify/polaris";
  import React, { useCallback, useContext, useEffect, useState } from "react";
  import BreadCrumbs from "../../../components/BreadCrumbs";
  import { BarChart, DonutChart, LineChart } from "@shopify/polaris-viz";
  import { useNavigate } from "react-router-dom";
  import { useAppBridge } from "@shopify/app-bridge-react";
  import { AppContext } from "../../../components";
  import { AnalyticsMenu } from "../../../components/AnalyticsMenu";
  import { DateRangeSelector } from "../../../components/DateRangeSelector";
  import axios from "axios";
  import { getSessionToken } from "@shopify/app-bridge-utils";
  import dateFormat from "dateformat";
  import { StatBox } from "../../../components/StatBox";
  import { ChevronUpMinor } from "@shopify/polaris-icons";
  
  export default function RevenueOverview() {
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
      date.setMonth(date.getMonth() - months);
      date.setHours(0, 0, 0, 0);
      return date;
    };
  
    const ranges = [
      {
        title: "Last 3 months",
        alias: "last3months",
        period: {
          since: getStartDate(3),
          until: yesterday,
        },
      },
      {
        title: "Last 6 months",
        alias: "last6months",
        period: {
          since: getStartDate(6),
          until: yesterday,
        },
      },
      {
        title: "Last 12 months",
        alias: "last12months",
        period: {
          since: getStartDate(12),
          until: yesterday,
        },
      },
      {
        title: "Last 24 months",
        alias: "last24months",
        period: {
          since: getStartDate(24),
          until: yesterday,
        },
      },
      {
        title: "Last 36 months",
        alias: "last36months",
        period: {
          since: getStartDate(36),
          until: yesterday,
        },
      },
    ];
    const [activeDateRange, setActiveDateRange] = useState(ranges[2]);
    const [selectedRevenueTab, setSelectedRevenueTab] = useState(0);
  
    const [analyticsData, setAnalyticsData] = useState({
      overall: null,
      time_based_data: [],
    });
  
    console.log("analyticsData", analyticsData);
  
    const fetchDetails = async () => {
      let sessionToken = await getSessionToken(appBridge);
      try {
        const response = await axios.get(
          `${apiUrl}subscription-checkout-analytics?date_filter=${activeDateRange?.title}&search_start_date=${dateFormat(
            activeDateRange?.period?.since,
            "isoDate",
          )}&search_end_date=${dateFormat(activeDateRange?.period?.until, "isoDate")}`,
          {
            headers: {
              Authorization: `Bearer ${sessionToken}`,
            },
          },
        );
  
        const { overall, time_based_data } = response?.data;
        setAnalyticsData({
          overall: overall || {},
          time_based_data: time_based_data || [],
        });
      } catch (error) {
        setLoading(false);
        setAnalyticsData({ overall: {}, time_based_data: [] });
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
  
    const barChartData = [
      {
        name: "1st-time customer",
        data: [
          { key: "Dec 6", value: 5 },
          { key: "Jan 17", value: 20 },
          { key: "Jan 24", value: 15 },
          { key: "Jan 31", value: 30 },
          { key: "Feb 7", value: 25 },
          { key: "Feb 14", value: 5 },
          { key: "Feb 21", value: 0 },
        ],
      },
      {
        name: "Returning customer",
        data: [
          { key: "Dec 6", value: 10 },
          { key: "Jan 17", value: 5 },
          { key: "Jan 24", value: 25 },
          { key: "Jan 31", value: 15 },
          { key: "Feb 7", value: 20 },
          { key: "Feb 14", value: 20 },
          { key: "Feb 21", value: 5 },
        ],
      },
      {
        name: "Active customer",
        data: [
          { key: "Dec 6", value: 15 },
          { key: "Jan 17", value: 10 },
          { key: "Jan 24", value: 20 },
          { key: "Jan 31", value: 25 },
          { key: "Feb 7", value: 20 },
          { key: "Feb 14", value: 5 },
          { key: "Feb 21", value: 5 },
        ],
      },
    ];
  
    const lineChartData = [
      {
        name: "Apr 1 – Apr 14, 2020",
        data: [
          {
            value: 33.3,
            key: "2020-04-01T12:00:00",
          },
          {
            value: 79.7,
            key: "2020-04-02T12:00:00",
          },
          {
            value: 23.4,
            key: "2020-04-03T12:00:00",
          },
          {
            value: 53.4,
            key: "2020-04-04T12:00:00",
          },
          {
            value: 13.2,
            key: "2020-04-05T12:00:00",
          },
          {
            value: 15.9,
            key: "2020-04-06T12:00:00",
          },
          {
            value: 23.9,
            key: "2020-04-07T12:00:00",
          },
          {
            value: 70.8,
            key: "2020-04-08T12:00:00",
          },
          {
            value: 23.4,
            key: "2020-04-09T12:00:00",
          },
          {
            value: 64.5,
            key: "2020-04-10T12:00:00",
          },
          {
            value: 54.3,
            key: "2020-04-11T12:00:00",
          },
          {
            value: 8.9,
            key: "2020-04-12T12:00:00",
          },
          {
            value: 84.9,
            key: "2020-04-13T12:00:00",
          },
          {
            value: 12.9,
            key: "2020-04-14T12:00:00",
          },
        ],
      },
    ];
  
    const pages = [
      { name: "Subscription", href: "/", current: false },
      { name: "Analytics", href: "/subscription/analytics", current: false },
      { name: "Lifetime revenue", href: "#", current: true },
    ];
  
    return (
      <>
         {/*<BreadCrumbs pages={pages} />*/}
        <Page title="Revenue overview" secondaryActions={<AnalyticsMenu activeMenu="revenue-overview" />}>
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
                        <Grid.Cell columnSpan={{ xs: 6, sm: 6, md: 3, lg: 4, xl: 4 }}>
                          <Card>
                            <BlockStack gap={"200"}>
                              <Text as="h3" variant="headingSm">
                                All revenue
                              </Text>
                              <Text as="span" variant="headingLg" fontWeight="regular">
                                {window.SHOPCURRENCY || '$'}0.00
                              </Text>
                              <Box padding={"200"} background="bg-surface-secondary" borderRadius="200">
                                <InlineStack gap={"200"} align="space-between" blockAlign="center">
                                  <Text as="span" variant="headingSm" fontWeight="regular">
                                    Orders
                                  </Text>
                                  <InlineStack blockAlign="center" gap={"200"}>
                                    <Text as="span" variant="headingSm" fontWeight="regular">
                                      0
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
                                      {window.SHOPCURRENCY || '$'}0.00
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
                                Subscription
                              </Text>
                              <Text as="span" variant="headingLg" fontWeight="regular">
                                {window.SHOPCURRENCY || '$'}0.00
                              </Text>
                              <Box padding={"200"} background="bg-surface-secondary" borderRadius="200">
                                <InlineStack gap={"200"} align="space-between" blockAlign="center">
                                  <Text as="span" variant="headingSm" fontWeight="regular">
                                    Orders
                                  </Text>
                                  <InlineStack blockAlign="center" gap={"200"}>
                                    <Text as="span" variant="headingSm" fontWeight="regular">
                                      0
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
                                      {window.SHOPCURRENCY || '$'}0.00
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
                                Non Subscription
                              </Text>
                              <Text as="span" variant="headingLg" fontWeight="regular">
                                {window.SHOPCURRENCY || '$'}0.00
                              </Text>
                              <Box padding={"200"} background="bg-surface-secondary" borderRadius="200">
                                <InlineStack gap={"200"} align="space-between" blockAlign="center">
                                  <Text as="span" variant="headingSm" fontWeight="regular">
                                    Orders
                                  </Text>
                                  <InlineStack blockAlign="center" gap={"200"}>
                                    <Text as="span" variant="headingSm" fontWeight="regular">
                                      0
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
                                      {window.SHOPCURRENCY || '$'}0.00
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
                            comparisonMetric={{
                              accessibilityLabel: "trending up 6%",
                              metric: "6%",
                              trend: "positive",
                            }}
                            isAnimated
                            data={[
                              {
                                data: [
                                  {
                                    key: "april - march",
                                    value: 50000,
                                  },
                                ],
                                metadata: {
                                  trend: {
                                    value: "5%",
                                  },
                                },
                                name: "Subscription",
                              },
                              {
                                data: [
                                  {
                                    key: "april - march",
                                    value: 25000,
                                  },
                                ],
                                metadata: {
                                  trend: {
                                    direction: "downward",
                                    trend: "negative",
                                    value: "50%",
                                  },
                                },
                                name: "Non-subscription",
                              },
                            ]}
                            legendPosition="right"
                            showLegend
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
                            <Tabs tabs={revenueTabs} selected={selectedRevenueTab} onSelect={handleRevenueTabChange} />
                          </Bleed>
                          <Box paddingBlockStart={"200"}>
                            {selectedRevenueTab === 0 ? (
                              <BarChart
                                theme="BarChart"
                                data={barChartData}
                                isAnimated
                                xAxisOptions={{
                                  labelFormatter: function formatLinearXAxisLabel(value) {
                                    return new Date(value).toLocaleDateString("en-CA", {
                                      month: "short",
                                      day: "numeric",
                                      year: "numeric",
                                    });
                                  },
                                }}
                              />
                            ) : selectedRevenueTab === 1 ? (
                              <BarChart
                                theme="BarChart"
                                data={barChartData}
                                isAnimated
                                xAxisOptions={{
                                  labelFormatter: function formatLinearXAxisLabel(value) {
                                    return new Date(value).toLocaleDateString("en-CA", {
                                      month: "short",
                                      day: "numeric",
                                      year: "numeric",
                                    });
                                  },
                                }}
                              />
                            ) : (
                              <LineChart
                                data={lineChartData}
                                tooltipOptions={{
                                  valueFormatter: (value) => `${window.SHOPCURRENCY || '$'}${value}`,
                                }}
                                yAxisOptions={{
                                  labelFormatter: (value) => `${window.SHOPCURRENCY || '$'}${value}`,
                                  integersOnly: false,
                                }}
                                xAxisOptions={{
                                  labelFormatter: function formatLinearXAxisLabel(value) {
                                    return new Date(value).toLocaleDateString("en-CA", {
                                      month: "short",
                                      day: "numeric",
                                      year: "numeric",
                                    });
                                  },
                                }}
                              />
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
                                {window.SHOPCURRENCY || '$'}348.06
                              </Text>
                              <Box padding={"200"} background="bg-surface-secondary" borderRadius="200">
                                <InlineStack gap={"200"} align="space-between" blockAlign="center">
                                  <Text as="span" variant="headingSm" fontWeight="regular">
                                    Orders
                                  </Text>
                                  <InlineStack blockAlign="center" gap={"200"}>
                                    <Text as="span" variant="headingSm" fontWeight="regular">
                                      3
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
                                      {window.SHOPCURRENCY || '$'}116.02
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
                                {window.SHOPCURRENCY || '$'}0.00
                              </Text>
                              <Box padding={"200"} background="bg-surface-secondary" borderRadius="200">
                                <InlineStack gap={"200"} align="space-between" blockAlign="center">
                                  <Text as="span" variant="headingSm" fontWeight="regular">
                                    Orders
                                  </Text>
                                  <InlineStack blockAlign="center" gap={"200"}>
                                    <Text as="span" variant="headingSm" fontWeight="regular">
                                      0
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
                                      {window.SHOPCURRENCY || '$'}0.00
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
                                {window.SHOPCURRENCY || '$'}348.06
                              </Text>
                              <Box padding={"200"} background="bg-surface-secondary" borderRadius="200">
                                <InlineStack gap={"200"} align="space-between" blockAlign="center">
                                  <Text as="span" variant="headingSm" fontWeight="regular">
                                    Orders
                                  </Text>
                                  <InlineStack blockAlign="center" gap={"200"}>
                                    <Text as="span" variant="headingSm" fontWeight="regular">
                                      3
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
                                      {window.SHOPCURRENCY || '$'}116.02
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
                            <Tabs tabs={activityOverTimeTabs} selected={selectedRevenueTab} onSelect={handleRevenueTabChange} />
                          </Bleed>
                          <Box paddingBlockStart={"200"}>
                            {selectedRevenueTab === 0 ? (
                              <BarChart
                                theme="BarChart"
                                data={barChartData}
                                isAnimated
                                xAxisOptions={{
                                  labelFormatter: function formatLinearXAxisLabel(value) {
                                    return new Date(value).toLocaleDateString("en-CA", {
                                      month: "short",
                                      day: "numeric",
                                      year: "numeric",
                                    });
                                  },
                                }}
                              />
                            ) : selectedRevenueTab === 1 ? (
                              <BarChart
                                theme="BarChart"
                                data={barChartData}
                                isAnimated
                                xAxisOptions={{
                                  labelFormatter: function formatLinearXAxisLabel(value) {
                                    return new Date(value).toLocaleDateString("en-CA", {
                                      month: "short",
                                      day: "numeric",
                                      year: "numeric",
                                    });
                                  },
                                }}
                              />
                            ) : (
                              <LineChart
                                data={lineChartData}
                                tooltipOptions={{
                                  valueFormatter: (value) => `${window.SHOPCURRENCY || '$'}${value}`,
                                }}
                                yAxisOptions={{
                                  labelFormatter: (value) => `${window.SHOPCURRENCY || '$'}${value}`,
                                  integersOnly: false,
                                }}
                                xAxisOptions={{
                                  labelFormatter: function formatLinearXAxisLabel(value) {
                                    return new Date(value).toLocaleDateString("en-CA", {
                                      month: "short",
                                      day: "numeric",
                                      year: "numeric",
                                    });
                                  },
                                }}
                              />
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
      </>
    );
  }
  