import {
  TextField,
  IndexTable,
  LegacyCard,
  IndexFilters,
  useSetIndexFiltersMode,
  useIndexResourceState,
  Text,
  ChoiceList,
  RangeSlider,
  Badge,
  useBreakpoints,
  Page,
  Card,
  Layout,
  BlockStack,
  Box,
  Button,
  InlineStack,
  Link,
  ActionList,
  Popover,
  Modal,
  Toast,
  FormLayout,
  Select,
  Checkbox,
  Icon,
  Spinner,
  Scrollable,
  SkeletonThumbnail,
  Thumbnail,
  Tooltip,
} from "@shopify/polaris";
import React, { useState, useCallback, useContext, useEffect } from "react";
import DateRangePicker from "../../../components/global/DateRangePicker";
import ReusableAutocomplete from "../../../components/global/ReusableAutocomplete";
import BreadCrumbs from "../../../components/BreadCrumbs";
import { useNavigate } from "react-router-dom";
import { useAppBridge } from "@shopify/app-bridge-react";
import { AppContext } from "../../../components";
import { getSessionToken } from "@shopify/app-bridge-utils";
import axios from "axios";
import dateFormat from "dateformat";
import { SkeltonPageForTable } from "../../../components/global/SkeltonPage";
import {
  CalendarMajor,
  CircleCancelMajor,
  DeleteMajor,
  EditMajor,
  LocationMajor,
  PauseCircleMajor,
  SearchMajor,
  StatusActiveMajor,
  TransferOutMajor,
} from "@shopify/polaris-icons";
import DatePicking from "../../../components/DatePicking";
import { render } from "react-dom";

function getCurrentDateFormatted(value) {
  const currentDate = value;
  const year = currentDate.getFullYear();
  const month = (currentDate.getMonth() + 1).toString().padStart(2, "0"); // Adding 1 because getMonth returns zero-based month index
  const day = currentDate.getDate().toString().padStart(2, "0");
  return `${year}-${month}-${day}`;
}

