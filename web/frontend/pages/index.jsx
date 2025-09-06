import {
  Bleed,
  BlockStack,
  Box,
  Button,
  ButtonGroup,
  Card,
  DatePicker,
  TextContainer,
  Modal,
  Divider,
  Grid,
  Icon,
  InlineGrid,
  InlineStack,
  Layout,
  OptionList,
  Page,
  Link,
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
import { ArrowRightMinor, CalendarMajor, ChatMajor, NoteMajor, QuestionMarkMajor } from "@shopify/polaris-icons";
import { useContext, useEffect, useState, useRef, useCallback } from "react";
import { AppContext } from "../components";
import { useLocation, useNavigate } from "react-router-dom";
import { useAppBridge } from "@shopify/app-bridge-react";
import BreadCrumbs from "../components/BreadCrumbs";
import { getSessionToken } from "@shopify/app-bridge-utils";
import axios from "axios";
import dateFormat from "dateformat";
import { BarChart, DonutChart } from "@shopify/polaris-viz";
import DynamicBarChart from "../components/DynamicBarChart";
import CustomCheckbox from "../components/customcheckbox";
import { DateRangeSelector } from "../components/DateRangeSelector";

export default function Dashboard() {
  const navigate = useNavigate();
  const appBridge = useAppBridge();
  const { apiUrl, appUrl, selectedApp, setSelectedApp } = useContext(AppContext);
  const [loading, setLoading] = useState(true);
  const [btnLoading, setBtnLoading] = useState(false);
  const [toggleData, setToggleData] = useState(true);
  const [dashboardData, setDashboardData] = useState("");

  const [themeId, setThemeId] = useState("");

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
  const [activeDateRange, setActiveDateRange] = useState(ranges[3]);

  const fetchDetails = async () => {
    let sessionToken = await getSessionToken(appBridge);
    try {
      const response = await axios.get(
        `${apiUrl}subscription-dashboard?search=${activeDateRange?.title}&search_start_date=${dateFormat(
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

      setThemeId(response?.data?.checkCurrentTheme || "");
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

  useEffect(() => {
    if (selectedApp !== "Subscription") {
      setSelectedApp("Subscription");
    }
  }, [selectedApp]);

  const pages = [
    { name: "Subscription", href: "#", current: false },
    { name: "Dashboard", href: "#", current: false },
  ];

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

  const transformData = (data) => {
    const subscriptionData = [];
    const nonSubscriptionData = [];

    data.forEach((item) => {
      if (item["Subscription"] > 0) {
        subscriptionData.push({ key: item.name, value: item["Subscription"] });
      }

      if (item["Non Subscription"] > 0) {
        nonSubscriptionData.push({
          key: item.name,
          value: item["Non Subscription"],
        });
      }
    });

    return [
      { name: "Subscription", data: subscriptionData },
      { name: "Non Subscription", data: nonSubscriptionData },
    ];
  };

  const handleWidgetLink = () => {
    console.log("clicked");
    const url = `https://${window.CURRENTSHOP}/admin/themes/${themeId}/editor?template=product`;
    window.open(url, "_blank"); // '_blank' opens in new tab
  };
  const [active, setActive] = useState(false);

  const handleChange = useCallback(() => setActive(!active), [active]);

  const activator = (
    <Button variant={"primary"} onClick={handleChange}>
      Enable/Disable Widget
    </Button>
  );
  const [email, setEmail] = useState("");



  const { shop, shopName } = useContext(AppContext);
  const sessionId = shop?.replace(/[^a-zA-Z0-9]/g, '-') || 'default'; // Use shop as sessionId base
  // Initialize tasks state with dynamic IDs
  const [tasks, setTasks] = useState({
    [`${sessionId}-live`]: true, // Automatically checked on app installation
    [`${sessionId}-reminders`]: false,
    priceDrop: false,
    backInStock: false,
  });
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [openTask, setOpenTask] = useState(null); // Track which task's details are open
  const location = window.location;

  // Calculate completed tasks and progress percentage
  const totalTasks = Object.keys(tasks).length;
  const completedTasks = Object.values(tasks).filter(Boolean).length;
  const progressPercentage = (completedTasks / totalTasks) * 100;

  // Check for task completion on return (e.g., from query params)
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const completedTask = params.get('completedTask');
    if (completedTask && tasks.hasOwnProperty(completedTask)) {
      setTasks((prev) => ({
        ...prev,
        [completedTask]: true,
      }));
      setOpenTask(null); // Close details when returning
    }
  }, [location, tasks]);

  // Toggle collapse of the entire setup guide
  const toggleCollapse = () => {
    setIsCollapsed((prev) => !prev);
  };

  // Handle task label click (show/hide details without toggling checkbox)
  const handleTaskClick = (taskId) => {
    setOpenTask(openTask === taskId ? null : taskId); // Toggle open state
  };

  // Handle checkbox change
  const handleCheckboxChange = (taskId) => (checked) => {
    setTasks((prev) => ({
      ...prev,
      [taskId]: checked,
    }));
  };

  const handleReviewSetup = (taskId) => {
    if (taskId === `${sessionId}-reminders`) {
      navigate('/subscription/setup-guide/finishsettings'); // Navigate to finishsettings.jsx
    }
  };

  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleOpenModal = () => {
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
  };
  return (
    <>
      {/*<BreadCrumbs pages={pages} />*/}
      {loading ? (
        <LoadingSkeleton />
      ) : (
        <Page
          title={"Hey, " + dashboardData?.session?.shop_owner + " 👋"}
          primaryAction={activator}
        // subtitle={
        //     <BlockStack style={{justifyContent:'start'}}>
        // <img style={{width:'10px'}} src={'/web/frontend/assets/userGuid.svg'} /> <Link url={'https://script-and-theory.gitbook.io/all-in-one-commerce-docs/subscription'}   removeUnderline={true} monochrome={'6d7175'}   external={'6d7175'} target={'_blank'}>User guide</Link>
        //     </BlockStack>
        //   }
        >
          <Modal
            open={active}
            onClose={handleChange}
            title="Enable/Disable the subscription widget"
            primaryAction={{
              content: "Enable/Disable Widget",
              onAction: handleWidgetLink,
            }}
          >
            <Modal.Section>
              <TextContainer>
                <p>
                  <ul>
                    <li>Click to add section.</li>
                    <li>Search extension "Subscription Widget" then add and set it location.</li>
                    <li>Save the customizer settings.</li>
                  </ul>
                  <img src={`${appUrl}subscription_widget_extension.png`} alt={"subscription_widget_extension"} />
                </p>
              </TextContainer>
            </Modal.Section>
          </Modal>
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
                    <BlockStack gap={"100"}>
                      <Text as="h2" variant="headingMd">
                        Subscription vs. non-subscription revenue
                      </Text>
                      <Text as="span" tone="subdued">
                        See how your Subscription orders contribute to your overall store sales.
                      </Text>
                    </BlockStack>
                  </Box>
                  <Divider />
                  <Box padding={"400"}>
                    <Grid gap={{ xs: "1rem", sm: "1rem", md: "1rem", lg: "1rem", xl: "1rem" }}>
                      <Grid.Cell columnSpan={{ xs: 6, sm: 6, md: 2, lg: 4, xl: 4 }}>
                        <Card>
                          <BlockStack gap={"200"}>
                            <Text as="h3" variant="headingSm">
                              All revenue
                            </Text>
                            <Text as="span" variant="headingLg" fontWeight="regular">
                              {window.SHOPCURRENCY || "$"}
                              {dashboardData?.all_orders?.metrics?.sales?.toFixed(2) || "0.00"}
                            </Text>
                            {/*<InlineStack align="start" blockAlign="center" gap={"100"}>*/}
                            {/*    <div>*/}
                            {/*        <Icon source={ChevronUpMinor} tone="success"/>*/}
                            {/*    </div>*/}
                            {/*    <Text as="span" variant="headingSm" fontWeight="regular"*/}
                            {/*          tone="success">*/}
                            {/*        89.8%*/}
                            {/*    </Text>*/}
                            {/*</InlineStack>*/}
                            <Box padding={"200"} background="bg-surface-secondary" borderRadius="200">
                              <InlineStack gap={"200"} align="space-between" blockAlign="center">
                                <Text as="span" variant="headingSm" fontWeight="regular">
                                  Orders
                                </Text>
                                <InlineStack blockAlign="center" gap={"200"}>
                                  <Text as="span" variant="headingSm" fontWeight="regular">
                                    {dashboardData?.all_orders?.metrics?.count || "0"}
                                  </Text>
                                  {/*<InlineStack align="start" blockAlign="center"*/}
                                  {/*             gap={"100"}>*/}
                                  {/*    <div>*/}
                                  {/*        <Icon source={ChevronUpMinor} tone="success"/>*/}
                                  {/*    </div>*/}
                                  {/*    <Text as="span" variant="headingSm"*/}
                                  {/*          fontWeight="regular" tone="success">*/}
                                  {/*        28.6%*/}
                                  {/*    </Text>*/}
                                  {/*</InlineStack>*/}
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
                                    {window.SHOPCURRENCY || "$"}
                                    {dashboardData?.all_orders?.metrics?.aov?.toFixed(2) || "0.00"}
                                  </Text>
                                  {/*<InlineStack align="start" blockAlign="center"*/}
                                  {/*             gap={"100"}>*/}
                                  {/*    <div>*/}
                                  {/*        <Icon source={ChevronUpMinor} tone="success"/>*/}
                                  {/*    </div>*/}
                                  {/*    <Text as="span" variant="headingSm"*/}
                                  {/*          fontWeight="regular" tone="success">*/}
                                  {/*        47.6%*/}
                                  {/*    </Text>*/}
                                  {/*</InlineStack>*/}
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
                              {window.SHOPCURRENCY || "$"}
                              {dashboardData?.subscription?.metrics?.sales?.toFixed(2) || "0.00"}
                            </Text>
                            {/*<InlineStack align="start" blockAlign="center" gap={"100"}>*/}
                            {/*    <div>*/}
                            {/*        <Icon source={ChevronDownMinor} tone="critical"/>*/}
                            {/*    </div>*/}
                            {/*    <Text as="span" variant="headingSm" fontWeight="regular"*/}
                            {/*          tone="critical">*/}
                            {/*        3.2%*/}
                            {/*    </Text>*/}
                            {/*</InlineStack>*/}
                            <Box padding={"200"} background="bg-surface-secondary" borderRadius="200">
                              <InlineStack gap={"200"} align="space-between" blockAlign="center">
                                <Text as="span" variant="headingSm" fontWeight="regular">
                                  Orders
                                </Text>
                                <InlineStack blockAlign="center" gap={"200"}>
                                  <Text as="span" variant="headingSm" fontWeight="regular">
                                    {dashboardData?.subscription?.metrics?.count || "0"}
                                  </Text>
                                  {/*<InlineStack align="start" blockAlign="center"*/}
                                  {/*             gap={"100"}>*/}
                                  {/*    <div>*/}
                                  {/*        <Icon source={ChevronDownMinor}*/}
                                  {/*              tone="critical"/>*/}
                                  {/*    </div>*/}
                                  {/*    <Text as="span" variant="headingSm"*/}
                                  {/*          fontWeight="regular" tone="critical">*/}
                                  {/*        25%*/}
                                  {/*    </Text>*/}
                                  {/*</InlineStack>*/}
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
                                    {window.SHOPCURRENCY || "$"}
                                    {dashboardData?.subscription?.metrics?.aov?.toFixed(2) || "0.00"}
                                  </Text>
                                  {/*<InlineStack align="start" blockAlign="center"*/}
                                  {/*             gap={"100"}>*/}
                                  {/*    <div>*/}
                                  {/*        <Icon source={ChevronUpMinor} tone="success"/>*/}
                                  {/*    </div>*/}
                                  {/*    <Text as="span" variant="headingSm"*/}
                                  {/*          fontWeight="regular" tone="success">*/}
                                  {/*        29.1%*/}
                                  {/*    </Text>*/}
                                  {/*</InlineStack>*/}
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
                              {window.SHOPCURRENCY || "$"}
                              {dashboardData?.non_subscription?.metrics?.sales?.toFixed(2) || "0.00"}
                            </Text>
                            {/*<InlineStack align="start" blockAlign="center" gap={"100"}>*/}
                            {/*    <div>*/}
                            {/*        <Icon source={ChevronUpMinor} tone="success"/>*/}
                            {/*    </div>*/}
                            {/*    <Text as="span" variant="headingSm" fontWeight="regular"*/}
                            {/*          tone="success">*/}
                            {/*        170.2%*/}
                            {/*    </Text>*/}
                            {/*</InlineStack>*/}
                            <Box padding={"200"} background="bg-surface-secondary" borderRadius="200">
                              <InlineStack gap={"200"} align="space-between" blockAlign="center">
                                <Text as="span" variant="headingSm" fontWeight="regular">
                                  Orders
                                </Text>
                                <InlineStack blockAlign="center" gap={"200"}>
                                  <Text as="span" variant="headingSm" fontWeight="regular">
                                    {dashboardData?.non_subscription?.metrics?.count || "0"}
                                  </Text>
                                  {/*<InlineStack align="start" blockAlign="center"*/}
                                  {/*             gap={"100"}>*/}
                                  {/*    <div>*/}
                                  {/*        <Icon source={ChevronUpMinor} tone="success"/>*/}
                                  {/*    </div>*/}
                                  {/*    <Text as="span" variant="headingSm"*/}
                                  {/*          fontWeight="regular" tone="success">*/}
                                  {/*        100%*/}
                                  {/*    </Text>*/}
                                  {/*</InlineStack>*/}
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
                                    {window.SHOPCURRENCY || "$"}
                                    {dashboardData?.non_subscription?.metrics?.aov?.toFixed(2) || "0.00"}
                                  </Text>
                                  {/*<InlineStack align="start" blockAlign="center"*/}
                                  {/*             gap={"100"}>*/}
                                  {/*    <div>*/}
                                  {/*        <Icon source={ChevronUpMinor} tone="success"/>*/}
                                  {/*    </div>*/}
                                  {/*    <Text as="span" variant="headingSm"*/}
                                  {/*          fontWeight="regular" tone="success">*/}
                                  {/*        35.1%*/}
                                  {/*    </Text>*/}
                                  {/*</InlineStack>*/}
                                </InlineStack>
                              </InlineStack>
                            </Box>
                          </BlockStack>
                        </Card>
                      </Grid.Cell>
                    </Grid>
                  </Box>
                </Card>
                <Card>
                  <BlockStack gap={"100"}>
                    <Bleed marginBlockStart={"400"} marginInline={"400"}>
                      <Box paddingBlockStart={"400"} paddingBlockEnd={"100"} paddingInline={"400"}>
                        <Text as="p" variant="headingSm">
                          Revenue By Type
                        </Text>
                      </Box>
                    </Bleed>
                    <DonutChart
                      theme="DonutChart"
                      data={[
                        {
                          name: "Subscription",
                          data: [
                            {
                              key: "Subscription",
                              value: dashboardData?.subscription?.metrics?.sales || 0,
                            },
                          ],
                        },
                        {
                          data: [
                            {
                              key: "Non-subscription",
                              value: dashboardData?.non_subscription?.metrics?.sales || 0,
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
                            <Text as="span" variant="headingXl" fontWeight="medium" tone="subdued" alignment="center">
                              {window.SHOPCURRENCY || "$"}
                              {activeValue || totalValue}
                            </Text>
                            <Text as="span" variant="headingMd" fontWeight="regular" tone="subdued" alignment="center">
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
                                    background: "linear-gradient(305deg, rgb(7, 158, 225) 0%, rgb(46, 185, 245) 100%)",
                                    height: "12px",
                                    width: "12px",
                                  }}
                                ></span>
                              </td>
                              <td class="_Name_bcym0_5" title="Subscription" style={{ color: "rgb(112, 112, 123)" }}>
                                <span>Subscription</span>
                              </td>
                              <td class="_alignRight_bcym0_17" width="70">
                                <span style={{ color: "rgb(112, 112, 123)" }}>
                                  {window.SHOPCURRENCY || "$"}
                                  {dashboardData?.subscription?.metrics?.sales || 0}
                                </span>
                              </td>
                              <td
                                class="_alignLeft_bcym0_13"
                                width="34"
                                style={{ minWidth: "34px", paddingLeft: "4px" }}
                              >
                                <span style={{ color: "rgb(112, 112, 123)" }}>
                                  ({`${dashboardData?.subscription?.percentage}%`})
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
                                  {window.SHOPCURRENCY || "$"}
                                  {dashboardData?.non_subscription?.metrics?.sales || 0}
                                </span>
                              </td>
                              <td
                                class="_alignLeft_bcym0_13"
                                width="34"
                                style={{ minWidth: "34px", paddingLeft: "4px" }}
                              >
                                <span style={{ color: "rgb(112, 112, 123)" }}>
                                  ({`${dashboardData?.non_subscription?.percentage}%`})
                                </span>
                              </td>
                            </tr>
                          </tbody>
                        </table>
                      )}
                    />
                  </BlockStack>
                  {/* <BlockStack gap={"400"}>
                    <Text as="h2" variant="headingMd">
                      Revenue By Type
                    </Text>
                    <InlineStack blockAlign="center" align="center">
                      <InlineStack gap={"800"}>
                        <div>
                          {dashboardData?.subscription?.percentage == 0 &&
                          dashboardData?.non_subscription?.percentage == 0 ? (
                            <Text as={"p"} variant={"bodyLg"}>
                              No data found
                            </Text>
                          ) : (
                            <PieChart width={244} height={244} id="revenue-by-type-chart">
                              <Pie
                                data={[
                                  {
                                    name: "Subscription",
                                    value: dashboardData?.subscription?.percentage,
                                  },
                                  {
                                    name: "Non Subscription",
                                    value: dashboardData?.non_subscription?.percentage,
                                  },
                                ]}
                                innerRadius={100}
                                outerRadius={120}
                                fill="#000000"
                                paddingAngle={5}
                                dataKey="value"
                              >
                                <Cell key={`cell-1`} fill={"#0088FE"} />
                                <Cell key={`cell-2`} fill={"#00C49F"} />
                                {data.map((entry, index) => (
                                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                              </Pie>
                            </PieChart>
                          )}
                        </div>
                      </InlineStack>
                    </InlineStack>
                  </BlockStack> */}
                </Card>
                <Card>
                  <BlockStack gap={"400"}>
                    <Bleed marginBlockStart={"400"} marginInline={"400"}>
                      <Box paddingBlockStart={"400"} paddingBlockEnd={"100"} paddingInline={"400"}>
                        <Text as="p" variant="headingSm">
                          Total Revenue - Over Time
                        </Text>
                      </Box>
                    </Bleed>
                    <DynamicBarChart data={transformData(dashboardData?.bar_data || [])} type="price" />
                  </BlockStack>

                  {/* <BlockStack gap={"400"}>
                    <Text as="h2" variant="headingMd">
                      Total Revenue - Over Time
                    </Text>
                    <div className="w-full h-[240px] min-w-0">
                      <BarChart
                        style={{
                          position: "relative",
                          cursor: "default",
                          width: "100%",
                          height: "100%",
                          maxHeight: "240px",
                          maxWidth: "1183px",
                        }}
                        width={1183}
                        height={240}
                        data={dashboardData?.bar_data || []}
                      >
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis />
                        <Tooltip />
                        <Bar dataKey="Subscription" stackId="a" fill="#8884d8" barSize={29} />
                        <Bar dataKey="Non Subscription" stackId="a" fill="#82ca9d" barSize={29} />
                      </BarChart>
                    </div>
                    <InlineStack align="center" blockAlign="center" gap={"300"}>
                      <InlineStack blockAlign="center" gap={"100"}>
                        <svg class="recharts-surface" width="14" height="14" viewBox="0 0 32 32">
                          <title></title>
                          <desc></desc>
                          <path stroke="none" fill="#8884d8" d="M0,4h32v24h-32z" class="recharts-legend-icon"></path>
                        </svg>
                        <span class="recharts-legend-item-text" style={{ color: "rgb(136, 132, 216)" }}>
                          Subscription
                        </span>
                      </InlineStack>
                      <InlineStack blockAlign="center" gap={"100"}>
                        <svg class="recharts-surface" width="14" height="14" viewBox="0 0 32 32">
                          <title></title>
                          <desc></desc>
                          <path stroke="none" fill="#82ca9d" d="M0,4h32v24h-32z" class="recharts-legend-icon"></path>
                        </svg>
                        <span class="recharts-legend-item-text" style={{ color: "rgb(130, 202, 157)" }}>
                          Non Subscription
                        </span>
                      </InlineStack>
                    </InlineStack>
                  </BlockStack> */}
                </Card>
                <Card padding={0}>
                  <div className="px-4 py-6 sm:px-6">
                    <InlineGrid
                      gap={{ xs: '400', sm: '400' }}
                      columns={{ xs: 1, sm: 1, md: 2, lg: 3 }}
                    >
                      {/* Need Help Card */}
                      <div className="rounded-lg border border-gray-200 p-4 w-full max-w-[295px] mx-auto flex flex-col items-center gap-4">
                        <div className="flex items-center space-x-4 w-full">
                          <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center flex-shrink-0">
                            <Icon source={QuestionMarkMajor} color="subdued" />
                          </div>
                          <div className="flex-1">
                            <Text variant="headingMd" as="h3" fontWeight="semibold">
                              Need Help?
                            </Text>
                            <Text variant="bodyMd" color="subdued">
                              We're here to assist and help you
                            </Text>
                          </div>
                        </div>
                        <Button variant="primary" fullWidth onClick={handleOpenModal}>
                          Get Support
                        </Button>
                      </div>

                      {/* Modal */}
                      <Modal
                        open={isModalOpen}
                        onClose={handleCloseModal}
                        title="Get Support"
                        primaryAction={{
                          content: 'Submit',
                          onAction: handleCloseModal,
                        }}
                        secondaryActions={[
                          {
                            content: 'Cancel',
                            onAction: handleCloseModal,
                          },
                        ]}
                      >
                        <Modal.Section>
                          <div className="w-full max-w-[600px] mx-auto">
                            <div className="flex flex-col gap-4">
                              <div>
                                <div className="mb-2">
                                  <label htmlFor="support-query" className="Polaris-Label__Text">
                                    <Text variant="bodyMd">How can we assist you today?</Text>
                                  </label>
                                </div>
                                <div className="Polaris-TextField Polaris-TextField--multiline">
                                  <textarea
                                    id="support-query"
                                    className="Polaris-TextField__Input w-full"
                                    type="text"
                                    rows="5"
                                    aria-invalid="false"
                                    aria-multiline="true"
                                  />
                                  <div className="Polaris-TextField__Backdrop"></div>
                                </div>
                              </div>
                              <div>
                                <div className="mb-2">
                                  <label htmlFor="email" className="Polaris-Label__Text">
                                    <Text variant="bodyMd">Your email address</Text>
                                  </label>
                                </div>
                                <div className="Polaris-TextField">
                                  <input
                                    id="email"
                                    placeholder="Your email address"
                                    className="Polaris-TextField__Input w-full"
                                    type="email"
                                    aria-invalid="false"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                  />
                                  <div className="Polaris-TextField__Backdrop"></div>
                                </div>
                                <div className="mt-2">
                                <Text variant="bodyMd" color="subdued">
                                  We'll use this email to reach out to you.
                                </Text>
                                </div>
                              </div>
                              <div className="flex gap-2 mt-2">
                                <Text variant="bodyMd">
                                  Alternatively, you can email us directly at{' '}
                                  <a href="mailto:support@swymcorp.com">support@swymcorp.com</a>
                                </Text>
                              </div>
                            </div>
                          </div>
                        </Modal.Section>
                      </Modal>

                      {/* Live Chat Card */}
                      <div className="rounded-lg border border-gray-200 p-4 w-full max-w-[295px] mx-auto flex flex-col items-center gap-4">
                        <div className="flex items-center space-x-4 w-full">
                          <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center flex-shrink-0">
                            <Icon source={ChatMajor} color="subdued" />
                          </div>
                          <div className="flex-1">
                            <Text variant="headingMd" as="h3" fontWeight="semibold">
                              Live Chat Assistance
                            </Text>
                            <Text variant="bodyMd" color="subdued">
                              Have a question? Get real-time help
                            </Text>
                          </div>
                        </div>
                        <Button variant="primary" fullWidth>
                          Chat with Us
                        </Button>
                      </div>

                      {/* Knowledge Base Card */}
                      <div className="rounded-lg border border-gray-200 p-4 w-full max-w-[295px] mx-auto flex flex-col items-center gap-4">
                        <div className="flex items-center space-x-4 w-full">
                          <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center flex-shrink-0">
                            <Icon source={NoteMajor} color="subdued" />
                          </div>
                          <div className="flex-1">
                            <Text variant="headingMd" as="h3" fontWeight="semibold">
                              Visit Knowledge Base
                            </Text>
                            <Text variant="bodyMd" color="subdued">
                              Everything from enabling features to optimizing store
                            </Text>
                          </div>
                        </div>
                        <Button variant="primary" fullWidth>
                          Go to Knowledge Base
                        </Button>
                      </div>
                    </InlineGrid>
                  </div>
                </Card>
              </BlockStack>
            </Layout.Section>
            <Layout.Section></Layout.Section>
            <Layout.Section></Layout.Section>
          </Layout>
        </Page>
      )}

      <div
        className={`swym-setup-guide-container ${isCollapsed ? 'collapsed' : ''}`}
        id={`swym-setup-guide-${shopName?.replace(/[^a-zA-Z0-9]/g, '-') || 'default'}`}
      >
        <div
          className="Polaris-ShadowBevel"
          style={{
            '--pc-shadow-bevel-z-index': 32,
            '--pc-shadow-bevel-content-xs': '""',
            '--pc-shadow-bevel-box-shadow-xs': 'var(--p-shadow-100)',
            '--pc-shadow-bevel-border-radius-xs': 'var(--p-border-radius-300)',
          }}
        >
          <div
            className="Polaris-Box"
            style={{
              '--pc-box-background': 'var(--p-color-bg-surface)',
              '--pc-box-min-height': '100%',
              '--pc-box-overflow-x': 'clip',
              '--pc-box-overflow-y': 'clip',
              '--pc-box-padding-block-start-xs': 'var(--p-space-400)',
              '--pc-box-padding-block-end-xs': 'var(--p-space-400)',
              '--pc-box-padding-inline-start-xs': 'var(--p-space-400)',
              '--pc-box-padding-inline-end-xs': 'var(--p-space-400)',
            }}
          >
            <div className="swym-setup-guide-header" onClick={toggleCollapse}>
              <div
                className="Polaris-BlockStack"
                style={{
                  '--pc-block-stack-order': 'column',
                  '--pc-block-stack-gap-xs': 'var(--p-space-200)',
                }}
              >
                <div
                  className="Polaris-InlineStack"
                  style={{
                    '--pc-inline-stack-block-align': 'center',
                    '--pc-inline-stack-wrap': 'wrap',
                    '--pc-inline-stack-gap-xs': 'var(--p-space-200)',
                    '--pc-inline-stack-flex-direction-xs': 'row',
                  }}
                >
                  <h2 className="Polaris-Text--root Polaris-Text--headingMd">
                    {shopName ? `${shopName} Setup Guide` : 'Setup Guide'}
                  </h2>
                  <p className="Polaris-Text--root">
                    {completedTasks} of {totalTasks} tasks completed
                  </p>
                </div>
                {!isCollapsed && (
                  <div className="swym-page-guide-subheading">
                    <p className="Polaris-Text--root Polaris-Text--subdued">
                      Use this Checklist to get the most of your plan
                    </p>
                  </div>
                )}
              </div>
              <div className="swym-toggle-icon">
                <span className="Polaris-Icon" style={{ cursor: 'pointer' }}>
                  <svg viewBox="0 0 20 20" className="Polaris-Icon__Svg" focusable="false" aria-hidden="true">
                    <path
                      fillRule="evenodd"
                      d={
                        isCollapsed
                          ? 'M5.72 8.47a.75.75 0 0 1 1.06 0l3.47 3.47 3.47-3.47a.75.75 0 1 1 1.06 1.06l-4 4a.75.75 0 0 1-1.06 0l-4-4a.75.75 0 0 1 0-1.06Z'
                          : 'M14.28 11.53a.75.75 0 0 1-1.06 0l-3.47-3.47-3.47 3.47a.75.75 0 0 1-1.06-1.06l4-4a.75.75 0 0 1 1.06 0l4 4a.75.75 0 0 1 0 1.06Z'
                      }
                    />
                  </svg>
                </span>
              </div>
            </div>
            <div className="swym-setup-guide-progress">
              <div
                className="Polaris-InlineStack"
                style={{
                  '--pc-inline-stack-align': 'space-between',
                  '--pc-inline-stack-block-align': 'center',
                  '--pc-inline-stack-wrap': 'wrap',
                  '--pc-inline-stack-gap-xs': 'var(--p-space-200)',
                }}
              >
                <div
                  className="Polaris-ProgressBar Polaris-ProgressBar--sizeSmall Polaris-ProgressBar--toneHighlight"
                  style={{ flex: '1 1 auto' }}
                >
                  <progress className="Polaris-ProgressBar__Progress" value={progressPercentage} max="100" />
                  <div
                    className="Polaris-ProgressBar__Indicator Polaris-ProgressBar__IndicatorAppearDone"
                    style={{
                      '--pc-progress-bar-duration': '500ms',
                      '--pc-progress-bar-percent': progressPercentage / 100,
                    }}
                  />
                </div>
              </div>
            </div>
            <div
              id="swym-setup-guide-content"
              className="Polaris-Collapsible"
              aria-hidden={isCollapsed}
              style={{
                maxHeight: isCollapsed ? '0' : 'none',
                overflow: isCollapsed ? 'hidden' : 'visible',
                transition: 'max-height 0.3s ease',
              }}
            >
              <div
                className="Polaris-Box"
                style={{
                  '--pc-box-padding-block-start-xs': 'var(--p-space-200)',
                  '--pc-box-padding-block-end-xs': 'var(--p-space-200)',
                  '--pc-box-padding-inline-start-xs': 'var(--p-space-200)',
                  '--pc-box-padding-inline-end-xs': 'var(--p-space-200)',
                }}
              />
              <div
                className="Polaris-BlockStack"
                style={{
                  '--pc-block-stack-order': 'column',
                  '--pc-block-stack-gap-xs': 'var(--p-space-400)',
                }}
              >
                {[
                  {
                    id: `${shop?.replace(/[^a-zA-Z0-9]/g, '-') || 'default'}-live`,
                    label: shopName
                      ? `${shopName} is live on your store`
                      : 'Checkout extension is live on your store',
                    description: 'Your checkout extension is automatically enabled upon app installation',
                    helpText: 'The checkout extension is active and ready to enhance your store’s checkout experience.',
                    isDefaultChecked: true,
                  },
                  {
                    id: `${shop?.replace(/[^a-zA-Z0-9]/g, '-') || 'default'}-reminders`,
                    label: shopName
                      ? `Finish setting up ${shopName} reminders`
                      : 'Finish setting up reminders',
                    description: 'Remind shoppers about products they have wishlisted but not purchased',
                    helpText: 'Most shoppers return to the store when reminded about items in their wishlist.',
                  },
                  {
                    id: 'priceDrop',
                    label: 'Complete price drop setup',
                    description: 'Notify shoppers when wishlisted products have a price reduction',
                    helpText: 'Price drop notifications encourage shoppers to complete their purchases.',
                  },
                  {
                    id: 'backInStock',
                    label: 'Finish back-in-stock setup',
                    description: 'Alert shoppers when wishlisted products are back in stock',
                    helpText: 'Back-in-stock alerts drive repeat visits and conversions.',
                  },
                ].map((task) => (
                  <div
                    key={task.id}
                    className={`swym-setup-guide-task ${tasks[task.id] ? 'swym-selected-task' : ''}`}
                    style={{ cursor: 'pointer' }}
                    onClick={task.id === `${shop?.replace(/[^a-zA-Z0-9]/g, '-') || 'default'}-live` ? () => { } : () => handleTaskClick(task.id)}
                  >
                    <div
                      className="Polaris-BlockStack"
                      style={{
                        '--pc-block-stack-order': 'column',
                        '--pc-block-stack-gap-xs': 'var(--p-space-200)',
                      }}
                    >
                      <div className="Polaris-Box">
                        <div
                          className="Polaris-InlineStack"
                          style={{
                            '--pc-inline-stack-block-align': 'center',
                            '--pc-inline-stack-wrap': 'wrap',
                            '--pc-inline-stack-gap-xs': 'var(--p-space-200)',
                            '--pc-inline-stack-flex-direction-xs': 'row',
                          }}
                        >
                          <CustomCheckbox
                            label={task.label}
                            checked={tasks[task.id] || task.isDefaultChecked}
                            onChange={handleCheckboxChange(task.id)}
                            disabled={task.isDefaultChecked}
                          />
                        </div>
                      </div>
                      {openTask === task.id && task.description && (
                        <div
                          className="swym-setup-guide-task-open"
                          style={{ '--pc-box-padding-inline-start-xs': 'var(--p-space-600)' }}
                        >
                          <div
                            className="swym-setup-guide-task-description"
                            style={{ '--pc-box-padding-inline-start-xs': 'var(--p-space-600)' }}
                          >
                            <span className="Polaris-Text--root Polaris-Text--bodyLg Polaris-Text--subdued">
                              {task.description}
                            </span>
                          </div>
                          <div
                            className="Polaris-Box"
                            style={{
                              '--pc-box-padding-block-start-xs': 'var(--p-space-200)',
                              '--pc-box-padding-inline-start-xs': 'var(--p-space-600)',
                            }}
                          >
                            <div
                              className="Polaris-InlineStack"
                              style={{
                                '--pc-inline-stack-align': 'start',
                                '--pc-inline-stack-wrap': 'wrap',
                                '--pc-inline-stack-gap-xs': 'var(--p-space-100)',
                                '--pc-inline-stack-flex-direction-xs': 'row',
                              }}
                            >
                              <div
                                className="Polaris-BlockStack"
                                style={{
                                  '--pc-block-stack-order': 'column',
                                  '--pc-block-stack-gap-xs': 'var(--p-space-050)',
                                }}
                              >
                                <span className="Polaris-Text--root Polaris-Text--bodySm Polaris-Text--medium">
                                  ✨ How does this help?
                                </span>
                                <div
                                  className="swym-setup-guide-help-content"
                                  style={{ '--pc-box-padding-inline-start-xs': 'var(--p-space-600)' }}
                                >
                                  <span className="Polaris-Text--root Polaris-Text--bodySm Polaris-Text--subdued">
                                    {task.helpText}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className="swym-setup-guide-button" style={{ '--pc-box-max-width': '200px' }}>
                            <button
                              className="Polaris-Button Polaris-Button--pressable Polaris-Button--variantPrimary Polaris-Button--sizeSlim Polaris-Button--textAlignCenter"
                              aria-disabled="false"
                              type="button"
                              onClick={() => handleReviewSetup(task.id)} // Attach handler
                            >
                              <span className="Polaris-Text--root Polaris-Text--bodySm Polaris-Text--medium">
                                Review Setup
                              </span>
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

// import React, { useCallback, useContext, useEffect, useState } from "react";
// import {
//   BlockStack,Button,
//   Box,
//   Card,
//   Divider,
//   InlineGrid,
//   Layout,Modal,
//   Link,TextContainer,
//   Loading,
//   Page,
//   Spinner,
//   Text,
//   Toast,
// } from "@shopify/polaris";
// import { useLocation, useNavigate } from "react-router-dom";
// import { useAppBridge } from "@shopify/app-bridge-react";
// import { getSessionToken } from "@shopify/app-bridge-utils";
// import axios from "axios";
// import { AppContext } from "../components";
// import checkoutBlock from "../assets/Checkout-Blocks-New.png";
// import Shipping from "../assets/Advance-Shipping-Rules-New.png";
// import Subscription from "../assets/Subscription-New.png";
// import B2BWholesale from "../assets/B2B-Wholesale-New.png";
// import OrderReturns from "../assets/Order-Returns-New.png";
// import { Knob } from "../components/Knob";
//
// const IMAGE_MAP = {
//   checkout_blocks: checkoutBlock,
//   advanced_shipping_rules: Shipping,
//   subscription: Subscription,
//   b2b_wholesale: B2BWholesale,
//   order_returns: OrderReturns,
// };
//
// const NavCard = ({
//   title,
//   description,
//   navigateTo,
//   selectedApp,
//   status,
//   type,
//   setSelectedApp,
//   btnLoading,
//   handleStatusChange,
// }) => {
//   const navigate = useNavigate();
//
//   return (
//     <div
//       className="cursor-pointer"
//       onClick={() => {
//         navigate(navigateTo);
//         setSelectedApp(selectedApp);
//         localStorage.setItem("selected_module", selectedApp);
//       }}
//     >
//       <InlineGrid columns={"1fr auto"} alignItems="center">
//         <InlineGrid columns={"240px 1fr"} alignItems="center">
//           <Box padding={"200"}>
//             <img src={IMAGE_MAP[type]} className="rounded-md w-full" alt={title} />
//           </Box>
//           <Box padding={4}>
//             <BlockStack>
//               <Text as="p" variant="headingMd">
//                 {title}
//               </Text>
//               <Text as="span" variant="bodyMd" tone="subdued">
//                 {description}
//               </Text>
//             </BlockStack>
//           </Box>
//         </InlineGrid>
//         <Box padding={"300"}>
//           {btnLoading[type] ? (
//             <Box>
//               <Spinner size="small" />
//             </Box>
//           ) : (
//             <Knob
//               selected={!!status}
//               ariaLabel="Status"
//               onClick={(event) => {
//                 event.stopPropagation();
//                 handleStatusChange(status, type);
//               }}
//             />
//           )}
//         </Box>
//       </InlineGrid>
//     </div>
//   );
// };
//
// export default function Dashboard() {
//   const navigate = useNavigate();
//   const appBridge = useAppBridge();
//   const location = useLocation();
//   const searchParams = new URLSearchParams(location.search);
//   const sellingPlanGroupId = searchParams.get("sellingPlanGroupId");
//
//   const { apiUrl,appUrl, selectedApp, setSelectedApp, setShop, setShopName } = useContext(AppContext);
//
//   const [dashboardData, setDashboardData] = useState("");
//   const [themeId, setThemeId] = useState("");
//   const [toggleLoadData, setToggleLoadData] = useState(true);
//   const [loading, setLoading] = useState(true);
//   const [btnLoading, setBtnLoading] = useState(false);
//
//   // Toast
//   const [errorToast, setErrorToast] = useState(false);
//   const [successToast, setSuccessToast] = useState(false);
//   const [toastMsg, setToastMsg] = useState("");
//
//   const toggleErrorMsgActive = useCallback(() => setErrorToast((errorToast) => !errorToast), []);
//   const toggleSuccessMsgActive = useCallback(() => setSuccessToast((successToast) => !successToast), []);
//
//   const toastErrorMsg = errorToast ? <Toast content={toastMsg} error onDismiss={toggleErrorMsgActive} /> : null;
//
//   const toastSuccessMsg = successToast ? <Toast content={toastMsg} onDismiss={toggleSuccessMsgActive} /> : null;
//
//   useEffect(() => {
//     if (selectedApp !== "") {
//       setSelectedApp("");
//     }
//   }, [selectedApp]);
//
//   const redirectSellingGroupPage = async (sellingGroupId) => {
//     try {
//       const sessionToken = await getSessionToken(appBridge);
//       const response = await axios.get(`${apiUrl}redirect-sellingPlanGroup/${sellingGroupId}`, {
//         headers: {
//           Authorization: `Bearer ${sessionToken}`,
//         },
//       });
//       if (response?.data?.redirect_to) navigate(response?.data?.redirect_to);
//     } catch (error) {
//       console.error("Error redirecting:", error);
//     } finally {
//       setLoading(false);
//     }
//   };
//
//   const fetchData = async () => {
//     try {
//       const sessionToken = await getSessionToken(appBridge);
//       const response = await axios.get(`${apiUrl}dashboard`, {
//         headers: {
//           Authorization: `Bearer ${sessionToken}`,
//         },
//       });
//
//       if (response?.status == 200) {
//         const session = response?.data?.session;
//         setShop(session?.shop || "");
//         setShopName(session?.shop_name || "");
//         setThemeId(response?.data?.checkCurrentTheme || "");
//
//         // Set global variables
//         window.CURRENTSHOP = session?.shop;
//         window.CURRENTSHOPNAME = session?.shop_name;
//
//         // Handle navigation based on plan status
//         // if (!session?.plan_id) {
//         //   navigate("/settings/billing");
//         // }
//
//         setDashboardData(response?.data);
//       }
//     } catch (error) {
//       setErrorToast(true);
//       setToastMsg(error?.response?.data?.message);
//     } finally {
//       setLoading(false);
//       setBtnLoading(false);
//       setToggleLoadData(false);
//     }
//   };
//
//   useEffect(() => {
//     if (sellingPlanGroupId) {
//       setLoading(true);
//       redirectSellingGroupPage(sellingPlanGroupId);
//     }
//     if (toggleLoadData) fetchData();
//   }, [toggleLoadData]);
//
//   const handleWidgetLink = () => {
//     console.log("clicked")
//     const url = `https://${window.CURRENTSHOP}/admin/themes/${themeId}/editor?template=product`;
//     window.open(url, '_blank'); // '_blank' opens in new tab
//   }
//
//   const handleStatusChange = async (status, type) => {
//     setBtnLoading((prev) => ({ ...prev, [type]: true }));
//
//     try {
//       const sessionToken = await getSessionToken(appBridge);
//       const response = await axios.get(`${apiUrl}module-status-update?type=${type}&status=${status == 1 ? 0 : 1}`, {
//         headers: {
//           Authorization: `Bearer ${sessionToken}`,
//         },
//       });
//       setSuccessToast(true);
//       setToastMsg(response?.data?.message);
//       setToggleLoadData(true);
//     } catch (error) {
//       setErrorToast(true);
//       setToastMsg(error?.response?.data?.message);
//       setBtnLoading(false);
//     }
//   };
//
//   const [active, setActive] = useState(false);
//
//   const handleChange = useCallback(() => setActive(!active), [active]);
//
//   const activator = <Button variant={'primary'} onClick={handleChange}>Enable/Disable Widget</Button>;
//
//   return !dashboardData?.session && loading ? (
//     <Loading />
//   ) : (
//     <Page
//       title={"Hey, " + dashboardData?.session?.shop_owner + " 👋"}
//       subtitle={
//         <BlockStack>
//           <Modal
//             open={active}
//             onClose={handleChange}
//             title="Enable/Disable the subscription widget"
//             primaryAction={
//               {
//                 content: 'Enable/Disable Widget',
//                 onAction: handleWidgetLink,
//               }
//           }
//
//           >
//             <Modal.Section>
//               <TextContainer>
//                 <p>
//                   <ul>
//                     <li>Click to add section.</li>
//                     <li>Search extension "Subscription Widget" then add and set it location.</li>
//                     <li>Save the customizer settings.</li>
//                   </ul>
//                   <img src={`${appUrl}subscription_widget_extension.png`} alt={'subscription_widget_extension'}/>
//                 </p>
//               </TextContainer>
//             </Modal.Section>
//           </Modal>
//           <Text as={"span"} variant={"bodyMd"}>
//             It's great to see you again!
//           </Text>
//           {/*<BlockStack style={{ justifyContent: "start" }}>*/}
//           {/*  <img style={{ width: "10px" }} src={"/web/frontend/assets/userGuid.svg"} />{" "}*/}
//           {/*  <Link*/}
//           {/*    url={"https://script-and-theory.gitbook.io/all-in-one-commerce-docs"}*/}
//           {/*    removeUnderline={true}*/}
//           {/*    monochrome={"6d7175"}*/}
//           {/*    external={"6d7175"}*/}
//           {/*    target={"_blank"}*/}
//           {/*  >*/}
//           {/*    User guide*/}
//           {/*  </Link>*/}
//           {/*</BlockStack>*/}
//         </BlockStack>
//       }
//       // primaryAction={
//       //   <Popover
//       //     active={popoverActive}
//       //     activator={
//       //       <Box id="notification-logs">
//       //         <Tooltip content="Notifications">
//       //           <Button variant="secondary" onClick={togglePopoverActive} icon={NotificationMajor} />
//       //         </Tooltip>
//       //         <Box id="count"></Box>
//       //       </Box>
//       //     }
//       //     autofocusTarget="first-node"
//       //     onClose={togglePopoverActive}
//       //   >
//       //     <BlockStack>
//       //       <Box background="bg-surface-secondary" padding={"300"}>
//       //         <Text as="h3" variant="headingSm">
//       //           Notification
//       //         </Text>
//       //       </Box>
//       //       <Divider />
//       //       <ActionList
//       //         actionRole="menuitem"
//       //         sections={[
//       //           {
//       //             items: [
//       //               {
//       //                 content: (
//       //                   <InlineStack align="space-between" blockAlign="center">
//       //                     <Text as="span" variant="bodyMd" fontWeight="medium">
//       //                       Partial payment processed
//       //                     </Text>
//       //                     <Box
//       //                       padding={"050"}
//       //                       borderWidth="025"
//       //                       borderRadius="500"
//       //                       background="bg-fill-brand-active"
//       //                     ></Box>
//       //                   </InlineStack>
//       //                 ),
//       //                 helpText: (
//       //                   <BlockStack gap={"100"}>
//       //                     <Text>Auto send notification to customer when remaining balance is processed</Text>
//       //                     <Text as="span" variant="bodySm" tone="text-inverse-secondary">
//       //                       10 min ago
//       //                     </Text>
//       //                   </BlockStack>
//       //                 ),
//       //               },
//       //               {
//       //                 content: (
//       //                   <InlineStack align="space-between" blockAlign="center">
//       //                     <Text as="span" variant="bodyMd" fontWeight="medium">
//       //                       Send the reminder email
//       //                     </Text>
//       //                     <Box
//       //                       padding={"050"}
//       //                       borderWidth="025"
//       //                       borderRadius="500"
//       //                       background="bg-fill-brand-active"
//       //                     ></Box>
//       //                   </InlineStack>
//       //                 ),
//       //                 helpText: (
//       //                   <BlockStack gap={"100"}>
//       //                     <Text>
//       //                       Allow sendinng reminders emails to customers to process remaining balance for the order.
//       //                     </Text>
//       //                     <Text as="span" variant="bodySm" tone="text-inverse-secondary">
//       //                       11 hrs ago
//       //                     </Text>
//       //                   </BlockStack>
//       //                 ),
//       //               },
//       //             ],
//       //           },
//       //         ]}
//       //       />
//       //     </BlockStack>
//       //   </Popover>
//       // }
//       // secondaryActions={[
//       //   {
//       //     content: "Billing",
//       //     onAction: () => navigate("/settings/billing"),
//       //   }
//       //   // ,
//       //   // {
//       //   //   content: "Advance customer portal",
//       //   //   onAction: () => navigate("/advance-customer-portal/7"),
//       //   // },
//       // ]}
//
//       primaryAction={activator}
//     >
//       <Layout>
//         <Layout.Section>
//           <Card padding={"0"}>
//             <BlockStack>
//               {dashboardData?.dashboardItems?.map((item, index) => (
//                 <React.Fragment key={index}>
//                   <NavCard
//                     title={item.title}
//                     description={item.description}
//                     navigateTo={item.navigateTo}
//                     selectedApp={item.selected_app}
//                     status={item.status}
//                     type={item.type}
//                     setSelectedApp={setSelectedApp}
//                     btnLoading={btnLoading}
//                     handleStatusChange={handleStatusChange}
//                   />
//                   {index !== dashboardData?.dashboardItems.length - 1 && <Divider />}
//                 </React.Fragment>
//               ))}
//             </BlockStack>
//           </Card>
//         </Layout.Section>
//         <Layout.Section></Layout.Section>
//       </Layout>
//       {toastErrorMsg}
//       {toastSuccessMsg}
//     </Page>
//   );
// }
