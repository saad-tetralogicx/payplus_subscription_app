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
  FooterHelp,
  FormLayout,
  Icon,
  IndexTable,
  InlineGrid,
  InlineStack,
  Layout,
  Link,
  Modal,
  Page,
  Popover,
  Scrollable,
  Select,
  SkeletonBodyText,
  SkeletonDisplayText,
  SkeletonPage,
  SkeletonThumbnail,
  Spinner,
  Tag,
  Text,
  TextField,
  Thumbnail,
  Toast,
  useIndexResourceState,
} from '@shopify/polaris'
import React, { useCallback, useContext, useEffect, useMemo, useState } from 'react'
import BreadCrumbs from '../../../components/BreadCrumbs'
import { useLocation } from 'react-router-dom'
import { useAppBridge } from '@shopify/app-bridge-react'
import { AppContext } from '../../../components'
import { getSessionToken } from '@shopify/app-bridge-utils'
import axios from 'axios'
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
import dateFormat from 'dateformat'
import countryData from './countries_states.json'
import DatePicking from '../../../components/DatePicking'

function getCurrentDateFormatted (value) {
  const currentDate = value
  const year = currentDate.getFullYear()
  const month = (currentDate.getMonth() + 1).toString().padStart(2, '0') // Adding 1 because getMonth returns zero-based month index
  const day = currentDate.getDate().toString().padStart(2, '0')
  return `${year}-${month}-${day}`
}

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

