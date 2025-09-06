// import {
//   Bleed,
//   BlockStack,
//   Box,
//   Button,
//   ButtonGroup,
//   Card,
//   DatePicker,
//   Divider,
//   Grid,
//   Icon,
//   InlineGrid,
//   InlineStack,
//   Layout,
//   OptionList,
//   Page,Link,
//   Popover,
//   Scrollable,
//   Select,
//   SkeletonBodyText,
//   SkeletonDisplayText,
//   SkeletonPage,
//   Text,
//   TextField,
//   useBreakpoints,
//   TextContainer,
// } from "@shopify/polaris";
// import { ArrowRightMinor, CalendarMajor } from "@shopify/polaris-icons";
// import { useContext, useEffect, useState, useRef, useCallback } from "react";
// import { AppContext } from "../../../components";
// import { useNavigate } from "react-router-dom";
// import { Modal, useAppBridge } from "@shopify/app-bridge-react";
// import BreadCrumbs from "../../../components/BreadCrumbs";
// import { getSessionToken } from "@shopify/app-bridge-utils";
// import axios from "axios";
// import dateFormat from "dateformat";
// import { BarChart, DonutChart } from "@shopify/polaris-viz";
// import DynamicBarChart from "../../../components/DynamicBarChart";
// import { DateRangeSelector } from "../../../components/DateRangeSelector";

// export default function Dashboard() {
//   const navigate = useNavigate();
//   const appBridge = useAppBridge();
//   const { apiUrl,appUrl, selectedApp, setSelectedApp } = useContext(AppContext);
//   const [loading, setLoading] = useState(true);
//   const [btnLoading, setBtnLoading] = useState(false);
//   const [toggleData, setToggleData] = useState(true);
//   const [dashboardData, setDashboardData] = useState("");

//   const [themeId, setThemeId] = useState("");

//   const today = new Date(new Date().setHours(0, 0, 0, 0));
//   const yesterday = new Date(new Date(new Date().setDate(today.getDate() - 1)).setHours(0, 0, 0, 0));
//   const ranges = [
//     {
//       title: "Today",
//       alias: "today",
//       period: {
//         since: today,
//         until: today,
//       },
//     },
//     {
//       title: "Last 7 days",
//       alias: "last7days",
//       period: {
//         since: new Date(new Date(new Date().setDate(today.getDate() - 7)).setHours(0, 0, 0, 0)),
//         until: yesterday,
//       },
//     },
//     {
//       title: "Last 30 days",
//       alias: "last30days",
//       period: {
//         since: new Date(new Date(new Date().setDate(today.getDate() - 30)).setHours(0, 0, 0, 0)),
//         until: yesterday,
//       },
//     },
//     {
//       title: "Last 60 days",
//       alias: "last60days",
//       period: {
//         since: new Date(new Date(new Date().setDate(today.getDate() - 60)).setHours(0, 0, 0, 0)),
//         until: yesterday,
//       },
//     },
//     {
//       title: "Last 90 days",
//       alias: "last90days",
//       period: {
//         since: new Date(new Date(new Date().setDate(today.getDate() - 90)).setHours(0, 0, 0, 0)),
//         until: yesterday,
//       },
//     },
//   ];
//   const [activeDateRange, setActiveDateRange] = useState(ranges[3]);

//   const fetchDetails = async () => {
//     let sessionToken = await getSessionToken(appBridge);
//     try {
//       const response = await axios.get(
//         `${apiUrl}subscription-dashboard?search=${activeDateRange?.title}&search_start_date=${dateFormat(
//           activeDateRange?.period?.since,
//           "isoDate",
//         )}&search_end_date=${dateFormat(activeDateRange?.period?.until, "isoDate")}`,
//         {
//           headers: {
//             Authorization: `Bearer ${sessionToken}`,
//           },
//         },
//       );
//       setDashboardData(response?.data);

//       setThemeId(response?.data?.checkCurrentTheme || "");
//     } catch (error) {
//       setLoading(false);
//     } finally {
//       setLoading(false);
//       setToggleData(false);
//       setBtnLoading(false);
//     }
//   };

//   useEffect(() => {
//     if (toggleData) fetchDetails();
//   }, [toggleData, activeDateRange]);

//   useEffect(() => {
//     if (selectedApp !== "Subscription") {
//       setSelectedApp("Subscription");
//     }
//   }, [selectedApp]);

//   const pages = [
//     { name: "Subscription", href: "#", current: false },
//     { name: "Dashboard", href: "#", current: false },
//   ];

