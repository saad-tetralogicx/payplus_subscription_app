import {
  ActionList,
  Bleed,
  BlockStack,
  Box,
  Button,
  ButtonGroup,
  Card,
  ChoiceList,
  DatePicker,
  Grid,
  Icon,
  InlineGrid,
  InlineStack,
  Layout,
  LegacyStack,
  OptionList,
  Page,
  Popover,
  Scrollable,
  Select,
  SkeletonBodyText,
  SkeletonDisplayText,
  SkeletonPage,
  Text,
  TextField,
  useBreakpoints,
} from "@shopify/polaris";
import { useCallback, useContext, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAppBridge } from "@shopify/app-bridge-react";
import { AppContext } from "../../../components";
import {
  ArrowRightMinor,
  CalendarMajor,
  DeleteMajor,
  EditMajor,
  ExportMinor,
  ImportMinor,
  TickMinor,
  TickSmallMinor,
} from "@shopify/polaris-icons";
import axios from "axios";
import { getSessionToken } from "@shopify/app-bridge-utils";
import dateFormat from "dateformat";
import BreadCrumbs from "../../../components/BreadCrumbs";
import { StatBox } from "../../../components/StatBox";
import { BarChart, DonutChart, LineChart, SimpleBarChart } from "@shopify/polaris-viz";
import { AnalyticsMenu } from "../../../components/AnalyticsMenu";
import { DateRangeSelector } from "../../../components/DateRangeSelector";

function LoadingSkeleton() {
  return (
    <SkeletonPage>
      <Layout>
        <Layout.Section>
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
                    <SkeletonDisplayText size="small" maxWidth="100%" />
                  </BlockStack>
                </Card>
              </Grid.Cell>
            </Grid>
            <Card>
              <div className="h-full">
                <BlockStack gap={"400"}>
                  <SkeletonDisplayText size="small" />
                  <SkeletonBodyText lines={12} />
                </BlockStack>
              </div>
            </Card>
            <Card>
              <div className="h-full">
                <BlockStack gap={"400"}>
                  <SkeletonDisplayText size="small" />
                  <SkeletonBodyText lines={12} />
                </BlockStack>
              </div>
            </Card>
          </BlockStack>
        </Layout.Section>
        <Layout.Section></Layout.Section>
      </Layout>
    </SkeletonPage>
  );
}

