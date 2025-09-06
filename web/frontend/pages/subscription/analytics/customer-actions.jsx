import {
  Bleed,
  BlockStack,
  Box,
  ButtonGroup,
  Card,
  Divider,
  Grid,
  Icon,
  IndexTable,
  InlineStack,
  Layout,
  Page,
  SkeletonBodyText,
  SkeletonDisplayText,
  SkeletonPage,
  Tabs,
  Text,
} from "@shopify/polaris";
import React, { useContext, useEffect, useState } from "react";
import BreadCrumbs from "../../../components/BreadCrumbs";
import { BarChart } from "@shopify/polaris-viz";
import { useNavigate } from "react-router-dom";
import { useAppBridge } from "@shopify/app-bridge-react";
import { AppContext } from "../../../components";
import { AnalyticsMenu } from "../../../components/AnalyticsMenu";
import { DateRangeSelector } from "../../../components/DateRangeSelector";
import axios from "axios";
import { getSessionToken } from "@shopify/app-bridge-utils";
import dateFormat from "dateformat";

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
                    {[...Array(10)].map((_, index) => (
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
                  {[...Array(1)].map((_, index) => (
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

export default function CustomerActions() {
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

  const requiredActions = [
    "Swap Product",
    "Change Quantity",
    "Apply Discount",
    "Change Frequency",
    "Change Order Date",
    "Skip Order",
    "Cancel Subscription",
    "Active Subscription",
    "Paused Subscription",
    "Remove Subscription Product",
  ];

  const [analyticsData, setAnalyticsData] = useState({});

  useEffect(() => {
    if (selectedApp !== "Subscription") {
      setSelectedApp("Subscription");
    }
  }, [selectedApp]);

  console.log("analyticsData", analyticsData);

  const fetchDetails = async () => {
    let sessionToken = await getSessionToken(appBridge);
    try {
      const response = await axios.get(
        `${apiUrl}subscription-customer-actions?date_filter=${activeDateRange?.title}&search_start_date=${dateFormat(
          activeDateRange?.period?.since,
          "isoDate",
        )}&search_end_date=${dateFormat(activeDateRange?.period?.until, "isoDate")}`,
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

  const actionMap = analyticsData?.actionCounts?.reduce((acc, action) => {
    acc[action.action_type] = action.count;
    return acc;
  }, {});

  const pages = [
    { name: "Subscription", href: "/", current: false },
    { name: "Analytics", href: "/subscription/analytics/checkout", current: false },
    { name: "Customer actions", href: "#", current: true },
  ];

  return (
    <>
       {/*<BreadCrumbs pages={pages} />*/}
      {loading ? (
        <SkeletonLoadig />
      ) : (
        <Page title="Customer actions" secondaryActions={<AnalyticsMenu activeMenu="customer-actions" />}>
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
                        Total Events by Action
                      </Text>
                      <Text as="span" tone="subdued">
                        Total number of events with an action within the given parameters.
                      </Text>
                    </BlockStack>
                  </Box>
                  <Divider />
                  <Box padding={"400"} background="bg-surface-secondary">
                    <BlockStack gap={"400"}>
                      <Grid gap={{ xs: "1rem", sm: "1rem", md: "1rem", lg: "1rem", xl: "1rem" }}>
                        {requiredActions?.map((action, index) => (
                          <Grid.Cell key={index} columnSpan={{ xs: 6, sm: 6, md: 3, lg: 4, xl: 4 }}>
                            <Card>
                              <BlockStack gap={"200"}>
                                <Text as="h3" variant="headingSm">
                                  {action}
                                </Text>
                                <Text as="span" variant="headingLg" fontWeight="regular">
                                  {actionMap[action] || 0}
                                </Text>
                              </BlockStack>
                            </Card>
                          </Grid.Cell>
                        ))}
                      </Grid>
                      <Card>
                        <BlockStack gap={"300"}>
                          <Bleed marginBlockStart={"400"} marginInline={"400"}>
                            <Box paddingBlockStart={"400"} paddingBlockEnd={"100"} paddingInline={"400"}>
                              <Text as="p" variant="headingSm" tone="subdued">
                                Active Customer Events
                              </Text>
                            </Box>
                          </Bleed>
                          <BarChart
                            theme="BarChart"
                            type="stacked"
                            data={requiredActions?.map((action) => ({
                              name: action,
                              data: [
                                {
                                  key: action, // Keeping the key same as action name (can be customized)
                                  value: actionMap[action] || 0, // Default to 0 if missing
                                },
                              ],
                            }))}
                            isAnimated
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