//   function LoadingSkeleton() {
//     return (
//       <SkeletonPage>
//         <Layout>
//           <Layout.Section>
//             <BlockStack gap={"400"}>
//               <Grid
//                 gap={{
//                   xs: "1rem",
//                   sm: "1rem",
//                   md: "1rem",
//                   lg: "1rem",
//                   xl: "1rem",
//                 }}
//               >
//                 <Grid.Cell
//                   columnSpan={{
//                     xs: 6,
//                     sm: 6,
//                     md: 3,
//                     lg: 4,
//                     xl: 4,
//                   }}
//                 >
//                   <Card>
//                     <BlockStack gap={"200"}>
//                       <SkeletonDisplayText size="small" />
//                       <SkeletonDisplayText size="small" maxWidth="100%" />
//                     </BlockStack>
//                   </Card>
//                 </Grid.Cell>
//                 <Grid.Cell
//                   columnSpan={{
//                     xs: 6,
//                     sm: 6,
//                     md: 3,
//                     lg: 4,
//                     xl: 4,
//                   }}
//                 >
//                   <Card>
//                     <BlockStack gap={"200"}>
//                       <SkeletonDisplayText size="small" />
//                       <SkeletonDisplayText size="small" maxWidth="100%" />
//                     </BlockStack>
//                   </Card>
//                 </Grid.Cell>
//                 <Grid.Cell
//                   columnSpan={{
//                     xs: 6,
//                     sm: 6,
//                     md: 3,
//                     lg: 4,
//                     xl: 4,
//                   }}
//                 >
//                   <Card>
//                     <BlockStack gap={"200"}>
//                       <SkeletonDisplayText size="small" />
//                       <SkeletonDisplayText size="small" maxWidth="100%" />
//                     </BlockStack>
//                   </Card>
//                 </Grid.Cell>
//               </Grid>
//               <Card>
//                 <div className="h-full">
//                   <BlockStack gap={"400"}>
//                     <SkeletonDisplayText size="small" />
//                     <SkeletonBodyText lines={12} />
//                   </BlockStack>
//                 </div>
//               </Card>
//               <Card>
//                 <div className="h-full">
//                   <BlockStack gap={"400"}>
//                     <SkeletonDisplayText size="small" />
//                     <SkeletonBodyText lines={12} />
//                   </BlockStack>
//                 </div>
//               </Card>
//             </BlockStack>
//           </Layout.Section>
//           <Layout.Section></Layout.Section>
//         </Layout>
//       </SkeletonPage>
//     );
//   }

//   const transformData = (data) => {
//     const subscriptionData = [];
//     const nonSubscriptionData = [];

//     data.forEach((item) => {
//       if (item["Subscription"] > 0) {
//         subscriptionData.push({ key: item.name, value: item["Subscription"] });
//       }

//       if (item["Non Subscription"] > 0) {
//         nonSubscriptionData.push({
//           key: item.name,
//           value: item["Non Subscription"],
//         });
//       }
//     });

//     return [
//       { name: "Subscription", data: subscriptionData },
//       { name: "Non Subscription", data: nonSubscriptionData },
//     ];
//   };

//   const handleWidgetLink = () => {
//     console.log("clicked")
//     const url = `https://${window.CURRENTSHOP}/admin/themes/${themeId}/editor?template=product`;
//     window.open(url, '_blank'); // '_blank' opens in new tab
//   }
//   const [active, setActive] = useState(false);

//   const handleChange = useCallback(() => setActive(!active), [active]);

//   const activator = <Button variant={'primary'} onClick={handleChange}>Enable/Disable Widget</Button>;

//   return (
//     <>
//        {/*<BreadCrumbs pages={pages} />*/}
//       {loading ? (
//         <LoadingSkeleton />
//       ) : (
//         <Page title={"Hey, " + dashboardData?.session?.shop_owner + " 👋"}