export default function Analytics() {
  const navigate = useNavigate();
  const appBridge = useAppBridge();
  const { apiUrl, selectedApp, setSelectedApp } = useContext(AppContext);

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
  const [activeDateRange, setActiveDateRange] = useState(ranges[0]);

  const [loading, setLoading] = useState(true);
  const [btnLoading, setBtnLoading] = useState(false);
  const [toggleData, setToggleData] = useState(true);
  const [dashboardData, setDashboardData] = useState("");

  console.log("activeDateRange", activeDateRange);
  console.log("toggleData", toggleData);

  useEffect(() => {
    if (selectedApp !== "Subscription") {
      setSelectedApp("Subscription");
    }
  }, [selectedApp]);

  const fetchDetails = async () => {
    let sessionToken = await getSessionToken(appBridge);
    try {
      const response = await axios.get(
        `${apiUrl}b2b-dashboard?search=${activeDateRange?.title}&search_start_date=${dateFormat(
          activeDateRange?.period?.since,
          "isoDate",
        )}&search_end_date=${dateFormat(activeDateRange?.period?.until, "isoDate")}`,
        {
          headers: {
            Authorization: `Bearer ${sessionToken}`,
          },
        },
      );
      setDashboardData(response?.data);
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

  const pages = [
    { name: "Subscription", href: "/", current: false },
    { name: "Analytics", href: "/subscription/analytics", current: false },
  ];

  const stats = {
    orders: [13, 20, 18, 5, 8, 15, 23],
    reviews: [3, 3, 5, 6, 5, 2, 8],
    returns: [5, 6, 5, 8, 4, 3, 1],
    fullfilled: [10, 10, 10, 10, 10, 10, 10],
  };

  return (
    <>
       {/*<BreadCrumbs pages={pages} />*/}
      {loading ? (
        <LoadingSkeleton />
      ) : (
        <Page title="Analytics" secondaryActions={<AnalyticsMenu />}>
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
                  />
                </ButtonGroup>
                <Grid columns={12}>
                  <Grid.Cell columnSpan={{ xs: 3, md: 3, lg: 3, xl: 3 }}>
                    <StatBox title="Orders" value={stats.orders.at(-1)} data={stats.orders} />
                  </Grid.Cell>
                  <Grid.Cell columnSpan={{ xs: 3, md: 3, lg: 3, xl: 3 }}>
                    <StatBox title="Revenue" value={stats.reviews.at(-1)} data={stats.reviews} />
                  </Grid.Cell>
                  <Grid.Cell columnSpan={{ xs: 3, md: 3, lg: 3, xl: 3 }}>
                    <StatBox title="Due Payment" value={stats.returns.at(-1)} data={stats.returns} />
                  </Grid.Cell>
                  <Grid.Cell columnSpan={{ xs: 3, md: 3, lg: 3, xl: 3 }}>
                    <StatBox title="Orders fullfilled" value={stats.fullfilled.at(-1)} data={stats.fullfilled} />
                  </Grid.Cell>
                </Grid>
                <Grid columns={12}>
                  <Grid.Cell columnSpan={{ xs: 3, md: 8, lg: 8, xl: 8 }}>
                    <Card>
                      <BlockStack gap={"100"}>
                        <Bleed marginBlockStart={"400"} marginInline={"400"}>
                          <Box paddingBlockStart={"400"} paddingBlockEnd={"100"} paddingInline={"400"}>
                            <Text as="p" variant="headingSm">
                              Total sales over time
                            </Text>
                          </Box>
                        </Bleed>
                        <div className="flex justify-start gap-[16px] flex-col flex-grow min-h-0">
                          <InlineStack gap={"200"} blockAlign="center">
                            <Text variant="headingLg" truncate as="p">
                              {window.SHOPCURRENCY || '$'}0
                            </Text>
                          </InlineStack>
                          <div className="flex flex-col flex-grow min-h-0">
                            <LineChart
                              data={[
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
                              ]}
                              tooltipOptions={{
                                valueFormatter: (value) => `${value}%`,
                              }}
                              yAxisOptions={{
                                labelFormatter: (value) => `${value}%`,
                                integersOnly: false,
                              }}
                              xAxisOptions={{
                                labelFormatter: (value) => value.split("T")[0],
                              }}
                            />
                          </div>
                        </div>
                      </BlockStack>
                    </Card>
                  </Grid.Cell>
                  <Grid.Cell columnSpan={{ xs: 3, md: 4, lg: 4, xl: 4 }}>
                    <Card>
                      <BlockStack gap={"100"}>
                        <Bleed marginBlockStart={"400"} marginInline={"400"}>
                          <Box paddingBlockStart={"400"} paddingBlockEnd={"100"} paddingInline={"400"}>
                            <Text as="p" variant="headingSm">
                              Orders by customer type - over time
                            </Text>
                          </Box>
                        </Bleed>
                        <SimpleBarChart
                          isAnimated
                          data={[
                            {
                              name: "BCFM 2019",
                              data: [
                                {
                                  key: "Womens Leggings",
                                  value: 3,
                                },
                                {
                                  key: "Mens Bottoms",
                                  value: 7,
                                },
                                {
                                  key: "Mens Shorts",
                                  value: 4,
                                },
                              ],
                            },
                            {
                              name: "BCFM 2020",
                              data: [
                                {
                                  key: "Womens Leggings",
                                  value: 4,
                                },
                                {
                                  key: "Mens Bottoms",
                                  value: 2,
                                },
                                {
                                  key: "Mens Shorts",
                                  value: 5,
                                },
                              ],
                              isComparison: true,
                            },
                          ]}
                          showLegend={false}
                        />
                      </BlockStack>
                    </Card>
                  </Grid.Cell>
                </Grid>
                <Card>
                  <BlockStack gap={"100"}>
                    <Bleed marginBlockStart={"400"} marginInline={"400"}>
                      <Box paddingBlockStart={"400"} paddingBlockEnd={"100"} paddingInline={"400"}>
                        <Text as="p" variant="headingSm">
                          Orders by customer type - over time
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
                <Grid columns={12}>
                  <Grid.Cell columnSpan={{ xs: 6, md: 6, lg: 6, xl: 6 }}>
                    <Card>
                      <BlockStack gap={"100"}>
                        <Bleed marginBlockStart={"400"} marginInline={"400"}>
                          <Box paddingBlockStart={"400"} paddingBlockEnd={"100"} paddingInline={"400"}>
                            <Text as="p" variant="headingSm">
                              Total sales over time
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
                                  value: 50000,
                                },
                              ],
                              metadata: {
                                trend: {
                                  value: "5%",
                                },
                              },
                              name: "Shopify Payments",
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
                              name: "Paypal",
                            },
                            {
                              data: [
                                {
                                  key: "april - march",
                                  value: 10000,
                                },
                              ],
                              metadata: {
                                trend: {
                                  direction: "upward",
                                  trend: "positive",
                                  value: "100%",
                                },
                              },
                              name: "Other",
                            },
                            {
                              data: [
                                {
                                  key: "april - march",
                                  value: 5000,
                                },
                              ],
                              metadata: {
                                trend: {
                                  direction: "upward",
                                  trend: "positive",
                                },
                              },
                              name: "Amazon Pay",
                            },
                          ]}
                          // labelFormatter={function noRefCheck() {}}
                          legendPosition="right"
                          showLegend
                          // showLegendValues
                        />
                      </BlockStack>
                    </Card>
                  </Grid.Cell>
                  <Grid.Cell columnSpan={{ xs: 6, md: 6, lg: 6, xl: 6 }}>
                    <Card>
                      <BlockStack gap={"100"}>
                        <Bleed marginBlockStart={"400"} marginInline={"400"}>
                          <Box paddingBlockStart={"400"} paddingBlockEnd={"100"} paddingInline={"400"}>
                            <Text as="p" variant="headingSm">
                              Total sales by referrer
                            </Text>
                          </Box>
                        </Bleed>
                        <SimpleBarChart
                          isAnimated
                          data={[
                            {
                              name: "BCFM 2019",
                              data: [
                                {
                                  key: "Womens Leggings",
                                  value: 3,
                                },
                                {
                                  key: "Mens Bottoms",
                                  value: 7,
                                },
                                {
                                  key: "Mens Shorts",
                                  value: 4,
                                },
                              ],
                            },
                            {
                              name: "BCFM 2020",
                              data: [
                                {
                                  key: "Womens Leggings",
                                  value: 4,
                                },
                                {
                                  key: "Mens Bottoms",
                                  value: 2,
                                },
                                {
                                  key: "Mens Shorts",
                                  value: 5,
                                },
                              ],
                              isComparison: true,
                            },
                          ]}
                          showLegend={false}
                        />
                      </BlockStack>
                    </Card>
                  </Grid.Cell>
                </Grid>
              </BlockStack>
            </Layout.Section>
            <Layout.Section></Layout.Section>
          </Layout>
        </Page>
      )}
    </>
  );
}
