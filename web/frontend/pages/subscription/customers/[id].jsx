import {
  ActionList,
  Badge,
  BlockStack,
  Box,
  Button,
  Card,
  Checkbox,
  ChoiceList,
  Collapsible,
  Divider,
  FormLayout,
  Icon,
  IndexTable,
  InlineGrid,
  InlineStack,
  Layout,
  Link,
  Modal,
  Page,
  Popover,FooterHelp,
  Scrollable,
  Select,
  SkeletonBodyText,
  SkeletonDisplayText,
  SkeletonPage,
  SkeletonThumbnail,
  Spinner,
  Text,
  TextField,
  Thumbnail,
  Toast,
} from '@shopify/polaris'
import {
  ArrowRightMinor,
  CalendarMajor,
  ChevronDownMinor,
  ChevronRightMinor,
  CircleCancelMajor,
  DeleteMajor,
  EditMajor,
  NoteMajor,
  OrdersFilledMinor,
  PauseCircleMajor,
  PlusMinor,
  ProductsMajor,
  SearchMajor,
  StatusActiveMajor,
  TransferOutMajor,
} from '@shopify/polaris-icons'
import React, { useCallback, useContext, useEffect, useState } from 'react'
import BreadCrumbs from '../../../components/BreadCrumbs'
import { getSessionToken } from '@shopify/app-bridge-utils'
import axios from 'axios'
import { useLocation } from 'react-router-dom'
import { useAppBridge } from '@shopify/app-bridge-react'
import { AppContext } from '../../../components/index.js'
import dateFormat from 'dateformat'
import DatePicking from '../../../components/DatePicking'

function getCurrentDateFormatted (value) {
  const currentDate = value
  const year = currentDate.getFullYear()
  const month = (currentDate.getMonth() + 1).toString().padStart(2, '0') // Adding 1 because getMonth returns zero-based month index
  const day = currentDate.getDate().toString().padStart(2, '0')
  return `${year}-${month}-${day}`
}

const capitalize = (str) => {
  return str
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};

const CollapsibleChiledSection = ({
  index,
  subscription,
  handleActionModal,
  setContractData,
  setContractDetails,
  setActionData,
  setOrderAttributes,
  children,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [popoverActive, setPopoverActive] = useState({});
  const subscriptionContract = subscription;
  const contractData = JSON.parse(subscription?.data);

  console.log("subscriptionContract", subscriptionContract);
  console.log("contractData", contractData);

  const togglePopoverActive = (id) => {
    setPopoverActive((prevState) => ({
      ...prevState,
      [id]: !prevState[id],
    }));
  };

  return (
    <>
      <div className="cursor-pointer" key={index}>
        <Box paddingBlock="400" paddingInline="200" borderBlockStartWidth="0" borderColor="border">
          <InlineStack blockAlign="center" gap="100">
            <div
              onClick={() => {
                setContractDetails(subscriptionContract);
                setContractData(contractData);
                setIsOpen(!isOpen);
              }}
            >
              <Icon source={isOpen ? ChevronDownMinor : ChevronRightMinor} />
            </div>
            <div className="flex-grow flex-shrink basis-0 gap-[32px] flex flex-nowrap items-center">
              <div
                className="flex-grow flex-shrink basis-0"
                aria-expanded={isOpen}
                aria-controls={`collapsible-${subscription?.shopify_contract_id?.split("/").pop()}`}
                onClick={() => {
                  setContractDetails(subscriptionContract);
                  setContractData(contractData);
                  setIsOpen(!isOpen);
                }}
              >
                <InlineGrid columns="1fr auto auto" gap="800" alignItems="center">
                  <Text as="span" variant="bodyMd">
                    {dateFormat(subscription?.nextBillingDate, "mediumDate")}
                  </Text>
                  <Text as="span" variant="bodyMd">
                    {/*$89.48*/}
                  </Text>
                  <Badge tone="attention" progress="incomplete">
                    Draft
                  </Badge>
                </InlineGrid>
              </div>
              <Popover
                active={popoverActive[subscription?.shopify_contract_id?.split("/").pop()]}
                activator={
                  <Button
                    onClick={() => togglePopoverActive(subscription?.shopify_contract_id?.split("/").pop())}
                    disclosure
                  >
                    Actions
                  </Button>
                }
                autofocusTarget="first-node"
                onClose={() => setPopoverActive(false)}
              >
                <ActionList
                  actionRole="menuitem"
                  items={[
                    {
                      content: "Skip order",
                      icon: ArrowRightMinor,
                      onAction: () => {
                        setContractDetails(subscriptionContract);
                        setContractData(contractData);
                        handleActionModal("skipOrderModal", true);
                      },
                    },
                    {
                      content: "Order attributes",
                      icon: NoteMajor,
                      onAction: () => {
                        setContractDetails(subscriptionContract);
                        setContractData(contractData);
                        setOrderAttributes(
                          contractData?.customAttributes?.length
                            ? contractData?.customAttributes.map((item, index) => ({
                                id: `${item?.key} ${index + 1}`,
                                key: item?.key,
                                value: item?.value,
                              }))
                            : [],
                        );
                        handleActionModal("orderAttributesModal", true);
                      },
                    },
                    {
                      content: "Order note",
                      icon: NoteMajor,
                      onAction: () => {
                        setActionData((prevFieldObject) => ({
                          ...prevFieldObject,
                          ["orderNote"]: contractData?.note || "",
                        }));
                        setContractDetails(subscriptionContract);
                        setContractData(contractData);
                        handleActionModal("orderNoteModal", true);
                      },
                    },
                    {
                      content: "Reschedule",
                      icon: CalendarMajor,
                      onAction: () => {
                        const currentDate = new Date(subscriptionContract?.nextBillingDate);
                        const year = currentDate.getFullYear();
                        const month = String(currentDate.getMonth() + 1).padStart(2, "0"); // Month is zero-based
                        const day = String(currentDate.getDate()).padStart(2, "0");
                        setActionData((prevFieldObject) => ({
                          ...prevFieldObject,
                          ["upcomingOrderRescheduleDate"]: `${year}-${month}-${day}`,
                        }));
                        setContractDetails(subscriptionContract);
                        setContractData(contractData);
                        handleActionModal("upcomingOrderRescheduleModal", true);
                      },
                    },
                    {
                      content: "Process order",
                      icon: OrdersFilledMinor,
                      onAction: () => {
                        setContractDetails(subscriptionContract);
                        setContractData(contractData);
                        handleActionModal("processOrderModal", true);
                      },
                    },
                  ]}
                />
              </Popover>
            </div>
          </InlineStack>
        </Box>
      </div>
      <Divider />
      <Collapsible
        open={isOpen}
        id={`collapsible-${subscription?.shopify_contract_id?.split("/").pop()}`}
        transition={{ duration: "200ms", timingFunction: "ease-in-out" }}
        expandOnPrint
      >
        {children}
      </Collapsible>
    </>
  );
};

const CollapsibleSection = ({ title, children }) => {
  const [isOpen, setIsOpen] = useState(true);

  return (
    <Card padding="0">
      <div className="cursor-pointer">
        <Box
          paddingBlock="400"
          paddingInline="200"
          onClick={() => setIsOpen(!isOpen)}
          aria-expanded={isOpen}
          aria-controls={`collapsible-${title}`}
        >
          <InlineStack blockAlign="center" gap="100">
            <div>
              <Icon source={isOpen ? ChevronDownMinor : ChevronRightMinor} />
            </div>
            <Text as="h3" variant="headingMd" fontWeight="medium">
              {title}
            </Text>
          </InlineStack>
        </Box>
      </div>
      <Divider />
      <Collapsible
        open={isOpen}
        id={`collapsible-${title}`}
        transition={{ duration: "200ms", timingFunction: "ease-in-out" }}
        expandOnPrint
      >
        {children}
      </Collapsible>
    </Card>
  );
};

const CollapsibleRecentOrders = ({ key, order, setRecentOrderDetails, shop, children }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <div className="cursor-pointer" key={key}>
        <Box paddingBlock="400" paddingInline="200" borderBlockStartWidth="0" borderColor="border">
          <InlineStack blockAlign="center" gap="100">
            <div
              onClick={() => {
                setIsOpen(!isOpen);
                setRecentOrderDetails(order);
              }}
            >
              <Icon source={isOpen ? ChevronDownMinor : ChevronRightMinor} />
            </div>
            <div className="flex-grow flex-shrink basis-0 gap-[32px] flex flex-nowrap items-center">
              <div
                className="flex-grow flex-shrink basis-0"
                aria-expanded={isOpen}
                aria-controls={`collapsible-${order?.shopify_order_id}`}
                onClick={() => {
                  setIsOpen(!isOpen);
                  setRecentOrderDetails(order);
                }}
              >
                <InlineGrid columns="1fr auto auto auto" gap="800" alignItems="center">
                  <Text as="span" variant="bodyMd">
                    {dateFormat(order?.created_at, "mediumDate")}
                  </Text>
                  <Link
                    monochrome
                    removeUnderline
                    target="_blank"
                    url={`https://${shop || window.CURRENTSHOP}/admin/orders/${order?.shopify_order_id}`}
                  >
                    <Text as="span" variant="bodyMd" fontWeight="bold">
                      {order.name}
                    </Text>
                  </Link>
                  <Text as="span" variant="bodyMd">
                    {window.SHOPCURRENCY || '$'}{Number(order?.total_price).toFixed(2)}
                  </Text>
                  <Badge tone="success" progress="complete">
                    {capitalize(order?.financial_status)}
                  </Badge>
                </InlineGrid>
              </div>
            </div>
          </InlineStack>
        </Box>
      </div>
      <Divider />
      <Collapsible
        open={isOpen}
        id={`collapsible-${order?.shopify_order_id}`}
        transition={{ duration: "200ms", timingFunction: "ease-in-out" }}
        expandOnPrint
      >
        {children}
      </Collapsible>
    </>
  );
};

function Skeleton() {
  return (
    <SkeletonPage>
      <Layout>
        <Layout.Section>
          <BlockStack gap="300">
            <Card>
              <SkeletonBodyText />
            </Card>
            <Card>
              <BlockStack gap={"200"}>
                <SkeletonDisplayText />
                <SkeletonBodyText />
              </BlockStack>
            </Card>
            <Card>
              <BlockStack gap={"200"}>
                <SkeletonDisplayText />
                <SkeletonBodyText />
              </BlockStack>
            </Card>
            <Card>
              <BlockStack gap={"200"}>
                <SkeletonDisplayText />
                <SkeletonBodyText />
              </BlockStack>
            </Card>
          </BlockStack>
        </Layout.Section>
        <Layout.Section variant="oneThird">
          <BlockStack
            gap={{
              xs: "400",
              md: "200",
            }}
          >
            <Card>
              <BlockStack gap={"200"}>
                <SkeletonDisplayText />
                <SkeletonBodyText />
              </BlockStack>
            </Card>
            <Card>
              <BlockStack gap={"200"}>
                <SkeletonDisplayText />
                <SkeletonBodyText lines={14} />
              </BlockStack>
            </Card>
          </BlockStack>
        </Layout.Section>
        <Layout.Section></Layout.Section>
      </Layout>
    </SkeletonPage>
  );
}

function formatAddress(defaultAddress) {
  const { province, zip, country_code } = defaultAddress || {};
  return [province, zip, country_code].filter(Boolean).join(", ");
}

