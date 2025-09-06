import {
  Bleed,
  BlockStack,
  Box,
  ButtonGroup,
  Card,
  Divider,
  Grid,
  Layout,
  Page,
  SkeletonBodyText,
  SkeletonDisplayText,
  SkeletonPage,
  Text,
} from "@shopify/polaris";
import React, { useContext, useEffect, useState } from "react";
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
import DynamicBarChart from "../../../components/DynamicBarChart";

function SkeletonLoadig() {
  return (
    <SkeletonPage primaryAction>
      <Layout>
        <Layout.Section>
          <BlockStack gap="400">
            <SkeletonDisplayText />
            <Card padding="0">
              <Box padding="400">
                <SkeletonDisplayText size="small" />
              </Box>
              <Divider />
              <Box padding="400" background="bg-surface-secondary">
                <BlockStack gap="400">
                  <Grid gap="1rem">
                    {[...Array(8)].map((_, index) => (
                      <Grid.Cell key={index} columnSpan={{ xs: 6, sm: 6, md: 3, lg: 4, xl: 4 }}>
                        <Card>
                          <BlockStack gap="200">
                            <SkeletonDisplayText size="small" />
                            <SkeletonBodyText lines={2} />
                          </BlockStack>
                        </Card>
                      </Grid.Cell>
                    ))}
                  </Grid>
                  {[...Array(2)].map((_, index) => (
                    <Card key={index} padding="0">
                      <Box padding="400">
                        <SkeletonDisplayText size="small" />
                      </Box>
                      <Divider />
                      <Box padding="400">
                        <SkeletonBodyText lines={12} />
                      </Box>
                    </Card>
                  ))}
                </BlockStack>
              </Box>
            </Card>
          </BlockStack>
        </Layout.Section>
        <Layout.Section />
      </Layout>
    </SkeletonPage>
  );
}