//               primaryAction={activator}
//               // subtitle={
//             //     <BlockStack style={{justifyContent:'start'}}>
//             // <img style={{width:'10px'}} src={'/web/frontend/assets/userGuid.svg'} /> <Link url={'https://script-and-theory.gitbook.io/all-in-one-commerce-docs/subscription'}   removeUnderline={true} monochrome={'6d7175'}   external={'6d7175'} target={'_blank'}>User guide</Link>
//             //     </BlockStack>
//             //   }
//         >
//           <Modal
//             open={active}
//             onClose={handleChange}
//             title="Enable/Disable the subscription widget"
//             primaryAction={
//               {
//                 content: 'Enable/Disable Widget',
//                 onAction: handleWidgetLink,
//               }
//             }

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
//           <Layout>
//             <Layout.Section>
//               <BlockStack gap={"400"}>
//                 <ButtonGroup>
//                   <DateRangeSelector
//                     type="days"
//                     activeDateRange={activeDateRange}
//                     setActiveDateRange={setActiveDateRange}
//                     ranges={ranges}
//                     onApply={() => {
//                       setToggleData(true);
//                       setBtnLoading(true);
//                     }}
//                     loading={btnLoading}
//                   />
//                 </ButtonGroup>
//                 <Card padding={"0"}>
//                   <Box padding={"400"}>
//                     <BlockStack gap={"100"}>
//                       <Text as="h2" variant="headingMd">
//                         Subscription vs. non-subscription revenue
//                       </Text>
//                       <Text as="span" tone="subdued">
//                         See how your Subscription orders contribute to your overall store sales.
//                       </Text>
//                     </BlockStack>
//                   </Box>
//                   <Divider />
//                   <Box padding={"400"}>
//                     <Grid gap={{ xs: "1rem", sm: "1rem", md: "1rem", lg: "1rem", xl: "1rem" }}>
//                       <Grid.Cell columnSpan={{ xs: 6, sm: 6, md: 2, lg: 4, xl: 4 }}>
//                         <Card>
//                           <BlockStack gap={"200"}>
//                             <Text as="h3" variant="headingSm">
//                               All revenue
//                             </Text>
//                             <Text as="span" variant="headingLg" fontWeight="regular">
//                               {window.SHOPCURRENCY || '$'}{dashboardData?.all_orders?.metrics?.sales?.toFixed(2) || "0.00"}
//                             </Text>
//                             {/*<InlineStack align="start" blockAlign="center" gap={"100"}>*/}
//                             {/*    <div>*/}
//                             {/*        <Icon source={ChevronUpMinor} tone="success"/>*/}
//                             {/*    </div>*/}
//                             {/*    <Text as="span" variant="headingSm" fontWeight="regular"*/}
//                             {/*          tone="success">*/}
//                             {/*        89.8%*/}
//                             {/*    </Text>*/}
//                             {/*</InlineStack>*/}
//                             <Box padding={"200"} background="bg-surface-secondary" borderRadius="200">
//                               <InlineStack gap={"200"} align="space-between" blockAlign="center">
//                                 <Text as="span" variant="headingSm" fontWeight="regular">
//                                   Orders
//                                 </Text>
//                                 <InlineStack blockAlign="center" gap={"200"}>
//                                   <Text as="span" variant="headingSm" fontWeight="regular">
//                                     {dashboardData?.all_orders?.metrics?.count || "0"}
//                                   </Text>
//                                   {/*<InlineStack align="start" blockAlign="center"*/}
//                                   {/*             gap={"100"}>*/}
//                                   {/*    <div>*/}
//                                   {/*        <Icon source={ChevronUpMinor} tone="success"/>*/}
//                                   {/*    </div>*/}
//                                   {/*    <Text as="span" variant="headingSm"*/}
//                                   {/*          fontWeight="regular" tone="success">*/}
//                                   {/*        28.6%*/}
//                                   {/*    </Text>*/}
//                                   {/*</InlineStack>*/}
//                                 </InlineStack>
//                               </InlineStack>
//                             </Box>
//                             <Box padding={"200"} background="bg-surface-secondary" borderRadius="200">
//                               <InlineStack gap={"200"} align="space-between" blockAlign="center">
//                                 <Text as="span" variant="headingSm" fontWeight="regular">
//                                   AOV
//                                 </Text>
//                                 <InlineStack blockAlign="center" gap={"200"}>
//                                   <Text as="span" variant="headingSm" fontWeight="regular">
//                                     {window.SHOPCURRENCY || '$'}{dashboardData?.all_orders?.metrics?.aov?.toFixed(2) || "0.00"}
//                                   </Text>
//                                   {/*<InlineStack align="start" blockAlign="center"*/}
//                                   {/*             gap={"100"}>*/}
//                                   {/*    <div>*/}
//                                   {/*        <Icon source={ChevronUpMinor} tone="success"/>*/}
//                                   {/*    </div>*/}
//                                   {/*    <Text as="span" variant="headingSm"*/}
//                                   {/*          fontWeight="regular" tone="success">*/}
//                                   {/*        47.6%*/}
//                                   {/*    </Text>*/}
//                                   {/*</InlineStack>*/}
//                                 </InlineStack>
//                               </InlineStack>
//                             </Box>
//                           </BlockStack>
//                         </Card>
//                       </Grid.Cell>
//                       <Grid.Cell columnSpan={{ xs: 6, sm: 6, md: 2, lg: 4, xl: 4 }}>
//                         <Card>
//                           <BlockStack gap={"200"}>
//                             <Text as="h3" variant="headingSm">
//                               Subscription
//                             </Text>
//                             <Text as="span" variant="headingLg" fontWeight="regular">
//                               {window.SHOPCURRENCY || '$'}{dashboardData?.subscription?.metrics?.sales?.toFixed(2) || "0.00"}
//                             </Text>
//                             {/*<InlineStack align="start" blockAlign="center" gap={"100"}>*/}
//                             {/*    <div>*/}
//                             {/*        <Icon source={ChevronDownMinor} tone="critical"/>*/}
//                             {/*    </div>*/}
//                             {/*    <Text as="span" variant="headingSm" fontWeight="regular"*/}
//                             {/*          tone="critical">*/}
//                             {/*        3.2%*/}
//                             {/*    </Text>*/}
//                             {/*</InlineStack>*/}
//                             <Box padding={"200"} background="bg-surface-secondary" borderRadius="200">
//                               <InlineStack gap={"200"} align="space-between" blockAlign="center">
//                                 <Text as="span" variant="headingSm" fontWeight="regular">
//                                   Orders
//                                 </Text>
//                                 <InlineStack blockAlign="center" gap={"200"}>
//                                   <Text as="span" variant="headingSm" fontWeight="regular">
//                                     {dashboardData?.subscription?.metrics?.count || "0"}
//                                   </Text>
//                                   {/*<InlineStack align="start" blockAlign="center"*/}
//                                   {/*             gap={"100"}>*/}
//                                   {/*    <div>*/}
//                                   {/*        <Icon source={ChevronDownMinor}*/}
//                                   {/*              tone="critical"/>*/}
//                                   {/*    </div>*/}
//                                   {/*    <Text as="span" variant="headingSm"*/}
//                                   {/*          fontWeight="regular" tone="critical">*/}
//                                   {/*        25%*/}
//                                   {/*    </Text>*/}
//                                   {/*</InlineStack>*/}
//                                 </InlineStack>
//                               </InlineStack>
//                             </Box>
//                             <Box padding={"200"} background="bg-surface-secondary" borderRadius="200">
//                               <InlineStack gap={"200"} align="space-between" blockAlign="center">
//                                 <Text as="span" variant="headingSm" fontWeight="regular">
//                                   AOV
//                                 </Text>
//                                 <InlineStack blockAlign="center" gap={"200"}>
//                                   <Text as="span" variant="headingSm" fontWeight="regular">
//                                     {window.SHOPCURRENCY || '$'}{dashboardData?.subscription?.metrics?.aov?.toFixed(2) || "0.00"}
//                                   </Text>
//                                   {/*<InlineStack align="start" blockAlign="center"*/}
//                                   {/*             gap={"100"}>*/}
//                                   {/*    <div>*/}
//                                   {/*        <Icon source={ChevronUpMinor} tone="success"/>*/}
//                                   {/*    </div>*/}
//                                   {/*    <Text as="span" variant="headingSm"*/}
//                                   {/*          fontWeight="regular" tone="success">*/}
//                                   {/*        29.1%*/}
//                                   {/*    </Text>*/}
//                                   {/*</InlineStack>*/}
//                                 </InlineStack>
//                               </InlineStack>
//                             </Box>
//                           </BlockStack>
//                         </Card>
//                       </Grid.Cell>
//                       <Grid.Cell columnSpan={{ xs: 6, sm: 6, md: 2, lg: 4, xl: 4 }}>
//                         <Card>
//                           <BlockStack gap={"200"}>
//                             <Text as="h3" variant="headingSm">
//                               Non Subscription
//                             </Text>
//                             <Text as="span" variant="headingLg" fontWeight="regular">
//                               {window.SHOPCURRENCY || '$'}{dashboardData?.non_subscription?.metrics?.sales?.toFixed(2) || "0.00"}
//                             </Text>
//                             {/*<InlineStack align="start" blockAlign="center" gap={"100"}>*/}
//                             {/*    <div>*/}
//                             {/*        <Icon source={ChevronUpMinor} tone="success"/>*/}
//                             {/*    </div>*/}
//                             {/*    <Text as="span" variant="headingSm" fontWeight="regular"*/}
//                             {/*          tone="success">*/}
//                             {/*        170.2%*/}
//                             {/*    </Text>*/}
//                             {/*</InlineStack>*/}
//                             <Box padding={"200"} background="bg-surface-secondary" borderRadius="200">
//                               <InlineStack gap={"200"} align="space-between" blockAlign="center">
//                                 <Text as="span" variant="headingSm" fontWeight="regular">
//                                   Orders
//                                 </Text>
//                                 <InlineStack blockAlign="center" gap={"200"}>
//                                   <Text as="span" variant="headingSm" fontWeight="regular">
//                                     {dashboardData?.non_subscription?.metrics?.count || "0"}
//                                   </Text>
//                                   {/*<InlineStack align="start" blockAlign="center"*/}
//                                   {/*             gap={"100"}>*/}
//                                   {/*    <div>*/}
//                                   {/*        <Icon source={ChevronUpMinor} tone="success"/>*/}
//                                   {/*    </div>*/}
//                                   {/*    <Text as="span" variant="headingSm"*/}
//                                   {/*          fontWeight="regular" tone="success">*/}
//                                   {/*        100%*/}
//                                   {/*    </Text>*/}
//                                   {/*</InlineStack>*/}
//                                 </InlineStack>
//                               </InlineStack>
//                             </Box>
//                             <Box padding={"200"} background="bg-surface-secondary" borderRadius="200">
//                               <InlineStack gap={"200"} align="space-between" blockAlign="center">
//                                 <Text as="span" variant="headingSm" fontWeight="regular">
//                                   AOV
//                                 </Text>
//                                 <InlineStack blockAlign="center" gap={"200"}>
//                                   <Text as="span" variant="headingSm" fontWeight="regular">
//                                     {window.SHOPCURRENCY || '$'}{dashboardData?.non_subscription?.metrics?.aov?.toFixed(2) || "0.00"}
//                                   </Text>
//                                   {/*<InlineStack align="start" blockAlign="center"*/}
//                                   {/*             gap={"100"}>*/}
//                                   {/*    <div>*/}
//                                   {/*        <Icon source={ChevronUpMinor} tone="success"/>*/}
//                                   {/*    </div>*/}
//                                   {/*    <Text as="span" variant="headingSm"*/}
//                                   {/*          fontWeight="regular" tone="success">*/}
//                                   {/*        35.1%*/}
//                                   {/*    </Text>*/}
//                                   {/*</InlineStack>*/}
//                                 </InlineStack>
//                               </InlineStack>
//                             </Box>
//                           </BlockStack>
//                         </Card>
//                       </Grid.Cell>
//                     </Grid>
//                   </Box>
//                 </Card>
//                 <Card>
//                   <BlockStack gap={"100"}>
//                     <Bleed marginBlockStart={"400"} marginInline={"400"}>
//                       <Box paddingBlockStart={"400"} paddingBlockEnd={"100"} paddingInline={"400"}>
//                         <Text as="p" variant="headingSm">
//                           Revenue By Type
//                         </Text>
//                       </Box>
//                     </Bleed>
//                     <DonutChart
//                       theme="DonutChart"
//                       data={[
//                         {
//                           name: "Subscription",
//                           data: [
//                             {
//                               key: "Subscription",
//                               value: dashboardData?.subscription?.metrics?.sales || 0,
//                             },
//                           ],
//                         },
//                         {
//                           data: [
//                             {
//                               key: "Non-subscription",
//                               value: dashboardData?.non_subscription?.metrics?.sales || 0,
//                             },
//                           ],
//                           name: "Non-subscription",
//                         },
//                       ]}
//                       legendPosition="right"
//                       showLegend
//                       renderInnerValueContent={(value) => {
//                         const activeValue = value?.activeValue?.toFixed(2) || 0;
//                         const totalValue = value?.totalValue?.toFixed(2) || 0;
//                         return (
//                           <BlockStack gap={"100"}>
//                             <Text as="span" variant="headingXl" fontWeight="medium" tone="subdued" alignment="center">
//                               {window.SHOPCURRENCY || '$'}{activeValue || totalValue}
//                             </Text>
//                             <Text as="span" variant="headingMd" fontWeight="regular" tone="subdued" alignment="center">
//                               Total revenue
//                             </Text>
//                           </BlockStack>
//                         );
//                       }}
//                       renderLegendContent={() => (
//                         <table class="_Table_1h9pq_1" style={{ maxWidth: "250px", width: "100%" }}>
//                           <tbody>
//                             <tr
//                               data-color-vision-event-watch="true"
//                               data-color-vision-event-type="singleItem"
//                               data-color-vision-event-index="0"
//                               style={{ opacity: 1, transition: "opacity 100ms" }}
//                             >
//                               <td class="_ColorPreview_bcym0_1">
//                                 <span
//                                   class="_ColorPreview_t4h1x_144"
//                                   style={{
//                                     background: "linear-gradient(305deg, rgb(7, 158, 225) 0%, rgb(46, 185, 245) 100%)",
//                                     height: "12px",
//                                     width: "12px",
//                                   }}
//                                 ></span>
//                               </td>
//                               <td class="_Name_bcym0_5" title="Subscription" style={{ color: "rgb(112, 112, 123)" }}>
//                                 <span>Subscription</span>
//                               </td>
//                               <td class="_alignRight_bcym0_17" width="70">
//                                 <span style={{ color: "rgb(112, 112, 123)" }}>
//                                   {window.SHOPCURRENCY || '$'}{dashboardData?.subscription?.metrics?.sales || 0}
//                                 </span>
//                               </td>
//                               <td
//                                 class="_alignLeft_bcym0_13"
//                                 width="34"
//                                 style={{ minWidth: "34px", paddingLeft: "4px" }}
//                               >
//                                 <span style={{ color: "rgb(112, 112, 123)" }}>
//                                   ({`${dashboardData?.subscription?.percentage}%`})
//                                 </span>
//                               </td>
//                             </tr>
//                             <tr
//                               data-color-vision-event-watch="true"
//                               data-color-vision-event-type="singleItem"
//                               data-color-vision-event-index="1"
//                               style={{ opacity: 1, transition: "opacity 100ms" }}
//                             >
//                               <td class="_ColorPreview_bcym0_1">
//                                 <span
//                                   class="_ColorPreview_t4h1x_144"
//                                   style={{
//                                     background:
//                                       "linear-gradient(305deg, rgb(106, 66, 233) 0%, rgb(143, 113, 239) 100%)",
//                                     height: "12px",
//                                     width: "12px",
//                                   }}
//                                 ></span>
//                               </td>
//                               <td
//                                 class="_Name_bcym0_5"
//                                 title="Non-subscription"
//                                 style={{ color: "rgb(112, 112, 123)" }}
//                               >
//                                 <span>Non-subscription</span>
//                               </td>
//                               <td class="_alignRight_bcym0_17" width="54.18000000000001">
//                                 <span style={{ color: "rgb(112, 112, 123)" }}>
//                                   {window.SHOPCURRENCY || '$'}{dashboardData?.non_subscription?.metrics?.sales || 0}
//                                 </span>
//                               </td>
//                               <td
//                                 class="_alignLeft_bcym0_13"
//                                 width="34"
//                                 style={{ minWidth: "34px", paddingLeft: "4px" }}
//                               >
//                                 <span style={{ color: "rgb(112, 112, 123)" }}>
//                                   ({`${dashboardData?.non_subscription?.percentage}%`})
//                                 </span>
//                               </td>
//                             </tr>
//                           </tbody>
//                         </table>
//                       )}
//                     />
//                   </BlockStack>
//                   {/* <BlockStack gap={"400"}>
//                     <Text as="h2" variant="headingMd">
//                       Revenue By Type
//                     </Text>
//                     <InlineStack blockAlign="center" align="center">
//                       <InlineStack gap={"800"}>
//                         <div>
//                           {dashboardData?.subscription?.percentage == 0 &&
//                           dashboardData?.non_subscription?.percentage == 0 ? (
//                             <Text as={"p"} variant={"bodyLg"}>
//                               No data found
//                             </Text>
//                           ) : (
//                             <PieChart width={244} height={244} id="revenue-by-type-chart">
//                               <Pie
//                                 data={[
//                                   {
//                                     name: "Subscription",
//                                     value: dashboardData?.subscription?.percentage,
//                                   },
//                                   {
//                                     name: "Non Subscription",
//                                     value: dashboardData?.non_subscription?.percentage,
//                                   },
//                                 ]}
//                                 innerRadius={100}
//                                 outerRadius={120}
//                                 fill="#000000"
//                                 paddingAngle={5}
//                                 dataKey="value"
//                               >
//                                 <Cell key={`cell-1`} fill={"#0088FE"} />
//                                 <Cell key={`cell-2`} fill={"#00C49F"} />
//                                 {data.map((entry, index) => (
//                                   <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
//                                 ))}
//                               </Pie>
//                             </PieChart>
//                           )}
//                         </div>
//                       </InlineStack>
//                     </InlineStack>
//                   </BlockStack> */}
//                 </Card>
//                 <Card>
//                   <BlockStack gap={"400"}>
//                     <Bleed marginBlockStart={"400"} marginInline={"400"}>
//                       <Box paddingBlockStart={"400"} paddingBlockEnd={"100"} paddingInline={"400"}>
//                         <Text as="p" variant="headingSm">
//                           Total Revenue - Over Time
//                         </Text>
//                       </Box>
//                     </Bleed>
//                     <DynamicBarChart data={transformData(dashboardData?.bar_data || [])} type="price" />
//                   </BlockStack>