const formatDate = (dateString) => {
  // Create a Date object from the input date string
  const date = new Date(dateString);

  // Format the date to "Sep 23, 2024"
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

export default function Subscriptions() {
  const navigate = useNavigate();
  const appBridge = useAppBridge();
  const { apiUrl, selectedApp, setSelectedApp } = useContext(AppContext);
  const [toggleLoadData, setToggleLoadData] = useState(true);
  const [loading, setLoading] = useState(true);
  const [btnLoading, setBtnLoading] = useState(false);
  const [tableLoading, setTableLoading] = useState(false);
  const [errorToast, setErrorToast] = useState(false);
  const [successToast, setSuccessToast] = useState(false);
  const [toastMsg, setToastMsg] = useState("");
  const [sortSelected, setSortSelected] = useState(["subscription_id asc"]);
  const { mode, setMode } = useSetIndexFiltersMode();
  const onHandleCancel = () => {};
  const [selected, setSelected] = useState(0);
  const [itemStrings, setItemStrings] = useState(["All", "Active", "Paused", "Cancelled"]);

  const [boxes, setBoxes] = useState([]);
  const [deleteModal, setDeleteModal] = useState(false);
  const [errors, setErrors] = useState({});
  const [boxId, setBoxId] = useState("");
  const toggleDeleteModal = useCallback((id) => {
    setDeleteModal((active) => !active);
    setBoxId(id || "");
  }, []);

  const [createdDate, setCreatedDate] = useState(undefined);
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [zipCode, setZipCode] = useState("");
  const [country, setCountry] = useState("");
  const [queryValue, setQueryValue] = useState("");
  const [hasNextPage, setHasNextPage] = useState(true);
  const [hasPreviousPage, setHasPreviousPage] = useState(true);
  const [paginationValue, setPaginationValue] = useState(1);
  const [contractsListing, setContractsListing] = useState([]);
  const [popoverActive, setPopoverActive] = useState(false);
  const [subscriptionContract, setSubscriptionContract] = useState("");
  const [modalSearch, setModalSearch] = useState("");
  const [modalLoading, setModalLoading] = useState(true);
  const [toggleLoadProducts, setToggleLoadProducts] = useState(false);
  const [modalProductsList, setModalProductsList] = useState([]);
  const [productsList, setProductsList] = useState([]);
  const [nextPageUrl, setNextPageUrl] = useState("");
  const [selectedVariantId, setSelectedVariantId] = useState(null);
  const [selectedVariantPrice, setSelectedVariantPrice] = useState(null);
  const [lineItemData, setLineItemData] = useState(null);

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
    selectedReason: [],
    selectedReasonOtherText: "",
  });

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

  const handleActionModal = (modalName, isOpen) => {
    setActionModals((prevModals) => ({
      ...prevModals,
      [modalName]: isOpen,
    }));
  };

  const fetchSubscriptionContracts = async () => {
    let sessionToken = await getSessionToken(appBridge);
    try {
      const response = await axios.get(
        `${apiUrl}subscription-contracts?search=${queryValue}&page=${paginationValue}&status=${
          selected === 0
            ? ""
            : selected === 1
            ? "ACTIVE"
            : selected === 2
            ? "PAUSED"
            : selected === 3
            ? "CANCELLED"
            : ""
        }&orderCreatedAtFilter=${createdDate ? createdDate?.title : ""}&orderCreateStartDate=${
          createdDate ? dateFormat(createdDate?.period?.since, "isoDate") : ""
        }&orderCreateEndDate=${
          createdDate ? dateFormat(createdDate?.period?.until, "isoDate") : ""
        }&city=${city}&state=${state}&country=${country}&zip=${zipCode}`,
        {
          headers: {
            Authorization: `Bearer ${sessionToken}`,
          },
        },
      );
      const { contracts } = response?.data;
      setContractsListing(contracts?.data);
      setHasNextPage(contracts?.last_page > paginationValue);
      setHasPreviousPage(paginationValue > 1);
    } catch (error) {
      setLoading(false);
    } finally {
      setTableLoading(false);
      setLoading(false);
      setToggleLoadData(false);
      setBtnLoading(false);
      handleActionModal("rescheduleNextOrderModal", false);
      handleActionModal("editFrequencyModal", false);
      handleActionModal("editSubscriptionProductModal", false);
      handleActionModal("swapModal", false);
      handleActionModal("cancelSubscriptionModal", false);
      handleActionModal("activeSubscriptionModal", false);
      handleActionModal("pauseSubscriptionModal", false);
    }
  };

  useEffect(() => {
    if (toggleLoadData) fetchSubscriptionContracts();
  }, [toggleLoadData, queryValue, paginationValue, selected, createdDate, city, state, country, zipCode]);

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
      const data = cancellation_flow?.data && JSON.parse(cancellation_flow?.data);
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

  const handlePagination = (value) => {
    if (value == "next") {
      setPaginationValue(paginationValue + 1);
    } else {
      setPaginationValue(paginationValue - 1);
    }
    setTableLoading(true);
    setToggleLoadData(true);
  };

  const togglePopoverActive = useCallback((id) => {
    setPopoverActive((popoverActive) => ({
      ...popoverActive,
      [id]: !popoverActive[id],
    }));
  }, []);

  const handleChangeActionData = (fieldName, value) => {
    if (fieldName === "nextOrderDate") {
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

  const tabs = itemStrings.map((item, index) => ({
    content: item,
    index,
    onAction: () => {},
    id: `${item}-${index}`,
    isLocked: index === 0,
  }));

  const handleCreatedDateChange = useCallback((newRange) => {
    setCreatedDate({
      title: newRange.title, // Set the title
      period: newRange.period, // Set the period
    });
    setToggleLoadData(true);
    setTableLoading(true);
  }, []);

  const handleCityChange = useCallback((value) => {
    setCity(value);
    setToggleLoadData(true);
    setTableLoading(true);
  }, []);
  const handleStateChange = useCallback((value) => {
    setState(value);
    setToggleLoadData(true);
    setTableLoading(true);
  }, []);
  const handleZipCodeChange = useCallback((value) => {
    setZipCode(value);
    setToggleLoadData(true);
    setTableLoading(true);
  }, []);
  const handleCountryChange = useCallback((value) => {
    setCountry(value);
    setToggleLoadData(true);
    setTableLoading(true);
  }, []);
  const handleFiltersQueryChange = useCallback((value) => {
    setQueryValue(value);
    setToggleLoadData(true);
    setTableLoading(true);
  }, []);

  const handleCreatedDateRemove = useCallback(() => {
    setCreatedDate(undefined);
    setToggleLoadData(true);
  }, []);
  const handleCityValueRemove = useCallback(() => {
    setCity("");
    setToggleLoadData(true);
  }, []);
  const handleStateValueRemove = useCallback(() => {
    setState("");
    setToggleLoadData(true);
  }, []);
  const handleZipCodeValueRemove = useCallback(() => {
    setZipCode("");
    setToggleLoadData(true);
  }, []);
  const handleCountryValueRemove = useCallback(() => {
    setCountry("");
    setToggleLoadData(true);
  }, []);
  const handleQueryValueRemove = useCallback(() => {
    setQueryValue("");
    setToggleLoadData(true);
  }, []);

  const handleFiltersClearAll = useCallback(() => {
    handleCreatedDateRemove();
    handleCityValueRemove();
    handleStateValueRemove();
    handleZipCodeValueRemove();
    handleCountryValueRemove();
    handleQueryValueRemove();
  }, [
    handleCreatedDateRemove,
    handleCityValueRemove,
    handleStateValueRemove,
    handleZipCodeValueRemove,
    handleCountryValueRemove,
    handleQueryValueRemove,
  ]);

  const filters = [
    {
      key: "createdDate",
      label: "Created date",
      filter: <DateRangePicker onRangeChange={handleCreatedDateChange} />,
      shortcut: true,
    },
    {
      key: "city",
      label: "City",
      filter: (
        <BlockStack gap={"300"}>
          <TextField label="City" value={city} onChange={handleCityChange} autoComplete="off" />
        </BlockStack>
      ),
      shortcut: true,
    },
    {
      key: "state",
      label: "State/province",
      filter: (
        <BlockStack gap={"300"}>
          <TextField label="State/province" value={state} onChange={handleStateChange} autoComplete="off" />
        </BlockStack>
      ),
      shortcut: true,
    },
    {
      key: "zipCode",
      label: "Zip code",
      filter: (
        <BlockStack gap={"300"}>
          <TextField label="Zip code" value={zipCode} onChange={handleZipCodeChange} autoComplete="off" />
        </BlockStack>
      ),
      shortcut: true,
    },
    {
      key: "country",
      label: "Country",
      filter: <TextField label="Country" value={country} onChange={handleCountryChange} autoComplete="off" />,
      shortcut: true,
    },
  ];

  const appliedFilters = [];
  if (createdDate && !isEmpty(createdDate)) {
    const key = "createdDate";
    appliedFilters.push({
      key,
      label: disambiguateLabel(key, createdDate),
      onRemove: handleCreatedDateRemove,
    });
  }

  if (city && !isEmpty(city)) {
    const key = "city";
    appliedFilters.push({
      key,
      label: disambiguateLabel(key, city),
      onRemove: handleCityValueRemove,
    });
  }

  if (state && !isEmpty(state)) {
    const key = "state";
    appliedFilters.push({
      key,
      label: disambiguateLabel(key, state),
      onRemove: handleStateValueRemove,
    });
  }

  if (zipCode && !isEmpty(zipCode)) {
    const key = "zipCode";
    appliedFilters.push({
      key,
      label: disambiguateLabel(key, zipCode),
      onRemove: handleZipCodeValueRemove,
    });
  }

  if (country && !isEmpty(country)) {
    const key = "country";
    appliedFilters.push({
      key,
      label: disambiguateLabel(key, country),
      onRemove: handleCountryValueRemove,
    });
  }

  const resourceName = {
    singular: "subscription",
    plural: "subscriptions",
  };

  const rowMarkup = contractsListing?.map((contract, index) => {
    const subscriptionId = contract?.shopify_contract_id?.split("/").pop();
    const productsData = contract?.data && JSON.parse(contract?.data);
    const subscriptionContractData =
      contract?.subscription_contract?.data && JSON.parse(contract?.subscription_contract?.data);

    return (
      <IndexTable.Row id={contract?.id} key={contract?.id} position={index}>
        <IndexTable.Cell>
          <Link monochrome onClick={() => navigate(`/subscription/subscriptions/${subscriptionId}`)} removeUnderline>
            <Text variant="bodyMd" fontWeight="bold" as="span">
              {subscriptionId}
            </Text>
          </Link>
        </IndexTable.Cell>
        <IndexTable.Cell>
          <div className="max-w-[110px] whitespace-break-spaces">{productsData?.title}</div>
        </IndexTable.Cell>
        <IndexTable.Cell>{window.SHOPCURRENCY || '$'}{Number(productsData?.currentPrice?.amount).toFixed(2)}</IndexTable.Cell>
        <IndexTable.Cell>{productsData?.quantity}</IndexTable.Cell>
        <IndexTable.Cell>
          <div className="max-w-[100px] whitespace-break-spaces">
            Ships {subscriptionContractData?.deliveryPolicy?.intervalCount}{" "}
            {`${subscriptionContractData?.deliveryPolicy?.interval.toLowerCase()}${
              Number(subscriptionContractData?.deliveryPolicy?.intervalCount) > 1 ? "s" : ""
            }`}
            , Charges {subscriptionContractData?.billingPolicy?.intervalCount}{" "}
            {`${subscriptionContractData?.billingPolicy?.interval.toLowerCase()}${
              Number(subscriptionContractData?.billingPolicy?.intervalCount) > 1 ? "s" : ""
            }`}
          </div>
        </IndexTable.Cell>
        <IndexTable.Cell>{dateFormat(contract?.subscription_contract?.nextBillingDate, "mediumDate")}</IndexTable.Cell>
        <IndexTable.Cell>
          <Link
            monochrome
            onClick={() =>
              navigate(`/subscription/customers/${contract?.subscription_contract?.customer_data?.shopify_customer_id}`)
            }
            removeUnderline
          >
            <Tooltip content="View customer">
              <Text variant="bodyMd" fontWeight="bold" as="span">
                {contract?.subscription_contract?.customer_data?.name}
              </Text>
            </Tooltip>
          </Link>
        </IndexTable.Cell>
        <IndexTable.Cell>
          <Badge
            tone={
              contract?.subscription_contract?.contractStatus === "ACTIVE"
                ? "success"
                : contract?.subscription_contract?.contractStatus === "PAUSED"
                ? "warning"
                : "critical"
            }
          >
            {contract?.subscription_contract?.contractStatus === "ACTIVE"
              ? "Active"
              : contract?.subscription_contract?.contractStatus === "PAUSED"
              ? "Paused"
              : "Cancelled"}
          </Badge>
        </IndexTable.Cell>
        <IndexTable.Cell>
          <Popover
            active={popoverActive[contract?.id]}
            activator={
              <Button onClick={() => togglePopoverActive(contract?.id)} disclosure>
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
                    const currentDate = new Date(contract?.subscription_contract?.nextBillingDate);
                    const year = currentDate.getFullYear();
                    const month = String(currentDate.getMonth() + 1).padStart(2, "0"); // Month is zero-based
                    const day = String(currentDate.getDate()).padStart(2, "0");
                    setActionData((prevFieldObject) => ({
                      ...prevFieldObject,
                      ["nextOrderDate"]: `${year}-${month}-${day}`,
                    }));
                    handleActionModal("rescheduleNextOrderModal", true);
                    setSubscriptionContract(contract);
                  },
                },
                {
                  content: "Edit frequency",
                  icon: EditMajor,
                  onAction: () => {
                    setActionData((prevFieldObject) => ({
                      ...prevFieldObject,
                      delivery_interval: subscriptionContractData?.billingPolicy?.intervalCount,
                      delivery_interval_type: subscriptionContractData?.billingPolicy?.interval,
                      chargeEvery: subscriptionContractData?.billingPolicy?.intervalCount,
                    }));
                    setSubscriptionContract(contract);
                    handleActionModal("editFrequencyModal", true);
                  },
                },
                {
                  content: "Edit subscription product",
                  icon: EditMajor,
                  onAction: () => {
                    handleActionModal("editSubscriptionProductModal", true);
                    setSubscriptionContract(contract);
                    setActionData((prevFieldObject) => ({
                      ...prevFieldObject,
                      subscriptionProductQuantity: productsData?.quantity,
                      subscriptionProductRecurringPrice: productsData?.currentPrice?.amount,
                    }));
                  },
                },
                {
                  content: "Swap",
                  icon: TransferOutMajor,
                  onAction: () => {
                    setLineItemData(productsData);
                    setSubscriptionContract(contract);
                    setModalLoading(true);
                    setToggleLoadProducts(true);
                    handleActionModal("swapModal", true);
                  },
                },
                ...(contract?.subscription_contract?.contractStatus === "ACTIVE"
                  ? [
                      {
                        content: "Pause subscription",
                        icon: PauseCircleMajor,
                        onAction: () => {
                          handleActionModal("pauseSubscriptionModal", true);
                          setSubscriptionContract(contract);
                        },
                      },
                      {
                        content: "Cancel subscription",
                        icon: CircleCancelMajor,
                        onAction: () => {
                          setModalLoading(true);
                          setToggleLoadReasons(true);
                          setSubscriptionContract(contract);
                          handleActionModal("cancelSubscriptionModal", true);
                        },
                      },
                    ]
                  : contract?.subscription_contract?.contractStatus === "PAUSED"
                  ? [
                      {
                        content: "Active subscription",
                        icon: StatusActiveMajor,
                        onAction: () => {
                          handleActionModal("activeSubscriptionModal", true);
                          setSubscriptionContract(contract);
                        },
                      },
                      {
                        content: "Cancel subscription",
                        icon: CircleCancelMajor,
                        onAction: () => {
                          setSubscriptionContract(contract);
                          setModalLoading(true);
                          setToggleLoadReasons(true);
                          handleActionModal("cancelSubscriptionModal", true);
                        },
                      },
                    ]
                  : contract?.subscription_contract?.contractStatus === "CANCELLED"
                  ? [
                      {
                        content: "Active subscription",
                        icon: StatusActiveMajor,
                        onAction: () => {
                          handleActionModal("activeSubscriptionModal", true);
                          setSubscriptionContract(contract);
                        },
                      },
                      {
                        content: "Pause subscription",
                        icon: PauseCircleMajor,
                        onAction: () => {
                          handleActionModal("pauseSubscriptionModal", true);
                          setSubscriptionContract(contract);
                        },
                      },
                    ]
                  : []),
              ]}
            />
          </Popover>
        </IndexTable.Cell>
      </IndexTable.Row>
    );
  });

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
    let sessionToken = await getSessionToken(appBridge);
    setBtnLoading((prev) => ({
      ...prev,
      [btnLoading]: !prev[btnLoading],
    }));

    try {
      const formData = {
        contractId: subscriptionContract?.shopify_contract_id,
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
        contractId: subscriptionContract?.shopify_contract_id,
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
    const data = subscriptionContract?.data && JSON.parse(subscriptionContract?.data);

    try {
      const formData = {
        contractId: subscriptionContract?.shopify_contract_id,
        lineId: data?.id,
        variantId: data?.variantId,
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
        contractId: subscriptionContract?.shopify_contract_id,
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
    setBtnLoading((prev) => ({
      ...prev,
      [btnLoading]: !prev[btnLoading],
    }));

    const sessionToken = await getSessionToken(appBridge);
    try {
      const formData = {
        contractId: subscriptionContract?.shopify_contract_id,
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
        contractId: subscriptionContract?.shopify_contract_id,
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
        contractId: subscriptionContract?.shopify_contract_id,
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

  const pages = [
    { name: "Subscription", href: "/", current: false },
    { name: "Subscriptions", href: "#", current: false },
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
                                        ${product?.variants[0]?.price.toFixed(2)} USD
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
                                          ${variant?.price.toFixed(2)} USD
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
                      renderChildren: (isSelected) => {
                        if (!isSelected) return;

                        if (isSelected && reason?.cancellation_option?.includes("no_incentive")) {
                          return;
                        }
                        return (
                          <>
                            {reason?.offer?.includes("apply_discount") ? (
                              <BlockStack gap={"200"}>
                                <Text variant="bodyMd">
                                  We’re offering you a {reason?.discount}% discount to keep your subscription. If you
                                  still want to cancel, you can proceed.
                                </Text>
                                <Box>
                                  <Button variant="primary" size="medium" textAlign="center">
                                    Apply
                                  </Button>
                                </Box>
                              </BlockStack>
                            ) : reason?.offer?.includes("skip_next_charge") ? (
                              <BlockStack gap={"200"}>
                                <Text variant="bodyMd">
                                  We can skip your next order to give you some flexibility. If you still prefer to
                                  cancel, you can proceed.
                                </Text>
                                <Box>
                                  <Button variant="primary" size="medium" textAlign="center">
                                    Skip
                                  </Button>
                                </Box>
                              </BlockStack>
                            ) : reason?.offer?.includes("delay_subscription") ? (
                              <BlockStack gap={"200"}>
                                <Text variant="bodyMd">
                                  You can delay your subscription to a later date. If you’d rather cancel, you can
                                  proceed.
                                </Text>
                                <TextField label="How many days?" />
                                <Box>
                                  <Button variant="primary" size="medium" textAlign="center">
                                    Delay
                                  </Button>
                                </Box>
                              </BlockStack>
                            ) : reason?.offer?.includes("swap_product") ? (
                              <BlockStack gap={"200"}>
                                <Text variant="bodyMd">
                                  Not satisfied? You can swap to a different product. If you’d still like to cancel, you
                                  can proceed.
                                </Text>
                                <Box>
                                  <Button variant="primary" size="medium" textAlign="center">
                                    Swap
                                  </Button>
                                </Box>
                              </BlockStack>
                            ) : (
                              ""
                            )}
                          </>
                        );
                      },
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

      {loading ? (
        <SkeltonPageForTable />
      ) : (
        <Page title="Subscriptions"
              // subtitle={
            //     <BlockStack style={{justifyContent:'start'}}>
            // <img style={{width:'10px'}} src={'/web/frontend/assets/userGuid.svg'} /> <Link url={'https://script-and-theory.gitbook.io/all-in-one-commerce-docs/subscription/subscriptions'}   removeUnderline={true} monochrome={'6d7175'}   external={'6d7175'} target={'_blank'}>User guide</Link>
            //     </BlockStack>
            //   }
        >
          <Layout>
            <Layout.Section>
              <Card padding={"0"}>
                <IndexFilters
                  loading={tableLoading}
                  // sortOptions={sortOptions}
                  sortSelected={sortSelected}
                  queryValue={queryValue}
                  queryPlaceholder="Searching in all"
                  onQueryChange={handleFiltersQueryChange}
                  onQueryClear={() => {
                    setQueryValue("");
                    setToggleLoadData(true);
                    setTableLoading(true);
                  }}
                  onSort={setSortSelected}
                  cancelAction={{
                    onAction: onHandleCancel,
                    disabled: false,
                    loading: false,
                  }}
                  tabs={tabs}
                  selected={selected}
                  onSelect={(selected) => {
                    setTableLoading(true);
                    setSelected(selected);
                    setToggleLoadData(true);
                  }}
                  canCreateNewView={false}
                  filters={filters}
                  appliedFilters={appliedFilters}
                  onClearAll={handleFiltersClearAll}
                  mode={mode}
                  setMode={setMode}
                />
                <IndexTable
                  resourceName={resourceName}
                  itemCount={contractsListing?.length || []}
                  selectable={false}
                  headings={[
                    { title: "Subscription ID" },
                    { title: "Product/Variant" },
                    { title: "Price" },
                    { title: "Quantity" },
                    { title: "Frequency" },
                    { title: "Next charge date" },
                    { title: "Customer" },
                    { title: "Status" },
                    { title: "Action", hidden: true },
                  ]}
                  pagination={{
                    hasNext: hasNextPage ? true : false,
                    onNext: () => handlePagination("next"),
                    hasPrevious: hasPreviousPage ? true : false,
                    onPrevious: () => handlePagination("prev"),
                  }}
                >
                  {rowMarkup}
                </IndexTable>
              </Card>
            </Layout.Section>
            <Layout.Section></Layout.Section>
          </Layout>
          {toastErrorMsg}
          {toastSuccessMsg}
        </Page>
      )}
    </>
  );
}

function disambiguateLabel(key, value) {
  console.log("value", value);
  switch (key) {
    case "createdDate":
      return `Created date: ${formatDate(value?.period?.since)} - ${formatDate(value?.period?.until)}`;
    case "price":
      return value && value?.type && value?.type[0] !== "Within this range"
        ? `Price: ${value?.type || ""} ${value?.type == "Equals" ? "to" : ""} ${value?.value || ""}`
        : `Price: ${value?.type || ""} ${value?.greater_than_or_equal_to || ""} - ${
            value?.less_than_or_equal_to || ""
          }`;
    case "prepaid":
      return `Prepaid: ${value}`;
    case "status":
      return `Status: ${value}`;
    case "city":
      return `City: ${value}`;
    case "state":
      return `State/province: ${value || ""}`;
    case "zipCode":
      return `Zipe code: ${value || ""}`;
    case "country":
      return `Country: ${value || ""}`;
    default:
      return value;
  }
}

function isEmpty(value) {
  if (Array.isArray(value)) {
    return value.length === 0;
  } else {
    return value === "" || value == null;
  }
}