export default function CustomerOverview() {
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
      title: "Custom",
      alias: "custom",
      period: {
        since: today,
        until: today,
      },
    },
  ];

  const [activeDateRange, setActiveDateRange] = useState(ranges[2]);

  useEffect(() => {
    if (selectedApp !== "Subscription") {
      setSelectedApp("Subscription");
    }
  }, [selectedApp]);

  const [analyticsData, setAnalyticsData] = useState({});

  console.log("analyticsData", analyticsData);

  const fetchDetails = async () => {
    let sessionToken = await getSessionToken(appBridge);
    try {
      const response = await axios.get(
        `${apiUrl}subscription-customer-overview-analytics?date_filter=${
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

      const data = response?.data;
      setAnalyticsData(data || {});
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

  const pages = [
    { name: "Subscription", href: "/", current: false },
    { name: "Analytics", href: "/subscription/analytics/checkout", current: false },
    { name: "Customers overview", href: "#", current: true },
  ];

  return (
    <>
       {/*<BreadCrumbs pages={pages} />*/}

      {loading ? (
        <SkeletonLoadig />
      ) : (
        <Page title="Customers overview" secondaryActions={<AnalyticsMenu activeMenu="customers-overview" />}>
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
                <Card padding={"0"}>
                  <Box padding={"400"}>
                    <BlockStack>
                      <Text as="h2" variant="headingMd">
                        Subscriber overview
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
                                Total active subscribers
                              </Text>
                              <Text as="span" variant="headingLg" fontWeight="regular">
                                {analyticsData?.active_subscribers || 0}
                              </Text>
                            </BlockStack>
                          </Card>
                        </Grid.Cell>
                        <Grid.Cell columnSpan={{ xs: 6, sm: 6, md: 3, lg: 4, xl: 4 }}>
                          <Card>
                            <BlockStack gap={"200"}>
                              <Text as="h3" variant="headingSm">
                                New subscribers
                              </Text>
                              <Text as="span" variant="headingLg" fontWeight="regular">
                                {analyticsData?.new_subscribers || 0}
                              </Text>
                            </BlockStack>
                          </Card>
                        </Grid.Cell>
                        <Grid.Cell columnSpan={{ xs: 6, sm: 6, md: 3, lg: 4, xl: 4 }}>
                          <Card>
                            <BlockStack gap={"200"}>
                              <Text as="h3" variant="headingSm">
                                Reactivated subscribers
                              </Text>
                              <Text as="span" variant="headingLg" fontWeight="regular">
                                {analyticsData?.reactive_subscribers || 0}
                              </Text>
                            </BlockStack>
                          </Card>
                        </Grid.Cell>
                        <Grid.Cell columnSpan={{ xs: 6, sm: 6, md: 3, lg: 4, xl: 4 }}>
                          <Card>
                            <BlockStack gap={"200"}>
                              <Text as="h3" variant="headingSm">
                                Churned subscribers
                              </Text>
                              <Text as="span" variant="headingLg" fontWeight="regular">
                                {analyticsData?.churned_subscribers || 0}
                              </Text>
                            </BlockStack>
                          </Card>
                        </Grid.Cell>
                        <Grid.Cell columnSpan={{ xs: 6, sm: 6, md: 3, lg: 4, xl: 4 }}>
                          <Card>
                            <BlockStack gap={"200"}>
                              <Text as="h3" variant="headingSm">
                                Net gained/lost
                              </Text>
                              <Text as="span" variant="headingLg" fontWeight="regular">
                                {analyticsData?.net_gained_lost || 0}
                              </Text>
                            </BlockStack>
                          </Card>
                        </Grid.Cell>
                        <Grid.Cell columnSpan={{ xs: 6, sm: 6, md: 3, lg: 4, xl: 4 }}>
                          <Card>
                            <BlockStack gap={"200"}>
                              <Text as="h3" variant="headingSm">
                                Active subscribers - Avg active subscriptions
                              </Text>
                              <Text as="span" variant="headingLg" fontWeight="regular">
                                {analyticsData?.avg_active_subscriptions || 0}
                              </Text>
                            </BlockStack>
                          </Card>
                        </Grid.Cell>
                        <Grid.Cell columnSpan={{ xs: 6, sm: 6, md: 3, lg: 4, xl: 4 }}>
                          <Card>
                            <BlockStack gap={"200"}>
                              <Text as="h3" variant="headingSm">
                                Active subscribers - Avg orders
                              </Text>
                              <Text as="span" variant="headingLg" fontWeight="regular">
                                {analyticsData?.avg_order_per_active_subscriber || 0}
                              </Text>
                            </BlockStack>
                          </Card>
                        </Grid.Cell>
                        <Grid.Cell columnSpan={{ xs: 6, sm: 6, md: 3, lg: 4, xl: 4 }}>
                          <Card>
                            <BlockStack gap={"200"}>
                              <Text as="h3" variant="headingSm">
                                Active subscribers - Avg active days
                              </Text>
                              <Text as="span" variant="headingLg" fontWeight="regular">
                                {analyticsData?.avg_active_day_of_subscriber || 0}
                              </Text>
                            </BlockStack>
                          </Card>
                        </Grid.Cell>
                      </Grid>
                      <Card>
                        <BlockStack gap={"300"}>
                          <Bleed marginBlockStart={"400"} marginInline={"400"}>
                            <Box paddingBlockStart={"400"} paddingBlockEnd={"100"} paddingInline={"400"}>
                              <Text as="p" variant="headingSm" tone="subdued">
                                Active subscribers - over time
                              </Text>
                            </Box>
                          </Bleed>
                          <DynamicLineChart
                            data={[
                              {
                                name: "Total subscribers",
                                data:
                                  analyticsData?.active_subscriber_over_time?.map((data) => ({
                                    value: data?.total_active,
                                    key: data?.period,
                                  })) || [],
                              },
                            ]}
                            type="number"
                            showLegend={false}
                          />
                        </BlockStack>
                      </Card>
                      <Card>
                        <BlockStack gap={"300"}>
                          <Bleed marginBlockStart={"400"} marginInline={"400"}>
                            <Box paddingBlockStart={"400"} paddingBlockEnd={"100"} paddingInline={"400"}>
                              <Text as="p" variant="headingSm" tone="subdued">
                                Growth and churn
                              </Text>
                            </Box>
                          </Bleed>
                          <DynamicBarChart
                            data={[
                              {
                                name: "Subscribers - New",
                                data:
                                  analyticsData?.new_subscribers_over_time?.map((data) => ({
                                    key: data?.period,
                                    value: data?.new_subscribers,
                                  })) || [],
                              },
                              {
                                name: "Subscribers - Reactivated",
                                data:
                                  analyticsData?.reactivated_subscribers_over_time?.map((data) => ({
                                    key: data?.period,
                                    value: data?.reactivated_subscribers,
                                  })) || [],
                              },
                              {
                                name: "Subscribers - Churned",
                                data:
                                  analyticsData?.churned_subscribers_over_time?.map((data) => ({
                                    key: data?.period,
                                    value: data?.churned_subscribers,
                                  })) || [],
                              },
                            ]}
                            type="number"
                          />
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