const CollapsibleChiledSection = ({
  contractData,
  contractDetails,
  handleActionModal,
  setActionData,
  setOrderAttributes,
  children,
}) => {
  const [isOpen, setIsOpen] = useState(true);
  const [popoverActive, setPopoverActive] = useState({});

  const togglePopoverActive = (id) => {
    setPopoverActive((prevState) => ({
      ...prevState,
      [id]: !prevState[id],
    }));
  };

  return (
    <>
      <div className="cursor-pointer">
        <Box paddingBlock="400" paddingInline="200" borderBlockStartWidth="0" borderColor="border">
          <InlineStack blockAlign="center" gap="100">
            <div onClick={() => setIsOpen(!isOpen)}>
              <Icon source={isOpen ? ChevronDownMinor : ChevronRightMinor} />
            </div>
            <div className="flex-grow flex-shrink basis-0 gap-[32px] flex flex-nowrap items-center">
              <div
                className="flex-grow flex-shrink basis-0"
                aria-expanded={isOpen}
                aria-controls={`collapsible-${contractDetails?.shopify_contract_id?.split("/").pop()}`}
                onClick={() => setIsOpen(!isOpen)}
              >
                <InlineGrid columns="1fr auto auto" gap="800" alignItems="center">
                  <Text as="span" variant="bodyMd">
                    {dateFormat(contractDetails?.nextBillingDate, "mediumDate")}
                  </Text>
                  <Text as="span" variant="bodyMd">
                    {/*$89.48*/}
                  </Text>
                  <Badge tone="warning" progress="incomplete">
                    Draft
                  </Badge>
                </InlineGrid>
              </div>
              <Popover
                active={popoverActive[contractDetails?.shopify_contract_id?.split("/").pop()]}
                activator={
                  <Button
                    onClick={() => togglePopoverActive(contractDetails?.shopify_contract_id?.split("/").pop())}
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
                        handleActionModal("skipOrderModal", true);
                      },
                    },
                    {
                      content: "Order attributes",
                      icon: NoteMajor,
                      onAction: () => {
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
                        handleActionModal("orderNoteModal", true);
                      },
                    },
                    {
                      content: "Reschedule",
                      icon: CalendarMajor,
                      onAction: () => {
                        const currentDate = new Date(contractData?.nextBillingDate);
                        const year = currentDate.getFullYear();
                        const month = String(currentDate.getMonth() + 1).padStart(2, "0");
                        const day = String(currentDate.getDate()).padStart(2, "0");
                        setActionData((prevFieldObject) => ({
                          ...prevFieldObject,
                          ["upcomingOrderRescheduleDate"]: `${year}-${month}-${day}`,
                        }));
                        handleActionModal("upcomingOrderRescheduleModal", true);
                      },
                    },
                    {
                      content: "Process order",
                      icon: OrdersFilledMinor,
                      onAction: () => {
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
        id={`collapsible-${contractDetails?.shopify_contract_id?.split("/").pop()}`}
        transition={{ duration: "200ms", timingFunction: "ease-in-out" }}
        expandOnPrint
      >
        {children}
      </Collapsible>
    </>
  );
};

const CollapsibleRecentOrders = ({
  contractDetails,
  key,
  order,
  fetchRecentOrderDetails,
  setRecentOrderLoading,
  shop,
  children,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <div className="cursor-pointer" key={key}>
        <Box paddingBlock="400" paddingInline="200" borderBlockStartWidth="0" borderColor="border">
          <InlineStack blockAlign="center" gap="100">
            <div
              onClick={() => {
                setIsOpen(!isOpen);
                if (!isOpen) {
                  setRecentOrderLoading((prev) => ({
                    ...prev,
                    [order?.id]: !prev[order?.id],
                  }));
                  fetchRecentOrderDetails(order?.id?.split("/").pop());
                }
              }}
            >
              <Icon source={isOpen ? ChevronDownMinor : ChevronRightMinor} />
            </div>
            <div className="flex-grow flex-shrink basis-0 gap-[32px] flex flex-nowrap items-center">
              <div
                className="flex-grow flex-shrink basis-0"
                aria-expanded={isOpen}
                aria-controls={`collapsible-${contractDetails?.shopify_contract_id?.split("/").pop()}`}
                onClick={() => {
                  setIsOpen(!isOpen);
                  if (!isOpen) {
                    setRecentOrderLoading((prev) => ({
                      ...prev,
                      [order?.id]: !prev[order?.id],
                    }));
                    fetchRecentOrderDetails(order?.id?.split("/").pop());
                  }
                }}
              >
                <InlineGrid columns="1fr auto auto auto" gap="800" alignItems="center">
                  <Text as="span" variant="bodyMd">
                    {dateFormat(order?.createdAt, "mediumDate")}
                  </Text>
                  <Link
                    monochrome
                    removeUnderline
                    target="_blank"
                    url={`https://${shop || window.CURRENTSHOP}/admin/orders/${order?.id?.split("/").pop()}`}
                  >
                    <Text as="span" variant="bodyMd" fontWeight="bold">
                      {order.name}
                    </Text>
                  </Link>
                  <Text as="span" variant="bodyMd">
                    {window.SHOPCURRENCY || '$'}{Number(order?.totalPrice).toFixed(2)}
                  </Text>
                  <Badge tone="success" progress="complete">
                    Success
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
        id={`collapsible-${contractDetails?.shopify_contract_id?.split("/").pop()}`}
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

export default function SubscriptionsDetails() {
  const location = useLocation();
  const subscriptionId = location?.pathname?.split("/").pop();
  const appBridge = useAppBridge();
  const { apiUrl, selectedApp, setSelectedApp } = useContext(AppContext);
  const [toggleLoadData, setToggleLoadData] = useState(true);
  const [btnLoading, setBtnLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [recentOrderLoading, setRecentOrderLoading] = useState(false);
  const [errorToast, setErrorToast] = useState(false);
  const [successToast, setSuccessToast] = useState(false);
  const [toastMsg, setToastMsg] = useState("");
  const [contractDetails, setContractDetails] = useState("");
  const [contractData, setContractData] = useState("");
  const [lineItems, setLineItems] = useState([]);
  const [popoverActive, setPopoverActive] = useState(false);
  const [modalSearch, setModalSearch] = useState("");
  const [modalLoading, setModalLoading] = useState(true);
  const [toggleLoadProducts, setToggleLoadProducts] = useState(false);
  const [modalProductsList, setModalProductsList] = useState([]);
  const [productsList, setProductsList] = useState([]);
  const [nextPageUrl, setNextPageUrl] = useState("");
  const [selectedVariantId, setSelectedVariantId] = useState(null);
  const [selectedVariantPrice, setSelectedVariantPrice] = useState(null);
  const [shop, setShop] = useState("");

  const [toggleLoadReasons, setToggleLoadReasons] = useState(false);
  const [cancellationFlowData, setCancellationFlowData] = useState(null);
  const [reasons, setReasons] = useState([]);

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
    lineItemProperties: [],
    upcomingOrderRescheduleDate: getCurrentDateFormatted(new Date()),
    orderNote: "",
    selectedReason: [],
    selectedReasonOtherText: "",
  });

  const [lineItemProperties, setLineItemProperties] = useState([]);
  const [errors, setErrors] = useState({});
  const [lineItemData, setLineItemData] = useState(null);

  const [orderAttributes, setOrderAttributes] = useState([]);

  // Modal state definitions
  const [moveAddressModal, setMoveAddressModal] = useState(false);
  const [editAddressModal, setEditAddressModal] = useState(false);
  const [updatePaymentModal, setUpdatePaymentModal] = useState(false);

  const [currentaddress, setCurrentAddress] = useState("");
  const [customerAddresses, setCustomerAddresses] = useState([]);
  const [selectedAddress, setSelecteddAddress] = useState([""]);
  const [editAddressData, setEditAddressData] = useState({
    first_name: "",
    last_name: "",
    company: "",
    country_code: "",
    address1: "",
    address2: "",
    city: "",
    province_code: "",
    zip: "",
    phone: "",
  });
  const [provincesData, setProvincesData] = useState([]);

  const [customerPaymentMethods, setCustomerPaymentMethods] = useState([]);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState([""]);

  const [recentOrderDetails, setRecentOrderDetails] = useState(null);
  const [shippingLines, setShippingLines] = useState([]);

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

  const handleApiError = (error, action = "") => {
    const errorMessage = error.response?.data?.message || `Error ${action}. Please try again.`;
    setErrorToast(true);
    setToastMsg(errorMessage);
    console.error(`API Error ${action}:`, error);
  };

  const fetchDetails = async () => {
    let sessionToken = await getSessionToken(appBridge);
    try {
      const response = await axios.get(`${apiUrl}subscription-contract-detail/${subscriptionId}`, {
        headers: {
          Authorization: `Bearer ${sessionToken}`,
        },
      });
      const { contract, session } = response?.data;
      setContractDetails(contract);
      setShop(session?.shop);
      const data = JSON.parse(contract?.data) || "";
      const currentAddress = data?.deliveryMethod?.address;
      setContractData(data);
      setLineItems(data?.lines?.nodes || []);
      setCurrentAddress(currentAddress || "");
      setCustomerAddresses(contract?.customer_data?.customer_addresses || []);
      setCustomerPaymentMethods(JSON.parse(contract?.customer_data?.paymentMethods) || []);
      setSelecteddAddress([
        `${currentAddress.firstName || ""}, ${currentAddress.lastName || ""}, ${currentAddress.address1}, ${
          currentAddress.address2 || ""
        }, ${currentAddress.city}, ${currentAddress.province}, ${currentAddress.country}, ${currentAddress.zip}`,
      ]);
      setSelectedPaymentMethod([data?.customerPaymentMethod?.id]);
    } catch (error) {
      handleApiError(error, "fetching subscription details");
    } finally {
      setToggleLoadData(false);
      setBtnLoading(false);
      setLoading(false);
      setMoveAddressModal(false);
      setEditAddressModal(false);
      setUpdatePaymentModal(false);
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

  const [discountsState, setDiscountsState] = useState({});

  const processDiscounts = useCallback(() => {
    // Early return if no contract lines exist
    if (!contractData?.lines?.nodes) return;

    // Create a new object to store processed discounts
    const updatedDiscounts = {};

    // Track processed line IDs to prevent duplicate processing
    const processedLineIds = new Set();

    // Iterate through each line item in the contract
    contractData.lines.nodes.forEach((item) => {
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

    // Only update state if there are changes
    if (Object.keys(updatedDiscounts).length > 0) {
      setDiscountsState((prevState) => {
        // Compare new discounts with previous state
        const hasChanged = Object.keys(updatedDiscounts).some((key) => prevState[key] !== updatedDiscounts[key]);

        return hasChanged ? updatedDiscounts : prevState;
      });
    }
  }, [contractData]);

  useEffect(() => {
    processDiscounts();
  }, [processDiscounts]);

  const getTotalLineItemDiscount = useMemo(() => {
    return Object.values(discountsState).reduce((total, discount) => {
      return total + parseFloat(discount);
    }, 0);
  }, [discountsState]);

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
        [fieldName]: value,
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

  const toggleMoveAddressModal = useCallback(() => setMoveAddressModal((prev) => !prev), []);

  const toggleEditAddressModal = useCallback(() => setEditAddressModal((prev) => !prev), []);

  const toggleUpdatePaymentModal = useCallback(() => setUpdatePaymentModal((prev) => !prev), []);

  const handleToggleModal = useCallback(
    (modalName) => {
      switch (modalName) {
        case "moveAddress":
          toggleMoveAddressModal();
          break;
        case "editAddress":
          toggleEditAddressModal();
          break;
        case "updatePayment":
          toggleUpdatePaymentModal();
          break;
        default:
          console.warn("Invalid modal name provided!");
      }
    },
    [toggleMoveAddressModal, toggleEditAddressModal, toggleUpdatePaymentModal],
  );

  const handleChangedAddress = useCallback((value) => setSelecteddAddress(value), []);
  const handleChangedPaymentMethod = useCallback((value) => setSelectedPaymentMethod(value), []);

  const handleChangeForm = useCallback(
    (field, value) => {
      setEditAddressData((prevData) => ({
        ...prevData,
        [field]: value,
      }));
    },
    [countryData],
  );

  const handleModalSearchChange = useCallback((value) => {
    setModalLoading(true);
    setModalSearch(value);
    setToggleLoadProducts(true);
  }, []);

  const handleVariantChange = (variant) => {
    if (Number(selectedVariantId) === Number(variant.shopify_variant_id)) {
      setSelectedVariantId(null);
      setSelectedVariantPrice(null);
    } else {
      // Otherwise, set the selected variant ID
      setSelectedVariantId(variant.shopify_variant_id);
      setSelectedVariantPrice(variant?.price);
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

  useEffect(() => {
    const selectedCountry = countryData?.find((country) => country?.code2 === editAddressData?.country_code);
    setProvincesData(selectedCountry?.states || []);
  }, [editAddressData?.country_code]);

  const { selectedResources, allResourcesSelected, handleSelectionChange } = useIndexResourceState(lineItems);

  const rowMarkup = lineItems?.map((lineItem, index) => {
    return (
      <IndexTable.Row id={lineItem?.id} key={lineItem?.id} position={index}>
        <IndexTable.Cell>
          <Thumbnail source={lineItem?.variantImage?.src} alt={`product thumbnail ${lineItem?.title}`} />
        </IndexTable.Cell>
        <IndexTable.Cell>
          <div className="max-w-[110px] whitespace-break-spaces">{lineItem?.title}</div>
        </IndexTable.Cell>
        <IndexTable.Cell>{dateFormat(contractDetails?.nextBillingDate, "mediumDate")}</IndexTable.Cell>
        <IndexTable.Cell>
          <div className="max-w-[100px] whitespace-break-spaces">
            {contractData?.billingPolicy?.intervalCount}{" "}
            {`${contractData?.billingPolicy?.interval.toLowerCase()}${
              Number(contractData?.billingPolicy?.intervalCount) > 1 ? "s" : ""
            }`}
          </div>
        </IndexTable.Cell>
        <IndexTable.Cell>
          {lineItem?.quantity} x {window.SHOPCURRENCY || '$'}{lineItem?.pricingPolicy?.basePrice?.amount}
        </IndexTable.Cell>
        <IndexTable.Cell>
          <Popover
            active={popoverActive[lineItem?.id]}
            activator={
              <Button onClick={() => togglePopoverActive(lineItem?.id)} disclosure>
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
                    const currentDate = new Date(contractData?.nextBillingDate);
                    const year = currentDate.getFullYear();
                    const month = String(currentDate.getMonth() + 1).padStart(2, "0"); // Month is zero-based
                    const day = String(currentDate.getDate()).padStart(2, "0");
                    setActionData((prevFieldObject) => ({
                      ...prevFieldObject,
                      ["nextOrderDate"]: `${year}-${month}-${day}`,
                    }));
                    handleActionModal("rescheduleNextOrderModal", true);
                  },
                },
                {
                  content: "Edit frequency",
                  icon: EditMajor,
                  onAction: () => {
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
                      subscriptionProductQuantity: lineItem?.quantity,
                      subscriptionProductRecurringPrice: lineItem?.pricingPolicy?.basePrice?.amount,
                    }));
                    setLineItemData(lineItem);
                    handleActionModal("editSubscriptionProductModal", true);
                  },
                },
                {
                  content: "Swap",
                  icon: TransferOutMajor,
                  onAction: () => {
                    setLineItemData(lineItem);
                    setModalLoading(true);
                    setToggleLoadProducts(true);
                    handleActionModal("swapModal", true);
                  },
                },
                ...(contractDetails?.contractStatus === "ACTIVE"
                  ? [
                      {
                        content: "Pause subscription",
                        icon: PauseCircleMajor,
                        onAction: () => handleActionModal("pauseSubscriptionModal", true),
                      },
                      {
                        content: "Cancel subscription",
                        icon: CircleCancelMajor,
                        onAction: () => {
                          setModalLoading(true);
                          setToggleLoadReasons(true);
                          handleActionModal("cancelSubscriptionModal", true);
                        },
                      },
                    ]
                  : contractDetails?.contractStatus === "PAUSED"
                  ? [
                      {
                        content: "Active subscription",
                        icon: StatusActiveMajor,
                        onAction: () => handleActionModal("activeSubscriptionModal", true),
                      },
                      {
                        content: "Cancel subscription",
                        icon: CircleCancelMajor,
                        onAction: () => {
                          setModalLoading(true);
                          setToggleLoadReasons(true);
                          handleActionModal("cancelSubscriptionModal", true);
                        },
                      },
                    ]
                  : contractDetails?.contractStatus === "CANCELLED"
                  ? [
                      {
                        content: "Active subscription",
                        icon: StatusActiveMajor,
                        onAction: () => handleActionModal("activeSubscriptionModal", true),
                      },
                      {
                        content: "Pause subscription",
                        icon: PauseCircleMajor,
                        onAction: () => handleActionModal("pauseSubscriptionModal", true),
                      },
                    ]
                  : []),
                {
                  content: "Edit line item properties",
                  icon: EditMajor,
                  onAction: () => {
                    setLineItemData(lineItem);
                    setLineItemProperties(
                      lineItem?.customAttributes?.length
                        ? lineItem.customAttributes.map((item, index) => ({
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
        date: dateFormat(actionData?.nextOrderDate, "isoDateTime"),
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
        currentPrice: selectedVariantPrice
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

  const handleMoveAddress = async (btnLoading) => {
    setBtnLoading((prev) => ({
      ...prev,
      [btnLoading]: !prev[btnLoading],
    }));

    const sessionToken = await getSessionToken(appBridge);
    const selectedAddressId = customerAddresses?.find((address) => {
      const addressData = JSON.parse(address.data);

      const formattedAddress = `${addressData.first_name || ""}, ${addressData.last_name || ""}, ${
        addressData.address1
      }, ${addressData.address2 || ""}, ${addressData.city}, ${addressData.province}, ${addressData.country}, ${
        addressData.zip
      }`;

      return formattedAddress === selectedAddress[0];
    })?.shopify_address_id;

    try {
      const formData = {
        contractId: contractDetails?.shopify_contract_id,
        addressId: selectedAddressId,
      };
      const response = await axios.post(`${apiUrl}subscription-move-address`, formData, {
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

  const handleEditAddress = async (btnLoading) => {
    setBtnLoading((prev) => ({
      ...prev,
      [btnLoading]: !prev[btnLoading],
    }));

    const sessionToken = await getSessionToken(appBridge);

    try {
      const formData = {
        contractId: contractDetails?.shopify_contract_id,
        address1: editAddressData?.address1,
        address2: editAddressData?.address2,
        country_code: editAddressData?.country_code,
        zip: editAddressData?.zip,
        city: editAddressData?.city,
        first_name: editAddressData?.first_name,
        last_name: editAddressData?.last_name,
        province_code: editAddressData?.province_code,
        company: editAddressData?.company,
        phone: editAddressData?.phone,
      };
      const response = await axios.post(`${apiUrl}subscription-edit-address`, formData, {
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

  const handleUpdatePayment = async (btnLoading) => {
    setBtnLoading((prev) => ({
      ...prev,
      [btnLoading]: !prev[btnLoading],
    }));

    const sessionToken = await getSessionToken(appBridge);

    try {
      const formData = {
        contractId: contractDetails?.shopify_contract_id,
        paymentMethodId: selectedPaymentMethod[0],
      };
      const response = await axios.post(`${apiUrl}subscription-payment-api`, formData, {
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
        date: dateFormat(actionData?.upcomingOrderRescheduleDate, "isoDateTime"),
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

  const fetchRecentOrderDetails = async (id) => {
    let sessionToken = await getSessionToken(appBridge);
    try {
      const response = await axios.get(`${apiUrl}subscription-order-detail/${id}`, {
        headers: {
          Authorization: `Bearer ${sessionToken}`,
        },
      });
      const { order } = response?.data;

      setRecentOrderDetails((prevDetails) => ({
        ...prevDetails,
        [id]: order, // Storing order with id as key
      }));

      const shippingLinesData = JSON.parse(order?.shipping_lines ?? "[]");
      setShippingLines(shippingLinesData);
    } catch (error) {
      setLoading(false);
    } finally {
      setRecentOrderLoading(false);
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
    const newAttribute = { id: Date.now().toString(), key: "", value: "" };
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
    { name: "Subscriptions", href: "/subscription/subscriptions", current: false },
    { name: "Subscription details", href: "#", current: false },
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
                  labelHidden
                  disabled={actionData?.selectedReason[0] !== "other"}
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
        open={moveAddressModal}
        onClose={() => handleToggleModal("moveAddress")}
        title="Move address"
        primaryAction={{
          content: "Update",
          loading: btnLoading["moveAddress"],
          onAction: () => handleMoveAddress("moveAddress"),
        }}
        secondaryActions={[
          {
            content: "Cancel",
            onAction: () => handleToggleModal("moveAddress"),
          },
        ]}
      >
        <Modal.Section>
          <ChoiceList
            choices={customerAddresses?.map((address) => {
              // Parse the JSON string in the `data` field
              const addressData = JSON.parse(address.data);
              return {
                label: `${addressData.first_name || ""} ${addressData.last_name || ""}`.trim(), // Full name or default
                value: `${addressData.first_name || ""}, ${addressData.last_name || ""}, ${addressData.address1}, ${
                  addressData.address2 || ""
                }, ${addressData.city}, ${addressData.province}, ${addressData.country}, ${addressData.zip}`,
                helpText: [
                  addressData.address1 || "",
                  addressData.address2 || "",
                  addressData.city || "",
                  addressData.province || "",
                  addressData.country || "",
                  addressData.zip || "",
                ]
                  .filter(Boolean) // Remove empty or falsy values
                  .join(", ") // Join the non-empty values with ", "
                  .trim(),
              };
            })}
            selected={selectedAddress}
            onChange={handleChangedAddress}
          />
        </Modal.Section>
      </Modal>

      <Modal
        open={editAddressModal}
        onClose={() => handleToggleModal("editAddress")}
        title="Edit shipping address"
        primaryAction={{
          content: "Update",
          loading: btnLoading["editAddress"],
          onAction: () => handleEditAddress("editAddress"),
        }}
        secondaryActions={[
          {
            content: "Cancel",
            onAction: () => handleToggleModal("editAddress"),
          },
        ]}
      >
        <Modal.Section>
          <FormLayout>
            <FormLayout.Group condensed>
              <TextField
                label="First Name"
                value={editAddressData?.first_name}
                onChange={(value) => handleChangeForm("first_name", value)}
                autoComplete="off"
              />
              <TextField
                label="Last Name"
                value={editAddressData?.last_name}
                onChange={(value) => handleChangeForm("last_name", value)}
                autoComplete="off"
              />
            </FormLayout.Group>
            <TextField
              label="Company"
              value={editAddressData?.company}
              onChange={(value) => handleChangeForm("company", value)}
              autoComplete="off"
            />
            <Select
              label="Country"
              options={countryData?.map((country) => ({
                label: country.name,
                value: country.code2,
              }))}
              value={editAddressData.country_code}
              onChange={(value) => handleChangeForm("country_code", value)}
            />
            <FormLayout.Group condensed>
              <TextField
                label="Address 1"
                value={editAddressData?.address1}
                onChange={(value) => handleChangeForm("address1", value)}
                autoComplete="off"
              />
              <TextField
                label="Address 2"
                value={editAddressData?.address2}
                onChange={(value) => handleChangeForm("address2", value)}
                autoComplete="off"
              />
            </FormLayout.Group>
            <FormLayout.Group condensed>
              <TextField
                label="City"
                value={editAddressData?.city}
                onChange={(value) => handleChangeForm("city", value)}
                autoComplete="off"
              />
              {provincesData?.length && (
                <Select
                  label="State"
                  options={provincesData?.map((province) => ({
                    label: province.name,
                    value: province.code,
                  }))}
                  value={editAddressData.province_code}
                  onChange={(value) => handleChangeForm("province_code", value)}
                />
              )}
            </FormLayout.Group>
            <FormLayout.Group condensed>
              <TextField
                label="Zip code"
                value={editAddressData?.zip}
                onChange={(value) => handleChangeForm("zip", value)}
                autoComplete="off"
              />
              <TextField
                label="Phone number"
                value={editAddressData?.phone}
                onChange={(value) => handleChangeForm("phone", value)}
                autoComplete="off"
              />
            </FormLayout.Group>
          </FormLayout>
        </Modal.Section>
      </Modal>

      <Modal
        open={updatePaymentModal}
        onClose={() => handleToggleModal("updatePayment")}
        title="Update payment method"
        primaryAction={{
          content: "Update",
          loading: btnLoading["updatePayment"],
          onAction: () => handleUpdatePayment("updatePayment"),
        }}
        secondaryActions={[
          {
            content: "Cancel",
            onAction: () => handleToggleModal("updatePayment"),
          },
        ]}
      >
        <Modal.Section>
          <ChoiceList
            choices={customerPaymentMethods?.map((method) => ({
              label: method?.instrument?.name,
              value: method?.id,
              helpText: `Credit card ${method?.instrument?.maskedNumber} • Expires ${method?.instrument?.expiryMonth}/${method?.instrument?.expiryYear}`,
            }))}
            selected={selectedPaymentMethod}
            onChange={handleChangedPaymentMethod}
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

      {loading ? (
        <Skeleton />
      ) : (
        <Page
            backAction={{url: '/subscription/subscriptions'}}
          title={`#${contractDetails?.shopify_contract_id?.split('/').pop()}`}
          titleMetadata={
            <Badge
              tone={
                contractDetails?.contractStatus === 'ACTIVE'
                  ? 'success'
                  : contractDetails?.contractStatus === 'PAUSED'
                    ? 'warning'
                    : contractDetails?.contractStatus === 'CANCELLED'
                      ? 'critical'
                      : ''
              }
            >
              {contractDetails?.contractStatus === "ACTIVE"
                ? "Active"
                : contractDetails?.contractStatus === "PAUSED"
                ? "Paused"
                : contractDetails?.contractStatus === "CANCELLED"
                ? "Cancelled"
                : contractDetails?.contractStatus}
            </Badge>
          }
          // subtitle={
          //   <>
          //     {
                // <BlockStack style={{justifyContent:'start'}}>
                //   <img style={{width:'10px'}} src={'/web/frontend/assets/userGuid.svg'} /> <Link url={'https://script-and-theory.gitbook.io/all-in-one-commerce-docs/subscription/subscriptions/subscription-details'}   removeUnderline={true} monochrome={'6d7175'}   external={'6d7175'} target={'_blank'}>User guide</Link>
                // </BlockStack>
          //     }
          //   </>
          // }
        >
          <Layout>
            <Layout.Section>
              <BlockStack gap="300">
                <Card padding={0}>
                  {/* <Box paddingBlock={"400"} paddingInline={"200"}>
                    <InlineStack align="space-between" blockAlign="baseline">
                      <InlineStack align="start" gap={"200"}>
                        <Icon source={LocationsMinor} />
                        <BlockStack gap={"300"}>
                          <InlineStack blockAlign="baseline" gap={"200"}>
                            <Text as="h3" variant="headingLg" fontWeight="medium">
                              5 Tudor City Place{" "}
                            </Text>
                            <Text as="span" variant="bodySm">
                              New York, New York 10017, US, Brian Kost, #150758799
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
                    resourceName={{ singular: "product", plural: "products" }}
                    itemCount={lineItems?.length || []}
                    selectedItemsCount={allResourcesSelected ? "All" : selectedResources.length}
                    onSelectionChange={handleSelectionChange}
                    selectable={false}
                    headings={[
                      { title: "" },
                      { title: "Product" },
                      { title: "Next order" },
                      { title: "Frequency" },
                      { title: "Price" },
                      { title: "Action", hidden: true },
                    ]}
                  >
                    {rowMarkup}
                  </IndexTable>
                </Card>
                <CollapsibleSection title="Upcoming orders">
                  <CollapsibleChiledSection
                    contractData={contractData}
                    contractDetails={contractDetails}
                    handleActionModal={handleActionModal}
                    setActionData={setActionData}
                    setOrderAttributes={setOrderAttributes}
                  >
                    <Box padding={"400"}>
                      <Box borderColor="border-secondary" borderStyle="solid" borderRadius="200" borderWidth="025">
                        <ul className="m-0 p-0 overflow-auto">
                          {contractData?.lines?.nodes?.map((item, index) => {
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
                                              gridTemplateColumns: "minmax(6.25rem, 6fr) minmax(5.625rem, auto) ",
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
                                                {window.SHOPCURRENCY || '$'}{Number(item?.currentPrice?.amount).toFixed(2)} × {item?.quantity}
                                              </div>
                                            </div>
                                          </div>
                                        </div>
                                      </InlineStack>
                                    </BlockStack>
                                  </BlockStack>
                                </Box>
                                {index !== contractData?.lines?.nodes?.length - 1 && <Divider />}
                              </React.Fragment>
                            );
                          })}
                        </ul>
                        <Divider />
                        <Box padding={"300"}>
                          <BlockStack gap={"200"}>
                            <BlockStack gap={"200"}>
                              <InlineGrid columns={{ xs: "repeat(1, minmax(0, 1fr))", sm: "140px auto" }} gap={"200"}>
                                <InlineStack blockAlign="baseline" wrap={false} gap={"200"}>
                                  <Text as="span" variant="bodyMd" fontWeight="regular">
                                    Subtotal
                                  </Text>
                                </InlineStack>
                                <InlineStack align="space-between" blockAlign="center" wrap={false} gap={"200"}>
                                  <Text as="span" variant="bodyMd" fontWeight="regular">
                                    {contractData?.lines?.nodes.reduce((total, node) => total + node.quantity, 0) > 0
                                      ? `${contractData?.lines?.nodes.reduce(
                                          (total, node) => total + node.quantity,
                                          0,
                                        )} items`
                                      : contractData?.lines?.nodes.reduce((total, node) => total + node.quantity, 0) >
                                          0 &&
                                        contractData?.lines?.nodes.reduce((total, node) => total + node.quantity, 0) ===
                                          1
                                      ? `${contractData?.lines?.nodes.reduce(
                                          (total, node) => total + node.quantity,
                                          0,
                                        )} item`
                                      : ""}
                                  </Text>
                                  <Text as="span" variant="bodyMd" fontWeight="regular">
                                    {window.SHOPCURRENCY || '$'}
                                    {contractData?.lines?.nodes
                                      .reduce(
                                        (total, node) => total + node.quantity * parseFloat(node.currentPrice.amount),
                                        0,
                                      )
                                      .toFixed(2)}
                                  </Text>
                                </InlineStack>
                              </InlineGrid>
                              {contractData?.discounts?.nodes?.length &&
                              contractData?.discounts?.nodes.filter((discount) => {
                                return (
                                  discount?.recurringCycleLimit === null ||
                                  Number(discount?.recurringCycleLimit) > Number(discount?.usageCount)
                                );
                              })?.length ? (
                                <InlineGrid columns={{ xs: "repeat(1, minmax(0, 1fr))", sm: "140px auto" }} gap={"200"}>
                                  <InlineStack blockAlign="baseline" wrap={false} gap={"200"}>
                                    <Text as="span" variant="bodyMd" fontWeight="regular">
                                      Discount
                                    </Text>
                                  </InlineStack>
                                  <div>
                                    <BlockStack gap={"200"}>
                                      {contractData?.discounts?.nodes?.length &&
                                        contractData?.discounts?.nodes
                                          .filter((discount) => {
                                            return (
                                              discount?.recurringCycleLimit === null ||
                                              Number(discount?.recurringCycleLimit) > Number(discount?.usageCount)
                                            );
                                          })
                                          ?.map((discount, index) => {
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
                                                    <Text as="span" variant="bodyMd" fontWeight="regular"></Text>
                                                    {discount?.value?.amount && (
                                                      <Text as="span" variant="bodyMd" fontWeight="regular">
                                                        -{window.SHOPCURRENCY || '$'}{Number(discount?.value?.amount?.amount)?.toFixed(2)}
                                                      </Text>
                                                    )}
                                                    {discount?.value?.percentage && (
                                                      <Text as="span" variant="bodyMd" fontWeight="regular">
                                                        {discount?.targetType === "SHIPPING_LINE"
                                                          ? `-${window.SHOPCURRENCY || '$'}${(
                                                              (parseFloat(contractData?.deliveryPrice?.amount) *
                                                                discount?.value?.percentage) /
                                                              100
                                                            )?.toFixed(2)}`
                                                          : `-${window.SHOPCURRENCY || '$'}${discountsState[discount?.id]?.toFixed(2)}`}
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
                              <InlineGrid columns={{ xs: "repeat(1, minmax(0, 1fr))", sm: "140px auto" }} gap={"200"}>
                                <InlineStack blockAlign="baseline" wrap={false} gap={"200"}>
                                  <Text as="span" variant="bodyMd" fontWeight="regular">
                                    Shipping
                                  </Text>
                                </InlineStack>
                                <InlineStack align="space-between" blockAlign="center" wrap={false} gap={"200"}>
                                  <Text as="span" variant="bodyMd" fontWeight="regular">
                                    {contractData?.deliveryMethod?.shippingOption?.title}
                                  </Text>
                                  <Text as="span" variant="bodyMd" fontWeight="regular">
                                    {window.SHOPCURRENCY || '$'}{Number(contractData?.deliveryPrice?.amount)?.toFixed(2)}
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
                                    {contractData?.discounts?.nodes?.find(
                                      (discount) => discount?.targetType === "SHIPPING_LINE",
                                    )
                                      ? (
                                          contractData?.lines?.nodes.reduce(
                                            (subtotal, node) =>
                                              subtotal + node.quantity * parseFloat(node.currentPrice.amount),
                                            0,
                                          ) -
                                          getTotalLineItemDiscount +
                                          parseFloat(contractData?.deliveryPrice?.amount) -
                                          (parseFloat(contractData?.deliveryPrice?.amount) *
                                            contractData?.discounts?.nodes?.find(
                                              (discount) => discount?.targetType === "SHIPPING_LINE",
                                            )?.value?.percentage) /
                                            100
                                        ).toFixed(2)
                                      : (
                                          contractData?.lines?.nodes.reduce(
                                            (subtotal, node) =>
                                              subtotal + node.quantity * parseFloat(node.currentPrice.amount),
                                            0,
                                          ) -
                                          getTotalLineItemDiscount +
                                          parseFloat(contractData?.deliveryPrice?.amount)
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
                </CollapsibleSection>

                <CollapsibleSection title="Recent orders">
                  {contractData?.orders?.nodes?.map((order, index) => {
                    const orderKey = order?.id?.split("/").pop() || "";
                    return (
                      <CollapsibleRecentOrders
                        contractDetails={contractDetails}
                        key={index}
                        order={order}
                        fetchRecentOrderDetails={fetchRecentOrderDetails}
                        setRecentOrderLoading={setRecentOrderLoading}
                        shop={shop || window.CURRENTSHOP}
                      >
                        {recentOrderLoading[order?.id] ? (
                          <Box padding={"400"}>
                            <Box
                              borderColor="border-secondary"
                              borderStyle="solid"
                              borderRadius="200"
                              borderWidth="025"
                            >
                              <Box padding={"400"}>
                                <BlockStack gap={"400"}>
                                  <SkeletonDisplayText maxWidth="100%" />
                                  <SkeletonDisplayText maxWidth="100%" />
                                  <SkeletonDisplayText maxWidth="100%" />
                                </BlockStack>
                              </Box>
                              <Divider />
                              <Box padding={"300"}>
                                <BlockStack gap={"200"}>
                                  <BlockStack gap={"200"}>
                                    <SkeletonBodyText lines={1} />
                                    <SkeletonBodyText lines={1} />
                                    <SkeletonBodyText lines={1} />
                                    <SkeletonBodyText lines={1} />
                                  </BlockStack>
                                </BlockStack>
                              </Box>
                            </Box>
                          </Box>
                        ) : recentOrderDetails && orderKey && recentOrderDetails?.[orderKey] ? (
                          <Box padding={"400"}>
                            <Box
                              borderColor="border-secondary"
                              borderStyle="solid"
                              borderRadius="200"
                              borderWidth="025"
                            >
                              <ul className="m-0 p-0 overflow-auto">
                                {recentOrderDetails[orderKey]?.line_items?.map((item, index) => {
                                  return (
                                    <React.Fragment key={index}>
                                      <Box padding={"300"}>
                                        <BlockStack gap={"300"}>
                                          <BlockStack>
                                            <InlineStack gap={"300"}>
                                              <BlockStack>
                                                {item?.image ? (
                                                  <Thumbnail source={item?.image} size="small" />
                                                ) : (
                                                  <SkeletonThumbnail size="small" />
                                                )}
                                              </BlockStack>
                                              <div className="flex-grow flex-shrink basis-0">
                                                <div
                                                  className="grid gap-x-3 gap-y-1"
                                                  style={{
                                                    gridTemplateColumns:
                                                      "minmax(6.25rem, 6fr) minmax(5.625rem, auto) minmax(5rem, auto)",
                                                    gridTemplateAreas: '"col-2 col-3 col-4"',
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
                                                      className="flex items-center"
                                                      style={{
                                                        wordSpacing: "8px",
                                                      }}
                                                    >
                                                      {item?.totalDiscount && (
                                                        <span
                                                          style={{
                                                            textDecoration: "line-through",
                                                            paddingRight: "8px",
                                                            color: "#616161",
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
                                                      gridArea: "col-4",
                                                      wordBreak: "break-word",
                                                      overflowWrap: "break-word",
                                                      whiteSpace: "nowrap",
                                                      textAlign: "right",
                                                    }}
                                                  >
                                                    {window.SHOPCURRENCY || '$'}{item?.discountedTotal?.toFixed(2)}
                                                  </div>
                                                </div>
                                                <Box>
                                                  <BlockStack gap={"100"}>
                                                    <Box paddingBlockStart={"100"}>
                                                      {item?.totalDiscount && (
                                                        <Box role="presentation">
                                                          <InlineStack gap={"050"} blockAlign="center" wrap={false}>
                                                            <Box>
                                                              <Icon source={ProductsMajor} tone="subdued" />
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
                                      {index !== recentOrderDetails[orderKey]?.line_items?.length - 1 && <Divider />}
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
                                          {recentOrderDetails[orderKey]?.subtotalLineItemsQuantity > 0
                                            ? `${recentOrderDetails[orderKey]?.subtotalLineItemsQuantity} items`
                                            : recentOrderDetails[orderKey]?.subtotalLineItemsQuantity > 0 &&
                                              recentOrderDetails[orderKey]?.subtotalLineItemsQuantity === 1
                                            ? `${recentOrderDetails[orderKey]?.subtotalLineItemsQuantity} item`
                                            : ""}
                                        </Text>
                                        <Text as="span" variant="bodyMd" fontWeight="regular">
                                          {window.SHOPCURRENCY || '$'}
                                          {recentOrderDetails[orderKey]?.line_items
                                            ?.reduce((total, item) => {
                                              return total + parseFloat(item.discountedTotal);
                                            }, 0)
                                            ?.toFixed(2)}
                                        </Text>
                                      </InlineStack>
                                    </InlineGrid>
                                    {shippingLines?.length && (
                                      <InlineGrid
                                        columns={{ xs: "repeat(1, minmax(0, 1fr))", sm: "140px auto" }}
                                        gap={"200"}
                                      >
                                        <InlineStack blockAlign="baseline" wrap={false} gap={"200"}>
                                          <Text as="span" variant="bodyMd" fontWeight="regular">
                                            Shipping
                                          </Text>
                                        </InlineStack>
                                        <BlockStack gap={"200"}>
                                          {shippingLines?.map((line, index) => {
                                            return (
                                              <BlockStack gap={"200"} key={index}>
                                                <InlineGrid columns="1fr auto" gap={"200"}>
                                                  <InlineStack blockAlign="baseline" wrap={false} gap={"200"}>
                                                    <Text as="span" variant="bodyMd" fontWeight="regular">
                                                      {line?.title}
                                                    </Text>
                                                  </InlineStack>
                                                  <InlineStack
                                                    align="space-between"
                                                    blockAlign="center"
                                                    wrap={false}
                                                    gap={"200"}
                                                  >
                                                    <Text as="span" variant="bodyMd" fontWeight="regular">
                                                      {window.SHOPCURRENCY || '$'}{Number(line?.price)?.toFixed(2)}
                                                    </Text>
                                                  </InlineStack>
                                                </InlineGrid>
                                              </BlockStack>
                                            );
                                          })}
                                        </BlockStack>
                                      </InlineGrid>
                                    )}
                                    {recentOrderDetails[orderKey]?.cartDiscountAmount &&
                                      recentOrderDetails[orderKey]?.cartDiscountAmount > 0 && (
                                        <InlineGrid columns={{ xs: "1fr auto" }} gap={"200"}>
                                          <InlineStack blockAlign="baseline" wrap={false} gap={"200"}>
                                            <Text as="span" variant="bodyMd" fontWeight="regular">
                                              Discounts
                                            </Text>
                                          </InlineStack>
                                          <InlineStack
                                            align="space-between"
                                            blockAlign="center"
                                            wrap={false}
                                            gap={"200"}
                                          >
                                            <Text as="span" variant="bodyMd" fontWeight="regular">
                                              -{window.SHOPCURRENCY || '$'}{recentOrderDetails[orderKey]?.cartDiscountAmount?.toFixed(2)}
                                            </Text>
                                          </InlineStack>
                                        </InlineGrid>
                                      )}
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
                                          {window.SHOPCURRENCY || '$'}{recentOrderDetails[orderKey]?.total_price?.toFixed(2)}
                                        </Text>
                                      </InlineStack>
                                    </InlineGrid>
                                  </BlockStack>
                                </BlockStack>
                              </Box>
                            </Box>
                          </Box>
                        ) : (
                          <>
                            <Box padding={"400"}>
                              <Text as="span" variant="bodyMd">
                                No details
                              </Text>
                            </Box>
                            <Divider />
                          </>
                        )}
                      </CollapsibleRecentOrders>
                    );
                  })}
                </CollapsibleSection>
              </BlockStack>
            </Layout.Section>
            <Layout.Section variant="oneThird">
              <BlockStack gap={{ xs: "400", md: "200" }}>
                <Card>
                  <BlockStack gap={"200"}>
                    <Text as="h2" variant="headingMd">
                      Customer
                    </Text>
                    <BlockStack gap={"100"}>
                      <Text as="span" variant="bodyMd">
                        {contractDetails?.customer_data?.name}
                      </Text>
                      <InlineStack>
                        <Text as="span" variant="bodyMd">
                          {contractDetails?.customer_data?.email}
                        </Text>
                      </InlineStack>
                      <InlineStack>
                        <Text as="span" variant="bodyMd">
                          {contractDetails?.customer_data?.phone}
                        </Text>
                      </InlineStack>
                    </BlockStack>
                    <Link
                      removeUnderline
                      monochrome
                      target="_blank"
                      url={`https://${shop || window.CURRENTSHOP}/admin/customers/${
                        contractDetails?.customer_data?.shopify_customer_id
                      }`}
                    >
                      View customer
                    </Link>
                  </BlockStack>
                </Card>
                <Card>
                  <BlockStack gap={"200"}>
                    <Text as="h2" variant="headingMd">
                      Shipping address
                    </Text>
                    <BlockStack gap={"100"}>
                      <Text as="span" variant="bodyMd">
                        {currentaddress?.name}
                      </Text>
                      <Text as="span" variant="bodyMd">
                        {currentaddress?.address1}
                      </Text>
                      {currentaddress?.address2 && (
                        <Text as="span" variant="bodyMd">
                          {currentaddress?.address2}
                        </Text>
                      )}
                      <Text as="span" variant="bodyMd">
                        {currentaddress?.city}, {currentaddress?.province}, {currentaddress?.zip}
                      </Text>
                      <Text as="span" variant="bodyMd">
                        {currentaddress?.country}
                      </Text>
                      <Text as="span" variant="bodyMd">
                        {currentaddress?.phone}
                      </Text>
                    </BlockStack>
                    <Box>
                      <Button
                        variant="tertiary"
                        textAlign="center"
                        size="medium"
                        onClick={() => handleToggleModal("moveAddress")}
                      >
                        Move address
                      </Button>
                    </Box>
                    <Box>
                      <Button
                        variant="tertiary"
                        textAlign="center"
                        size="medium"
                        onClick={() => {
                          handleToggleModal("editAddress");
                          setEditAddressData((prevData) => ({
                            ...prevData,
                            first_name: currentaddress?.firstName || "",
                            last_name: currentaddress?.lastName || "",
                            company: currentaddress?.company || "",
                            country_code: currentaddress?.countryCode || "",
                            address1: currentaddress?.address1 || "",
                            address2: currentaddress?.address2 || "",
                            city: currentaddress?.city || "",
                            province_code: currentaddress?.provinceCode || "",
                            zip: currentaddress?.zip || "",
                            phone: currentaddress?.phone || "",
                          }));
                        }}
                      >
                        Edit address
                      </Button>
                    </Box>
                  </BlockStack>
                </Card>
                <Card>
                  <BlockStack gap={"200"}>
                    <Text as="h2" variant="headingMd">
                      Payment method
                    </Text>
                    <BlockStack gap={"100"}>
                      <Text as="span" variant="bodyLg">
                        {contractData?.customerPaymentMethod?.instrument?.name}
                      </Text>
                      <InlineStack gap={"100"} wrap={false}>
                        <Text as="span" variant="bodyMd">
                          Credit card
                        </Text>
                        <Text as="span" variant="bodyMd">
                          {contractData?.customerPaymentMethod?.instrument?.maskedNumber}
                        </Text>
                      </InlineStack>
                      <InlineStack gap={"100"} wrap={false}>
                        <Text as="span" variant="bodyMd">
                          Expires
                        </Text>
                        <Text as="span" variant="bodyMd">
                          {contractData?.customerPaymentMethod?.instrument?.expiryMonth}/
                          {contractData?.customerPaymentMethod?.instrument?.expiryYear}
                        </Text>
                      </InlineStack>
                    </BlockStack>
                    <Box>
                      <Button
                        variant="tertiary"
                        textAlign="center"
                        size="medium"
                        onClick={() => handleToggleModal("updatePayment")}
                      >
                        Update payment method
                      </Button>
                    </Box>
                  </BlockStack>
                </Card>
              </BlockStack>
            </Layout.Section>
            <Layout.Section></Layout.Section>
          </Layout>
          {toastErrorMsg}
          {toastSuccessMsg}
          {/*<FooterHelp>*/}
          {/*  <BlockStack style={{justifyContent:'start'}}>*/}
          {/*    <img style={{width:'10px'}} src={'/web/frontend/assets/userGuid.svg'} /> <Link url={'https://script-and-theory.gitbook.io/all-in-one-commerce-docs/subscription/subscriptions/subscription-details'}   removeUnderline={true} monochrome={'6d7175'}   external={'6d7175'} target={'_blank'}>User guide</Link>*/}
          {/*  </BlockStack>*/}
          {/*</FooterHelp>*/}
        </Page>

      )}
    </>
  );
}