//                   {/* <BlockStack gap={"400"}>
//                     <Text as="h2" variant="headingMd">
//                       Total Revenue - Over Time
//                     </Text>
//                     <div className="w-full h-[240px] min-w-0">
//                       <BarChart
//                         style={{
//                           position: "relative",
//                           cursor: "default",
//                           width: "100%",
//                           height: "100%",
//                           maxHeight: "240px",
//                           maxWidth: "1183px",
//                         }}
//                         width={1183}
//                         height={240}
//                         data={dashboardData?.bar_data || []}
//                       >
//                         <CartesianGrid strokeDasharray="3 3" />
//                         <XAxis dataKey="name" />
//                         <YAxis />
//                         <Tooltip />
//                         <Bar dataKey="Subscription" stackId="a" fill="#8884d8" barSize={29} />
//                         <Bar dataKey="Non Subscription" stackId="a" fill="#82ca9d" barSize={29} />
//                       </BarChart>
//                     </div>
//                     <InlineStack align="center" blockAlign="center" gap={"300"}>
//                       <InlineStack blockAlign="center" gap={"100"}>
//                         <svg class="recharts-surface" width="14" height="14" viewBox="0 0 32 32">
//                           <title></title>
//                           <desc></desc>
//                           <path stroke="none" fill="#8884d8" d="M0,4h32v24h-32z" class="recharts-legend-icon"></path>
//                         </svg>
//                         <span class="recharts-legend-item-text" style={{ color: "rgb(136, 132, 216)" }}>
//                           Subscription
//                         </span>
//                       </InlineStack>
//                       <InlineStack blockAlign="center" gap={"100"}>
//                         <svg class="recharts-surface" width="14" height="14" viewBox="0 0 32 32">
//                           <title></title>
//                           <desc></desc>
//                           <path stroke="none" fill="#82ca9d" d="M0,4h32v24h-32z" class="recharts-legend-icon"></path>
//                         </svg>
//                         <span class="recharts-legend-item-text" style={{ color: "rgb(130, 202, 157)" }}>
//                           Non Subscription
//                         </span>
//                       </InlineStack>
//                     </InlineStack>
//                   </BlockStack> */}
//                 </Card>
//               </BlockStack>
//             </Layout.Section>
//             <Layout.Section></Layout.Section>
//             <Layout.Section></Layout.Section>
//           </Layout>
//         </Page>
//       )}
//     </>
//   );
// }


