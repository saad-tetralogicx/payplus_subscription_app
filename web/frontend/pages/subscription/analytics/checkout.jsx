import {
  Bleed,
  BlockStack,
  Box,
  ButtonGroup,
  Card,
  Divider,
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
import { getSessionToken } from "@shopify/app-bridge-utils";
import dateFormat from "dateformat";
import axios from "axios";
import { DateRangeSelector } from "../../../components/DateRangeSelector";
import DynamicBarChart from "../../../components/DynamicBarChart";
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
                  <Card padding={"0"}>
                    <Box padding={"400"}>
                      <BlockStack gap={"200"}>
                        <SkeletonDisplayText size="small" />
                        <SkeletonBodyText lines={1} />
                      </BlockStack>
                    </Box>
                    <Divider />
                    <Box padding={"400"}>
                      <BlockStack gap={"300"}>
                        <SkeletonBodyText lines={10} />
                      </BlockStack>
                    </Box>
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
                  <Card padding={"0"}>
                    <Box padding={"400"}>
                      <BlockStack gap={"200"}>
                        <SkeletonDisplayText size="small" />
                        <SkeletonBodyText lines={1} />
                      </BlockStack>
                    </Box>
                    <Divider />
                    <Box padding={"400"}>
                      <BlockStack gap={"300"}>
                        <SkeletonBodyText lines={10} />
                      </BlockStack>
                    </Box>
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

export default function Checkout() {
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
  ];
  const [activeDateRange, setActiveDateRange] = useState(ranges[2]);

  console.log("activeDateRange", activeDateRange);

  const [overall, setOverall] = useState(null);
  const [timeBasedData, setTimeBasedData] = useState([]);
  const [overallTotalsCheckoutUnitSolds, setOverallTotalsCheckoutUnitSolds] = useState(null);
  const [checkoutUnitSoldsData, setCheckoutUnitSoldsData] = useState([]);
  const [checkoutOrdersByCustomerTypeOverAll, setCheckoutOrdersByCustomerTypeOverAll] = useState(null);
  const [checkoutOrdersByCustomerTypeAll, setCheckoutOrdersByCustomerTypeAll] = useState([]);
  const [checkoutOrdersByCustomerTypeSubscription, setCheckoutOrdersByCustomerTypeSubscription] = useState([]);
  const [checkoutOrdersByCustomerTypeNonSubscription, setCheckoutOrdersByCustomerTypeNonSubscription] = useState([]);

  const [selected, setSelected] = useState(0);

  useEffect(() => {
    if (selectedApp !== "Subscription") {
      setSelectedApp("Subscription");
    }
  }, [selectedApp]);

  const fetchDetails = async () => {
    const sessionToken = await getSessionToken(appBridge);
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

      const {
        overall,
        time_based_data,
        overall_totals_checkout_unit_solds,
        checkout_unit_solds_data,
        checkout_orders_by_customer_type,
        checkout_orders_by_customer_type_overall,
      } = response?.data;

      const transformData = (data) => {
        const subscriptionData = data?.map((entry) => ({
          key: entry.date_group,
          value: Number(entry.subscription_units),
        }));

        const oneTimeData = data.map((entry) => ({
          key: entry.date_group,
          value: Number(entry.non_subscription_units),
        }));

        return [
          {
            name: "Subscription",
            data: subscriptionData,
          },
          {
            name: "One-time",
            data: oneTimeData,
          },
        ];
      };

      const transformDataByCustomerType = (data, type) => {
        return [
          {
            name: "1st-time customers",
            data: data?.map((entry) => ({
              key: entry.period,
              value: Number(entry?.[type]?.first_time_customer || 0),
            })),
          },
          {
            name: "Returning customers",
            data: data?.map((entry) => ({
              key: entry.period,
              value: Number(entry?.[type]?.returning_customer || 0),
            })),
          },
          {
            name: "Active subscribers",
            data: data?.map((entry) => ({
              key: entry.period,
              value: Number(entry?.[type]?.active_subscriber || 0),
            })),
          },
          {
            name: "Churned subscribers",
            data: data?.map((entry) => ({
              key: entry.period,
              value: Number(entry?.[type]?.churned_subscriber || 0),
            })),
          },
        ];
      };

      const formattedData = transformData(checkout_unit_solds_data);
      const formattedDataByCustomerTypeAll = transformDataByCustomerType(checkout_orders_by_customer_type, "all");
      const formattedDataByCustomerTypeSubscription = transformDataByCustomerType(
        checkout_orders_by_customer_type,
        "subscription",
      );
      const formattedDataByCustomerTypeNonSubscription = transformDataByCustomerType(
        checkout_orders_by_customer_type,
        "non_subscription",
      );
      setOverall(overall || {});
      setTimeBasedData(time_based_data || []);
      setOverallTotalsCheckoutUnitSolds(overall_totals_checkout_unit_solds || {});
      setCheckoutUnitSoldsData(formattedData || []);

      // Separate state updates for each type
      setCheckoutOrdersByCustomerTypeOverAll(checkout_orders_by_customer_type_overall || {});
      setCheckoutOrdersByCustomerTypeAll(formattedDataByCustomerTypeAll || []);
      setCheckoutOrdersByCustomerTypeSubscription(formattedDataByCustomerTypeSubscription || []);
      setCheckoutOrdersByCustomerTypeNonSubscription(formattedDataByCustomerTypeNonSubscription || []);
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
  }, [toggleData, activeDateRange]);

  const handleTabChange = useCallback((selectedTabIndex) => setSelected(selectedTabIndex), []);

  const tabs = [
    {
      id: "all-1",
      content: "All",
      panelID: "all-content-1",
    },
    {
      id: "subscription-1",
      content: "Subscription",
      panelID: "subscription-content-1",
    },
    {
      id: "non-subscription-1",
      content: "Non-subscription",
      panelID: "non-subscription-content-1",
    },
  ];

  const getSelectedDataByCustomerType = (type, selected, data) => {
    const key = selected === 0 ? "all" : selected === 1 ? "subscription" : "non_subscription";
    return data[key]?.[type] || 0;
  };

  const chartCategoriesByCustomerType = [
    { name: "1st-time customers", key: "first_time_customer", color: "rgb(7, 158, 225)" },
    { name: "Returning customers", key: "returning_customer", color: "rgb(106, 66, 233)" },
    { name: "Active subscribers", key: "active_subscriber", color: "rgb(62, 105, 234)" },
    { name: "Churned subscribers", key: "churned_subscriber", color: "rgb(209, 71, 172)" },
  ];

  const pages = [
    { name: "Subscription", href: "/", current: false },
    { name: "Analytics", href: "/subscription/analytics/checkout", current: false },
    { name: "Checkout", href: "#", current: true },
  ];

  return (
    <>
       {/*<BreadCrumbs pages={pages} />*/}
      {btnLoading && <Loading />}
      {loading ? (
        <SkeletonLoading />
      ) : (
        <Page title="Checkout" secondaryActions={<AnalyticsMenu activeMenu="checkout" />}>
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
                        Percent of checkout orders with a subscription
                      </Text>
                      <Text as="span" tone="subdued">
                        Track the percentage of your checkout orders with a subscription over time to gauge the success
                        of your subscription upsell efforts.
                      </Text>
                    </BlockStack>
                  </Box>
                  <Divider />
                  <Box padding={"400"} background="bg-surface-secondary">
                    <BlockStack gap={"400"}>
                      <Card padding={"0"}>
                        <Box padding={"400"}>
                          <BlockStack gap={"100"}>
                            <Text as="p" variant="headingSm" tone="subdued">
                              Percent of checkout orders with a subscription
                            </Text>
                            <Text as="span" variant="heading2xl" fontWeight="regular">
                              {overall?.percentageOfOrdersWithSubscription}%
                            </Text>
                          </BlockStack>
                        </Box>
                        <Divider />
                        <Box padding={"400"}>
                          <BlockStack gap={"300"}>
                            <Bleed marginBlockStart={"400"} marginInline={"400"}>
                              <Box paddingBlockStart={"400"} paddingBlockEnd={"100"} paddingInline={"400"}>
                                <Text as="p" variant="headingSm" tone="subdued">
                                  Percent of checkout orders with a subscription - over time
                                </Text>
                              </Box>
                            </Bleed>
                            <DynamicLineChart
                              data={[
                                {
                                  name: "Orders",
                                  data: timeBasedData?.map((data) => ({
                                    value: Number(data?.percentageOfOrdersWithSubscription),
                                    key: data?.period,
                                  })),
                                },
                              ]}
                              type="percentage"
                              showLegend={false}
                            />
                          </BlockStack>
                        </Box>
                      </Card>
                    </BlockStack>
                  </Box>
                </Card>
                <Card padding={"0"}>
                  <Box padding={"400"}>
                    <BlockStack>
                      <Text as="h2" variant="headingMd">
                        Checkout units sold: subscription vs. one-time
                      </Text>
                      <Text as="span" tone="subdued">
                        For checkout orders, how many units were sold as a subscription or a one-time?
                      </Text>
                    </BlockStack>
                  </Box>
                  <Divider />
                  <Box padding={"400"} background="bg-surface-secondary">
                    <BlockStack gap={"400"}>
                      <Card>
                        <BlockStack gap={"300"}>
                          <Bleed marginBlockStart={"400"} marginInline={"400"}>
                            <Box paddingBlockStart={"400"} paddingBlockEnd={"100"} paddingInline={"400"}>
                              <Text as="p" variant="headingSm" tone="subdued">
                                Checkout units sold: subscription vs. one-time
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
                                    value: overallTotalsCheckoutUnitSolds?.subscription_units,
                                  },
                                ],
                                name: "Subscription",
                              },
                              {
                                data: [
                                  {
                                    key: "Subscription",
                                    value: overallTotalsCheckoutUnitSolds?.non_subscription_units,
                                  },
                                ],
                                name: "One-time",
                              },
                            ]}
                            legendPosition="right"
                            showLegend
                            renderInnerValueContent={(value) => {
                              return (
                                <BlockStack gap={"100"}>
                                  <Text
                                    as="span"
                                    variant="headingXl"
                                    fontWeight="medium"
                                    tone="subdued"
                                    alignment="center"
                                  >
                                    {value?.activeValue || value?.totalValue}
                                  </Text>
                                  <Text
                                    as="span"
                                    variant="headingMd"
                                    fontWeight="regular"
                                    tone="subdued"
                                    alignment="center"
                                  >
                                    Units purchased
                                  </Text>
                                </BlockStack>
                              );
                            }}
                            renderLegendContent={() => (
                              <table class="_Table_1h9pq_1" style={{ maxWidth: "194.89px", width: "100%" }}>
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
                                    <td class="_alignRight_bcym0_17" width="22.51">
                                      <span style={{ color: "rgb(112, 112, 123)" }}>
                                        {overallTotalsCheckoutUnitSolds?.subscription_units}
                                      </span>
                                    </td>
                                    <td
                                      class="_alignLeft_bcym0_13"
                                      width="51"
                                      style={{ minWidth: "51px", paddingLeft: "4px" }}
                                    >
                                      <span style={{ color: "rgb(112, 112, 123)" }}>
                                        ({`${overallTotalsCheckoutUnitSolds?.subscription_percentage}%`})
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
                                    <td class="_Name_bcym0_5" style={{ color: "rgb(112, 112, 123)" }} title="One-time">
                                      <span>One-time</span>
                                    </td>
                                    <td class="_alignRight_bcym0_17" width="22.51">
                                      <span style={{ color: "rgb(112, 112, 123)" }}>
                                        {overallTotalsCheckoutUnitSolds?.non_subscription_units}
                                      </span>
                                    </td>
                                    <td
                                      class="_alignLeft_bcym0_13"
                                      width="51"
                                      style={{ minWidth: "51px", paddingLeft: "4px" }}
                                    >
                                      <span style={{ color: "rgb(112, 112, 123)" }}>
                                        ({`${overallTotalsCheckoutUnitSolds?.non_subscription_percentage}%`})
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
                        <BlockStack gap={"300"}>
                          <Bleed marginBlockStart={"400"} marginInline={"400"}>
                            <Box paddingBlockStart={"400"} paddingBlockEnd={"100"} paddingInline={"400"}>
                              <Text as="p" variant="headingSm" tone="subdued">
                                Checkout units sold: subscription vs. one-time - over time
                              </Text>
                            </Box>
                          </Bleed>
                          <DynamicBarChart data={checkoutUnitSoldsData} type="number" />
                        </BlockStack>
                      </Card>
                    </BlockStack>
                  </Box>
                </Card>
                <Card padding={"0"}>
                  <Box padding={"400"}>
                    <BlockStack>
                      <Text as="h2" variant="headingMd">
                        Checkout orders by customer type
                      </Text>
                      <Text as="span" tone="subdued">
                        Who is placing new checkout orders? See how your checkout orders break down between 1st-time
                        customers, returning customers, active subscribers and churned subscribers.
                      </Text>
                    </BlockStack>
                  </Box>
                  <Divider />
                  <Tabs tabs={tabs} selected={selected} onSelect={handleTabChange} />
                  <Divider />
                  <Box padding={"400"} background="bg-surface-secondary">
                    <BlockStack gap={"400"}>
                      <Card>
                        <BlockStack gap={"300"}>
                          <Bleed marginBlockStart={"400"} marginInline={"400"}>
                            <Box paddingBlockStart={"400"} paddingBlockEnd={"100"} paddingInline={"400"}>
                              <Text as="p" variant="headingSm" tone="subdued">
                                Checkout orders by customer type
                              </Text>
                            </Box>
                          </Bleed>
                          <DonutChart
                            theme="DonutChart"
                            isAnimated
                            data={chartCategoriesByCustomerType?.map(({ name, key }) => ({
                              data: [
                                {
                                  key: name,
                                  value: getSelectedDataByCustomerType(
                                    key,
                                    selected,
                                    checkoutOrdersByCustomerTypeOverAll,
                                  ),
                                },
                              ],
                              metadata: {
                                trend: {
                                  value: `${getSelectedDataByCustomerType(
                                    `${key}_percentage`,
                                    selected,
                                    checkoutOrdersByCustomerTypeOverAll,
                                  )}%`,
                                },
                              },
                              name,
                            }))}
                            legendPosition="right"
                            showLegend
                            renderInnerValueContent={(value) => (
                              <BlockStack gap="100">
                                <Text
                                  as="span"
                                  variant="headingXl"
                                  fontWeight="medium"
                                  tone="subdued"
                                  alignment="center"
                                >
                                  {value?.activeValue || value?.totalValue}
                                </Text>
                                <Text
                                  as="span"
                                  variant="headingMd"
                                  fontWeight="regular"
                                  tone="subdued"
                                  alignment="center"
                                >
                                  Total orders
                                </Text>
                              </BlockStack>
                            )}
                            renderLegendContent={() => (
                              <table className="_Table_1h9pq_1" style={{ maxWidth: "235.28px", width: "100%" }}>
                                <tbody>
                                  {chartCategoriesByCustomerType?.map(({ name, key, color }, index) => (
                                    <tr
                                      key={key}
                                      data-color-vision-event-watch
                                      data-color-vision-event-type="singleItem"
                                      data-color-vision-event-index={index}
                                    >
                                      <td className="_ColorPreview_bcym0_1">
                                        <span
                                          className="_ColorPreview_t4h1x_144"
                                          style={{ background: color, height: "12px", width: "12px" }}
                                        ></span>
                                      </td>
                                      <td
                                        className="_Name_bcym0_5"
                                        title={name}
                                        style={{ color: "rgb(112, 112, 123)" }}
                                      >
                                        <span>{name}</span>
                                      </td>
                                      <td className="_alignRight_bcym0_17" width="22.51">
                                        <span style={{ color: "rgb(112, 112, 123)" }}>
                                          {getSelectedDataByCustomerType(
                                            key,
                                            selected,
                                            checkoutOrdersByCustomerTypeOverAll,
                                          )}
                                        </span>
                                      </td>
                                      <td
                                        className="_alignLeft_bcym0_13"
                                        width="51"
                                        style={{ minWidth: "51px", paddingLeft: "4px" }}
                                      >
                                        <span style={{ color: "rgb(112, 112, 123)" }}>
                                          (
                                          {getSelectedDataByCustomerType(
                                            `${key}_percentage`,
                                            selected,
                                            checkoutOrdersByCustomerTypeOverAll,
                                          )}
                                          %)
                                        </span>
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            )}
                          />
                        </BlockStack>
                      </Card>
                      <Card>
                        <BlockStack gap={"300"}>
                          <Bleed marginBlockStart={"400"} marginInline={"400"}>
                            <Box paddingBlockStart={"400"} paddingBlockEnd={"100"} paddingInline={"400"}>
                              <Text as="p" variant="headingSm" tone="subdued">
                                Checkout orders by customer type - over time
                              </Text>
                            </Box>
                          </Bleed>
                          <DynamicBarChart
                            data={
                              selected === 0
                                ? checkoutOrdersByCustomerTypeAll
                                : selected === 1
                                ? checkoutOrdersByCustomerTypeSubscription
                                : selected === 2
                                ? checkoutOrdersByCustomerTypeNonSubscription
                                : []
                            }
                            type="number"
                          />
                        </BlockStack>
                      </Card>
                    </BlockStack>
                  </Box>
                </Card>
                {/* <Card padding={"0"}>
                  <Box padding={"400"}>
                    <BlockStack>
                      <Text as="h2" variant="headingMd">
                        New customers: Purchased subscription on 1st order
                      </Text>
                      <Text as="span" tone="subdued">
                        How many of your store’s new customers acquired within this period purchased a subscription in
                        their 1st order?
                      </Text>
                    </BlockStack>
                  </Box>
                  <Divider />
                  <Box padding={"400"} background="bg-surface-secondary">
                    <BlockStack gap={"400"}>
                      <Card>
                        <BlockStack gap={"300"}>
                          <Bleed marginBlockStart={"400"} marginInline={"400"}>
                            <Box paddingBlockStart={"400"} paddingBlockEnd={"100"} paddingInline={"400"}>
                              <Text as="p" variant="headingSm" tone="subdued">
                                New customers: Purchased subscription on 1st order
                              </Text>
                            </Box>
                          </Bleed>
                          <DonutChart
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
                                    value: 3,
                                  },
                                ],
                                metadata: {
                                  trend: {
                                    value: "33%",
                                  },
                                },
                                name: "1st-time customers",
                              },
                              {
                                data: [
                                  {
                                    key: "april - march",
                                    value: 6,
                                  },
                                ],
                                metadata: {
                                  trend: {
                                    value: "67%",
                                  },
                                },
                                name: "Returning customers",
                              },
                              {
                                data: [
                                  {
                                    key: "april - march",
                                    value: 0,
                                  },
                                ],
                                metadata: {
                                  trend: {
                                    value: "0%",
                                  },
                                },
                                name: "Active subscribers",
                              },
                              {
                                data: [
                                  {
                                    key: "april - march",
                                    value: 0,
                                  },
                                ],
                                metadata: {
                                  trend: {
                                    value: "0%",
                                  },
                                },
                                name: "Churned subscribers",
                              },
                            ]}
                            legendPosition="right"
                            showLegend
                          />
                        </BlockStack>
                      </Card>
                      <Card>
                        <BlockStack gap={"300"}>
                          <Bleed marginBlockStart={"400"} marginInline={"400"}>
                            <Box paddingBlockStart={"400"} paddingBlockEnd={"100"} paddingInline={"400"}>
                              <Text as="p" variant="headingSm" tone="subdued">
                                New customers: Purchased subscription on 1st order - over time
                              </Text>
                            </Box>
                          </Bleed>
                          <BarChart
                            data={[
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
                            ]}
                            isAnimated
                          />
                        </BlockStack>
                      </Card>
                    </BlockStack>
                  </Box>
                </Card>
                <Card padding={"0"}>
                  <Box padding={"400"}>
                    <BlockStack>
                      <Text as="h2" variant="headingMd">
                        New subscribers: Subscribed on 1st order vs. subscribed on returning order
                      </Text>
                      <Text as="span" tone="subdued">
                        How many one-time orders did your new subscribers place before activating their 1st
                        subscription?
                      </Text>
                    </BlockStack>
                  </Box>
                  <Divider />
                  <Box padding={"400"} background="bg-surface-secondary">
                    <BlockStack gap={"400"}>
                      <Card>
                        <BlockStack gap={"300"}>
                          <Bleed marginBlockStart={"400"} marginInline={"400"}>
                            <Box paddingBlockStart={"400"} paddingBlockEnd={"100"} paddingInline={"400"}>
                              <Text as="p" variant="headingSm" tone="subdued">
                                New subscribers: Subscribed on 1st order vs. subscribed on returning order
                              </Text>
                            </Box>
                          </Bleed>
                          <DonutChart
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
                                    value: 3,
                                  },
                                ],
                                metadata: {
                                  trend: {
                                    value: "33%",
                                  },
                                },
                                name: "1st-time customers",
                              },
                              {
                                data: [
                                  {
                                    key: "april - march",
                                    value: 6,
                                  },
                                ],
                                metadata: {
                                  trend: {
                                    value: "67%",
                                  },
                                },
                                name: "Returning customers",
                              },
                              {
                                data: [
                                  {
                                    key: "april - march",
                                    value: 0,
                                  },
                                ],
                                metadata: {
                                  trend: {
                                    value: "0%",
                                  },
                                },
                                name: "Active subscribers",
                              },
                              {
                                data: [
                                  {
                                    key: "april - march",
                                    value: 0,
                                  },
                                ],
                                metadata: {
                                  trend: {
                                    value: "0%",
                                  },
                                },
                                name: "Churned subscribers",
                              },
                            ]}
                            legendPosition="right"
                            showLegend
                          />
                        </BlockStack>
                      </Card>
                      <Card>
                        <BlockStack gap={"300"}>
                          <Bleed marginBlockStart={"400"} marginInline={"400"}>
                            <Box paddingBlockStart={"400"} paddingBlockEnd={"100"} paddingInline={"400"}>
                              <Text as="p" variant="headingSm" tone="subdued">
                                New subscribers by order number subscribed at
                              </Text>
                            </Box>
                          </Bleed>
                          <BarChart
                            data={[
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
                            ]}
                            isAnimated
                          />
                        </BlockStack>
                      </Card>
                    </BlockStack>
                  </Box>
                </Card> */}
              </BlockStack>
            </Layout.Section>
            <Layout.Section></Layout.Section>
          </Layout>
        </Page>
      )}
    </>
  );
}
