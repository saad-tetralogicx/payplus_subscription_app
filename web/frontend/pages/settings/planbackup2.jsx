// import {
//     Card,
//     Page,
//     Button,
//     Text,
//     BlockStack,Frame,
//     Icon, InlineStack, Divider, TextField,
//     Modal,SkeletonPage,Toast
// } from "@shopify/polaris";
// import axios from 'axios';
// // import { useTranslation, Trans } from "react-i18next";
// import { React, useEffect, useState, useContext,useCallback } from "react";
// import { useNavigate } from 'react-router-dom';
// import { FormsIcon, ViewIcon, EmailIcon, SettingsIcon, PersonIcon, DiscountIcon, ChatIcon, ExportIcon } from '@shopify/polaris-icons';
// import { getSessionToken } from "@shopify/app-bridge/utilities";
// import { useAppBridge } from "@shopify/app-bridge-react";
// import { Loading } from '@shopify/app-bridge-react';
// import { useToast } from '@shopify/app-bridge-react';
// import { AppContext } from "../components/providers";
// import {SkeltonPaymentPage} from "../components/SkeltonPage"
//
//
// export default function Plans() {
//     const navigate = useNavigate();
//     const { show } = useToast();
//     const { shop, url } = useContext(AppContext);
//     // console.log("from information ", shop);
//     const appBridge = useAppBridge()
//     const { callApi, loading, error } = '';
//     const [currentPlan, setCurrentPlan] = useState();
//     const [uniqueId, setUniqueId] = useState();
//     const [btnLoading, setBtnLoading] = useState(null);
//     const [loadingPlan, setLoadingPlan] = useState(false);
//     const [errorToast, setErrorToast] = useState(false);
//     const [successToast, setSuccessToast] = useState(false);
//     const [toastMsg, setToastMsg] = useState("");
//     const [discountCode, setDiscountCode] = useState('');
//     const toggleErrorMsgActive = useCallback(
//         () => setErrorToast((errorToast) => !errorToast),
//         []
//     );
//     const toggleSuccessMsgActive = useCallback(
//         () => setSuccessToast((successToast) => !successToast),
//         []
//     );
//
//     const toastErrorMsg = errorToast ? (
//         <Toast content={toastMsg} error onDismiss={toggleErrorMsgActive} />
//     ) : null;
//
//     const toastSuccessMsg = successToast ? (
//         <Toast content={toastMsg} onDismiss={toggleSuccessMsgActive} />
//     ) : null;
//     const handlePlanSubscription = async (id) => {
//         setBtnLoading(id);
//         try {
//             const sessionToken = await getSessionToken(appBridge);
//             const headers = {
//                 "Authorization": `Bearer ${sessionToken}`,
//                 "Content-Type": 'multipart/form-data',
//             };
//             const response = await axios({
//                 method: 'POST',
//                 url: `${url}/subscribe-plan?plan_id=${id}`,
//                 headers: headers
//             });
//             if (response.data?.success) {
//                 if (response.data.return_url) {
//                     // window.open(response.data.return_url, '_blank');
//                     window.top.location.href  =response.data.return_url;
//                 }
//             }
//             else {
//                 setToastMsg(response.data?.message);
//                 setErrorToast(true);
//             }
//         } catch (err) {
//             console.warn(err);
//             // setLoading(false);
//             throw err;
//         } finally {
//             setBtnLoading(null);
//         }
//     }
//
//     const [billingData, setBillingData] = useState([]);
//
//     const Plans = async () => {
//         try {
//             setLoadingPlan(true);
//             const sessionToken = await getSessionToken(appBridge);
//             const tokenSegments = sessionToken.split(".");
//             if (tokenSegments.length !== 3) {
//                 throw new Error("Invalid JWT token");
//             }
//             const headers = {
//                 Authorization: `Bearer ${sessionToken}`,
//             };
//
//
//             const response = await axios.post(`${url}/plans`, null, {
//                 headers,
//             });
//
//             if (response) {
//                 setBillingData(response?.data?.plans);
//                 setLoadingPlan(false);
//             }
//         } catch (error) {
//             // setLoading(false);
//             console.error("Error loading file:", error);
//         }
//     };
//     const CurrentPlan = async () => {
//         try {
//             const sessionToken = await getSessionToken(appBridge);
//             const tokenSegments = sessionToken.split(".");
//             if (tokenSegments.length !== 3) {
//                 throw new Error("Invalid JWT token");
//             }
//             const headers = {
//                 Authorization: `Bearer ${sessionToken}`,
//             };
//
//
//             const response = await axios.post(`${url}/current/plan`, null, {
//                 headers,
//             });
//
//             if (response?.data?.status == true) {
//                 setCurrentPlan(response?.data?.current_plan);
//             }else{
//                 setToastMsg(response.data?.message);
//                 setErrorToast(true);
//             }
//         } catch (error) {
//             // setLoading(false);
//             console.error("Error loading file:", error);
//         }
//     };
//     const handleReassignCloseAction = () => {
//         setModalReassign(false)
//         setDiscountCode('')
//     }
//     const [modalReassign, setModalReassign] = useState(false)
//     const [disBtnLoading, setDisBtnLoading] = useState(false);
//     const handleDiscountCode = (id) => {
//         setModalReassign(true);
//         setUniqueId(id);
//     };
//     useEffect(() => {
//         CurrentPlan();
//         Plans();
//     }, [])
//     // const billingData = [
//
//     //     {
//     //         id: 2,
//     //         name: "Basic",
//     //         price: 9.99,
//     //         contacts: "500",
//     //         impressions: "Unlimited",
//     //     },
//     //     {
//     //         id: 3,
//     //         name: "Advanced",
//     //         price: 19.99,
//     //         contacts: "10,000",
//     //         impressions: "Unlimited",
//     //     },
//     //     {
//     //         id: 4,
//     //         name: "Pro",
//     //         price: 39.99,
//     //         contacts: "100,0000",
//     //         impressions: "Unlimited",
//     //         emailCompaigns: "Unlimited",
//     //         automationsFlows: "Unlimited",
//     //     },
//
//     // ];
//
//     const applyDiscount = async (id) => {
//         setBtnLoading(uniqueId);
//         setDisBtnLoading(true)
//         try {
//             const sessionToken = await getSessionToken(appBridge);
//             const headers = {
//                 "Authorization": `Bearer ${sessionToken}`,
//                 "Content-Type": 'multipart/form-data',
//             };
//             const response = await axios({
//                 method: 'POST',
//                 url: `${url}/subscripe-plan?shop=${shop || window.CURRENTSHOP}&plan_id=${uniqueId}&status=lifetime&discount_code=${discountCode}`,
//                 headers: headers
//             });
//             if (response.data?.success) {
//                 if (response.data.return_url) {
//                     window.open(response.data.return_url, '_blank');
//                 }
//                 if (response.data.message) {
//                     show(response.data?.message, { isError: false, duration: 2000 });
//                     setModalReassign(false)
//                     CurrentPlan()
//                     Plans()
//                     setIsSubscribed(true)
//                 }
//             }
//             else {
//                 show(response.data?.message, { isError: true, duration: 2000 });
//             }
//             setDisBtnLoading(false)
//         } catch (err) {
//             console.warn(err);
//             // setLoading(false);
//             throw err;
//         } finally {
//             setBtnLoading(null);
//             setDisBtnLoading(false)
//         }
//     }
//     const SkeltonPage = () => {
//         return (
//             <SkeletonPage primaryAction >
//                 <Layout >
//                     <Layout.Section variant={"fullWidth"} >
//                         <Card sectioned>
//                             <SkeletonBodyText />
//                         </Card>
//                         <Card sectioned>
//                             <TextContainer>
//                                 <SkeletonDisplayText size="small" />
//                                 <SkeletonBodyText />
//                             </TextContainer>
//                         </Card>
//                         <Card sectioned>
//                             <TextContainer>
//                                 <SkeletonDisplayText size="small" />
//                                 <SkeletonBodyText />
//                             </TextContainer>
//                         </Card>
//                         <Card sectioned>
//                             <TextContainer>
//                                 <SkeletonDisplayText size="small" />
//                                 <SkeletonBodyText />
//                             </TextContainer>
//                         </Card>
//                     </Layout.Section>
//                 </Layout>
//             </SkeletonPage>
//         )
//     }
//     return (
//         <Frame>
//
//             {
//                 loadingPlan ? (
//                     <>
//                         <div className="container max-w-[1350px] w-full mx-auto">
//                             <Loading />
//                             <SkeltonPaymentPage />
//                         </div>
//                     </>
//                 ) : (
//                     <div className="container max-w-[1350px] w-full mx-auto">
//                         <Page title="Subscription Plans">
//                             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mb-20">
//                                 {billingData?.map((data, index) => {
//                                     let buttonText = "Select Plan"; // Default button text
//
//                                     // Check current plan status and set button text accordingly
//                                     if (currentPlan?.id) {
//                                         if (data?.id === currentPlan?.id) {
//                                             buttonText = "Your Current Plan";
//                                         } else if (currentPlan?.id > data?.id) {
//                                             buttonText = "Downgrade";
//                                         } else if (currentPlan?.id < data?.id) {
//                                             buttonText = "Upgrade";
//                                         }
//                                     }
//
//                                     return (
//                                         <div key={index} className="">
//                                             <div
//                                                 className={`rounded-[16px] bg-white h-full grid border-gray-200 border-1 ${data?.id === currentPlan?.id ? "border-2 z-50 relative border-gray-700" : "relative"
//                                                 }`}
//                                                 style={{ boxShadow: "0 0px 1.5px gray" }}
//                                             >
//                                                 {data?.popular === 1 && (
//                                                     <div className="rounded-lg absolute bg-stone-950 flex justify-center items-center left-1/2 -translate-x-1/2 z-50 -top-2 h-5 w-24 text-white">
//                                                         Popular
//                                                     </div>
//                                                 )}
//                                                 <div className="my-10 mx-5 z-0">
//                                                     <BlockStack gap="600" align="center" inlineAlign="center">
//                                                         <Text variant="heading2xl" as="h2" fontWeight="semibold">
//                                                             {data?.name}
//                                                         </Text>
//                                                         <InlineStack gap="200" blockAlign="center">
//                                                             <Text variant="heading3xl" as="h2" fontWeight="bold">
//                                                                 ${data?.price}
//                                                             </Text>
//                                                             <Text as="p" variant="bodyMd">
//                                                                 / month
//                                                             </Text>
//                                                         </InlineStack>
//                                                         <Divider />
//                                                     </BlockStack>
//                                                     <BlockStack gap="100" align="center">
//                                                         <div style={{ display: "flex", gap: "1rem", marginBottom: "10px" }}>
//                                                             <Button
//                                                                 size="large"
//                                                                 fullWidth
//                                                                 variant="primary"
//                                                                 key={data?.id}
//                                                                 loading={btnLoading === data?.id}
//                                                                 disabled={data?.id === currentPlan?.id}
//                                                                 onClick={() => handlePlanSubscription(data?.id)}
//                                                             >
//                                                                 {buttonText}
//                                                             </Button>
//                                                         </div>
//
//                                                         <div className="w-fit">
//                                                             <InlineStack gap="200" blockAlign="center" wrap={false}>
//                                                                 <Icon source={PersonIcon} size="medium" />
//                                                                 {data?.id === 1 && (
//                                                                     <Text as="p" variant="bodyMd">
//                                                                         <b>Up to 500</b> Customers
//                                                                     </Text>
//                                                                 )}
//                                                                 {data?.id === 2 && (
//                                                                     <Text as="p" variant="bodyMd">
//                                                                         <b>Up to 10000</b> Customers
//                                                                     </Text>
//                                                                 )}
//                                                                 {data?.id === 3 && (
//                                                                     <Text as="p" variant="bodyMd">
//                                                                         <b>Unlimited</b> Customers
//                                                                     </Text>
//                                                                 )}
//                                                             </InlineStack>
//                                                         </div>
//                                                         <div className="w-fit">
//                                                             <InlineStack gap="200" blockAlign="center" wrap={false}>
//                                                                 <Icon source={ExportIcon} size="medium" />
//                                                                 <Text as="p" variant="bodyMd">
//                                                                     <b>Unlimited</b> Exports
//                                                                 </Text>
//                                                             </InlineStack>
//                                                         </div>
//
//                                                         {data?.name === 'Advanced' && (
//                                                             <div className="w-fit">
//                                                                 <InlineStack gap="200" blockAlign="center" wrap={false}>
//                                                                     <Icon source={DiscountIcon} size="medium" />
//                                                                     <Text as="p" variant="bodyMd">
//                                                                         <b>Bulk</b> Discount Generator
//                                                                     </Text>
//                                                                 </InlineStack>
//                                                             </div>
//                                                         )}
//                                                         {data?.name === 'Pro' && (
//                                                             <>
//                                                                 <div className="w-fit">
//                                                                     <InlineStack gap="200" blockAlign="center" wrap={false}>
//                                                                         <Icon source={DiscountIcon} size="medium" />
//                                                                         <Text as="p" variant="bodyMd">
//                                                                             <b>Bulk</b> Discount Generator
//                                                                         </Text>
//                                                                     </InlineStack>
//                                                                 </div>
//                                                                 <div className="w-fit">
//                                                                     <InlineStack gap="200" blockAlign="center" wrap={false}>
//                                                                         <Icon source={EmailIcon} size="medium" />
//                                                                         <Text as="p" variant="bodyMd">
//                                                                             <b>Bulk</b> Email Reminder
//                                                                         </Text>
//                                                                     </InlineStack>
//                                                                 </div>
//                                                             </>
//                                                         )}
//                                                         <div className="w-fit">
//                                                             <InlineStack gap="200" blockAlign="center" wrap={false}>
//                                                                 <Icon source={ChatIcon} size="medium" />
//                                                                 <Text as="p" variant="bodyMd">
//                                                                     24/7 Customer Support
//                                                                 </Text>
//                                                             </InlineStack>
//                                                         </div>
//                                                     </BlockStack>
//                                                 </div>
//                                             </div>
//                                         </div>
//                                     );
//                                 })}
//                             </div>
//                             {toastErrorMsg}
//                             {toastSuccessMsg}
//                         </Page>
//                     </div>
//                 )
//             }
//         </Frame>
//     );
// }