import {
  Bleed,
  BlockStack,
  Box,
  Button,
  ButtonGroup,
  Card,
  DatePicker,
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
  TextContainer,
  Modal, // Use App Bridge Modal
} from "@shopify/polaris";
import { ArrowRightMinor, CalendarMajor } from "@shopify/polaris-icons";
import { useContext, useEffect, useState, useCallback, Component } from "react";
import { AppContext } from "../../../components";
import { useNavigate } from "react-router-dom";
import { useAppBridge } from "@shopify/app-bridge-react"; // Add useAppBridge
import { getSessionToken } from "@shopify/app-bridge-utils";
import axios from "axios";
import dateFormat from "dateformat";
import { BarChart, DonutChart } from "@shopify/polaris-viz";
import DynamicBarChart from "../../../components/DynamicBarChart";
import { DateRangeSelector } from "../../../components/DateRangeSelector";

// Error Boundary Component
class ErrorBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Error caught by boundary:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return <Text as="h2">Something went wrong. Please try again.</Text>;
    }
    return this.props.children;
  }
}

export default function Dashboard() {
  const navigate = useNavigate();
  const appBridge = useAppBridge(); // Add useAppBridge hook
  const { apiUrl, appUrl, selectedApp, setSelectedApp, shop } = useContext(AppContext);
  const [loading, setLoading] = useState(true);
  const [btnLoading, setBtnLoading] = useState(false);
  const [toggleData, setToggleData] = useState(true);
  const [dashboardData, setDashboardData] = useState("");
  const [themeId, setThemeId] = useState("");
  const [active, setActive] = useState(false);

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
    try {
      const sessionToken = await getSessionToken(appBridge); // Use appBridge instead of window.app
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
      console.error('Error fetching dashboard data:', error);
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
    const url = `https://${shop}/admin/themes/${themeId}/editor?template=product`; // Use shop from AppContext
    window.open(url, '_blank');
  };

  const handleChange = useCallback(() => setActive(!active), [active]);

  const activator = <Button variant={'primary'} onClick={handleChange}>Enable/Disable Widget</Button>;

  return (
    <>
      {loading ? (
        <LoadingSkeleton />
      ) : (
        <Page
          title={"Hey, " + dashboardData?.session?.shop_owner + " 👋"}
          primaryAction={activator}
        >
          <ErrorBoundary>
            <Modal
              open={active}
              onClose={handleChange}
              title="Enable/Disable the subscription widget"
              primaryAction={{
                content: 'Enable/Disable Widget',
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
                    <img src={`${appUrl}subscription_widget_extension.png`} alt="subscription_widget_extension" />
                  </p>
                </TextContainer>
              </Modal.Section>
            </Modal>
          </ErrorBoundary>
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
                              {window.SHOPCURRENCY || '$'}{dashboardData?.all_orders?.metrics?.sales?.toFixed(2) || "0.00"}
                            </Text>
                            <Box padding={"200"} background="bg-surface-secondary" borderRadius="200">
                              <InlineStack gap={"200"} align="space-between" blockAlign="center">
                                <Text as="span" variant="headingSm" fontWeight="regular">
                                  Orders
                                </Text>
                                <InlineStack blockAlign="center" gap={"200"}>
                                  <Text as="span" variant="headingSm" fontWeight="regular">
                                    {dashboardData?.all_orders?.metrics?.count || "0"}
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
                                    {window.SHOPCURRENCY || '$'}{dashboardData?.all_orders?.metrics?.aov?.toFixed(2) || "0.00"}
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
                              {window.SHOPCURRENCY || '$'}{dashboardData?.subscription?.metrics?.sales?.toFixed(2) || "0.00"}
                            </Text>
                            <Box padding={"200"} background="bg-surface-secondary" borderRadius="200">
                              <InlineStack gap={"200"} align="space-between" blockAlign="center">
                                <Text as="span" variant="headingSm" fontWeight="regular">
                                  Orders
                                </Text>
                                <InlineStack blockAlign="center" gap={"200"}>
                                  <Text as="span" variant="headingSm" fontWeight="regular">
                                    {dashboardData?.subscription?.metrics?.count || "0"}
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
                                    {window.SHOPCURRENCY || '$'}{dashboardData?.subscription?.metrics?.aov?.toFixed(2) || "0.00"}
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
                              {window.SHOPCURRENCY || '$'}{dashboardData?.non_subscription?.metrics?.sales?.toFixed(2) || "0.00"}
                            </Text>
                            <Box padding={"200"} background="bg-surface-secondary" borderRadius="200">
                              <InlineStack gap={"200"} align="space-between" blockAlign="center">
                                <Text as="span" variant="headingSm" fontWeight="regular">
                                  Orders
                                </Text>
                                <InlineStack blockAlign="center" gap={"200"}>
                                  <Text as="span" variant="headingSm" fontWeight="regular">
                                    {dashboardData?.non_subscription?.metrics?.count || "0"}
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
                                    {window.SHOPCURRENCY || '$'}{dashboardData?.non_subscription?.metrics?.aov?.toFixed(2) || "0.00"}
                                  </Text>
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
                              {window.SHOPCURRENCY || '$'}{activeValue || totalValue}
                            </Text>
                            <Text as="span" variant="headingMd" fontWeight="regular" tone="subdued" alignment="center">
                              Total revenue
                            </Text>
                          </BlockStack>
                        );
                      }}
                      renderLegendContent={() => (
                        <table className="_Table_1h9pq_1" style={{ maxWidth: "250px", width: "100%" }}>
                          <tbody>
                            <tr
                              data-color-vision-event-watch="true"
                              data-color-vision-event-type="singleItem"
                              data-color-vision-event-index="0"
                              style={{ opacity: 1, transition: "opacity 100ms" }}
                            >
                              <td className="_ColorPreview_bcym0_1">
                                <span
                                  className="_ColorPreview_t4h1x_144"
                                  style={{
                                    background: "linear-gradient(305deg, rgb(7, 158, 225) 0%, rgb(46, 185, 245) 100%)",
                                    height: "12px",
                                    width: "12px",
                                  }}
                                ></span>
                              </td>
                              <td className="_Name_bcym0_5" title="Subscription" style={{ color: "rgb(112, 112, 123)" }}>
                                <span>Subscription</span>
                              </td>
                              <td className="_alignRight_bcym0_17" width="70">
                                <span style={{ color: "rgb(112, 112, 123)" }}>
                                  {window.SHOPCURRENCY || '$'}{dashboardData?.subscription?.metrics?.sales || 0}
                                </span>
                              </td>
                              <td
                                className="_alignLeft_bcym0_13"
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
                              <td className="_ColorPreview_bcym0_1">
                                <span
                                  className="_ColorPreview_t4h1x_144"
                                  style={{
                                    background:
                                      "linear-gradient(305deg, rgb(106, 66, 233) 0%, rgb(143, 113, 239) 100%)",
                                    height: "12px",
                                    width: "12px",
                                  }}
                                ></span>
                              </td>
                              <td
                                className="_Name_bcym0_5"
                                title="Non-subscription"
                                style={{ color: "rgb(112, 112, 123)" }}
                              >
                                <span>Non-subscription</span>
                              </td>
                              <td className="_alignRight_bcym0_17" width="54.18000000000001">
                                <span style={{ color: "rgb(112, 112, 123)" }}>
                                  {window.SHOPCURRENCY || '$'}{dashboardData?.non_subscription?.metrics?.sales || 0}
                                </span>
                              </td>
                              <td
                                className="_alignLeft_bcym0_13"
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
                </Card>
              </BlockStack>
            </Layout.Section>
            <Layout.Section></Layout.Section>
            <Layout.Section></Layout.Section>
          </Layout>
        </Page>
      )}
    </>
  );
}