export default function CustomerDetails() {
  const location = useLocation();
  const customerId = location?.pathname?.split("/").pop();
  const appBridge = useAppBridge();
  const { apiUrl, selectedApp, setSelectedApp, shop } = useContext(AppContext);
  const [toggleLoadData, setToggleLoadData] = useState(true);
  const [btnLoading, setBtnLoading] = useState(false);
  const [recentOrderLoading, setRecentOrderLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [errorToast, setErrorToast] = useState(false);
  const [successToast, setSuccessToast] = useState(false);
  const [toastMsg, setToastMsg] = useState("");

  const [subscriptions, setSubscriptions] = useState([]);
  const [subscriptionContracts, setSubscriptionContracts] = useState([]);
  const [customerDetails, setCustomerDetails] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");
  const [defaultAddress, setDefaultAddress] = useState("");
  const [paymentMethods, setPaymentMethods] = useState([]);
  const [contractDetails, setContractDetails] = useState("");
  const [contractData, setContractData] = useState("");
  const [modalSearch, setModalSearch] = useState("");
  const [modalLoading, setModalLoading] = useState(false);
  const [toggleLoadProducts, setToggleLoadProducts] = useState(false);
  const [modalProductsList, setModalProductsList] = useState([]);
  const [productsList, setProductsList] = useState([]);
  const [nextPageUrl, setNextPageUrl] = useState("");
  const [selectedVariantId, setSelectedVariantId] = useState(null);

  const [recentOrderDetails, setRecentOrderDetails] = useState("");

  const [toggleLoadReasons, setToggleLoadReasons] = useState(false);
  const [cancellationFlowData, setCancellationFlowData] = useState(null);
  const [reasons, setReasons] = useState([]);

  const [popoverActive, setPopoverActive] = useState(false);
  const [actionModals, setActionModals] = useState({
    rescheduleNextOrderModal: false,
    editFrequencyModal: false,
    editSubscriptionProductModal: false,
    swapModal: false,
    cancelSubscriptionModal: false,
    activeSubscriptionModal: false,
    pauseSubscriptionModal: false,
    editLineItemPropertiesModal: false,
    skipOrderModal: false,
    orderNoteModal: false,
    orderAttributesModal: false,
    upcomingOrderRescheduleModal: false,
    processOrderModal: false,
  });

  const [actionData, setActionData] = useState({
    nextOrderDate: getCurrentDateFormatted(new Date()),
    subscriptionProductQuantity: "1",
    subscriptionProductRecurringPrice: "1",
    delivery_interval: 2,
    delivery_interval_type: "WEEK",
    isPrepaid: 0,
    chargeEvery: 4,
    isExpire: 0,
    numberOfCharges: 1,
    anchorDay: "",
    anchorMonth: "",
    upcomingOrderRescheduleDate: getCurrentDateFormatted(new Date()),
    orderNote: "",
    selectedReason: [],
    selectedReasonOtherText: "",
  });

  const [errors, setErrors] = useState({});

  const [lineItemData, setLineItemData] = useState(null);

  const [lineItemProperties, setLineItemProperties] = useState([]);

  const [orderAttributes, setOrderAttributes] = useState([]);

  console.log("orderAttributesorderAttributes", orderAttributes);

  // -------------------------- TOAST MESSAGE --------------------------
  const toggleErrorMsgActive = useCallback(() => setErrorToast((errorToast) => !errorToast), []);
  const toggleSuccessMsgActive = useCallback(() => setSuccessToast((successToast) => !successToast), []);

  const toastErrorMsg = errorToast ? <Toast content={toastMsg} error onDismiss={toggleErrorMsgActive} /> : null;

  const toastSuccessMsg = successToast ? <Toast content={toastMsg} onDismiss={toggleSuccessMsgActive} /> : null;

  useEffect(() => {
    if (selectedApp !== "Subscription") {
      setSelectedApp("Subscription");
    }
  }, [selectedApp]);

  const fetchDetails = async () => {
    const sessionToken = await getSessionToken(appBridge);
    try {
      const response = await axios.get(`${apiUrl}subscription-customer-detail/${customerId}`, {
        headers: {
          Authorization: `Bearer ${sessionToken}`,
        },
      });
      const { customer, subscriptions } = response?.data;

      const shippingAddress = JSON.parse(customer?.shipping_address);
      const defaultAddress = JSON.parse(customer?.default_address);
      const payment_methods = JSON.parse(customer?.paymentMethods);
      console.log("defaultAddress ", defaultAddress);
      setCustomerDetails(customer);
      setSubscriptions(subscriptions || []);
      setSubscriptionContracts(customer?.has_subscriptions || []);
      setShippingAddress(shippingAddress || "");
      setDefaultAddress(defaultAddress || "");
      setPaymentMethods(payment_methods || []);
    } catch (error) {
      setLoading(false);
    } finally {
      setToggleLoadData(false);
      setBtnLoading(false);
      setLoading(false);
      handleActionModal("rescheduleNextOrderModal", false);
      handleActionModal("editFrequencyModal", false);
      handleActionModal("editSubscriptionProductModal", false);
      handleActionModal("swapModal", false);
      handleActionModal("cancelSubscriptionModal", false);
      handleActionModal("activeSubscriptionModal", false);
      handleActionModal("pauseSubscriptionModal", false);
      handleActionModal("editLineItemPropertiesModal", false);
      handleActionModal("skipOrderModal", false);
      handleActionModal("orderAttributesModal", false);
      handleActionModal("orderNoteModal", false);
      handleActionModal("upcomingOrderRescheduleModal", false);
      handleActionModal("processOrderModal", false);
    }
  };

  useEffect(() => {
    if (toggleLoadData) fetchDetails();
  }, [toggleLoadData]);

  const fetchData = async () => {
    let sessionToken = await getSessionToken(appBridge);
    try {
      const response = await axios.get(`${apiUrl}product-variants?search=${modalSearch}`, {
        headers: {
          Authorization: `Bearer ${sessionToken}`,
        },
      });
      const { products } = response?.data;
      setModalProductsList(products?.data);
      setProductsList((prevProducts) => {
        const allProducts = [...prevProducts, ...products?.data];
        const uniqueProducts = Array.from(new Set(allProducts.map((product) => product.shopify_product_id))).map((id) =>
          allProducts.find((product) => Number(product.shopify_product_id) === Number(id)),
        );
        return uniqueProducts;
      });
      setNextPageUrl(products?.next_page_url || "");
      setModalLoading(false);
      setToggleLoadProducts(false);
    } catch (error) {
      setModalLoading(false);
    } finally {
      setModalLoading(false);
    }
  };

  useEffect(() => {
    if (toggleLoadProducts) {
      fetchData();
    }
  }, [toggleLoadProducts, modalSearch]);

  const fetchCancellationFlow = async () => {
    let sessionToken = await getSessionToken(appBridge);
    try {
      const response = await axios.get(`${apiUrl}cancellation-flow`, {
        headers: {
          Authorization: `Bearer ${sessionToken}`,
        },
      });
      const { cancellation_flow } = response?.data;
      const data = JSON.parse(cancellation_flow?.data);
      setCancellationFlowData(data || null);
      setReasons(data?.reasons || []);
      setModalLoading(false);
      setToggleLoadReasons(false);
    } catch (error) {
      setModalLoading(false);
    } finally {
      setModalLoading(false);
    }
  };

  useEffect(() => {
    if (toggleLoadReasons) {
      fetchCancellationFlow();
    }
  }, [toggleLoadReasons]);

  const togglePopoverActive = useCallback((id) => {
    setPopoverActive((popoverActive) => ({
      ...popoverActive,
      [id]: !popoverActive[id],
    }));
  }, []);

  const handleActionModal = (modalName, isOpen) => {
    setActionModals((prevModals) => ({
      ...prevModals,
      [modalName]: isOpen,
    }));
    setBtnLoading(false);
  };

  const handleChangeActionData = (fieldName, value) => {
    if (fieldName === "nextOrderDate" || fieldName === "upcomingOrderRescheduleDate") {
      const currentDate = value;
      const year = currentDate.getFullYear();
      const month = (currentDate.getMonth() + 1).toString().padStart(2, "0");
      const day = currentDate.getDate().toString().padStart(2, "0");
      setActionData((prevFieldObject) => ({
        ...prevFieldObject,
        [fieldName]: `${year}-${month}-${day}`,
      }));
    } else if (fieldName === "delivery_interval_type") {
      setActionData((prevFieldObject) => ({
        ...prevFieldObject,
        anchorDay: "",
        anchorMonth: "",
      }));
    } else {
      setActionData((prevFieldObject) => ({
        ...prevFieldObject,
        [fieldName]: value,
      }));
      setErrors((prevState) => ({
        ...prevState,
        [`${fieldName}Error`]: false,
      }));
    }
  };

  const handleModalSearchChange = useCallback((value) => {
    setModalLoading(true);
    setModalSearch(value);
    setToggleLoadProducts(true);
  }, []);

  const handleVariantChange = (variant) => {
    if (Number(selectedVariantId) === Number(variant.shopify_variant_id)) {
      setSelectedVariantId(null);
    } else {
      // Otherwise, set the selected variant ID
      setSelectedVariantId(variant.shopify_variant_id);
    }
  };

  const handleScrollBottom = async () => {
    if (!nextPageUrl) return;
    let sessionToken = await getSessionToken(appBridge);

    try {
      const response = await axios.get(`${nextPageUrl}`, {
        headers: {
          Authorization: `Bearer ${sessionToken}`,
        },
      });
      const { products } = response?.data;
      setModalProductsList((prevProducts) => [...prevProducts, ...products?.data]);
      setProductsList((prevProducts) => {
        const allProducts = [...prevProducts, ...products?.data];
        const uniqueProducts = Array.from(new Set(allProducts.map((product) => product.shopify_product_id))).map((id) =>
          allProducts.find((product) => Number(product.shopify_product_id) === Number(id)),
        );
        return uniqueProducts;
      });

      setNextPageUrl(products?.next_page_url || "");
      setModalLoading(false);
      setToggleLoadProducts(false);
    } catch (error) {
      setModalLoading(false);
    } finally {
      setModalLoading(false);
    }
  };

  const rowMarkup = subscriptions?.map((subscription, index) => {
    const subscriptionLineData = JSON.parse(subscription?.data);
    const subscriptionContract = subscription?.subscription_contract;
    const contractData = JSON.parse(subscription?.subscription_contract?.data);

    return (
      <IndexTable.Row id={subscription?.id} key={subscription?.id} position={index}>
        <IndexTable.Cell>
          <Thumbnail
            size="small"
            source={subscriptionLineData?.variantImage?.src}
            alt={`product thumbnail ${subscriptionLineData?.title}`}
          />
        </IndexTable.Cell>
        <IndexTable.Cell>
          <div className="max-w-[110px] whitespace-break-spaces">{subscriptionLineData?.title}</div>
        </IndexTable.Cell>
        <IndexTable.Cell>{dateFormat(subscriptionContract?.nextBillingDate, "mediumDate")}</IndexTable.Cell>
        <IndexTable.Cell>
          <div className="max-w-[100px] whitespace-break-spaces">
            {contractData?.billingPolicy?.intervalCount}{" "}
            {`${contractData?.billingPolicy?.interval.toLowerCase()}${
              Number(contractData?.billingPolicy?.intervalCount) > 1 ? "s" : ""
            }`}
          </div>
        </IndexTable.Cell>
        <IndexTable.Cell>
          {subscriptionLineData?.quantity} x {window.SHOPCURRENCY || '$'}
          {Number(subscriptionLineData?.pricingPolicy?.basePrice?.amount).toFixed(2)}
        </IndexTable.Cell>
        <IndexTable.Cell>
          <Badge
            tone={
              subscriptionContract?.contractStatus === "ACTIVE"
                ? "success"
                : subscriptionContract?.contractStatus === "PAUSED"
                ? "warning"
                : subscriptionContract?.contractStatus === "CANCELLED"
                ? "critical"
                : ""
            }
          >
            {subscriptionContract?.contractStatus === "ACTIVE"
              ? "Active"
              : subscriptionContract?.contractStatus === "PAUSED"
              ? "Paused"
              : subscriptionContract?.contractStatus === "CANCELLED"
              ? "Cancelled"
              : subscriptionContract?.contractStatus}
          </Badge>
        </IndexTable.Cell>
        <IndexTable.Cell>
          <Popover
            active={popoverActive[subscriptionLineData?.id]}
            activator={
              <Button onClick={() => togglePopoverActive(subscriptionLineData?.id)} disclosure>
                Actions
              </Button>
            }
            autofocusTarget="first-node"
            onClose={() => setPopoverActive(false)}
          >
            <ActionList
              actionRole="menuitem"
              items={[
                {
                  content: "Reschedule next order",
                  icon: CalendarMajor,
                  onAction: () => {
                    const currentDate = new Date(subscriptionContract?.nextBillingDate);
                    const year = currentDate.getFullYear();
                    const month = String(currentDate.getMonth() + 1).padStart(2, "0"); // Month is zero-based
                    const day = String(currentDate.getDate()).padStart(2, "0");
                    setActionData((prevFieldObject) => ({
                      ...prevFieldObject,
                      ["nextOrderDate"]: `${year}-${month}-${day}`,
                    }));
                    setContractDetails(subscriptionContract);
                    setContractData(contractData);
                    handleActionModal("rescheduleNextOrderModal", true);
                  },
                },
                {
                  content: "Edit frequency",
                  icon: EditMajor,
                  onAction: () => {
                    setContractDetails(subscriptionContract);
                    setContractData(contractData);
                    setActionData((prevFieldObject) => ({
                      ...prevFieldObject,
                      delivery_interval: contractData?.billingPolicy?.intervalCount,
                      delivery_interval_type: contractData?.billingPolicy?.interval,
                      chargeEvery: contractData?.billingPolicy?.intervalCount,
                    }));

                    handleActionModal("editFrequencyModal", true);
                  },
                },
                {
                  content: "Edit subscription product",
                  icon: EditMajor,
                  onAction: () => {
                    setActionData((prevFieldObject) => ({
                      ...prevFieldObject,
                      subscriptionProductQuantity: subscriptionLineData?.quantity,
                      subscriptionProductRecurringPrice: subscriptionLineData?.pricingPolicy?.basePrice?.amount,
                    }));
                    setContractDetails(subscriptionContract);
                    setContractData(contractData);
                    setLineItemData(subscriptionLineData);
                    handleActionModal("editSubscriptionProductModal", true);
                  },
                },
                {
                  content: "Swap",
                  icon: TransferOutMajor,
                  onAction: () => {
                    setLineItemData(subscriptionLineData);
                    setContractDetails(subscriptionContract);
                    setContractData(contractData);
                    setModalLoading(true);
                    setToggleLoadProducts(true);
                    handleActionModal("swapModal", true);
                  },
                },
                ...(subscriptionContract?.contractStatus === "ACTIVE"
                  ? [
                      {
                        content: "Pause subscription",
                        icon: PauseCircleMajor,
                        onAction: () => {
                          handleActionModal("pauseSubscriptionModal", true);
                          setContractDetails(subscriptionContract);
                          setContractData(contractData);
                        },
                      },
                      {
                        content: "Cancel subscription",
                        icon: CircleCancelMajor,
                        onAction: () => {
                          setContractDetails(subscriptionContract);
                          setContractData(contractData);
                          setModalLoading(true);
                          setToggleLoadReasons(true);
                          handleActionModal("cancelSubscriptionModal", true);
                        },
                      },
                    ]
                  : subscriptionContract?.contractStatus === "PAUSED"
                  ? [
                      {
                        content: "Active subscription",
                        icon: StatusActiveMajor,
                        onAction: () => {
                          handleActionModal("activeSubscriptionModal", true);
                          setContractDetails(subscriptionContract);
                          setContractData(contractData);
                        },
                      },
                      {
                        content: "Cancel subscription",
                        icon: CircleCancelMajor,
                        onAction: () => {
                          setContractDetails(subscriptionContract);
                          setContractData(contractData);
                          setModalLoading(true);
                          setToggleLoadReasons(true);
                          handleActionModal("cancelSubscriptionModal", true);
                        },
                      },
                    ]
                  : subscriptionContract?.contractStatus === "CANCELLED"
                  ? [
                      {
                        content: "Active subscription",
                        icon: StatusActiveMajor,
                        onAction: () => {
                          handleActionModal("activeSubscriptionModal", true);
                          setContractDetails(subscriptionContract);
                          setContractData(contractData);
                        },
                      },
                      {
                        content: "Pause subscription",
                        icon: PauseCircleMajor,
                        onAction: () => {
                          handleActionModal("pauseSubscriptionModal", true);
                          setContractDetails(subscriptionContract);
                          setContractData(contractData);
                        },
                      },
                    ]
                  : []),
                {
                  content: "Edit line item properties",
                  icon: EditMajor,
                  onAction: () => {
                    setContractDetails(subscriptionContract);
                    setContractData(contractData);
                    setLineItemData(subscriptionLineData);
                    setLineItemProperties(
                      subscriptionLineData?.customAttributes?.length
                        ? subscriptionLineData?.customAttributes.map((item, index) => ({
                            id: `${item?.key} ${index + 1}`,
                            key: item?.key,
                            value: item?.value,
                          }))
                        : [],
                    );
                    handleActionModal("editLineItemPropertiesModal", true);
                  },
                },
              ]}
            />
          </Popover>
        </IndexTable.Cell>
      </IndexTable.Row>
    );
  });

  const validateFields = () => {
    let valid = true;
    let errors = {};

    if (!!actionData?.isPrepaid && Number(actionData?.chargeEvery) % Number(actionData?.delivery_interval) !== 0) {
      errors.chargeEveryError = "Charge every must be a multiple of delivery interval.";
      valid = false;
    }

    setErrors(errors);
    return valid;
  };

  const handleSaveRescheduleOrder = async (btnLoading) => {
    setBtnLoading((prev) => ({
      ...prev,
      [btnLoading]: !prev[btnLoading],
    }));

    const sessionToken = await getSessionToken(appBridge);

    try {
      const formData = {
        contractId: contractDetails?.shopify_contract_id,
        date: actionData?.nextOrderDate,
      };
      const response = await axios.post(`${apiUrl}subscription-reschedule-order`, formData, {
        headers: {
          Authorization: `Bearer ${sessionToken}`,
        },
      });
      if (response?.data?.status === "success") {
        setSuccessToast(true);
        setToastMsg(response?.data?.message);
        setToggleLoadData(true);
      } else {
        setErrorToast(true);
        setToastMsg(response?.data?.message);
        setBtnLoading(false);
      }
    } catch (error) {
      setBtnLoading(false);
    }
  };

  const handleEditFrequency = async (btnLoading) => {
    if (!validateFields()) {
      return;
    }

    setBtnLoading((prev) => ({
      ...prev,
      [btnLoading]: !prev[btnLoading],
    }));

    const sessionToken = await getSessionToken(appBridge);

    try {
      const formData = {
        contractId: contractDetails?.shopify_contract_id,
        intervalCount: actionData?.delivery_interval,
        interval: actionData?.delivery_interval_type,
        isPrepaid: actionData?.isPrepaid,
        chargeEvery: actionData?.chargeEvery,
        isExpire: actionData?.isExpire,
        numberOfCharges: actionData?.numberOfCharges,
        anchorDay: actionData?.anchorDay,
        anchorMonth: actionData?.anchorMonth,
      };
      const response = await axios.post(`${apiUrl}subscription-edit-frequency`, formData, {
        headers: {
          Authorization: `Bearer ${sessionToken}`,
        },
      });
      if (response?.data?.status === "success") {
        setSuccessToast(true);
        setToastMsg(response?.data?.message);
        setToggleLoadData(true);
      } else {
        setBtnLoading(false);
        setErrorToast(true);
        setToastMsg(response?.data?.message);
      }
    } catch (error) {
      setBtnLoading(false);
    }
  };

  const handleSaveSubscriptionProduct = async (btnLoading) => {
    setBtnLoading((prev) => ({
      ...prev,
      [btnLoading]: !prev[btnLoading],
    }));

    const sessionToken = await getSessionToken(appBridge);

    try {
      const formData = {
        contractId: contractDetails?.shopify_contract_id,
        lineId: lineItemData?.id,
        variantId: lineItemData?.variantId,
        quantity: actionData?.subscriptionProductQuantity,
        recurringPrice: actionData?.subscriptionProductRecurringPrice,
      };
      const response = await axios.post(`${apiUrl}subscription-edit-product`, formData, {
        headers: {
          Authorization: `Bearer ${sessionToken}`,
        },
      });
      if (response?.data?.status === "success") {
        setSuccessToast(true);
        setToastMsg(response?.data?.message);
        setToggleLoadData(true);
      } else {
        setBtnLoading(false);
        setErrorToast(true);
        setToastMsg(response?.data?.message);
      }
    } catch (error) {
      setBtnLoading(false);
    }
  };

  const handleSwapProduct = async (btnLoading) => {
    setBtnLoading((prev) => ({
      ...prev,
      [btnLoading]: !prev[btnLoading],
    }));

    const sessionToken = await getSessionToken(appBridge);

    try {
      const formData = {
        contractId: contractDetails?.shopify_contract_id,
        lineId: lineItemData?.id,
        variantId: `gid://shopify/ProductVariant/${selectedVariantId}`,
      };
      const response = await axios.post(`${apiUrl}subscription-swap-product`, formData, {
        headers: {
          Authorization: `Bearer ${sessionToken}`,
        },
      });
      if (response?.data?.status === "success") {
        setSuccessToast(true);
        setToastMsg(response?.data?.message);
        setToggleLoadData(true);
      } else {
        setBtnLoading(false);
        setErrorToast(true);
        setToastMsg(response?.data?.message);
      }
    } catch (error) {
      setBtnLoading(false);
    }
  };

  const handleCancelSubscription = async (btnLoading) => {
    let sessionToken = await getSessionToken(appBridge);
    setBtnLoading((prev) => ({
      ...prev,
      [btnLoading]: !prev[btnLoading],
    }));

    try {
      const formData = {
        contractId: contractDetails?.shopify_contract_id,
        cancel_reason:
          actionData?.selectedReason[0] === "other"
            ? actionData?.selectedReasonOtherText
            : actionData?.selectedReason[0],
      };
      const response = await axios.post(`${apiUrl}subscription-cancel`, formData, {
        headers: {
          Authorization: `Bearer ${sessionToken}`,
        },
      });
      if (response?.data?.status === "success") {
        setSuccessToast(true);
        setToastMsg(response?.data?.message);
        setToggleLoadData(true);
      } else {
        setBtnLoading(false);
        setErrorToast(true);
        setToastMsg(response?.data?.message);
      }
    } catch (error) {
      setBtnLoading(false);
    }
  };

  const handleActiveSubscription = async (btnLoading) => {
    setBtnLoading((prev) => ({
      ...prev,
      [btnLoading]: !prev[btnLoading],
    }));

    const sessionToken = await getSessionToken(appBridge);
    try {
      const formData = {
        contractId: contractDetails?.shopify_contract_id,
      };
      const response = await axios.post(`${apiUrl}subscription-activate`, formData, {
        headers: {
          Authorization: `Bearer ${sessionToken}`,
        },
      });
      if (response?.data?.status === "success") {
        setSuccessToast(true);
        setToastMsg(response?.data?.message);
        setToggleLoadData(true);
      } else {
        setBtnLoading(false);
        setErrorToast(true);
        setToastMsg(response?.data?.message);
      }
    } catch (error) {
      setBtnLoading(false);
    }
  };

  const handlePauseSubscription = async (btnLoading) => {
    setBtnLoading((prev) => ({
      ...prev,
      [btnLoading]: !prev[btnLoading],
    }));

    const sessionToken = await getSessionToken(appBridge);
    try {
      const formData = {
        contractId: contractDetails?.shopify_contract_id,
      };
      const response = await axios.post(`${apiUrl}subscription-paused`, formData, {
        headers: {
          Authorization: `Bearer ${sessionToken}`,
        },
      });
      if (response?.data?.status === "success") {
        setSuccessToast(true);
        setToastMsg(response?.data?.message);
        setToggleLoadData(true);
      } else {
        setBtnLoading(false);
        setErrorToast(true);
        setToastMsg(response?.data?.message);
      }
    } catch (error) {
      setBtnLoading(false);
    }
  };

  const handlePropertyChange = useCallback(
    (id, field) => (value) => {
      setLineItemProperties((prevProperties) =>
        prevProperties.map((property) => (property.id === id ? { ...property, [field]: value } : property)),
      );
    },
    [],
  );

  const handleRemoveProperty = (id) => {
    setLineItemProperties((prevProperties) => prevProperties.filter((property) => property.id !== id));
  };

  const handleAddProperty = () => {
    const newProperty = { id: Date.now().toString(), key: "", value: "" };
    setLineItemProperties((prevProperties) => [...prevProperties, newProperty]);
  };

  const handleEditLineItemProperties = async (btnLoading) => {
    setBtnLoading((prev) => ({
      ...prev,
      [btnLoading]: !prev[btnLoading],
    }));

    const sessionToken = await getSessionToken(appBridge);

    try {
      const formData = {
        contractId: contractDetails?.shopify_contract_id,
        lineId: lineItemData?.id,
        variantId: lineItemData?.variantId,
        name: lineItemProperties?.map((item) => item?.key),
        value: lineItemProperties?.map((item) => item?.value),
      };
      const response = await axios.post(`${apiUrl}subscription-line-properties-edit`, formData, {
        headers: {
          Authorization: `Bearer ${sessionToken}`,
        },
      });
      if (response?.data?.status === "success") {
        setSuccessToast(true);
        setToastMsg(response?.data?.message);
        setToggleLoadData(true);
      } else {
        setBtnLoading(false);
        setErrorToast(true);
        setToastMsg(response?.data?.message);
      }
    } catch (error) {
      setBtnLoading(false);
    }
  };

  const handleProcessOrder = async (btnLoading) => {
    setBtnLoading((prev) => ({
      ...prev,
      [btnLoading]: !prev[btnLoading],
    }));

    const sessionToken = await getSessionToken(appBridge);
    const now = new Date();

    try {
      const formData = {
        contractId: contractDetails?.shopify_contract_id,
        date: dateFormat(now, "isoDateTime"),
      };
      const response = await axios.post(`${apiUrl}subscription-order-process`, formData, {
        headers: {
          Authorization: `Bearer ${sessionToken}`,
        },
      });
      if (response?.data?.status === "success") {
        setSuccessToast(true);
        setToastMsg(response?.data?.message);
        setToggleLoadData(true);
      } else {
        setBtnLoading(false);
        setErrorToast(true);
        setToastMsg(response?.data?.message);
      }
    } catch (error) {
      setBtnLoading(false);
    }
  };

  const handleUpcomingOrderReschedule = async (btnLoading) => {
    setBtnLoading((prev) => ({
      ...prev,
      [btnLoading]: !prev[btnLoading],
    }));

    const sessionToken = await getSessionToken(appBridge);

    try {
      const formData = {
        contractId: contractDetails?.shopify_contract_id,
        date: actionData?.upcomingOrderRescheduleDate,
      };
      const response = await axios.post(`${apiUrl}subscription-reschedule-order`, formData, {
        headers: {
          Authorization: `Bearer ${sessionToken}`,
        },
      });
      if (response?.data?.status === "success") {
        setSuccessToast(true);
        setToastMsg(response?.data?.message);
        setToggleLoadData(true);
      } else {
        setBtnLoading(false);
        setErrorToast(true);
        setToastMsg(response?.data?.message);
      }
    } catch (error) {
      setBtnLoading(false);
    }
  };

  const handleSkipOrder = async (btnLoading) => {
    setBtnLoading((prev) => ({
      ...prev,
      [btnLoading]: !prev[btnLoading],
    }));

    const sessionToken = await getSessionToken(appBridge);

    try {
      const formData = {
        contractId: contractDetails?.shopify_contract_id,
      };
      const response = await axios.post(`${apiUrl}subscription-skip-order`, formData, {
        headers: {
          Authorization: `Bearer ${sessionToken}`,
        },
      });
      if (response?.data?.status === "success") {
        setSuccessToast(true);
        setToastMsg(response?.data?.message);
        setToggleLoadData(true);
      } else {
        setBtnLoading(false);
        setErrorToast(true);
        setToastMsg(response?.data?.message);
      }
    } catch (error) {
      setBtnLoading(false);
    }
  };

  const handleAttributeChange = useCallback(
    (id, field) => (value) => {
      setOrderAttributes((prevAttributes) =>
        prevAttributes.map((attribute) => (attribute.id === id ? { ...attribute, [field]: value } : attribute)),
      );
    },
    [],
  );

  const handleRemoveAttribute = (id) => {
    setOrderAttributes((prevAttributes) => prevAttributes.filter((attribute) => attribute.id !== id));
  };

  const handleAddAttribute = () => {
    const newAttribute = { id: Date.now().toString(), name: "", value: "" };
    setOrderAttributes((prevAttributes) => [...prevAttributes, newAttribute]);
  };

  const handleOrderAttributes = async (btnLoading) => {
    setBtnLoading((prev) => ({
      ...prev,
      [btnLoading]: !prev[btnLoading],
    }));

    const sessionToken = await getSessionToken(appBridge);

    try {
      const formData = {
        contractId: contractDetails?.shopify_contract_id,
        name: orderAttributes?.map((item) => item?.key),
        value: orderAttributes?.map((item) => item?.value),
      };
      const response = await axios.post(`${apiUrl}subscription-note-attributes`, formData, {
        headers: {
          Authorization: `Bearer ${sessionToken}`,
        },
      });
      if (response?.data?.status === "success") {
        setSuccessToast(true);
        setToastMsg(response?.data?.message);
        setToggleLoadData(true);
      } else {
        setBtnLoading(false);
        setErrorToast(true);
        setToastMsg(response?.data?.message);
      }
    } catch (error) {
      setBtnLoading(false);
    }
  };

  const handleOrderNote = async (btnLoading) => {
    setBtnLoading((prev) => ({
      ...prev,
      [btnLoading]: !prev[btnLoading],
    }));

    const sessionToken = await getSessionToken(appBridge);

    try {
      const formData = {
        contractId: contractDetails?.shopify_contract_id,
        notes: actionData?.orderNote,
      };
      const response = await axios.post(`${apiUrl}subscription-notes`, formData, {
        headers: {
          Authorization: `Bearer ${sessionToken}`,
        },
      });
      if (response?.data?.status === "success") {
        setSuccessToast(true);
        setToastMsg(response?.data?.message);
        setToggleLoadData(true);
      } else {
        setBtnLoading(false);
        setErrorToast(true);
        setToastMsg(response?.data?.message);
      }
    } catch (error) {
      setBtnLoading(false);
    }
  };

  const pages = [
    { name: "Subscription", href: "/", current: false },
    { name: "Customers", href: "/subscription/customers", current: false },
    { name: "Customer details", href: "#", current: false },
  ];

  return (
    <>
       {/*<BreadCrumbs pages={pages} />*/}

      <Modal
        open={actionModals?.rescheduleNextOrderModal}
        onClose={() => handleActionModal("rescheduleNextOrderModal", false)}
        title="Reschedule next order"
        primaryAction={{
          content: "Reschedule",
          loading: btnLoading["rescheduleNextOrderModal"],
          onAction: () => handleSaveRescheduleOrder("rescheduleNextOrderModal"),
        }}
        secondaryActions={[
          {
            content: "Cancel",
            onAction: () => handleActionModal("rescheduleNextOrderModal", false),
          },
        ]}
      >
        <Modal.Section>
          <DatePicking
            label="Select a new next order date"
            selectedDate={actionData?.nextOrderDate}
            handleDateSelection={({ end: newSelectedDate }) => handleChangeActionData("nextOrderDate", newSelectedDate)}
            handleInputValueChange={(value) => handleChangeActionData("nextOrderDate", value)}
          />
        </Modal.Section>
      </Modal>

      <Modal
        open={actionModals?.editFrequencyModal}
        onClose={() => handleActionModal("editFrequencyModal", false)}
        title="Edit frequency"
        primaryAction={{
          content: "Update",
          loading: btnLoading["editFrequencyModal"],
          onAction: () => handleEditFrequency("editFrequencyModal"),
        }}
        secondaryActions={[
          {
            content: "Cancel",
            onAction: () => handleActionModal("editFrequencyModal", false),
          },
        ]}
      >
        <Modal.Section>
          <FormLayout>
            <Checkbox
              label="This is a prepaid subscription."
              checked={!!actionData?.isPrepaid}
              onChange={() => handleChangeActionData("isPrepaid", actionData?.isPrepaid == 1 ? 0 : 1)}
            />
            <TextField
              label="Ship every"
              type="number"
              min={1}
              value={actionData?.delivery_interval}
              onChange={(value) => handleChangeActionData("delivery_interval", value)}
              autoComplete="off"
              connectedRight={
                <Select
                  label="Delivery interval type"
                  labelHidden
                  options={[
                    { label: "Day(s)", value: "DAY" },
                    { label: "Week(s)", value: "WEEK" },
                    { label: "Month(s)", value: "MONTH" },
                    { label: "Year(s)", value: "YEAR" },
                  ]}
                  value={actionData?.delivery_interval_type}
                  onChange={(value) => handleChangeActionData("delivery_interval_type", value)}
                />
              }
            />
            {!!actionData?.isPrepaid ? (
              <TextField
                label="Charge customer every"
                type="number"
                min={1}
                value={actionData?.chargeEvery}
                onChange={(value) => handleChangeActionData("chargeEvery", value)}
                autoComplete="off"
                connectedRight={<Text as="span">{actionData?.delivery_interval_type.toLowerCase()}s</Text>}
                error={errors?.chargeEveryError}
              />
            ) : (
              ""
            )}
            {actionData?.delivery_interval_type !== "DAY" ? (
              <Select
                label={
                  actionData?.delivery_interval_type === "YEAR"
                    ? "Charge on day of the month"
                    : `Charge on day of the ${actionData?.delivery_interval_type.toLowerCase()}`
                }
                options={
                  actionData?.delivery_interval_type === "WEEK"
                    ? [
                        { label: "When they sign up", value: "" },
                        { label: "Monday", value: "Monday" },
                        { label: "Tuesday", value: "Tuesday" },
                        { label: "Wednesday", value: "Wednesday" },
                        { label: "Thursday", value: "Thursday" },
                        { label: "Friday", value: "Friday" },
                        { label: "Saturday", value: "Saturday" },
                        { label: "Sunday", value: "Sunday" },
                      ]
                    : actionData?.delivery_interval_type === "MONTH" || actionData?.delivery_interval_type === "YEAR"
                    ? [
                        { label: "When they sign up", value: "" },
                        ...Array.from({ length: 31 }, (_, index) => {
                          const day = index + 1; // Days start at 1, not 0
                          return { label: String(day), value: String(day) };
                        }),
                      ]
                    : []
                }
                value={actionData?.anchorDay}
                onChange={(value) => handleChangeActionData("anchorDay", value)}
              />
            ) : (
              ""
            )}
            {actionData?.delivery_interval_type === "YEAR" ? (
              <Select
                label={`Charge on month of the ${actionData?.delivery_interval_type.toLowerCase()}`}
                options={[
                  { label: "When they sign up", value: "" },
                  { label: "January", value: "1" },
                  { label: "February", value: "2" },
                  { label: "March", value: "3" },
                  { label: "April", value: "4" },
                  { label: "May", value: "5" },
                  { label: "June", value: "6" },
                  { label: "July", value: "7" },
                  { label: "August", value: "8" },
                  { label: "September", value: "9" },
                  { label: "October", value: "10" },
                  { label: "November", value: "11" },
                  { label: "December", value: "12" },
                ]}
                value={actionData?.anchorMonth}
                onChange={(value) => handleChangeActionData("anchorMonth", value)}
              />
            ) : (
              ""
            )}
            <Checkbox
              label="Set the subscription to expire after a set number of charges"
              checked={!!actionData?.isExpire}
              onChange={() => handleChangeActionData("isExpire", actionData?.isExpire == 1 ? 0 : 1)}
            />
            {!!actionData?.isExpire ? (
              <TextField
                label="Charge"
                labelHidden
                type="number"
                min={1}
                value={actionData?.numberOfCharges}
                onChange={(value) => handleChangeActionData("numberOfCharges", value)}
                autoComplete="off"
                connectedLeft={<Text as="span">After </Text>}
                connectedRight={<Text as="span">charges</Text>}
              />
            ) : (
              ""
            )}
          </FormLayout>
        </Modal.Section>
      </Modal>

      <Modal
        open={actionModals?.editSubscriptionProductModal}
        onClose={() => handleActionModal("editSubscriptionProductModal", false)}
        title="Edit subscription product"
        primaryAction={{
          content: "Save",
          loading: btnLoading["editSubscriptionProductModal"],
          onAction: () => handleSaveSubscriptionProduct("editSubscriptionProductModal"),
        }}
        secondaryActions={[
          {
            content: "Cancel",
            onAction: () => handleActionModal("editSubscriptionProductModal", false),
          },
        ]}
      >
        <Modal.Section>
          <FormLayout>
            <FormLayout.Group condensed>
              <TextField
                label="Quantity"
                type="number"
                min={0}
                value={actionData?.subscriptionProductQuantity}
                onChange={(value) => handleChangeActionData("subscriptionProductQuantity", value)}
                autoComplete="off"
              />
              <TextField
                label="Recurring price"
                type="number"
                min={0}
                value={actionData?.subscriptionProductRecurringPrice}
                onChange={(value) => handleChangeActionData("subscriptionProductRecurringPrice", value)}
                autoComplete="off"
              />
            </FormLayout.Group>
          </FormLayout>
        </Modal.Section>
      </Modal>

      <Modal
        open={actionModals?.swapModal}
        onClose={() => handleActionModal("swapModal", false)}
        title="Select a product to swap"
        primaryAction={{
          content: "Swap product",
          loading: btnLoading["swapModal"],
          onAction: () => handleSwapProduct("swapModal"),
        }}
        secondaryActions={[
          {
            content: "Cancel",
            onAction: () => handleActionModal("swapModal", false),
          },
        ]}
      >
        <div className="ModalBodyWrapper flex flex-col h-full">
          <div className="SearchAreaWrapper py-3 px-4 sticky border-b border-solid border-[#ebebeb] bg-[#ffffff]">
            <TextField
              focused
              label="Search"
              labelHidden
              type="text"
              placeholder="Search products"
              value={modalSearch}
              prefix={<Icon source={SearchMajor} tone="base" />}
              onChange={(value) => handleModalSearchChange(value)}
              autoComplete="off"
            />
          </div>
          <div className="ResourceListContainer overflow-auto relative z-10">
            <Scrollable onScrolledToBottom={handleScrollBottom} shadow className="ScrollableContainer">
              {modalLoading ? (
                <div className="modal-loading flex justify-center items-center w-full p-4">
                  <Spinner size="large" />
                </div>
              ) : !modalLoading && modalProductsList?.length > 0 ? (
                modalProductsList?.map((product, index) => {
                  return (
                    <React.Fragment key={index}>
                      <div className="ResourceItem flex items-center py-2 px-4 cursor-pointer border-b border-solid border-[#ebebeb] bg-[#ffffff]">
                        <div className="RendererContainer flex-grow flex-shrink-0 basis-[0%]">
                          <BlockStack gap={"100"}>
                            <InlineStack align="space-between" gap={"0"}>
                              <InlineStack blockAlign="center" gap={"400"} wrap={false}>
                                {product?.image ? (
                                  <Thumbnail size="small" source={product?.image || ""} alt={product?.title} />
                                ) : (
                                  <SkeletonThumbnail size="small" />
                                )}
                                <Text as="span" variant="bodyMd" fontWeight="regular">
                                  {product?.title}
                                </Text>
                              </InlineStack>
                              {product?.variants?.length == 1 && (
                                <InlineStack blockAlign="center" gap={"400"}>
                                  <Box>
                                    <Box minWidth="2000">
                                      <Text as="span" variant="bodyMd" alignment="end">
                                        {window.SHOPCURRENCY || '$'}{product?.variants[0]?.price.toFixed(2)}
                                      </Text>
                                    </Box>
                                  </Box>
                                </InlineStack>
                              )}
                            </InlineStack>
                          </BlockStack>
                        </div>
                      </div>
                      {product?.variants?.map((variant, j) => {
                        const isVariantChecked = Number(selectedVariantId) === Number(variant.shopify_variant_id);

                        return (
                          <div
                            key={j}
                            className="ResourceChild flex items-center py-2 px-4 pl-12 cursor-pointer border-b border-solid border-[#ebebeb] bg-[#ffffff]"
                            onClick={() => handleVariantChange(variant)}
                          >
                            <div className="ResourceListCheckboxContainer flex mr-3 pointer-events-none min-w-[20px]">
                              <Checkbox
                                labelHidden
                                checked={isVariantChecked}
                                onChange={() => handleVariantChange(variant)}
                              />
                            </div>
                            <div className="RendererContainer flex-grow flex-shrink-0 basis-[0%]">
                              <BlockStack gap={"100"}>
                                <InlineStack align="space-between" blockAlign="center" gap={"0"}>
                                  <InlineStack gap={"100"}>
                                    <InlineStack gap={"0"}>
                                      <div className="mr-2 break-words">{variant?.title}</div>
                                    </InlineStack>
                                  </InlineStack>
                                  <InlineStack blockAlign="end" gap={"400"}>
                                    <Box>
                                      <Box minWidth="2000">
                                        <Text as="span" variant="bodyMd" alignment="end">
                                          {window.SHOPCURRENCY || '$'}{variant?.price.toFixed(2)}
                                        </Text>
                                      </Box>
                                    </Box>
                                  </InlineStack>
                                </InlineStack>
                              </BlockStack>
                            </div>
                          </div>
                        );
                      })}
                    </React.Fragment>
                  );
                })
              ) : (
                <Box padding={"400"}>
                  <Text as="span" variant="bodyMd" tone="subdued">
                    No results found for "{modalSearch}"
                  </Text>
                </Box>
              )}
            </Scrollable>
          </div>
        </div>
      </Modal>

      <Modal
        open={actionModals?.cancelSubscriptionModal}
        onClose={() => handleActionModal("cancelSubscriptionModal", false)}
        title="Cancel Subscription"
        primaryAction={{
          content: "Cancel Subscription",
          loading: btnLoading["cancelSubscriptionModal"],
          onAction: () => handleCancelSubscription("cancelSubscriptionModal"),
        }}
        secondaryActions={[
          {
            content: "Cancel",
            onAction: () => handleActionModal("cancelSubscriptionModal", false),
          },
        ]}
      >
        <Modal.Section>
          <Box>
            {modalLoading ? (
              <div className="modal-loading flex justify-center items-center w-full p-4">
                <Spinner size="large" />
              </div>
            ) : cancellationFlowData?.askCancellationReason ? (
              <>
                <ChoiceList
                  choices={[
                    ...reasons?.map((reason) => ({
                      label: reason?.reason,
                      value: reason?.reason,
                    })),
                    { label: "Other", value: "other" },
                  ]}
                  selected={actionData?.selectedReason}
                  onChange={(selected) => handleChangeActionData("selectedReason", selected)}
                />
                <TextField
                  label="Others"
                  disabled={actionData?.selectedReason[0] !== "other"}
                  labelHidden
                  multiline={4}
                  value={actionData?.selectedReasonOtherText}
                  onChange={(value) => handleChangeActionData("selectedReasonOtherText", value)}
                  placeholder="Please tell us why you're cancelling."
                />
              </>
            ) : (
              "Are you sure you want to cancel this Subscription?"
            )}
          </Box>
        </Modal.Section>
      </Modal>

      <Modal
        size="small"
        open={actionModals?.activeSubscriptionModal}
        onClose={() => handleActionModal("activeSubscriptionModal", false)}
        title="Active Subscription"
        primaryAction={{
          content: "Yes",
          loading: btnLoading["activeSubscriptionModal"],
          onAction: () => handleActiveSubscription("activeSubscriptionModal"),
        }}
        secondaryActions={[
          {
            content: "Cancel",
            onAction: () => handleActionModal("activeSubscriptionModal", false),
          },
        ]}
      >
        <Modal.Section>Are you sure you want to activate this Subscription?</Modal.Section>
      </Modal>

      <Modal
        size="small"
        open={actionModals?.pauseSubscriptionModal}
        onClose={() => handleActionModal("pauseSubscriptionModal", false)}
        title="Paused Subscription"
        primaryAction={{
          content: "Yes",
          loading: btnLoading["pauseSubscriptionModal"],
          onAction: () => handlePauseSubscription("pauseSubscriptionModal"),
        }}
        secondaryActions={[
          {
            content: "Cancel",
            onAction: () => handleActionModal("pauseSubscriptionModal", false),
          },
        ]}
      >
        <Modal.Section>Are you sure you want to paused this Subscription?</Modal.Section>
      </Modal>

      <Modal
        open={actionModals?.editLineItemPropertiesModal}
        onClose={() => handleActionModal("editLineItemPropertiesModal", false)}
        title="Edit line item properties"
        primaryAction={{
          content: "Save",
          loading: btnLoading["editLineItemPropertiesModal"],
          onAction: () => handleEditLineItemProperties("editLineItemPropertiesModal"),
        }}
        secondaryActions={[
          {
            content: "Cancel",
            onAction: () => handleActionModal("editLineItemPropertiesModal", false),
          },
        ]}
      >
        <Modal.Section>
          <BlockStack gap={"400"}>
            <Text as="span">
              Line item properties are used to record customized information about specific items within an order. Line
              item properties entered here will be included on orders generated from this subscription.
            </Text>
            {lineItemProperties?.length
              ? lineItemProperties?.map((property) => {
                  return (
                    <InlineGrid alignItems="center" columns={"1fr auto"} gap={"300"} key={property.id}>
                      <FormLayout>
                        <FormLayout.Group condensed>
                          <TextField
                            labelHidden
                            value={property.key}
                            onChange={handlePropertyChange(property.id, "key")}
                            autoComplete="off"
                          />
                          <TextField
                            labelHidden
                            value={property.value}
                            onChange={handlePropertyChange(property.id, "value")}
                            autoComplete="off"
                          />
                        </FormLayout.Group>
                      </FormLayout>
                      <Button
                        size="medium"
                        textAlign="center"
                        icon={DeleteMajor}
                        onClick={() => handleRemoveProperty(property.id)}
                      ></Button>
                    </InlineGrid>
                  );
                })
              : ""}

            <InlineStack align="start">
              <Button icon={PlusMinor} onClick={handleAddProperty}>
                Add property
              </Button>
            </InlineStack>
          </BlockStack>
        </Modal.Section>
      </Modal>

      <Modal
        size="small"
        open={actionModals?.skipOrderModal}
        onClose={() => handleActionModal("skipOrderModal", false)}
        title="Skip order"
        primaryAction={{
          content: "Skip",
          loading: btnLoading["skipOrderModal"],
          onAction: () => handleSkipOrder("skipOrderModal"),
        }}
        secondaryActions={[
          {
            content: "Cancel",
            onAction: () => handleActionModal("skipOrderModal", false),
          },
        ]}
      >
        <Modal.Section>Are you sure you want to skip this Shopify order?</Modal.Section>
      </Modal>

      <Modal
        open={actionModals?.orderAttributesModal}
        onClose={() => handleActionModal("orderAttributesModal", false)}
        title="Order attributes"
        primaryAction={{
          content: "Save",
          loading: btnLoading["orderAttributesModal"],
          onAction: () => handleOrderAttributes("orderAttributesModal"),
        }}
        secondaryActions={[
          {
            content: "Cancel",
            onAction: () => handleActionModal("orderAttributesModal", false),
          },
        ]}
      >
        <Modal.Section>
          <BlockStack gap={"400"}>
            {orderAttributes?.length
              ? orderAttributes?.map((attribute) => {
                  return (
                    <InlineGrid alignItems="center" columns={"1fr auto"} gap={"300"} key={attribute.id}>
                      <FormLayout>
                        <FormLayout.Group condensed>
                          <TextField
                            labelHidden
                            value={attribute.key}
                            onChange={handleAttributeChange(attribute.id, "key")}
                            autoComplete="off"
                            placeholder="Name"
                          />
                          <TextField
                            labelHidden
                            value={attribute.value}
                            onChange={handleAttributeChange(attribute.id, "value")}
                            autoComplete="off"
                            placeholder="Value"
                          />
                        </FormLayout.Group>
                      </FormLayout>
                      <Button
                        size="medium"
                        textAlign="center"
                        icon={DeleteMajor}
                        onClick={() => handleRemoveAttribute(attribute.id)}
                      />
                    </InlineGrid>
                  );
                })
              : ""}

            <InlineStack align="start">
              <Button icon={PlusMinor} onClick={handleAddAttribute}>
                Add order attributes
              </Button>
            </InlineStack>
          </BlockStack>
        </Modal.Section>
      </Modal>

      <Modal
        open={actionModals?.orderNoteModal}
        onClose={() => handleActionModal("orderNoteModal", false)}
        title="Order note"
        primaryAction={{
          content: "Save",
          loading: btnLoading["orderNoteModal"],
          onAction: () => handleOrderNote("orderNoteModal"),
        }}
        secondaryActions={[
          {
            content: "Cancel",
            onAction: () => handleActionModal("orderNoteModal", false),
          },
        ]}
      >
        <Modal.Section>
          <TextField
            multiline={3}
            value={actionData?.orderNote}
            onChange={(value) => handleChangeActionData("orderNote", value)}
          />
        </Modal.Section>
      </Modal>

      <Modal
        size="small"
        open={actionModals?.upcomingOrderRescheduleModal}
        onClose={() => handleActionModal("upcomingOrderRescheduleModal", false)}
        title="Reschedule"
        primaryAction={{
          content: "Reschedule",
          loading: btnLoading["upcomingOrderRescheduleModal"],
          onAction: () => handleUpcomingOrderReschedule("upcomingOrderRescheduleModal"),
        }}
        secondaryActions={[
          {
            content: "Cancel",
            onAction: () => handleActionModal("upcomingOrderRescheduleModal", false),
          },
        ]}
      >
        <Modal.Section>
          <DatePicking
            label="Select a new next order date"
            selectedDate={actionData?.upcomingOrderRescheduleDate}
            handleDateSelection={({ end: newSelectedDate }) =>
              handleChangeActionData("upcomingOrderRescheduleDate", newSelectedDate)
            }
            handleInputValueChange={(value) => handleChangeActionData("upcomingOrderRescheduleDate", value)}
          />
        </Modal.Section>
      </Modal>

      <Modal
        size="small"
        open={actionModals?.processOrderModal}
        onClose={() => handleActionModal("processOrderModal", false)}
        title="Process order"
        primaryAction={{
          content: "Process order",
          loading: btnLoading["processOrderModal"],
          onAction: () => handleProcessOrder("processOrderModal"),
        }}
        secondaryActions={[
          {
            content: "Cancel",
            onAction: () => handleActionModal("processOrderModal", false),
          },
        ]}
      >
        <Modal.Section>Are you sure you want to process this Shopify order?</Modal.Section>
      </Modal>

      {loading ? (
        <Skeleton />
      ) : (
        <Page
          title={customerDetails?.name}
          subtitle={
            <>
              {
                formatAddress(defaultAddress)
              }
              {
                // <BlockStack style={{justifyContent:'start'}}>
                //   <img style={{width:'10px'}} src={'/web/frontend/assets/userGuid.svg'} /> <Link url={'https://script-and-theory.gitbook.io/all-in-one-commerce-docs/subscription/customers/customer-details'}   removeUnderline={true} monochrome={'6d7175'}   external={'6d7175'} target={'_blank'}>User guide</Link>
                // </BlockStack>
              }
            </>
          }
          backAction={{url: '/subscription/customers'}}
        >
          <Layout>
            <Layout.Section>
              <BlockStack gap="400">
                <Card>
                  <BlockStack gap={"400"}>
                    <Text as="h3" variant="headingMd" fontWeight="medium">
                      Subscriptions
                    </Text>
                    <Card padding={0}>
                      {/* <Box paddingBlock={"400"} paddingInline={"200"}>
                    <InlineGrid gap={"200"} alignItems={"start"} columns={"auto 1fr auto"}>
                      <Box paddingBlock={"100"}>
                        <Icon source={LocationsMinor} />
                      </Box>
                      <BlockStack gap={"300"}>
                        <InlineStack blockAlign="baseline" gap={"200"}>
                          <Text as="h2" variant="headingMd">
                            {defaultAddress?.address1}{" "}
                          </Text>
                          <Text as="span" variant="bodySm">
                            {defaultAddress?.city}, {defaultAddress?.province} {defaultAddress?.zip},{" "}
                            {defaultAddress?.country_code}, {defaultAddress?.name}, {defaultAddress?.phone || ""}
                          </Text>
                        </InlineStack>
                      </BlockStack>
                      <Box>
                        <Tooltip content="Edit address">
                          <Button icon={EditMajor} size="medium" textAlign="center"></Button>
                        </Tooltip>
                      </Box>
                    </InlineGrid>
                    <InlineStack wrap={false} align="space-between" blockAlign="baseline">
                      <InlineStack wrap={false} align="start" gap={"200"}>
                        <Icon source={LocationsMinor} />
                        <BlockStack gap={"300"}>
                          <InlineStack blockAlign="baseline" gap={"200"}>
                            <Text as="h2" variant="headingMd">
                              {defaultAddress?.address1}{" "}
                            </Text>
                            <Text as="span" variant="bodySm">
                              {defaultAddress?.city}, {defaultAddress?.province} {defaultAddress?.zip},{" "}
                              {defaultAddress?.country_code}, {defaultAddress?.name}, {defaultAddress?.phone || ""}
                            </Text>
                          </InlineStack>
                        </BlockStack>
                      </InlineStack>
                      <Tooltip content="Edit address">
                        <Button icon={EditMajor} size="medium" textAlign="center"></Button>
                      </Tooltip>
                    </InlineStack>
                  </Box> */}
                      <IndexTable
                        resourceName={{ singular: "subscription", plural: "subscriptions" }}
                        itemCount={subscriptions?.length}
                        selectable={false}
                        headings={[
                          { title: "" },
                          { title: "Product" },
                          { title: "Next order" },
                          { title: "Frequency" },
                          { title: "Price" },
                          { title: "Status" },
                          { title: "Actions" },
                        ]}
                      >
                        {rowMarkup}
                      </IndexTable>
                    </Card>
                  </BlockStack>
                </Card>
                <CollapsibleSection title="Upcoming orders">
                  {subscriptionContracts?.length
                    ? subscriptionContracts?.map((subscription, index) => {
                        const subscriptionData = JSON.parse(subscription?.data);

                        // Process discounts and return the calculated values
                        const processedDiscounts = (() => {
                          // Early return if no contract lines exist
                          if (!subscriptionData?.lines?.nodes) return {};

                          // Create a new object to store processed discounts
                          const updatedDiscounts = {};

                          // Track processed line IDs to prevent duplicate processing
                          const processedLineIds = new Set();

                          // Iterate through each line item in the contract
                          subscriptionData.lines.nodes.forEach((item) => {
                            // Skip if this line has already been processed
                            if (processedLineIds.has(item.id)) return;

                            // Check if the item has discount allocations
                            item?.discountAllocations?.forEach((allocation) => {
                              const discountId = allocation.discount.id;
                              const discountAmount = parseFloat(allocation.amount.amount);

                              // Add the discount amount
                              updatedDiscounts[discountId] = (updatedDiscounts[discountId] || 0) + discountAmount;
                            });

                            // Mark this line as processed
                            processedLineIds.add(item.id);
                          });

                          // Return the updated discounts
                          return updatedDiscounts;
                        })();

                        return (
                          <CollapsibleChiledSection
                            index={index}
                            subscription={subscription}
                            handleActionModal={handleActionModal}
                            setContractData={setContractData}
                            setContractDetails={setContractDetails}
                            setActionData={setActionData}
                            setOrderAttributes={setOrderAttributes}
                          >
                            <Box padding={"400"}>
                              <Box
                                borderColor="border-secondary"
                                borderStyle="solid"
                                borderRadius="200"
                                borderWidth="025"
                              >
                                <ul className="m-0 p-0 overflow-auto">
                                  {subscriptionData?.lines?.nodes?.map((item, index) => {
                                    return (
                                      <React.Fragment key={index}>
                                        <Box padding={"300"}>
                                          <BlockStack gap={"300"}>
                                            <BlockStack>
                                              <InlineStack gap={"300"}>
                                                <BlockStack>
                                                  {item?.variantImage?.src ? (
                                                    <Thumbnail source={item?.variantImage?.src} size="small" />
                                                  ) : (
                                                    <SkeletonThumbnail size="small" />
                                                  )}
                                                </BlockStack>
                                                <div className="flex-grow flex-shrink basis-0">
                                                  <div
                                                    className="grid gap-x-3 gap-y-1"
                                                    style={{
                                                      gridTemplateColumns:
                                                        "minmax(6.25rem, 6fr) minmax(5.625rem, auto) ",
                                                      gridTemplateAreas: '"col-2 col-3"',
                                                    }}
                                                  >
                                                    <div style={{ gridArea: "col-2", alignSelf: "start" }}>
                                                      <BlockStack>
                                                        <Text as="h3" variant="bodyMd" fontWeight="medium">
                                                          <Link removeUnderline monochrome>
                                                            {item?.title}
                                                          </Link>
                                                        </Text>
                                                        {item?.variant_title && (
                                                          <Box printHidden overflowX="hidden">
                                                            <Tag>{item?.variant_title}</Tag>
                                                          </Box>
                                                        )}
                                                        {item?.sku && (
                                                          <Text as="span" variant="bodySm" tone="subdued">
                                                            SKU: {item?.sku}
                                                          </Text>
                                                        )}
                                                      </BlockStack>
                                                    </div>
                                                    <div
                                                      style={{
                                                        gridArea: "col-3",
                                                        wordBreak: "break-word",
                                                        overflowWrap: "break-word",
                                                        whiteSpace: "nowrap",
                                                        textAlign: "right",
                                                      }}
                                                    >
                                                      <div
                                                        className="flex items-center justify-end"
                                                        style={{
                                                          wordSpacing: "8px",
                                                        }}
                                                      >
                                                        {window.SHOPCURRENCY || '$'}{Number(item?.currentPrice?.amount).toFixed(2)} ×{" "}
                                                        {item?.quantity}
                                                      </div>
                                                    </div>
                                                  </div>
                                                </div>
                                              </InlineStack>
                                            </BlockStack>
                                          </BlockStack>
                                        </Box>
                                        {index !== subscriptionData?.lines?.nodes?.length - 1 && <Divider />}
                                      </React.Fragment>
                                    );
                                  })}
                                </ul>
                                <Divider />
                                <Box padding={"300"}>
                                  <BlockStack gap={"200"}>
                                    <BlockStack gap={"200"}>
                                      <InlineGrid
                                        columns={{ xs: "repeat(1, minmax(0, 1fr))", sm: "140px auto" }}
                                        gap={"200"}
                                      >
                                        <InlineStack blockAlign="baseline" wrap={false} gap={"200"}>
                                          <Text as="span" variant="bodyMd" fontWeight="regular">
                                            Subtotal
                                          </Text>
                                        </InlineStack>
                                        <InlineStack align="space-between" blockAlign="center" wrap={false} gap={"200"}>
                                          <Text as="span" variant="bodyMd" fontWeight="regular">
                                            {subscriptionData?.lines?.nodes.reduce(
                                              (total, node) => total + node.quantity,
                                              0,
                                            ) > 0
                                              ? `${subscriptionData?.lines?.nodes.reduce(
                                                  (total, node) => total + node.quantity,
                                                  0,
                                                )} items`
                                              : subscriptionData?.lines?.nodes.reduce(
                                                  (total, node) => total + node.quantity,
                                                  0,
                                                ) > 0 &&
                                                subscriptionData?.lines?.nodes.reduce(
                                                  (total, node) => total + node.quantity,
                                                  0,
                                                ) === 1
                                              ? `${subscriptionData?.lines?.nodes.reduce(
                                                  (total, node) => total + node.quantity,
                                                  0,
                                                )} item`
                                              : ""}
                                          </Text>
                                          <Text as="span" variant="bodyMd" fontWeight="regular">
                                            {window.SHOPCURRENCY || '$'}
                                            {subscriptionData?.lines?.nodes
                                              .reduce(
                                                (total, node) =>
                                                  total + node.quantity * parseFloat(node.currentPrice.amount),
                                                0,
                                              )
                                              .toFixed(2)}
                                          </Text>
                                        </InlineStack>
                                      </InlineGrid>
                                      {subscriptionData?.discounts?.nodes?.length &&
                                      subscriptionData?.discounts?.nodes.filter((discount) => {
                                        return (
                                          discount?.recurringCycleLimit === null ||
                                          Number(discount?.recurringCycleLimit) > Number(discount?.usageCount)
                                        );
                                      })?.length ? (
                                        <InlineGrid
                                          columns={{ xs: "repeat(1, minmax(0, 1fr))", sm: "140px auto" }}
                                          gap={"200"}
                                        >
                                          <InlineStack blockAlign="baseline" wrap={false} gap={"200"}>
                                            <Text as="span" variant="bodyMd" fontWeight="regular">
                                              Discount
                                            </Text>
                                          </InlineStack>
                                          <div>
                                            <BlockStack gap={"200"}>
                                              {subscriptionData?.discounts?.nodes?.length &&
                                                subscriptionData?.discounts?.nodes
                                                  .filter((discount) => {
                                                    return (
                                                      discount?.recurringCycleLimit === null ||
                                                      Number(discount?.recurringCycleLimit) >
                                                        Number(discount?.usageCount)
                                                    );
                                                  })
                                                  .map((discount, index) => {
                                                    const subTotal = subscriptionData?.lines?.nodes
                                                      .reduce(
                                                        (total, node) =>
                                                          total + node.quantity * parseFloat(node.currentPrice.amount),
                                                        0,
                                                      )
                                                      .toFixed(2);
                                                    return (
                                                      <BlockStack gap={"200"} key={index}>
                                                        <InlineGrid columns={{ xs: "1fr auto" }} gap={"200"}>
                                                          <InlineStack blockAlign="baseline" wrap={false} gap={"200"}>
                                                            <Text as="span" variant="bodyMd" fontWeight="regular">
                                                              {discount?.title}
                                                            </Text>
                                                          </InlineStack>
                                                          <InlineStack
                                                            align="space-between"
                                                            blockAlign="center"
                                                            wrap={false}
                                                            gap={"200"}
                                                          >
                                                            <Text
                                                              as="span"
                                                              variant="bodyMd"
                                                              fontWeight="regular"
                                                            ></Text>
                                                            {discount?.value?.amount && (
                                                              <Text as="span" variant="bodyMd" fontWeight="regular">
                                                                -{window.SHOPCURRENCY || '$'}{Number(discount?.value?.amount?.amount).toFixed(2)}
                                                              </Text>
                                                            )}
                                                            {discount?.value?.percentage && (
                                                              <Text as="span" variant="bodyMd" fontWeight="regular">
                                                                {discount?.targetType === "SHIPPING_LINE"
                                                                  ? `-${window.SHOPCURRENCY || '$'}${(
                                                                      (parseFloat(
                                                                        subscriptionData?.deliveryPrice?.amount,
                                                                      ) *
                                                                        discount?.value?.percentage) /
                                                                      100
                                                                    ).toFixed(2)}`
                                                                  : `-${window.SHOPCURRENCY || '$'}${(
                                                                      (parseFloat(subTotal) *
                                                                        discount?.value?.percentage) /
                                                                      100
                                                                    ).toFixed(2)}`}
                                                              </Text>
                                                            )}
                                                          </InlineStack>
                                                        </InlineGrid>
                                                      </BlockStack>
                                                    );
                                                  })}
                                            </BlockStack>
                                          </div>
                                        </InlineGrid>
                                      ) : (
                                        ""
                                      )}

                                      <InlineGrid
                                        columns={{ xs: "repeat(1, minmax(0, 1fr))", sm: "140px auto" }}
                                        gap={"200"}
                                      >
                                        <InlineStack blockAlign="baseline" wrap={false} gap={"200"}>
                                          <Text as="span" variant="bodyMd" fontWeight="regular">
                                            Shipping
                                          </Text>
                                        </InlineStack>
                                        <InlineStack align="space-between" blockAlign="center" wrap={false} gap={"200"}>
                                          <Text as="span" variant="bodyMd" fontWeight="regular">
                                            {subscriptionData?.deliveryMethod?.shippingOption?.title}
                                          </Text>
                                          <Text as="span" variant="bodyMd" fontWeight="regular">
                                            {window.SHOPCURRENCY || '$'}{Number(subscriptionData?.deliveryPrice?.amount)?.toFixed(2)}
                                          </Text>
                                        </InlineStack>
                                      </InlineGrid>
                                    </BlockStack>
                                    <BlockStack gap={"200"}>
                                      <InlineGrid columns={{ xs: "1fr auto" }} gap={"200"}>
                                        <InlineStack blockAlign="baseline" gap={"200"} wrap={false}>
                                          <Text as="span" variant="bodyMd" fontWeight="semibold">
                                            Total
                                          </Text>
                                        </InlineStack>
                                        <InlineStack align="space-between" blockAlign="center" gap={"200"} wrap={false}>
                                          <Text as="span" variant="bodyMd" fontWeight="semibold">
                                            {window.SHOPCURRENCY || '$'}
                                            {subscriptionData?.discounts?.nodes?.length &&
                                            subscriptionData?.discounts?.nodes.find(
                                              (discount) =>
                                                discount?.recurringCycleLimit === null ||
                                                Number(discount?.recurringCycleLimit) > Number(discount?.usageCount),
                                            )
                                              ? (
                                                  subscriptionData?.lines?.nodes.reduce(
                                                    (subtotal, node) =>
                                                      subtotal + node.quantity * parseFloat(node.currentPrice.amount),
                                                    0,
                                                  ) -
                                                  Object.values(processedDiscounts).reduce((total, discount) => {
                                                    return total + parseFloat(discount);
                                                  }, 0) +
                                                  parseFloat(subscriptionData?.deliveryPrice?.amount) -
                                                  (parseFloat(subscriptionData?.deliveryPrice?.amount) *
                                                    subscriptionData?.discounts?.nodes?.find(
                                                      (discount) => discount?.targetType === "SHIPPING_LINE",
                                                    )?.value?.percentage) /
                                                    100
                                                ).toFixed(2)
                                              : (
                                                  subscriptionData?.lines?.nodes.reduce(
                                                    (subtotal, node) =>
                                                      subtotal + node.quantity * parseFloat(node.currentPrice.amount),
                                                    0,
                                                  ) -
                                                  Object.values(processedDiscounts).reduce((total, discount) => {
                                                    return total + parseFloat(discount);
                                                  }, 0) +
                                                  parseFloat(subscriptionData?.deliveryPrice?.amount)
                                                ).toFixed(2)}
                                          </Text>
                                        </InlineStack>
                                      </InlineGrid>
                                    </BlockStack>
                                  </BlockStack>
                                </Box>
                              </Box>
                            </Box>
                          </CollapsibleChiledSection>
                        );
                    })
                    : <Box padding={'400'}>
                      <Text as={'span'}>No upcoming orders</Text>
                    </Box>}
                </CollapsibleSection>

                <CollapsibleSection title="Recent orders">
                  {customerDetails?.orders?.length
                    ?
                    customerDetails?.orders?.map((order, index) => {
                      return (
                        <CollapsibleRecentOrders
                          key={index}
                          order={order}
                          setRecentOrderDetails={setRecentOrderDetails}
                          setRecentOrderLoading={setRecentOrderLoading}
                          shop={shop || window.CURRENTSHOP}
                        >
                          {recentOrderLoading[order?.shopify_order_id] ? (
                            <Box padding={'400'}>
                              <Box
                                borderColor="border-secondary"
                                borderStyle="solid"
                                borderRadius="200"
                                borderWidth="025"
                              >
                                <Box padding={'400'}>
                                  <BlockStack gap={'400'}>
                                    <SkeletonDisplayText maxWidth="100%"/>
                                    <SkeletonDisplayText maxWidth="100%"/>
                                    <SkeletonDisplayText maxWidth="100%"/>
                                  </BlockStack>
                                </Box>
                                <Divider/>
                                <Box padding={'300'}>
                                  <BlockStack gap={'200'}>
                                    <BlockStack gap={'200'}>
                                      <SkeletonBodyText lines={1}/>
                                      <SkeletonBodyText lines={1}/>
                                      <SkeletonBodyText lines={1}/>
                                      <SkeletonBodyText lines={1}/>
                                    </BlockStack>
                                  </BlockStack>
                                </Box>
                              </Box>
                            </Box>
                          ) : (
                            <Box padding={'400'}>
                              <Box
                                borderColor="border-secondary"
                                borderStyle="solid"
                                borderRadius="200"
                                borderWidth="025"
                              >
                                <ul className="m-0 p-0 overflow-auto">
                                  {recentOrderDetails?.line_items?.map((item, index) => {
                                    return (
                                      <React.Fragment key={index}>
                                        <Box padding={'300'}>
                                          <BlockStack gap={'300'}>
                                            <BlockStack>
                                              <InlineStack gap={'300'}>
                                                <BlockStack>
                                                  {item?.image ? (
                                                    <Thumbnail source={item?.image} size="small"/>
                                                  ) : (
                                                    <SkeletonThumbnail size="small"/>
                                                  )}
                                                </BlockStack>
                                                <div className="flex-grow flex-shrink basis-0">
                                                  <div
                                                    className="grid gap-x-3 gap-y-1"
                                                    style={{
                                                      gridTemplateColumns:
                                                        'minmax(6.25rem, 6fr) minmax(5.625rem, auto) minmax(5rem, auto)',
                                                      gridTemplateAreas: '"col-2 col-3 col-4"',
                                                    }}
                                                  >
                                                    <div style={{ gridArea: 'col-2', alignSelf: 'start' }}>
                                                      <BlockStack>
                                                        <Text as="h3" variant="bodyMd" fontWeight="medium">
                                                          <Link removeUnderline monochrome>
                                                            {item?.title}
                                                          </Link>
                                                        </Text>
                                                        {item?.variant_title && (
                                                          <Box printHidden overflowX="hidden">
                                                            <Tag>{item?.variant_title}</Tag>
                                                          </Box>
                                                        )}
                                                        {item?.sku && (
                                                          <Text as="span" variant="bodySm" tone="subdued">
                                                            SKU: {item?.sku}
                                                          </Text>
                                                        )}
                                                      </BlockStack>
                                                    </div>
                                                    <div
                                                      style={{
                                                        gridArea: 'col-3',
                                                        wordBreak: 'break-word',
                                                        overflowWrap: 'break-word',
                                                        whiteSpace: 'nowrap',
                                                        textAlign: 'right',
                                                      }}
                                                    >
                                                      <div
                                                        className="flex items-center"
                                                        style={{
                                                          wordSpacing: '8px',
                                                        }}
                                                      >
                                                        {item?.totalDiscount && (
                                                          <span
                                                            style={{
                                                              textDecoration: 'line-through',
                                                              paddingRight: '8px',
                                                              color: '#616161',
                                                            }}
                                                          >
                                                          {window.SHOPCURRENCY || '$'}{item?.originalUnitPrice?.toFixed(2)}
                                                        </span>
                                                        )}
                                                        {window.SHOPCURRENCY || '$'}{item?.discountedUnitPrice?.toFixed(2)} × {item?.quantity}
                                                      </div>
                                                    </div>
                                                    <div
                                                      style={{
                                                        gridArea: 'col-4',
                                                        wordBreak: 'break-word',
                                                        overflowWrap: 'break-word',
                                                        whiteSpace: 'nowrap',
                                                        textAlign: 'right',
                                                      }}
                                                    >
                                                      {window.SHOPCURRENCY || '$'}{item?.discountedTotal?.toFixed(2)}
                                                    </div>
                                                  </div>
                                                  <Box>
                                                    <BlockStack gap={'100'}>
                                                      <Box paddingBlockStart={'100'}>
                                                        {item?.totalDiscount && (
                                                          <Box role="presentation">
                                                            <InlineStack gap={'050'} blockAlign="center" wrap={false}>
                                                              <Box>
                                                                <Icon source={ProductsMajor} tone="subdued"/>
                                                              </Box>
                                                              <Text as="span" variant="bodyMd" tone="subdued">
                                                                DISCOUNT (-{window.SHOPCURRENCY || '$'}{item?.totalDiscount?.toFixed(2)})
                                                              </Text>
                                                            </InlineStack>
                                                          </Box>
                                                        )}
                                                      </Box>
                                                    </BlockStack>
                                                  </Box>
                                                </div>
                                              </InlineStack>
                                            </BlockStack>
                                          </BlockStack>
                                        </Box>
                                        {index !== recentOrderDetails?.line_items?.length - 1 && <Divider/>}
                                      </React.Fragment>
                                    )
                                  })}
                                </ul>
                                <Divider/>
                                <Box padding={'300'}>
                                  <BlockStack gap={'200'}>
                                    <BlockStack gap={'200'}>
                                      <InlineGrid
                                        columns={{ xs: 'repeat(1, minmax(0, 1fr))', sm: '140px auto' }}
                                        gap={'200'}
                                      >
                                        <InlineStack blockAlign="baseline" wrap={false} gap={'200'}>
                                          <Text as="span" variant="bodyMd" fontWeight="regular">
                                            Subtotal
                                          </Text>
                                        </InlineStack>
                                        <InlineStack align="space-between" blockAlign="center" wrap={false} gap={'200'}>
                                          <Text as="span" variant="bodyMd" fontWeight="regular">
                                            {recentOrderDetails?.subtotalLineItemsQuantity > 0
                                              ? `${recentOrderDetails?.subtotalLineItemsQuantity} items`
                                              : recentOrderDetails?.subtotalLineItemsQuantity > 0 &&
                                              recentOrderDetails?.subtotalLineItemsQuantity === 1
                                                ? `${recentOrderDetails?.subtotalLineItemsQuantity} item`
                                                : ''}
                                          </Text>
                                          <Text as="span" variant="bodyMd" fontWeight="regular">
                                            {window.SHOPCURRENCY || '$'}
                                            {recentOrderDetails?.line_items
                                              ?.reduce((total, item) => {
                                                return total + parseFloat(item.discountedTotal)
                                              }, 0)
                                              ?.toFixed(2)}
                                          </Text>
                                        </InlineStack>
                                      </InlineGrid>
                                      {recentOrderDetails && JSON.parse(recentOrderDetails?.shipping_lines)?.length && (
                                        <InlineGrid
                                          columns={{ xs: 'repeat(1, minmax(0, 1fr))', sm: '140px auto' }}
                                          gap={'200'}
                                        >
                                          <InlineStack blockAlign="baseline" wrap={false} gap={'200'}>
                                            <Text as="span" variant="bodyMd" fontWeight="regular">
                                              Shipping
                                            </Text>
                                          </InlineStack>
                                          <BlockStack gap={'200'}>
                                            {recentOrderDetails &&
                                              JSON.parse(recentOrderDetails?.shipping_lines)?.map((line, index) => {
                                                return (
                                                  <BlockStack gap={'200'} key={index}>
                                                    <InlineGrid columns="1fr auto" gap={'200'}>
                                                      <InlineStack blockAlign="baseline" wrap={false} gap={'200'}>
                                                        <Text as="span" variant="bodyMd" fontWeight="regular">
                                                          {line?.title}
                                                        </Text>
                                                      </InlineStack>
                                                      <InlineStack
                                                        align="space-between"
                                                        blockAlign="center"
                                                        wrap={false}
                                                        gap={'200'}
                                                      >
                                                        <Text as="span" variant="bodyMd" fontWeight="regular">
                                                          {window.SHOPCURRENCY || '$'}{line?.price}
                                                        </Text>
                                                      </InlineStack>
                                                    </InlineGrid>
                                                  </BlockStack>
                                                )
                                              })}
                                          </BlockStack>
                                        </InlineGrid>
                                      )}
                                      {recentOrderDetails?.cartDiscountAmount &&
                                        recentOrderDetails?.cartDiscountAmount > 0 && (
                                          <InlineGrid columns={{ xs: '1fr auto' }} gap={'200'}>
                                            <InlineStack blockAlign="baseline" wrap={false} gap={'200'}>
                                              <Text as="span" variant="bodyMd" fontWeight="regular">
                                                Discounts
                                              </Text>
                                            </InlineStack>
                                            <InlineStack
                                              align="space-between"
                                              blockAlign="center"
                                              wrap={false}
                                              gap={'200'}
                                            >
                                              <Text as="span" variant="bodyMd" fontWeight="regular">
                                                -{window.SHOPCURRENCY || '$'}{recentOrderDetails?.cartDiscountAmount?.toFixed(2)}
                                              </Text>
                                            </InlineStack>
                                          </InlineGrid>
                                        )}
                                    </BlockStack>
                                    <BlockStack gap={'200'}>
                                      <InlineGrid columns={{ xs: '1fr auto' }} gap={'200'}>
                                        <InlineStack blockAlign="baseline" gap={'200'} wrap={false}>
                                          <Text as="span" variant="bodyMd" fontWeight="semibold">
                                            Total
                                          </Text>
                                        </InlineStack>
                                        <InlineStack align="space-between" blockAlign="center" gap={'200'} wrap={false}>
                                          <Text as="span" variant="bodyMd" fontWeight="semibold">
                                            {window.SHOPCURRENCY || '$'}{recentOrderDetails?.total_price?.toFixed(2)}
                                          </Text>
                                        </InlineStack>
                                      </InlineGrid>
                                    </BlockStack>
                                  </BlockStack>
                                </Box>
                              </Box>
                            </Box>
                          )}
                        </CollapsibleRecentOrders>
                      )
                    })
                    : <Box padding={'400'}>
                      <Text as={'span'}>No recent orders</Text>
                    </Box>}

                </CollapsibleSection>
              </BlockStack>
            </Layout.Section>
            <Layout.Section variant="oneThird">
              <BlockStack gap={{ xs: "400", md: "200" }}>
                <Card>
                  <BlockStack gap={"200"}>
                    <Text as="h2" variant="headingMd">
                      Customer overview
                    </Text>
                    <BlockStack gap={"100"}>
                      <Text as="span" variant="bodyMd">
                        {customerDetails?.name}
                      </Text>
                      <InlineStack>
                        <Text as="span" variant="bodyMd">
                          {customerDetails?.email}
                        </Text>
                      </InlineStack>
                      <InlineStack>
                        <Text as="span" variant="bodyMd">
                          {customerDetails?.phone}
                        </Text>
                      </InlineStack>
                    </BlockStack>
                    <BlockStack gap={"200"}>
                      <Text as="h3" variant="headingSm">
                        Additional info
                      </Text>
                      <BlockStack>
                        <Box>
                          <InlineStack align="space-between" blockAlign="start">
                            <Text>
                              {defaultAddress?.first_name || defaultAddress?.last_name ? (
                                <>
                                  {defaultAddress?.first_name} {defaultAddress?.last_name}
                                  <br />
                                </>
                              ) : (
                                ""
                              )}
                              {defaultAddress?.company ? (
                                <>
                                  {defaultAddress?.company}
                                  <br />
                                </>
                              ) : (
                                ""
                              )}
                              {defaultAddress?.address1 ? (
                                <>
                                  {defaultAddress?.address1}
                                  <br />
                                </>
                              ) : (
                                ""
                              )}
                              {defaultAddress?.address2 ? (
                                <>
                                  {defaultAddress?.address2}
                                  <br />
                                </>
                              ) : (
                                ""
                              )}
                              {defaultAddress?.city || defaultAddress?.province_code || defaultAddress?.zip ? (
                                <>
                                  {defaultAddress?.city} {defaultAddress?.province_code} {defaultAddress?.zip}
                                  <br />
                                </>
                              ) : (
                                ""
                              )}
                              {defaultAddress?.phone ? <>{defaultAddress?.phone}</> : ""}
                            </Text>
                          </InlineStack>
                        </Box>
                      </BlockStack>
                    </BlockStack>
                  </BlockStack>
                </Card>
                <Card>
                  <BlockStack gap={"200"}>
                    <Text as="h2" variant="headingMd">
                      Payment methods
                    </Text>
                    {
                      paymentMethods?.length > 0 ? paymentMethods?.map((paymentMethod, index) => {
                        return (
                          <>
                            <BlockStack gap={"100"}>
                              <Text as="span" variant="bodyMd">
                                {paymentMethod?.instrument?.name} {paymentMethod?.instrument?.maskedNumber}
                              </Text>
                              <InlineStack>
                                <Text as="span" variant="bodyMd">
                                  Expires {paymentMethod?.instrument?.expiryMonth}/{paymentMethod?.instrument?.expiryYear}
                                </Text>
                              </InlineStack>
                            </BlockStack>
                          </>
                        );
                      }) : <Box padding={'100'}>
                        <Text as={'span'}>No payment methods</Text>
                      </Box>
                    }
                  </BlockStack>
                </Card>
              </BlockStack>
            </Layout.Section>
            <Layout.Section></Layout.Section>
          </Layout>
          {toastErrorMsg}
          {toastSuccessMsg}
          <FooterHelp>
            {/*<BlockStack style={{justifyContent:'start'}}>*/}
            {/*  <img style={{width:'10px'}} src={'/web/frontend/assets/userGuid.svg'} /> <Link url={'https://script-and-theory.gitbook.io/all-in-one-commerce-docs/subscription/customers/customer-details'}   removeUnderline={true} monochrome={'6d7175'}   external={'6d7175'} target={'_blank'}>User guide</Link>*/}
            {/*</BlockStack>*/}
          </FooterHelp>
        </Page>

      )}
    </>
  );
}
