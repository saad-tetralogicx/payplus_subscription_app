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
      name: "Action Taken",
      data: [
        { key: "Swaps", value: 5 },
        { key: "Skips", value: 20 },
        { key: "Pauses", value: 15 },
        { key: "Reactivations", value: 30 },
        { key: "Apply Discount", value: 25 },
        { key: "Change Order Date", value: 5 },
        { key: "Change Quantity", value: 0 },
        { key: "Change Frequency", value: 0 },
      ],
    },
  ];

  const stackedBarChartData = [
    {
      name: "Store Admin",
      data: [
        {
          key: "Swaps",
          value: 3,
        },
        {
          key: "Skips",
          value: 7,
        },
        {
          key: "Pauses",
          value: 7,
        },
        {
          key: "Reactivations",
          value: 8,
        },
        {
          key: "Apply Discount",
          value: 45,
        },
        {
          key: "Change Order Date",
          value: 0,
        },
        {
          key: "Change Quantity",
          value: 1,
        },
        {
          key: "Change Frequency",
          value: 1,
        },
      ],
    },
    {
      name: "API",
      data: [
        {
          key: "Swaps",
          value: 4,
        },
        {
          key: "Skips",
          value: 0,
        },
        {
          key: "Pauses",
          value: 10,
        },
        {
          key: "Reactivations",
          value: 15,
        },
        {
          key: "Apply Discount",
          value: 8,
        },
        {
          key: "Change Order Date",
          value: 45,
        },
        {
          key: "Change Quantity",
          value: 1,
        },
        {
          key: "Change Frequency",
          value: 1,
        },
      ],
    },
    {
      name: "Customer",
      data: [
        {
          key: "Swaps",
          value: 7,
        },
        {
          key: "Skips",
          value: 0,
        },
        {
          key: "Pauses",
          value: 15,
        },
        {
          key: "Reactivations",
          value: 12,
        },
        {
          key: "Apply Discount",
          value: 45,
        },
        {
          key: "Change Order Date",
          value: 5,
        },
        {
          key: "Change Quantity",
          value: 1,
        },
        {
          key: "Change Frequency",
          value: 1,
        },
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
    { name: "Product SKU", href: "#", current: true },
  ];

  return (
    <>
       {/*<BreadCrumbs pages={pages} />*/}
      <Page title="Product SKU" secondaryActions={<AnalyticsMenu activeMenu="product-sku" />}>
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
              <Grid gap={{ xs: "1rem", sm: "1rem", md: "1rem", lg: "1rem", xl: "1rem" }}>
                <Grid.Cell columnSpan={{ xs: 6, sm: 6, md: 3, lg: 3, xl: 3 }}>
                  <Card>
                    <BlockStack gap={"200"}>
                      <Text as="h3" variant="headingSm">
                        Total Gross Sales
                      </Text>
                      <Text as="span" variant="headingXl" fontWeight="regular">
                        44
                      </Text>
                    </BlockStack>
                  </Card>
                </Grid.Cell>
                <Grid.Cell columnSpan={{ xs: 6, sm: 6, md: 3, lg: 3, xl: 3 }}>
                  <Card>
                    <BlockStack gap={"200"}>
                      <Text as="h3" variant="headingSm">
                        Total Quantity
                      </Text>
                      <Text as="span" variant="headingXl" fontWeight="regular">
                        0
                      </Text>
                    </BlockStack>
                  </Card>
                </Grid.Cell>
                <Grid.Cell columnSpan={{ xs: 6, sm: 6, md: 3, lg: 3, xl: 3 }}>
                  <Card>
                    <BlockStack gap={"200"}>
                      <Text as="h3" variant="headingSm">
                        Total Orders
                      </Text>
                      <Text as="span" variant="headingXl" fontWeight="regular">
                        0
                      </Text>
                    </BlockStack>
                  </Card>
                </Grid.Cell>
                <Grid.Cell columnSpan={{ xs: 6, sm: 6, md: 3, lg: 3, xl: 3 }}>
                  <Card>
                    <BlockStack gap={"200"}>
                      <Text as="h3" variant="headingSm">
                        Total Customers{" "}
                      </Text>
                      <Text as="span" variant="headingXl" fontWeight="regular">
                        0
                      </Text>
                    </BlockStack>
                  </Card>
                </Grid.Cell>
              </Grid>
            </BlockStack>
          </Layout.Section>
          <Layout.Section></Layout.Section>
        </Layout>
      </Page>
    </>
  );
}
