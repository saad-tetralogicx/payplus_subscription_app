import React, { useCallback, useEffect, useState } from "react";
import SkeletonLoading from "./SkeletonLoading";
import Subscription from "./Subscription";
import DropdownMenu from "./DropdownMenu";
import Modal from "./Modal";
import Toast from "./Toast";
import GridSkeleton from "./GridSkeleton";
import CountrySelect from "./CountrySelect";
import Sidebar from "./Sidebar";
import OrdersListing from "./OrdersListing";
import OrderDetails from "./OrderDetails";
import Addresses from "./Addresses";
import Home from "./Home";
import UpcomingOrderDetails from "./UpcomingOrderDetails";
import SubscriptionDetails from "./SubscriptionDetails";

export default function App() {
  const API_URL = "/a/data";
  const currencySymbol = window.CUSTOMER_PORTAL_CONFIG.currency.symbol;
  const [activeSection, setActiveSection] = useState("orders");
  const [toast, setToast] = useState(null);
  const [loading, setLoading] = useState(true);
  const [btnLoading, setBtnLoading] = useState(false);
  const [paginationValue, setPaginationValue] = useState(1);
  const [hasNextPage, setHasNextPage] = useState(true);
  const [hasPreviousPage, setHasPreviousPage] = useState(false);

  // -------------- ORDERS STATES --------------
  const [selectedOrderTab, setSelectedOrderTab] = useState("Previous Orders");
  const [orders, setOrders] = useState([]);
  const [previousOrders, setPreviousOrders] = useState([]);
  const [upcomingOrders, setUpcomingOrders] = useState([]);
  const [activeOrder, setActiveOrder] = useState(null);
  const [orderDetails, setOrderDetails] = useState(null);
  const [upcomingOrderDetails, setUpcomingOrderDetails] = useState(null);

  const [error, setError] = useState(null);
  const [modalLoading, setModalLoading] = useState(true);

  // -------------- ADDRESSES STATES --------------
  const [provincesData, setProvincesData] = useState([]);
  const [customerAddresses, setCustomerAddresses] = useState(null);
  const [addNewAddressModal, setAddNewAddressModal] = useState(false);
  const [deleteAddressModal, setDeleteAddressModal] = useState(false);
  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    company: "",
    address1: "",
    address2: "",
    country: "",
    city: "",
    province: "",
    zip: "",
    phone: "",
    default: false,
  });
  const [selectedAddress, setSelectedAddress] = useState(null);

  // -------------- SUBSCRIPTION STATES --------------
  const [selectedSubTab, setSelectedSubTab] = useState("Active");
  const [allSubscriptions, setAllSubscriptions] = useState([]);
  const [activeSubscriptions, setActiveSubscriptions] = useState([]);
  const [inActiveSubscriptions, setInActiveSubscriptions] = useState([]);
  const [activeSubscription, setActiveSubscription] = useState(null);
  const [activeSubscriptionLine, setActiveSubscriptionLine] = useState(null);
  const [subscriptionDetails, setSubscriptionDetails] = useState(null);
  const [productsData, setProductsData] = useState(null);
  const [subscriptionContractData, setSubscriptionContractData] = useState(null);
  const [validUpsellProducts, setValidUpsellProducts] = useState([]);
  const [validProfileData, setValidProfileData] = useState(null);
  const [upsellProductDetails, setUpsellProductDetails] = useState(null);
  const [generalUpsellProfileData, setGeneralUpsellProfileData] = useState(null);
  const [customerPermissions, setCustomerPermissions] = useState([]);

  const [modals, setModals] = useState({
    rescheduleNextOrderModal: false,
    editSubscriptionProductModal: false,
    swapModal: false,
    cancelSubscriptionModal: false,
    activeSubscriptionModal: false,
    pauseSubscriptionModal: false,
    editLineItemPropertiesModal: false,
    removeSubscriptionProductModal: false,
    skipOrderModal: false,
    orderNoteModal: false,
    orderAttributesModal: false,
    upcomingOrderRescheduleModal: false,
    processOrderModal: false,
    removeDiscountModal: false,
    applyDiscountModal: false,
    addProductToSubscriptionModal: false,
    moveAddressModal: false,
    editAddressModal: false,
    updatePaymentModal: false,
    addUpsellProductModal: false,
  });
  const [formData, setFormData] = useState({
    rescheduleSelectedDate: "",
    productQuantity: "",
    orderNote: "",
    selectedReason: "",
    selectedReasonOtherText: "",
    upcomingOrderRescheduleDate: "",
    discountCode: "",
    selectedSubscriptionAddress: "",
    selectedDelay: "",
    selectedPaymentMethod: "",
    upsellProductVariant: "",
    upsellSettings: null,
    upsellProductQuantity: 1,
    selectedPurchaseType: "",
  });

  console.log("formData", formData);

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

  const delayOptions = {
    DAY: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], // days
    WEEK: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], // weeks
    MONTH: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], // months
    YEAR: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], // year
  };

  const [lineItemProperties, setLineItemProperties] = useState([]);

  const [orderAttributes, setOrderAttributes] = useState([]);

  const [cancellationFlowData, setCancellationFlowData] = useState(null);
  const [reasons, setReasons] = useState([]);
  const [customerData, setCustomerData] = useState(null);
  const [customerPortalData, setCustomerPortalData] = useState(null);
  const [portalTemplates, setPortalTemplates] = useState([]);
  const [translationData, setTranslationData] = useState(null);

  const [modalSearch, setModalSearch] = useState("");
  const [toggleLoadProducts, setToggleLoadProducts] = useState(false);
  const [modalProductsList, setModalProductsList] = useState([]);
  const [productsList, setProductsList] = useState([]);
  const [nextPageUrl, setNextPageUrl] = useState("");
  const [selectedVariantId, setSelectedVariantId] = useState(null);
  const [selectedVariant, setSelectedVariant] = useState(null);

  const [discountId, setDiscountId] = useState(null);

  const fetchSubscrriptionCustomerPortal = async () => {
    try {
      const response = await fetch(`${API_URL}/customer-subscription-customer-portal`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          shop: window.CUSTOMER_PORTAL_CONFIG.shopDomain,
          customer_id: window.CUSTOMER_PORTAL_CONFIG.customerId,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const {
        cancellation_flow,
        customer,
        customer_portal,
        payment_setting,
        subscription_widget,
        language_subscription_translation,
        subscription_translation,
        portal_templates,
      } = await response.json();
      const cancellationFlowData = JSON.parse(cancellation_flow?.data);
      const selectedLanguage = language_subscription_translation?.find((item) => item.language_code === window.CUSTOMER_PORTAL_CONFIG.storeLanguage);
      setTranslationData(JSON.parse(selectedLanguage?.data) || null);
      setCancellationFlowData(cancellationFlowData || null);
      setReasons(cancellationFlowData?.reasons || []);
      setCustomerData(customer || null);
      setCustomerPortalData(JSON.parse(customer_portal?.data) || null);
      setPortalTemplates(portal_templates || []);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    fetchSubscrriptionCustomerPortal();
  }, []);

  const fetchProductsData = async () => {
    try {
      const response = await fetch(`${API_URL}/customer-subscription-product-variants?search=${modalSearch}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          shop: window.CUSTOMER_PORTAL_CONFIG.shopDomain,
          customer_id: window.CUSTOMER_PORTAL_CONFIG.customerId,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const { products } = await response.json();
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
    } catch (err) {
      setError(err.message);
    } finally {
      setModalLoading(false);
    }
  };

  useEffect(() => {
    if (toggleLoadProducts) {
      fetchProductsData();
    }
  }, [toggleLoadProducts, modalSearch]);

  useEffect(() => {
    const {
      order_id: orderId,
      subscription_id: subscriptionId,
      subscription_line_id: subscriptionLineId,
    } = Object.fromEntries(new URLSearchParams(window.location.search));
    orderId && setActiveOrder(orderId);
    subscriptionId && setActiveSubscription(subscriptionId);
    subscriptionLineId && setActiveSubscriptionLine(subscriptionLineId);
  }, []);

  const handleActiveSection = (section) => {
    // Toggle the loading state for the given section
    setLoading((prev) => ({ ...prev, [section]: !prev[section] }));

    // Update the active section
    showSection(section);

    // Remove specific query parameters from the URL
    const queryParams = new URLSearchParams(window.location.search);

    // Check and delete subscription_id separately
    if (queryParams.has("subscription_id")) {
      queryParams.delete("subscription_id");
    }

    if (queryParams.has("subscription_line_id")) {
      queryParams.delete("subscription_line_id");
    }

    // Check and delete order_id separately
    if (queryParams.has("order_id")) {
      queryParams.delete("order_id");
    }

    // Update the browser's URL
    const newUrl = `${window.location.pathname}${queryParams.toString() ? "?" + queryParams.toString() : ""}`;
    window.history.pushState(null, "", newUrl);

    // Reset dependent states
    setActiveSubscription(null);
    setActiveSubscriptionLine(null);
    setSubscriptionDetails(null);
    setProductsData(null);
    setSubscriptionContractData(null);
    setActiveOrder(null);
    setOrderDetails(null);
  };

  const handleInputChange = (event) => {
    const { name, value } = event.target;

    if (name === "upsellProductVariant") {
      setFormData((prevData) => ({
        ...prevData,
        upsellProductVariant: value,
        upsellSettings: upsellProductDetails?.product_variants?.find((variant) => Number(variant.shopify_variant_id) === Number(value))
          ?.upsellSettings,
      }));
    } else {
      setFormData((prevData) => ({
        ...prevData,
        [name]: value,
      }));
    }
  };

  const handleSubSelectChange = (event) => {
    setSelectedSubTab(event.target.value);
  };

  const handleSubTabClick = (tab) => {
    setSelectedSubTab(tab);
  };

  const handleOrderSelectChange = (event) => {
    setSelectedOrderTab(event.target.value);
  };

  const handleOrderTabClick = (tab) => {
    setSelectedOrderTab(tab);
  };

  useEffect(() => {
    const queryParams = new URLSearchParams(window.location.search);
    const section = queryParams.get("page") || "orders";
    setActiveSection(section);
    setLoading((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  }, []);

  const fetchOrders = useCallback(async () => {
    try {
      const response = await fetch(`${API_URL}/customer-orders?page=${paginationValue}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          shop: window.CUSTOMER_PORTAL_CONFIG.shopDomain,
          customer_id: window.CUSTOMER_PORTAL_CONFIG.customerId,
        }),
      });

      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

      const { previousOrders, upcomingOrders, orders, customer } = await response.json();
      setOrders(customer?.orders || []);
      setPreviousOrders(previousOrders || []);
      setUpcomingOrders(upcomingOrders || []);
      setHasNextPage(orders?.last_page > paginationValue);
      setHasPreviousPage(paginationValue > 1);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
      setBtnLoading(false);
      handleCloseModal("skipOrderModal", false);
      handleCloseModal("removeSubscriptionProductModal", false);
      handleCloseModal("orderAttributesModal", false);
      handleCloseModal("orderNoteModal", false);
      handleCloseModal("processOrderModal", false);
      handleCloseModal("removeDiscountModal", false);
      handleCloseModal("applyDiscountModal", false);
      handleCloseModal("addUpsellProductModal", false);
      setUpcomingOrderDetails(null);
      setToast(null);
    }
  }, [paginationValue, API_URL]);

  useEffect(() => {
    if (activeSection === "orders") fetchOrders();
  }, [activeSection, paginationValue]);

  const handlePagination = (value) => {
    if (value == "next") {
      setPaginationValue(paginationValue + 1);
    } else {
      setPaginationValue(paginationValue - 1);
    }
  };

  const showSection = (section) => {
    // Update the URL with the new section
    const queryParams = new URLSearchParams(window.location.search);
    queryParams.set("page", section);
    const newUrl = `${window.location.pathname}?${queryParams.toString()}`;

    // Push the new URL to the browser history
    window.history.pushState(null, "", newUrl);

    // Update the active section state
    setActiveSection(section);
  };

  useEffect(() => {
    const handlePopState = () => {
      const path = window.location.pathname;
      const match = path.match(/^\/account(?:\/([^/]+))?/);
      setActiveSection(match && match[1] ? match[1] : "");
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  useEffect(() => {
    if (activeOrder) {
      const fetchOrderDetails = async () => {
        setLoading(true);
        try {
          const response = await fetch(`${API_URL}/customer-order-details/${activeOrder}`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              shop: window.CUSTOMER_PORTAL_CONFIG.shopDomain,
              customer_id: window.CUSTOMER_PORTAL_CONFIG.customerId,
            }),
          });

          if (!response.ok) {
            throw new Error("Failed to fetch order details");
          }
          const data = await response.json();

          if (data?.status === "success") {
            setOrderDetails(data?.order || null);
          } else {
            setBtnLoading(false);
            setToast({ message: data?.message, type: "error" });
          }
        } catch (error) {
          console.error("Error fetching order details:", error);
        } finally {
          setLoading(false);
        }
      };

      fetchOrderDetails();
    }
  }, [activeOrder]);

  const handleSelectOrder = (order) => {
    const orderId = order.shopify_order_id;
    // Update the URL with the selected order ID
    const queryParams = new URLSearchParams(window.location.search);
    queryParams.set("order_id", orderId);
    const newUrl = `${window.location.pathname}?${queryParams.toString()}`;
    window.history.pushState(null, "", newUrl);

    setOrderDetails(null);
    setActiveOrder(orderId);
  };

  const handleSelectUpcomingOrder = (order) => {
    const orderId = order.shopify_contract_id?.split("/").pop();
    // Update the URL with the selected order ID
    const queryParams = new URLSearchParams(window.location.search);
    queryParams.set("order_id", orderId);
    const newUrl = `${window.location.pathname}?${queryParams.toString()}`;
    window.history.pushState(null, "", newUrl);

    setUpcomingOrderDetails(order);
  };

  const handleBackToTable = () => {
    // Remove the order_id from the URL
    const queryParams = new URLSearchParams(window.location.search);
    queryParams.delete("order_id");
    const newUrl = `${window.location.pathname}?${queryParams.toString()}`;
    window.history.pushState(null, "", newUrl);

    // Reset the active order and details
    setActiveOrder(null);
    setOrderDetails(null);
    setUpcomingOrderDetails(null);
  };

  // -------------------------- ADDRESS SECTION --------------------------

  const fetchAddresses = async () => {
    try {
      const response = await fetch(`${API_URL}/customer-addresses-and-payment-methods`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          shop: window.CUSTOMER_PORTAL_CONFIG.shopDomain,
          customer_id: window.CUSTOMER_PORTAL_CONFIG.customerId,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const { customer, status } = await response.json();
      if (status === "success") {
        const transformedAddresses = customer?.customer_addresses.map((address) => {
          const parsedData = JSON.parse(address.data);
          return {
            id: parsedData?.id,
            first_name: parsedData?.first_name || "",
            last_name: parsedData?.last_name || "",
            company: parsedData?.company || "",
            address1: parsedData?.address1 || "",
            address2: parsedData?.address2 || "",
            city: parsedData?.city || "",
            province: parsedData?.province || "",
            country: parsedData?.country || "",
            zip: parsedData.zip || "",
            phone: parsedData.phone || "",
            name: parsedData.name || "",
            province_code: parsedData.province_code || "",
            country_code: parsedData?.country_code || "",
            country_name: parsedData?.country_name || "",
            default: parsedData?.default,
          };
        });
        setCustomerAddresses(transformedAddresses || []);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
      setBtnLoading(false);
      setAddNewAddressModal(false);
      setDeleteAddressModal(false);
      setForm({
        first_name: "",
        last_name: "",
        company: "",
        address1: "",
        address2: "",
        country: "",
        city: "",
        province: "",
        zip: "",
        phone: "",
        default: false,
      });
      setTimeout(() => {
        setToast(null);
      }, 1000);
    }
  };

  useEffect(() => {
    if (activeSection === "address") fetchAddresses();
  }, [activeSection]);

  const handleAddNew = () => {
    setSelectedAddress(null);
    setAddNewAddressModal(true);
  };

  const handleEdit = (address) => {
    setSelectedAddress(address);
    setAddNewAddressModal(true);
    setForm({
      first_name: address?.first_name,
      last_name: address?.last_name,
      company: address?.company,
      address1: address?.address1,
      address2: address?.address2,
      country: address?.country,
      province: address?.province,
      city: address?.city,
      zip: address?.zip,
      phone: address?.phone,
      default: address?.default,
    });
  };

  const handleDelete = (address) => {
    setSelectedAddress(address);
    setDeleteAddressModal(true);
  };

  const closeModal = () => {
    setAddNewAddressModal(false);
    setSelectedAddress(null);
    setForm({
      first_name: "",
      last_name: "",
      company: "",
      address1: "",
      address2: "",
      country: "",
      province: "",
      city: "",
      zip: "",
      phone: "",
      default: false,
    });
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (name === "country") {
      const selectedOption = e.target.options[e.target.selectedIndex];
      const provincesData = JSON.parse(selectedOption.getAttribute("data-provinces") || "[]");

      if (provincesData.length > 0 && provincesData[0].length > 0) {
        setProvincesData(provincesData || []);
      } else {
        setProvincesData([]);
      }
      setForm({
        ...form,
        [name]: value,
      });
    } else {
      setForm({
        ...form,
        [name]: type === "checkbox" ? checked : value,
      });
    }
  };

  const handleAddAddress = async (btnLoading) => {
    if (!form.first_name || !form.last_name || !form.address1) {
      alert("Please fill in all required fields.");
      return;
    }

    setBtnLoading((prev) => ({
      ...prev,
      [btnLoading]: !prev[btnLoading],
    }));

    try {
      const response = await fetch(`${API_URL}/customer-addresses-create`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          shop: window.CUSTOMER_PORTAL_CONFIG.shopDomain,
          customer_id: window.CUSTOMER_PORTAL_CONFIG.customerId,
          first_name: form?.first_name,
          last_name: form?.last_name,
          company: form?.company,
          address1: form?.address1,
          address2: form?.address2,
          country: form?.country,
          city: form?.city,
          province: form?.province,
          province_code: "",
          country_code: "",
          zip: form?.zip,
          phone: form?.phone,
          default: form?.default,
        }),
      });
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      if (data?.status === "success") {
        setToast({ message: data?.message, type: "success" });
        setTimeout(() => {
          fetchAddresses();
        }, 1000);
      } else {
        setToast({ message: data?.message, type: "error" });
        setBtnLoading(false);
      }
    } catch (error) {
      console.error("Error sending addresses:", error);
      alert("An error occurred while sending data.");
      setBtnLoading(false);
    }
  };

  const handleEditAddress = async (btnLoading) => {
    if (!form.first_name || !form.last_name || !form.address1) {
      alert("Please fill in all required fields.");
      return;
    }

    setBtnLoading((prev) => ({
      ...prev,
      [btnLoading]: !prev[btnLoading],
    }));

    try {
      const response = await fetch(`${API_URL}/customer-addresses-update`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          shop: window.CUSTOMER_PORTAL_CONFIG.shopDomain,
          customer_id: window.CUSTOMER_PORTAL_CONFIG.customerId,
          shopify_address_id: selectedAddress?.id,
          first_name: form?.first_name,
          last_name: form?.last_name,
          company: form?.company,
          address1: form?.address1,
          address2: form?.address2,
          country: form?.country,
          city: form?.city,
          province: form?.province,
          province_code: "",
          country_code: "",
          zip: form?.zip,
          phone: form?.phone,
          default: form?.default,
        }),
      });
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      if (data?.status === "success") {
        setToast({ message: data?.message, type: "success" });
        setTimeout(() => {
          fetchAddresses();
        }, 1000);
      } else {
        setToast({ message: data?.message, type: "error" });
        setBtnLoading(false);
      }
    } catch (error) {
      console.error("Error sending addresses:", error);
      setBtnLoading(false);
      alert("An error occurred while sending data.");
    }
  };

  const handleDeleteAddress = async (btnLoading) => {
    setBtnLoading((prev) => ({
      ...prev,
      [btnLoading]: !prev[btnLoading],
    }));

    try {
      const response = await fetch(`${API_URL}/customer-addresses-delete`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          shop: window.CUSTOMER_PORTAL_CONFIG.shopDomain,
          customer_id: window.CUSTOMER_PORTAL_CONFIG.customerId,
          shopify_address_id: selectedAddress?.id,
        }),
      });
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      if (data?.status === "success") {
        setToast({ message: data?.message, type: "success" });
        setTimeout(() => {
          fetchAddresses();
        }, 1000);
      } else {
        setToast({ message: data?.message, type: "error" });
        setBtnLoading(false);
      }
    } catch (error) {
      console.error("Error sending addresses:", error);
      alert("An error occurred while sending data.");
    }
  };

  // -------------------------- SUBSCRIPTION --------------------------

  const fetchSubscription = async () => {
    try {
      const response = await fetch(`${API_URL}/customer-subscriptions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          shop: window.CUSTOMER_PORTAL_CONFIG.shopDomain,
          customer_id: window.CUSTOMER_PORTAL_CONFIG.customerId,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const { activeSubscriptions, inActiveSubscriptions, customer, status } = await response.json();

      const active = activeSubscriptions || [];
      const inactive = inActiveSubscriptions || [];

      setActiveSubscriptions(active);
      setInActiveSubscriptions(inactive);

      // Combine into a single state
      setAllSubscriptions([...active, ...inactive]);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
      setBtnLoading(false);
      handleCloseModal("rescheduleNextOrderModal", false);
      handleCloseModal("editSubscriptionProductModal", false);
      handleCloseModal("swapModal", false);
      handleCloseModal("cancelSubscriptionModal", false);
      handleCloseModal("activeSubscriptionModal", false);
      handleCloseModal("pauseSubscriptionModal", false);
      handleCloseModal("editLineItemPropertiesModal", false);
      handleCloseModal("skipOrderModal", false);
      handleCloseModal("removeSubscriptionProductModal", false);
      handleCloseModal("orderAttributesModal", false);
      handleCloseModal("orderNoteModal", false);
      handleCloseModal("moveAddressModal", false);
      handleCloseModal("editAddressModal", false);
      handleCloseModal("updatePaymentModal", false);
      handleCloseModal("addUpsellProductModal", false);
      setToast(null);
      setFormData({
        rescheduleSelectedDate: "",
        productQuantity: "",
        orderNote: "",
        selectedReason: "",
        selectedReasonOtherText: "",
        upcomingOrderRescheduleDate: "",
        discountCode: "",
        selectedSubscriptionAddress: "",
        selectedDelay: "",
        selectedPaymentMethod: "",
        upsellProductVariant: "",
        upsellSettings: null,
        upsellProductQuantity: 1,
        selectedPurchaseType: "",
      });
    }
  };

  useEffect(() => {
    if (activeSection === "subscription") fetchSubscription();
  }, [activeSection]);

  const fetchSubscriptionUpsell = async (subscription) => {
    try {
      const response = await fetch(`${API_URL}/customer-subscription-upsell`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          shop: window.CUSTOMER_PORTAL_CONFIG.shopDomain,
          customer_id: window.CUSTOMER_PORTAL_CONFIG.customerId,
          contractId: subscription?.shopify_contract_id?.split("/").pop(),
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const { general_upsell_profile, subscription_detail, upsell_profiles } = await response.json();

      const generalData = JSON.parse(general_upsell_profile?.customer_permissions ?? "{}");
      console.log("generalData", generalData);
      const customerPermissions = generalData?.customer_permissions || [];
      const generalUpsellProfileData = JSON.parse(general_upsell_profile?.general_upsell_profile_data ?? "{}");
      setGeneralUpsellProfileData(generalUpsellProfileData || null);
      setCustomerPermissions(customerPermissions || []);

      const existingVariantIds = new Set(subscription_detail?.lines?.nodes?.map((line) => line.variantId));
      const visibilityRules = generalData?.alreadyAddedItemsVisibility || [];
      const showOnlyNoVariants = visibilityRules.includes("no_variants");
      const showAtLeastOneVariant = visibilityRules.includes("at_least_one_variant");

      let validProfile = null;

      const sortedProfiles = [...upsell_profiles]?.sort((a, b) => {
        const priorityA = Number(a.priority) || 0;
        const priorityB = Number(b.priority) || 0;
        return priorityA - priorityB;
      });

      for (const profile of sortedProfiles) {
        const profileData = JSON.parse(profile?.data ?? "{}");
        const allDisplayRulesPassed = handleDisplayRules(profileData, subscription_detail);
        if (profileData?.status == true && allDisplayRulesPassed == true) {
          validProfile = profile;
          break;
        } else if (profileData?.status == true && allDisplayRulesPassed == false) {
          continue;
        }
      }

      if (!validProfile) {
        const eligibleItems = generalUpsellProfileData?.eligibleItems || [];

        if (eligibleItems.includes("all")) {
          const allProductsResponse = await fetch(`${API_URL}/customer-subscription-product-variants`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              shop: window.CUSTOMER_PORTAL_CONFIG.shopDomain,
              customer_id: window.CUSTOMER_PORTAL_CONFIG.customerId,
              product_id: "",
              search: "",
            }),
          });

          if (!allProductsResponse.ok) {
            throw new Error(`HTTP error! status: ${allProductsResponse.status}`);
          }
          const { products } = await allProductsResponse.json();

          // Filter excluded variants from all products
          const excludedVariantIds = new Set(
            generalUpsellProfileData?.excludedProducts?.flatMap((product) =>
              product?.product_variants?.map((variant) => variant?.shopify_variant_id),
            ) || [],
          );

          const filteredProducts = products?.data
            ?.map((product) => {
              let filteredVariants = product?.variants
                ?.filter((variant) => !excludedVariantIds?.has(variant?.shopify_variant_id))
                ?.filter((variant) => {
                  if (showOnlyNoVariants) {
                    return !existingVariantIds?.has(`gid://shopify/ProductVariant/${variant?.shopify_variant_id}`);
                  }
                  return true;
                });

              if (showAtLeastOneVariant) {
                const hasNonAddedVariant = product?.variants?.some(
                  (variant) => !existingVariantIds.has(`gid://shopify/ProductVariant/${variant?.shopify_variant_id}`),
                );
                if (!hasNonAddedVariant) return null;
                // Show all variants if product has at least one non-added variant
                filteredVariants = product?.variants?.filter((variant) => !excludedVariantIds.has(variant?.shopify_variant_id));
              }

              if (!filteredVariants?.length) return null;

              return {
                shopify_product_id: product?.shopify_product_id,
                product_title: product?.title,
                product_image: product?.image,
                product_price: product?.price,
                product_variants: filteredVariants?.map((variant) => ({
                  shopify_variant_id: variant?.shopify_variant_id,
                  variant_title: variant?.title,
                  variant_price: variant?.price,
                  upsellSettings: {
                    purchaseOptions: "one-time-subscription",
                    oneTimeDiscountType: "none",
                    oneTimeDiscountValue: 0,
                    subscriptionDiscountType: "selling-plan",
                    subscriptionDiscountValue: 0,
                  },
                })),
              };
            })
            .filter(Boolean);

          // const filteredProducts = products?.data
          //   ?.map((product) => ({
          //     shopify_product_id: product?.shopify_product_id,
          //     product_title: product?.title,
          //     product_image: product?.image,
          //     product_price: product?.price,
          //     product_variants: product?.variants?.map((variant) => ({
          //       shopify_variant_id: variant?.shopify_variant_id,
          //       variant_title: variant?.title,
          //       variant_price: variant?.price,
          //       upsellSettings: {
          //         purchaseOptions: "one-time-subscription",
          //         oneTimeDiscountType: "none",
          //         oneTimeDiscountValue: 0,
          //         subscriptionDiscountType: "selling-plan",
          //         subscriptionDiscountValue: 0,
          //       },
          //     }))
          //     ?.filter((variant) => !excludedVariantIds?.has(variant?.shopify_variant_id)),
          //   }))
          //   .filter((product) => product?.product_variants?.length > 0);

          setValidUpsellProducts(filteredProducts || []);
        } else if (eligibleItems.includes("recommended")) {
          const excludedVariantIds = new Set(
            generalUpsellProfileData?.excludedProducts?.flatMap((product) =>
              product?.product_variants?.map((variant) => variant?.shopify_variant_id),
            ) || [],
          );

          const filteredProducts = generalUpsellProfileData?.recommendedProducts
            ?.map((product) => {
              let filteredVariants = product?.product_variants
                ?.filter((variant) => !excludedVariantIds.has(variant?.shopify_variant_id))
                ?.filter((variant) => {
                  if (showOnlyNoVariants) {
                    return !existingVariantIds.has(`gid://shopify/ProductVariant/${variant?.shopify_variant_id}`);
                  }
                  return true;
                });

              if (showAtLeastOneVariant) {
                const hasNonAddedVariant = product?.product_variants?.some(
                  (variant) => !existingVariantIds.has(`gid://shopify/ProductVariant/${variant?.shopify_variant_id}`),
                );
                if (!hasNonAddedVariant) return null;
                // Show all variants if product has at least one non-added variant
                filteredVariants = product?.product_variants?.filter((variant) => !excludedVariantIds.has(variant?.shopify_variant_id));
              }

              if (!filteredVariants?.length) return null;

              return {
                ...product,
                product_variants: filteredVariants,
              };
            })
            .filter(Boolean);

          // const filteredProducts = generalUpsellProfileData?.recommendedProducts
          //   ?.map((product) => ({
          //     ...product,
          //     product_variants: product?.product_variants
          //       ?.filter((variant) => !excludedVariantIds?.has(variant?.shopify_variant_id))
          //       ?.filter((variant) => {
          //         if (showOnlyNoVariants) {
          //           return !existingVariantIds.has(`gid://shopify/ProductVariant/${variant?.shopify_variant_id}`);
          //         }
          //         return true;
          //       }),
          //   }))
          //   .filter((product) => product?.product_variants?.length > 0);

          setValidUpsellProducts(filteredProducts || []);
        } else {
          setValidUpsellProducts([]);
        }
      } else {
        const validProfileData = JSON.parse(validProfile?.data ?? "{}");

        const filteredProducts = validProfileData?.products
          ?.map((product) => {
            let filteredVariants = product?.product_variants?.filter((variant) => {
              if (showOnlyNoVariants) {
                return !existingVariantIds.has(`gid://shopify/ProductVariant/${variant?.shopify_variant_id}`);
              }
              return true;
            });

            if (showAtLeastOneVariant) {
              const hasNonAddedVariant = product?.product_variants?.some(
                (variant) => !existingVariantIds.has(`gid://shopify/ProductVariant/${variant?.shopify_variant_id}`),
              );
              if (!hasNonAddedVariant) return null;
              // Show all variants if product has at least one non-added variant
              filteredVariants = product?.product_variants;
            }

            if (!filteredVariants?.length) return null;

            return {
              ...product,
              product_variants: filteredVariants,
            };
          })
          .filter(Boolean);

        // const filteredProducts = validProfileData?.products
        //   ?.map((product) => ({
        //     ...product,
        //     product_variants: product?.product_variants?.filter((variant) => {
        //       if (showOnlyNoVariants) {
        //         return !existingVariantIds.has(`gid://shopify/ProductVariant/${variant?.shopify_variant_id}`);
        //       }
        //       return true;
        //     }),
        //   }))
        //   .filter((product) => product?.product_variants?.length > 0);

        setValidUpsellProducts(filteredProducts || []);
        setValidProfileData(validProfileData);
      }

      console.log("customerPermissions", customerPermissions);
      console.log("generalUpsellProfileData", generalUpsellProfileData);
      console.log("subscription_detail", subscription_detail);
      console.log("validProfile", validProfile);
    } catch (err) {
      setError(err.message);
    } finally {
    }
  };

  const handleDisplayRules = (profileData, subscription_detail) => {
    if (!profileData || !profileData.custom_rules?.length) {
      return false;
    }
    // Calculate total subscription orders
    const totalSubscriptionOrders = subscription_detail?.orders?.edges?.length;

    // Calculate total subscription spent
    const totalSubscriptionSpent =
      subscription_detail?.orders?.edges
        ?.map((order) => parseFloat(order?.node?.currentTotalPriceSet?.presentmentMoney?.amount) || 0)
        ?.reduce((sum, amount) => sum + amount, 0) || 0;

    // Extract and deduplicate discount codes
    const allDiscountCodes = subscription_detail?.discounts?.nodes?.map((discount) => discount?.title || []).flat();
    const uniqueDiscountCodes = [...new Set(allDiscountCodes)];

    const numberOfProductsInSubscription = subscription_detail?.lines?.nodes?.length;

    // Extract subscription titles
    const subscriptionProductTitles = subscription_detail?.lines?.nodes?.map((line) => line?.title) || [];
    const subscriptionVariantTitles = subscription_detail?.lines?.nodes?.map((line) => line?.variantTitle || "") || [];

    const customerTags = subscription_detail?.customer?.tags || [];

    const totalCustomerOrders = parseInt(subscription_detail?.customer?.numberOfOrders ?? 0);

    const totalCustomerSpent =
      subscription_detail?.customer?.orders?.nodes
        ?.map((order) => parseFloat(order?.currentTotalPriceSet?.presentmentMoney?.amount) || 0)
        ?.reduce((sum, amount) => sum + amount, 0) || 0;

    // Process rules
    const displayRules = profileData?.custom_rules?.map((item) => {
      const resultOr = item?.custom_sub_rules?.some((subRule) => {
        switch (subRule?.rule_name) {
          case "total_specific_subscription_orders":
            return (
              (subRule.selected_condition_min_value === null || totalSubscriptionOrders >= subRule.selected_condition_min_value) &&
              (subRule.selected_condition_max_value === null || totalSubscriptionOrders <= subRule.selected_condition_max_value)
            );
          case "total_specific_subscription_spent":
            return (
              (subRule.selected_condition_min_value === null || totalSubscriptionSpent >= subRule.selected_condition_min_value) &&
              (subRule.selected_condition_max_value === null || totalSubscriptionSpent <= subRule.selected_condition_max_value)
            );

          case "discount_code_present":
            return uniqueDiscountCodes.includes(subRule.selected_condition_discount_code || "");

          case "discount_code_not_present":
            return !uniqueDiscountCodes.includes(subRule.selected_condition_discount_code || "");

          case "products_in_subscription_any_of":
            return subRule?.products_in_subscription?.some((product) =>
              subscription_detail?.lines?.nodes?.some((line) => line?.productId.split("/").pop() === product?.shopify_product_id.toString()),
            );

          case "products_not_in_subscription_any_of":
            return subRule?.products_in_subscription?.every(
              (product) =>
                !subscription_detail?.lines?.nodes?.some((line) => line?.productId.split("/").pop() === product?.shopify_product_id.toString()),
            );

          case "number_of_products_in_subscription":
            return (
              (subRule.selected_condition_min_value === null || numberOfProductsInSubscription >= subRule.selected_condition_min_value) &&
              (subRule.selected_condition_max_value === null || numberOfProductsInSubscription <= subRule.selected_condition_max_value)
            );
          case "product_title":
            if (subRule?.selected_condition_select_value === "contains") {
              return subscriptionProductTitles?.some((title) => title?.includes(subRule?.selected_condition_input_value || ""));
            } else if (subRule?.selected_condition_select_value === "does_not_contain") {
              return subscriptionProductTitles?.every((title) => !title.includes(subRule?.selected_condition_input_value || ""));
            }
            break;

          case "variant_title":
            if (subRule?.selected_condition_select_value === "contains") {
              return subscriptionVariantTitles?.some((title) => title?.includes(subRule?.selected_condition_input_value || ""));
            } else if (subRule.selected_condition_select_value === "does_not_contain") {
              return subscriptionVariantTitles?.every((title) => !title?.includes(subRule?.selected_condition_input_value || ""));
            }
            break;

          case "total_customer_orders":
            return (
              (subRule?.selected_condition_min_value === null || totalCustomerOrders >= subRule.selected_condition_min_value) &&
              (subRule?.selected_condition_max_value === null || totalCustomerOrders <= subRule.selected_condition_max_value)
            );
          case "total_customer_spent":
            return (
              (subRule.selected_condition_min_value === null || totalCustomerSpent >= subRule.selected_condition_min_value) &&
              (subRule.selected_condition_max_value === null || totalCustomerSpent <= subRule.selected_condition_max_value)
            );
          case "customer_tag_present":
            return customerTags?.includes(subRule?.selected_condition_input_value || "");
          case "customer_tag_not_present":
            return !customerTags?.includes(subRule?.selected_condition_input_value || "");

          default:
            return false;
        }
      });
      return resultOr;
    });

    // Ensure all rules return true
    return displayRules?.every((value) => value === true);
  };

  const handleSelectSubscription = (subscription) => {
    const subscriptionId = subscription?.shopify_contract_id?.split("/").pop();
    const subscriptionLineId = subscription?.subscription_line_id?.split("/").pop();
    const queryParams = new URLSearchParams(window.location.search);
    queryParams.set("subscription_id", subscriptionId);
    queryParams.set("subscription_line_id", subscriptionLineId);
    const newUrl = `${window.location.pathname}?${queryParams.toString()}`;
    window.history.pushState(null, "", newUrl);
    setSubscriptionDetails(null);
    setActiveSubscription(subscriptionId);
    setActiveSubscriptionLine(subscriptionLineId);
  };

  useEffect(() => {
    if (activeSubscription && activeSubscriptionLine) {
      const subscription = allSubscriptions?.find((sub) => sub?.subscription_line_id?.split("/").pop() === activeSubscriptionLine);
      setSubscriptionDetails(subscription);

      const productsData = subscription?.data ? JSON.parse(subscription.data) : null;
      const subscriptionContractData = subscription?.subscription_contract?.data ? JSON.parse(subscription.subscription_contract.data) : null;

      setProductsData(productsData);
      setSubscriptionContractData(subscriptionContractData);
      if (subscription) {
        fetchSubscriptionUpsell(subscription);
      }
    }
  }, [activeSubscription, activeSubscriptionLine, allSubscriptions]);

  const handleBackToSubscription = () => {
    // Remove the order_id from the URL
    const queryParams = new URLSearchParams(window.location.search);
    queryParams.delete("subscription_id");
    queryParams.delete("subscription_line_id");
    const newUrl = `${window.location.pathname}?${queryParams.toString()}`;
    window.history.pushState(null, "", newUrl);

    // Reset the active subscription and details
    setActiveSubscription(null);
    setActiveSubscriptionLine(null);
    setSubscriptionDetails(null);
    setProductsData(null);
    setSubscriptionContractData(null);
    setGeneralUpsellProfileData(null);
    setValidUpsellProducts([]);
    setValidProfileData(null);
  };

  const handleModalUpComingOrder = (modalName, isOpen, subscription) => {
    setModals((prevModals) => ({
      ...prevModals,
      [modalName]: isOpen,
    }));
    setSubscriptionDetails(subscription);

    const subscriptionContractData = subscription?.data ? JSON.parse(subscription.data) : null;
    setSubscriptionContractData(subscriptionContractData);

    if (modalName === "orderAttributesModal") {
      setOrderAttributes(
        subscriptionContractData?.customAttributes?.length
          ? subscriptionContractData?.customAttributes.map((item, index) => ({
              id: `${item?.key} ${index + 1}`,
              key: item?.key,
              value: item?.value,
            }))
          : [],
      );
    }
    if (modalName === "orderNoteModal") {
      setFormData((prevData) => ({
        ...prevData,
        ["orderNote"]: subscriptionContractData?.note || "",
      }));
    }
    if (modalName === "upcomingOrderRescheduleModal") {
      setFormData((prevData) => ({
        ...prevData,
        ["upcomingOrderRescheduleDate"]: new Date(subscription?.nextBillingDate).toISOString().split("T")[0],
      }));
    }
  };

  const handleModalRemoveDiscount = (modalName, isOpen, subscription, discountId) => {
    setModals((prevModals) => ({
      ...prevModals,
      [modalName]: isOpen,
    }));
    setDiscountId(discountId);
    setSubscriptionDetails(subscription);

    const subscriptionContractData = subscription?.data ? JSON.parse(subscription.data) : null;
    setSubscriptionContractData(subscriptionContractData);
  };

  const handleModal = (modalName, isOpen, subscription) => {
    setModals((prevModals) => ({
      ...prevModals,
      [modalName]: isOpen,
    }));
    setSubscriptionDetails(subscription);

    const productsData = subscription?.data ? JSON.parse(subscription.data) : null;
    const subscriptionContractData = subscription?.subscription_contract?.data ? JSON.parse(subscription.subscription_contract.data) : null;

    setProductsData(productsData);
    setSubscriptionContractData(subscriptionContractData);

    const currentAddress = subscriptionContractData?.deliveryMethod?.address;

    if (modalName === "orderAttributesModal") {
      setOrderAttributes(
        subscriptionContractData?.customAttributes?.length
          ? subscriptionContractData?.customAttributes.map((item, index) => ({
              id: `${item?.key} ${index + 1}`,
              key: item?.key,
              value: item?.value,
            }))
          : [],
      );
    }
    if (modalName === "orderNoteModal") {
      setFormData((prevData) => ({
        ...prevData,
        ["orderNote"]: subscriptionContractData?.note || "",
      }));
    }
    if (modalName === "editLineItemPropertiesModal") {
      setLineItemProperties(
        productsData?.customAttributes?.length
          ? productsData?.customAttributes.map((item, index) => ({
              id: `${item?.key} ${index + 1}`,
              key: item?.key,
              value: item?.value,
            }))
          : [],
      );
    }
    if (modalName === "rescheduleNextOrderModal") {
      setFormData((prevData) => ({
        ...prevData,
        ["rescheduleSelectedDate"]: new Date(subscription?.subscription_contract?.nextBillingDate).toISOString().split("T")[0],
      }));
    }
    if (modalName === "editSubscriptionProductModal") {
      setFormData((prevData) => ({
        ...prevData,
        ["productQuantity"]: productsData?.quantity,
      }));
    }
    if (modalName === "swapModal" || modalName === "addProductToSubscriptionModal") {
      setModalLoading(true);
      setToggleLoadProducts(true);
    }
    if (modalName === "moveAddressModal") {
      setFormData((prevData) => ({
        ...prevData,
        ["selectedSubscriptionAddress"]: `${currentAddress.firstName || ""}, ${currentAddress.lastName || ""}, ${currentAddress.address1}, ${
          currentAddress.address2 || ""
        }, ${currentAddress.city}, ${currentAddress.province}, ${currentAddress.country}, ${currentAddress.zip}`,
      }));
    }
    if (modalName === "editAddressModal") {
      setEditAddressData((prevData) => ({
        ...prevData,
        first_name: currentAddress?.firstName || "",
        last_name: currentAddress?.lastName || "",
        company: currentAddress?.company || "",
        country_code: currentAddress?.countryCode || "",
        address1: currentAddress?.address1 || "",
        address2: currentAddress?.address2 || "",
        city: currentAddress?.city || "",
        province_code: currentAddress?.provinceCode || "",
        zip: currentAddress?.zip || "",
        phone: currentAddress?.phone || "",
      }));
    }
    if (modalName === "updatePaymentModal") {
      setFormData((prevData) => ({
        ...prevData,
        ["selectedPaymentMethod"]: subscriptionContractData?.customerPaymentMethod?.id,
      }));
    }
  };

  const handleCloseModal = (modalName, isOpen) => {
    setModals((prevModals) => ({
      ...prevModals,
      [modalName]: isOpen,
    }));
    setFormData({
      rescheduleSelectedDate: "",
      productQuantity: "",
      orderNote: "",
      selectedReason: "",
      selectedReasonOtherText: "",
      upcomingOrderRescheduleDate: "",
      discountCode: "",
      selectedSubscriptionAddress: "",
      selectedDelay: "",
      selectedPaymentMethod: "",
    });
  };

  const handleSkipOrder = async (btnLoading) => {
    setBtnLoading((prev) => ({
      ...prev,
      [btnLoading]: !prev[btnLoading],
    }));

    try {
      const response = await fetch(`${API_URL}/customer-order-skip`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          shop: window.CUSTOMER_PORTAL_CONFIG.shopDomain,
          customer_id: window.CUSTOMER_PORTAL_CONFIG.customerId,
          contractId: subscriptionDetails?.shopify_contract_id,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      if (data?.status === "success") {
        setToast({ message: data?.message, type: "success" });
        if (activeSection === "subscription") {
          fetchSubscription();
        }
        if (activeSection === "orders") {
          fetchOrders();
        }
      } else {
        setBtnLoading(false);
        setToast({ message: data?.message, type: "error" });
      }
    } catch (error) {
      setBtnLoading(false);
    }
  };

  const handleRemoveProduct = async (btnLoading) => {
    setBtnLoading((prev) => ({
      ...prev,
      [btnLoading]: !prev[btnLoading],
    }));

    try {
      const response = await fetch(`${API_URL}/customer-subscription-line-remove`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          shop: window.CUSTOMER_PORTAL_CONFIG.shopDomain,
          customer_id: window.CUSTOMER_PORTAL_CONFIG.customerId,
          contractId: subscriptionDetails?.shopify_contract_id,
          lineId: productsData?.id,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      if (data?.status === "success") {
        setToast({ message: data?.message, type: "success" });
        fetchSubscription();
      } else {
        setBtnLoading(false);
        setToast({ message: data?.message, type: "error" });
      }
    } catch (error) {
      setBtnLoading(false);
    }
  };

  const handleSaveRescheduleOrder = async (btnLoading) => {
    setBtnLoading((prev) => ({
      ...prev,
      [btnLoading]: !prev[btnLoading],
    }));

    try {
      const response = await fetch(`${API_URL}/customer-order-reschedule`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          shop: window.CUSTOMER_PORTAL_CONFIG.shopDomain,
          customer_id: window.CUSTOMER_PORTAL_CONFIG.customerId,
          contractId: subscriptionDetails?.shopify_contract_id,
          date: formData?.rescheduleSelectedDate,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      if (data?.status === "success") {
        setToast({ message: data?.message, type: "success" });
        fetchSubscription();
      } else {
        setBtnLoading(false);
        setToast({ message: data?.message, type: "error" });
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

    try {
      const response = await fetch(`${API_URL}/customer-product-edit-quantity`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          shop: window.CUSTOMER_PORTAL_CONFIG.shopDomain,
          customer_id: window.CUSTOMER_PORTAL_CONFIG.customerId,
          contractId: subscriptionDetails?.shopify_contract_id,
          lineId: productsData?.id,
          variantId: productsData?.variantId,
          quantity: Number(formData?.productQuantity),
          recurringPrice: Number(productsData?.lineDiscountedPrice?.amount),
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      if (data?.status === "success") {
        setToast({ message: data?.message, type: "success" });
        fetchSubscription();
      } else {
        setBtnLoading(false);
        setToast({ message: data?.message, type: "error" });
      }
    } catch (error) {
      setBtnLoading(false);
    }
  };

  const handleSubscriptionAction = async (btnLoading, endpoint) => {
    setBtnLoading((prev) => ({
      ...prev,
      [btnLoading]: !prev[btnLoading],
    }));

    try {
      const response = await fetch(`${API_URL}/${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          shop: window.CUSTOMER_PORTAL_CONFIG.shopDomain,
          customer_id: window.CUSTOMER_PORTAL_CONFIG.customerId,
          contractId: subscriptionDetails?.shopify_contract_id,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      if (data?.status === "success") {
        setToast({ message: data?.message, type: "success" });
        fetchSubscription();
      } else {
        setBtnLoading(false);
        setToast({ message: data?.message, type: "error" });
      }
    } catch (error) {
      setBtnLoading(false);
      setToast({ message: error.message || "An error occurred.", type: "error" });
    }
  };

  const handleActiveSubscription = (btnLoading) => {
    handleSubscriptionAction(btnLoading, "customer-active-subscription");
  };

  const handlePauseSubscription = (btnLoading) => {
    handleSubscriptionAction(btnLoading, "customer-pause-subscription");
  };

  const handleCancelSubscription = async (btnLoading) => {
    setBtnLoading((prev) => ({
      ...prev,
      [btnLoading]: !prev[btnLoading],
    }));

    try {
      const response = await fetch(`${API_URL}/customer-cancel-subscription`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          shop: window.CUSTOMER_PORTAL_CONFIG.shopDomain,
          customer_id: window.CUSTOMER_PORTAL_CONFIG.customerId,
          contractId: subscriptionDetails?.shopify_contract_id,
          cancel_reason: formData?.selectedReason === "other" ? formData?.selectedReasonOtherText : formData?.selectedReason,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      if (data?.status === "success") {
        setToast({ message: data?.message, type: "success" });
        fetchSubscription();
      } else {
        setBtnLoading(false);
        setToast({ message: data?.message, type: "error" });
      }
    } catch (error) {
      setBtnLoading(false);
      setToast({ message: error.message || "An error occurred.", type: "error" });
    }
  };

  const handleDelaySubscription = async (btnLoading) => {
    setBtnLoading((prev) => ({
      ...prev,
      [btnLoading]: !prev[btnLoading],
    }));

    try {
      const response = await fetch(`${API_URL}/customer-delay-subscription`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          shop: window.CUSTOMER_PORTAL_CONFIG.shopDomain,
          customer_id: window.CUSTOMER_PORTAL_CONFIG.customerId,
          contractId: subscriptionDetails?.shopify_contract_id,
          delay: Number(formData?.selectedDelay) + 1,
          type: subscriptionContractData?.billingPolicy?.interval.toLowerCase(),
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      if (data?.status === "success") {
        setToast({ message: data?.message, type: "success" });
        fetchSubscription();
      } else {
        setBtnLoading(false);
        setToast({ message: data?.message, type: "error" });
      }
    } catch (error) {
      setBtnLoading(false);
      setToast({ message: error.message || "An error occurred.", type: "error" });
    }
  };

  const handleApplyDiscountOnSubscription = async (btnLoading, discount) => {
    setBtnLoading((prev) => ({
      ...prev,
      [btnLoading]: !prev[btnLoading],
    }));

    try {
      const response = await fetch(`${API_URL}/customer-apply-discount-subscription`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          shop: window.CUSTOMER_PORTAL_CONFIG.shopDomain,
          customer_id: window.CUSTOMER_PORTAL_CONFIG.customerId,
          contractId: subscriptionDetails?.shopify_contract_id,
          discount: discount,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      if (data?.status === "success") {
        setToast({ message: data?.message, type: "success" });
        fetchSubscription();
      } else {
        setBtnLoading(false);
        setToast({ message: data?.message, type: "error" });
      }
    } catch (error) {
      setBtnLoading(false);
      setToast({ message: error.message || "An error occurred.", type: "error" });
    }
  };

  const handleAttributeChange = (id, e) => {
    const { name, value } = e.target;
    setOrderAttributes((prevAttributes) => prevAttributes.map((attribute) => (attribute.id === id ? { ...attribute, [name]: value } : attribute)));
  };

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

    try {
      const response = await fetch(`${API_URL}/customer-subscription-note-attributes`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          shop: window.CUSTOMER_PORTAL_CONFIG.shopDomain,
          customer_id: window.CUSTOMER_PORTAL_CONFIG.customerId,
          contractId: subscriptionDetails?.shopify_contract_id,
          name: orderAttributes?.map((item) => item?.key),
          value: orderAttributes?.map((item) => item?.value),
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      if (data?.status === "success") {
        setToast({ message: data?.message, type: "success" });
        if (activeSection === "subscription") {
          fetchSubscription();
        }
        if (activeSection === "orders") {
          fetchOrders();
        }
      } else {
        setBtnLoading(false);
        setToast({ message: data?.message, type: "error" });
      }
    } catch (error) {
      setBtnLoading(false);
      setToast({ message: error.message || "An error occurred.", type: "error" });
    }
  };

  const handleOrderNote = async (btnLoading) => {
    setBtnLoading((prev) => ({
      ...prev,
      [btnLoading]: !prev[btnLoading],
    }));

    try {
      const response = await fetch(`${API_URL}/customer-subscription-notes`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          shop: window.CUSTOMER_PORTAL_CONFIG.shopDomain,
          customer_id: window.CUSTOMER_PORTAL_CONFIG.customerId,
          contractId: subscriptionDetails?.shopify_contract_id,
          notes: formData?.orderNote,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      if (data?.status === "success") {
        setToast({ message: data?.message, type: "success" });
        if (activeSection === "subscription") {
          fetchSubscription();
        }
        if (activeSection === "orders") {
          fetchOrders();
        }
      } else {
        setBtnLoading(false);
        setToast({ message: data?.message, type: "error" });
      }
    } catch (error) {
      setBtnLoading(false);
      setToast({ message: error.message || "An error occurred.", type: "error" });
    }
  };

  const handlePropertyChange = (id, e) => {
    const { name, value } = e.target;
    setLineItemProperties((prevProperties) => prevProperties.map((property) => (property.id === id ? { ...property, [name]: value } : property)));
  };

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

    try {
      const response = await fetch(`${API_URL}/customer-subscription-edit-properties`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          shop: window.CUSTOMER_PORTAL_CONFIG.shopDomain,
          customer_id: window.CUSTOMER_PORTAL_CONFIG.customerId,
          contractId: subscriptionDetails?.shopify_contract_id,
          lineId: productsData?.id,
          variantId: productsData?.variantId,
          name: lineItemProperties?.map((item) => item?.key),
          value: lineItemProperties?.map((item) => item?.value),
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      if (data?.status === "success") {
        setToast({ message: data?.message, type: "success" });
        fetchSubscription();
      } else {
        setBtnLoading(false);
        setToast({ message: data?.message, type: "error" });
      }
    } catch (error) {
      setBtnLoading(false);
      setToast({ message: error.message || "An error occurred.", type: "error" });
    }
  };

  const handleSwapProduct = async (btnLoading) => {
    setBtnLoading((prev) => ({
      ...prev,
      [btnLoading]: !prev[btnLoading],
    }));

    try {
      const response = await fetch(`${API_URL}/customer-subscription-swap-line`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          shop: window.CUSTOMER_PORTAL_CONFIG.shopDomain,
          customer_id: window.CUSTOMER_PORTAL_CONFIG.customerId,
          contractId: subscriptionDetails?.shopify_contract_id,
          lineId: productsData?.id,
          variantId: `gid://shopify/ProductVariant/${selectedVariantId}`,
          currentPrice: selectedVariant?.price,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      if (data?.status === "success") {
        setToast({ message: data?.message, type: "success" });
        fetchSubscription();
      } else {
        setBtnLoading(false);
        setToast({ message: data?.message, type: "error" });
      }
    } catch (error) {
      setBtnLoading(false);
      setToast({ message: error.message || "An error occurred.", type: "error" });
    }
  };

  const handleRemoveDiscount = async (btnLoading) => {
    setBtnLoading((prev) => ({
      ...prev,
      [btnLoading]: !prev[btnLoading],
    }));

    try {
      const response = await fetch(`${API_URL}/customer-discount-remove`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          shop: window.CUSTOMER_PORTAL_CONFIG.shopDomain,
          customer_id: window.CUSTOMER_PORTAL_CONFIG.customerId,
          contractId: subscriptionDetails?.shopify_contract_id,
          discountId: discountId,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      if (data?.status === "success") {
        setToast({ message: data?.message, type: "success" });
        if (activeSection === "subscription") {
          fetchSubscription();
        }
        if (activeSection === "orders") {
          fetchOrders();
        }
      } else {
        setBtnLoading(false);
        setToast({ message: data?.message, type: "error" });
      }
    } catch (error) {
      setBtnLoading(false);
    }
  };

  const handleApplyDiscount = async (btnLoading) => {
    setBtnLoading((prev) => ({
      ...prev,
      [btnLoading]: !prev[btnLoading],
    }));

    try {
      const response = await fetch(`${API_URL}/customer-discount-apply`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          shop: window.CUSTOMER_PORTAL_CONFIG.shopDomain,
          customer_id: window.CUSTOMER_PORTAL_CONFIG.customerId,
          contractId: subscriptionDetails?.shopify_contract_id,
          discountCode: formData?.discountCode,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      if (data?.status === "success") {
        setToast({ message: data?.message, type: "success" });
        if (activeSection === "subscription") {
          fetchSubscription();
        }
        if (activeSection === "orders") {
          fetchOrders();
        }

        setFormData((prevData) => ({
          ...prevData,
          discountCode: "",
        }));
      } else {
        setBtnLoading(false);
        setToast({ message: data?.message, type: "error" });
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

    const now = new Date();

    try {
      const response = await fetch(`${API_URL}/customer-order-process-now`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          shop: window.CUSTOMER_PORTAL_CONFIG.shopDomain,
          customer_id: window.CUSTOMER_PORTAL_CONFIG.customerId,
          contractId: subscriptionDetails?.shopify_contract_id,
          date: now.toISOString(),
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      if (data?.status === "success") {
        setToast({ message: data?.message, type: "success" });
        if (activeSection === "subscription") {
          fetchSubscription();
        }
        if (activeSection === "orders") {
          fetchOrders();
        }
      } else {
        setBtnLoading(false);
        setToast({ message: data?.message, type: "error" });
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

    try {
      const response = await fetch(`${API_URL}/customer-order-reschedule`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          shop: window.CUSTOMER_PORTAL_CONFIG.shopDomain,
          customer_id: window.CUSTOMER_PORTAL_CONFIG.customerId,
          contractId: subscriptionDetails?.shopify_contract_id,
          date: formData?.rescheduleSelectedDate,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      if (data?.status === "success") {
        setToast({ message: data?.message, type: "success" });
        if (activeSection === "subscription") {
          fetchSubscription();
        }
        if (activeSection === "orders") {
          fetchOrders();
        }
      } else {
        setBtnLoading(false);
        setToast({ message: data?.message, type: "error" });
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

    const selectedAddressId = customerData?.customer_addresses?.find((address) => {
      const addressData = JSON.parse(address.data);

      const formattedAddress = `${addressData.first_name || ""}, ${addressData.last_name || ""}, ${addressData.address1}, ${
        addressData.address2 || ""
      }, ${addressData.city}, ${addressData.province}, ${addressData.country}, ${addressData.zip}`;

      return formattedAddress === formData?.selectedSubscriptionAddress;
    })?.shopify_address_id;

    try {
      const response = await fetch(`${API_URL}/customer-subscription-move-address`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          shop: window.CUSTOMER_PORTAL_CONFIG.shopDomain,
          customer_id: window.CUSTOMER_PORTAL_CONFIG.customerId,
          contractId: subscriptionDetails?.shopify_contract_id,
          addressId: selectedAddressId,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      if (data?.status === "success") {
        setToast({ message: data?.message, type: "success" });
        if (activeSection === "subscription") {
          fetchSubscription();
        }
        if (activeSection === "orders") {
          fetchOrders();
        }
      } else {
        setBtnLoading(false);
        setToast({ message: data?.message, type: "error" });
      }
    } catch (error) {
      setBtnLoading(false);
    }
  };

  const handleVariantChange = (variant) => {
    if (Number(selectedVariantId) === Number(variant.shopify_variant_id)) {
      setSelectedVariantId(null);
      setSelectedVariant(null);
    } else {
      // Otherwise, set the selected variant ID
      setSelectedVariantId(variant.shopify_variant_id);
      setSelectedVariant(variant);
    }
  };

  const handleChangeEditAddress = (e) => {
    const { name, value, type, checked } = e.target;
    if (name === "country") {
      const selectedOption = e.target.options[e.target.selectedIndex];
      const provincesData = JSON.parse(selectedOption.getAttribute("data-provinces") || "[]");

      if (provincesData.length > 0 && provincesData[0].length > 0) {
        setProvincesData(provincesData || []);
      } else {
        setProvincesData([]);
      }
      setEditAddressData((prevState) => ({
        ...prevState,
        [name]: value,
      }));
    } else {
      setEditAddressData((prevState) => ({
        ...prevState,
        [name]: type === "checkbox" ? checked : value,
      }));
    }
  };

  const handleEditSubscriptionAddress = async (btnLoading) => {
    setBtnLoading((prev) => ({
      ...prev,
      [btnLoading]: !prev[btnLoading],
    }));

    try {
      const response = await fetch(`${API_URL}/customer-subscription-edit-address`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          shop: window.CUSTOMER_PORTAL_CONFIG.shopDomain,
          customer_id: window.CUSTOMER_PORTAL_CONFIG.customerId,
          contractId: subscriptionDetails?.shopify_contract_id,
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
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      if (data?.status === "success") {
        setToast({ message: data?.message, type: "success" });
        if (activeSection === "subscription") {
          fetchSubscription();
        }
        if (activeSection === "orders") {
          fetchOrders();
        }
      } else {
        setBtnLoading(false);
        setToast({ message: data?.message, type: "error" });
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

    try {
      const response = await fetch(`${API_URL}/customer-payment-method-update`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          shop: window.CUSTOMER_PORTAL_CONFIG.shopDomain,
          customer_id: window.CUSTOMER_PORTAL_CONFIG.customerId,
          contractId: subscriptionDetails?.shopify_contract_id,
          paymentMethodId: formData?.selectedPaymentMethod,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      if (data?.status === "success") {
        setToast({ message: data?.message, type: "success" });
        if (activeSection === "subscription") {
          fetchSubscription();
        }
        if (activeSection === "orders") {
          fetchOrders();
        }
      } else {
        setBtnLoading(false);
        setToast({ message: data?.message, type: "error" });
      }
    } catch (error) {
      setBtnLoading(false);
    }
  };

  // ------------------------- Translation -------------------------

  const getTranslation = (key, defaultValue, type = "") => {
    // If key is empty/null/undefined, return defaultValue
    if (!key) {
      return defaultValue;
    }
    try {
      // If heading is provided, search only in that section
      if (type) {
        const section = translationData.find((s) => s.type === type);
        if (section) {
          for (const type of section.types) {
            const field = type.fields.find((f) => f.label === key);
            if (field && field.value && field.value.trim() !== "") {
              return field.value;
            }
          }
        }
      } else {
        // If no type provided, search in all sections (original behavior)
        for (const section of translationData) {
          for (const type of section.types) {
            const field = type.fields.find((f) => f.label === key);
            if (field && field.value && field.value.trim() !== "") {
              return field.value;
            }
          }
        }
      }
      return defaultValue;
    } catch (error) {
      console.warn(`Error getting translation for key "${key}" in heading "${type}":`, error);
      return defaultValue;
    }
  };

  // ------------------------- Upsell product details -------------------------

  const getUpsellProductDetails = (product) => {
    setUpsellProductDetails(product);
    setFormData((prevData) => ({
      ...prevData,
      upsellProductVariant: product?.product_variants[0]?.shopify_variant_id,
      upsellSettings: product?.product_variants[0]?.upsellSettings,
      selectedPurchaseType:
        (product?.product_variants[0]?.upsellSettings?.purchaseOptions === "one-time-subscription" ||
          product?.product_variants[0]?.upsellSettings?.purchaseOptions === "one-time") &&
        customerPermissions?.includes("oneTimePurchase")
          ? "oneTimePurchase"
          : (product?.product_variants[0]?.upsellSettings?.purchaseOptions === "one-time-subscription" ||
              product?.product_variants[0]?.upsellSettings?.purchaseOptions === "subscription") &&
            customerPermissions?.includes("addProductsToSubscription")
          ? "subscriptionPurchase"
          : "",
      upsellProductQuantity: 1,
    }));
  };

  const handleIncrease = () => {
    setFormData((prevData) => ({
      ...prevData,
      upsellProductQuantity: Number(prevData.upsellProductQuantity || 0) + 1,
    }));
  };

  const handleDecrease = () => {
    setFormData((prevData) => ({
      ...prevData,
      upsellProductQuantity: Math.max(1, Number(prevData.upsellProductQuantity || 0) - 1),
    }));
  };

  const calculateDiscountedPrice = () => {
    const { product_price } = upsellProductDetails || {};
    const { upsellSettings, selectedPurchaseType, upsellProductQuantity } = formData;

    if (!product_price || !upsellSettings) return product_price;

    const quantity = upsellProductQuantity || 1;
    let totalPrice = product_price * quantity;

    if (selectedPurchaseType === "oneTimePurchase") {
      if (upsellSettings.oneTimeDiscountType === "percentage") {
        totalPrice -= (totalPrice * upsellSettings.oneTimeDiscountValue) / 100;
      } else if (upsellSettings.oneTimeDiscountType === "fixed") {
        totalPrice = totalPrice - parseFloat(upsellSettings.oneTimeDiscountValue);
      }
    } else if (selectedPurchaseType === "subscriptionPurchase") {
      if (upsellSettings?.subscriptionDiscountType === "percentage") {
        totalPrice -= (totalPrice * upsellSettings.subscriptionDiscountValue) / 100;
      } else if (upsellSettings?.subscriptionDiscountType === "fixed") {
        totalPrice = Math.max(0, totalPrice - upsellSettings.subscriptionDiscountValue);
      } else if (upsellSettings?.subscriptionDiscountType === "selling-plan") {
        if (productsData?.pricingPolicy?.cycleDiscounts?.[0]?.adjustmentType === "FIXED_AMOUNT") {
          totalPrice -= Number(productsData?.pricingPolicy?.cycleDiscounts?.[0]?.adjustmentValue?.amount);
        } else if (productsData?.pricingPolicy?.cycleDiscounts?.[0]?.adjustmentType === "PERCENTAGE") {
          totalPrice -= (totalPrice * Number(productsData?.pricingPolicy?.cycleDiscounts?.[0]?.adjustmentValue?.percentage)) / 100;
        }
      }
    }

    // if (selectedPurchaseType === "oneTimePurchase" && upsellSettings.oneTimeDiscountType === "percentage") {
    //   return product_price - (product_price * upsellSettings.oneTimeDiscountValue) / 100;
    // }

    // if (selectedPurchaseType === "oneTimePurchase" && upsellSettings.oneTimeDiscountType === "fixed") {
    //   return Math.max(0, product_price - upsellSettings.oneTimeDiscountValue);
    // }

    // if (selectedPurchaseType === "subscriptionPurchase" && upsellSettings.subscriptionDiscountType === "percentage") {
    //   return product_price - (product_price * upsellSettings.subscriptionDiscountValue) / 100;
    // }

    // if (selectedPurchaseType === "subscriptionPurchase" && upsellSettings.subscriptionDiscountType === "fixed") {
    //   return Math.max(0, product_price - upsellSettings.subscriptionDiscountValue);
    // }

    const perUnitPrice = totalPrice / quantity;

    return perUnitPrice.toFixed(2) * quantity; // Default to original price if no discount type matches
  };

  const handleAddToCartUpsellProduct = async (btnLoading) => {
    setBtnLoading((prev) => ({
      ...prev,
      [btnLoading]: !prev[btnLoading],
    }));

    try {
      const response = await fetch(`${API_URL}/customer-subscription-add-upsell-product`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          shop: window.CUSTOMER_PORTAL_CONFIG.shopDomain,
          customer_id: window.CUSTOMER_PORTAL_CONFIG.customerId,
          contractId: subscriptionDetails?.shopify_contract_id,
          variantId: `gid://shopify/ProductVariant/${formData?.upsellProductVariant}`,
          qty: formData?.upsellProductQuantity,
          price: upsellProductDetails?.product_price,
          purchase_option: formData?.upsellSettings?.purchaseOptions,
          selected_purchase_option: formData?.selectedPurchaseType === "oneTimePurchase" ? "one-time" : "subscription",
          sellingPlanId: productsData?.sellingPlanId || null,
          sellingPlanName: productsData?.sellingPlanName || null,
          sellingLineId: subscriptionDetails?.subscription_line_id,
          one_time_discount_key: formData?.upsellSettings?.oneTimeDiscountType,
          one_time_discount_value: formData?.upsellSettings?.oneTimeDiscountValue,
          subscription_discount_key: formData?.upsellSettings?.subscriptionDiscountType,
          subscription_discount_value: formData?.upsellSettings?.subscriptionDiscountValue,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      if (data?.status === "success") {
        setToast({ message: data?.message, type: "success" });

        setTimeout(() => {
          fetchSubscription();
          handleBackToSubscription();
        }, 2000);

        setTimeout(() => {
          setToast(null);
        }, 3000);
      } else {
        setBtnLoading(false);
        setToast({ message: data?.message, type: "error" });

        setTimeout(() => {
          setToast(null);
        }, 3000);
      }
    } catch (error) {
      setBtnLoading(false);
      setToast({ message: "An unexpected error occurred", type: "error" });

      setTimeout(() => {
        setToast(null);
      }, 3000);
    }
  };

  return (
    <>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <Modal
        isOpen={addNewAddressModal}
        onClose={closeModal}
        title={
          selectedAddress
            ? getTranslation("Edit Address", "Edit Address", "addresses")
            : getTranslation("Add new address", "Add new address", "addresses")
        }
        primaryAction={{
          content: getTranslation("Ok button ( Modal )", "Ok", "general"),
          style: {
            color: `#${customerPortalData?.customizedata?.primaryButtonText} `,
            backgroundColor: `#${customerPortalData?.customizedata?.primaryButton}`,
          },
          loading: btnLoading[selectedAddress ? "editAddressModal" : "addNewAddressModal"],
          onAction: () => (selectedAddress ? handleEditAddress("editAddressModal") : handleAddAddress("addNewAddressModal")),
        }}
        secondaryActions={{
          content: getTranslation("Cancel button ( Modal )", "Cancel", "general"),
          style: {
            color: `#${customerPortalData?.customizedata?.outlineButton} `,
            borderColor: `#${customerPortalData?.customizedata?.outlineButton}`,
          },
          onAction: closeModal,
        }}
      >
        <div className="!tw-mt-[20px] !tw-grid grid-cols-1 !tw-gap-x-[12px] !tw-gap-y-[8px] sm:!tw-grid-cols-6">
          <div className="sm:!tw-col-span-3 !tw-flex !tw-flex-col !tw-justify-between tw-gap-[8px]">
            <label for="AddressFirstNameNew" className="!tw-block !tw-text-[14px] !tw-font-medium !tw-leading-[24px] !tw-text-gray-900">
              {getTranslation("First name", "First name", "general")}
            </label>
            <input
              type="text"
              id="AddressFirstNameNew"
              name="first_name"
              value={form.first_name}
              onChange={handleChange}
              autoComplete="given-name"
              className="tw-block tw-w-full tw-rounded-[6px] tw-border-0 tw-px-[8px] tw-py-[6px] tw-text-gray-900 tw-shadow-sm tw-ring-1 tw-ring-inset tw-ring-gray-300 placeholder:tw-text-gray-400 sm:tw-text-[14px] sm:tw-leading-[24px] focus:!tw-ring-2 focus:!tw-ring-inset focus:!tw-ring-black focus-visible:!tw-outline-none"
            />
          </div>
          <div className="sm:!tw-col-span-3 !tw-flex !tw-flex-col !tw-justify-between tw-gap-[8px]">
            <label for="AddressLastNameNew" className="!tw-block !tw-text-[14px] !tw-font-medium !tw-leading-[24px] !tw-text-gray-900">
              {getTranslation("Last name", "Last name", "general")}
            </label>
            <input
              id="AddressLastNameNew"
              type="text"
              name="last_name"
              value={form.last_name}
              onChange={handleChange}
              autoComplete="family-name"
              className="tw-block tw-w-full tw-rounded-[6px] tw-border-0 tw-px-[8px] tw-py-[6px] tw-text-gray-900 tw-shadow-sm tw-ring-1 tw-ring-inset tw-ring-gray-300 placeholder:tw-text-gray-400 sm:tw-text-[14px] sm:tw-leading-[24px] focus:!tw-ring-2 focus:!tw-ring-inset focus:!tw-ring-black focus-visible:!tw-outline-none"
            />
          </div>
          <div className="sm:!tw-col-span-4 !tw-flex !tw-flex-col !tw-justify-between tw-gap-[8px]">
            <label for="AddressCompanyNew" className="!tw-block !tw-text-[14px] !tw-font-medium !tw-!tw-leading-[24px] !tw-text-gray-900">
              {getTranslation("Company", "Company", "general")}
            </label>
            <input
              type="text"
              id="AddressCompanyNew"
              name="company"
              value={form.company}
              onChange={handleChange}
              autoComplete="organization"
              className="tw-block tw-w-full tw-rounded-[6px] tw-border-0 tw-px-[8px] tw-py-[6px] tw-text-gray-900 tw-shadow-sm tw-ring-1 tw-ring-inset tw-ring-gray-300 placeholder:tw-text-gray-400 sm:tw-text-[14px] sm:tw-leading-[24px] focus:!tw-ring-2 focus:!tw-ring-inset focus:!tw-ring-black focus-visible:!tw-outline-none"
            />
          </div>
          <div className="!tw-col-span-full !tw-flex !tw-flex-col !tw-justify-between tw-gap-[8px]">
            <label for="AddressAddress1New" className="!tw-block !tw-text-[14px] !tw-font-medium !tw-leading-[24px] !tw-text-gray-900">
              {getTranslation("Address 1", "Address 1", "general")}
            </label>
            <input
              type="text"
              id="AddressAddress1New"
              name="address1"
              value={form.address1}
              onChange={handleChange}
              autoComplete="address-line1"
              className="tw-block tw-w-full tw-rounded-[6px] tw-border-0 tw-px-[8px] tw-py-[6px] tw-text-gray-900 tw-shadow-sm tw-ring-1 tw-ring-inset tw-ring-gray-300 placeholder:tw-text-gray-400 sm:tw-text-[14px] sm:tw-leading-[24px] focus:!tw-ring-2 focus:!tw-ring-inset focus:!tw-ring-black focus-visible:!tw-outline-none"
            />
          </div>
          <div className="!tw-col-span-full !tw-flex !tw-flex-col !tw-justify-between tw-gap-[8px]">
            <label for="AddressAddress2New" className="!tw-block !tw-text-[14px] !tw-font-medium !tw-!tw-leading-[24px] !tw-text-gray-900">
              {getTranslation("Address 2", "Address 2", "general")}
            </label>
            <input
              type="text"
              id="AddressAddress2New"
              name="address2"
              value={form.address2}
              onChange={handleChange}
              autoComplete="address-line2"
              className="tw-block tw-w-full tw-rounded-[6px] tw-border-0 tw-px-[8px] tw-py-[6px] tw-text-gray-900 tw-shadow-sm tw-ring-1 tw-ring-inset tw-ring-gray-300 placeholder:tw-text-gray-400 sm:tw-text-[14px] sm:tw-leading-[24px] focus:!tw-ring-2 focus:!tw-ring-inset focus:!tw-ring-black focus-visible:!tw-outline-none"
            />
          </div>
          <div className="sm:!tw-col-span-3 !tw-flex !tw-flex-col !tw-justify-between tw-gap-[8px]">
            <label for="AddressCountryNew" className="!tw-block !tw-text-[14px] !tw-font-medium !tw-!tw-leading-[24px] !tw-text-gray-900">
              {getTranslation("Country", "Country", "general")}
            </label>
            <CountrySelect country={form.country} handleChange={handleChange} />
          </div>
          <div className="sm:!tw-col-span-2 sm:!tw-col-start-1 !tw-flex !tw-flex-col !tw-justify-between tw-gap-[8px]">
            <label for="city" className="!tw-block !tw-text-[14px] !tw-font-medium !tw-leading-[24px] !tw-text-gray-900">
              {getTranslation("City", "City", "general")}
            </label>
            <input
              type="text"
              id="AddressCityNew"
              name="city"
              value={form.city}
              onChange={handleChange}
              autoComplete="address-level2"
              className="tw-block tw-w-full tw-rounded-[6px] tw-border-0 tw-px-[8px] tw-py-[6px] tw-text-gray-900 tw-shadow-sm tw-ring-1 tw-ring-inset tw-ring-gray-300 placeholder:tw-text-gray-400 sm:tw-text-[14px] sm:tw-leading-[24px] focus:!tw-ring-2 focus:!tw-ring-inset focus:!tw-ring-black focus-visible:!tw-outline-none"
            />
          </div>
          {provincesData?.length ? (
            <div className="sm:!tw-col-span-2 !tw-flex !tw-flex-col !tw-justify-between tw-gap-[8px]">
              <label for="AddressProvinceNew" className="!tw-block !tw-text-[14px] !tw-font-medium !tw-!tw-leading-[24px] !tw-text-gray-900">
                {getTranslation("Province", "Province", "general")}
              </label>
              <select
                id="AddressProvinceNew"
                name="province"
                value={form.province}
                onChange={handleChange}
                autoComplete="address-level1"
                className="!tw-block !tw-w-full !tw-rounded-[6px] !tw-border-0 !tw-py-[10px] !tw-px-[12px] !tw-text-gray-900 !tw-shadow-sm !tw-ring-1 !tw-ring-inset !tw-ring-gray-300 focus:!tw-ring-2 focus:!tw-ring-inset focus:!tw-ring-black focus-visible:tw-outline-none sm:!tw-max-w-[320px] sm:!tw-text-[14px] sm:!tw-leading-[24px] after:!tw-content-none before:!tw-content-none"
              >
                {provincesData?.map((province, index) => (
                  <option key={index} value={province[0]}>
                    {province[1]}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            ""
          )}
          <div className="sm:!tw-col-span-2 !tw-flex !tw-flex-col !tw-justify-between tw-gap-[8px]">
            <label for="AddressZipNew" className="!tw-block !tw-text-[14px] !tw-font-medium !tw-leading-[24px] !tw-text-gray-900">
              {getTranslation("Postal/ZIP code", "Postal/ZIP code", "general")}
            </label>
            <input
              type="text"
              id="AddressZipNew"
              name="zip"
              value={form.zip}
              onChange={handleChange}
              autocapitalize="characters"
              autoComplete="postal-code"
              className="tw-block tw-w-full tw-rounded-[6px] tw-border-0 tw-px-[8px] tw-py-[6px] tw-text-gray-900 tw-shadow-sm tw-ring-1 tw-ring-inset tw-ring-gray-300 placeholder:tw-text-gray-400 sm:tw-text-[14px] sm:tw-leading-[24px] focus:!tw-ring-2 focus:!tw-ring-inset focus:!tw-ring-black focus-visible:!tw-outline-none"
            />
          </div>
          <div className="!tw-col-span-full !tw-flex !tw-flex-col !tw-justify-between tw-gap-[8px]">
            <label for="AddressPhoneNew" className="!tw-block !tw-text-[14px] !tw-font-medium !tw-leading-[24px] !tw-text-gray-900">
              {getTranslation("Phone", "Phone", "general")}
            </label>
            <input
              type="tel"
              id="AddressPhoneNew"
              name="phone"
              value={form.phone}
              onChange={handleChange}
              autoComplete="tel"
              className="tw-block tw-w-full tw-rounded-[6px] tw-border-0 tw-px-[8px] tw-py-[6px] tw-text-gray-900 tw-shadow-sm tw-ring-1 tw-ring-inset tw-ring-gray-300 placeholder:tw-text-gray-400 sm:tw-text-[14px] sm:tw-leading-[24px] focus:!tw-ring-2 focus:!tw-ring-inset focus:!tw-ring-black focus-visible:!tw-outline-none"
            />
          </div>
          <div className="!tw-col-span-full !tw-flex !tw-flex-col !tw-justify-between tw-gap-[8px]">
            <div className="!tw-flex !tw-items-center">
              <input
                type="checkbox"
                id="setDefaultAddress"
                name="default"
                checked={form.default}
                onChange={handleChange}
                className="!tw-mr-[8px] !tw-h-[16px] !tw-w-[16px] !tw-rounded !tw-border-gray-300 !tw-text-black focus:!tw-ring-2 focus:!tw-ring-black"
              />
              <label htmlFor="setDefaultAddress" className="!tw-text-[14px] !tw-font-medium !tw-text-gray-900">
                {getTranslation("Set as Default Address", "Set as Default Address", "general")}
              </label>
            </div>
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={deleteAddressModal}
        onClose={() => {
          setSelectedAddress(null);
          setDeleteAddressModal(false);
        }}
        title={getTranslation("Delete Address", "Delete Address", "addresses")}
        primaryAction={{
          content: getTranslation("Ok button ( Modal )", "Ok", "general"),
          variant: "tw-bg-red-500",
          loading: btnLoading["deleteAddressModal"],
          onAction: () => handleDeleteAddress("deleteAddressModal"),
        }}
        secondaryActions={{
          content: getTranslation("Cancel button ( Modal )", "Cancel", "general"),
          style: {
            color: `#${customerPortalData?.customizedata?.outlineButton} `,
            borderColor: `#${customerPortalData?.customizedata?.outlineButton}`,
          },
          onAction: () => {
            setSelectedAddress(null);
            setDeleteAddressModal(false);
          },
        }}
      >
        <div>
          <p className="text-[14px] text-gray-500">
            {getTranslation("Delete Address Message", "Are you sure you want to delete this address?", "addresses")}
          </p>
        </div>
      </Modal>

      <Modal
        isOpen={modals?.skipOrderModal}
        onClose={() => handleCloseModal("skipOrderModal", false)}
        title={getTranslation("Skip order", "Skip order", "orders")}
        primaryAction={{
          content: getTranslation("Ok button ( Modal )", "Ok", "general"),
          style: {
            color: `#${customerPortalData?.customizedata?.primaryButtonText} `,
            backgroundColor: `#${customerPortalData?.customizedata?.primaryButton}`,
          },
          loading: btnLoading["skipOrderModal"],
          onAction: () => handleSkipOrder("skipOrderModal"),
        }}
        secondaryActions={{
          content: getTranslation("Cancel button ( Modal )", "Cancel", "general"),
          style: {
            color: `#${customerPortalData?.customizedata?.outlineButton} `,
            borderColor: `#${customerPortalData?.customizedata?.outlineButton}`,
          },
          onAction: () => handleCloseModal("skipOrderModal", false),
        }}
      >
        <div>
          <p className="text-[14px] text-gray-500">{getTranslation("Skip Order Message", "Are you sure you want to skip this order?", "orders")}</p>
        </div>
      </Modal>

      <Modal
        isOpen={modals?.rescheduleNextOrderModal}
        onClose={() => handleCloseModal("rescheduleNextOrderModal", false)}
        title={getTranslation("Reschedule next order", "Reschedule next order", "subscriptions")}
        primaryAction={{
          content: getTranslation("Ok button ( Modal )", "Ok", "general"),
          style: {
            color: `#${customerPortalData?.customizedata?.primaryButtonText} `,
            backgroundColor: `#${customerPortalData?.customizedata?.primaryButton}`,
          },
          loading: btnLoading["rescheduleNextOrderModal"],
          onAction: () => handleSaveRescheduleOrder("rescheduleNextOrderModal"),
        }}
        secondaryActions={{
          content: getTranslation("Cancel button ( Modal )", "Cancel", "general"),
          style: {
            color: `#${customerPortalData?.customizedata?.outlineButton} `,
            borderColor: `#${customerPortalData?.customizedata?.outlineButton}`,
          },
          onAction: () => handleCloseModal("rescheduleNextOrderModal", false),
        }}
      >
        <div>
          <label for="date" className="tw-block tw-text-[14px] tw-leading-[24px] tw-font-medium tw-text-gray-900">
            {getTranslation("Select a new next order date", "Select a new next order date", "general")}
          </label>
          <div className="tw-mt-[8px]">
            <input
              type="date"
              name="rescheduleSelectedDate"
              id="date"
              value={formData.rescheduleSelectedDate}
              onChange={handleInputChange}
              className="tw-block tw-w-full tw-rounded-[6px] tw-border-0 tw-px-[8px] tw-py-[6px] tw-text-gray-900 tw-shadow-sm tw-ring-1 tw-ring-inset tw-ring-gray-300 placeholder:tw-text-gray-400 sm:tw-text-[14px] sm:tw-leading-[24px] focus:!tw-ring-2 focus:!tw-ring-inset focus:!tw-ring-black focus-visible:!tw-outline-none"
              placeholder="Select a date"
              aria-describedby="date-description"
            />
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={modals?.editLineItemPropertiesModal}
        onClose={() => handleCloseModal("editLineItemPropertiesModal", false)}
        title={getTranslation("Edit line item properties", "Edit line item properties", "subscriptions")}
        primaryAction={{
          content: getTranslation("Ok button ( Modal )", "Ok", "general"),
          style: {
            color: `#${customerPortalData?.customizedata?.primaryButtonText} `,
            backgroundColor: `#${customerPortalData?.customizedata?.primaryButton}`,
          },
          loading: btnLoading["editLineItemPropertiesModal"],
          onAction: () => handleEditLineItemProperties("editLineItemPropertiesModal"),
        }}
        secondaryActions={{
          content: getTranslation("Cancel button ( Modal )", "Cancel", "general"),
          style: {
            color: `#${customerPortalData?.customizedata?.outlineButton} `,
            borderColor: `#${customerPortalData?.customizedata?.outlineButton}`,
          },
          onAction: () => handleCloseModal("editLineItemPropertiesModal", false),
        }}
      >
        <div className="tw-flex tw-mt-[8px] tw-flex-col tw-gap-[12px]">
          {lineItemProperties?.length
            ? lineItemProperties?.map((property, index) => {
                return (
                  <div className="tw-grid tw-grid-cols-[1fr_auto] !tw-gap-x-[12px]" key={index}>
                    <div className="!tw-grid grid-cols-1 !tw-gap-x-[12px] !tw-gap-y-[8px] sm:!tw-grid-cols-6">
                      <div className="sm:!tw-col-span-3">
                        <input
                          type="text"
                          name="key"
                          value={property.key}
                          onChange={(e) => handlePropertyChange(property.id, e)}
                          placeholder={getTranslation("Name", "Name", "general")}
                          className="tw-block tw-w-full tw-rounded-[6px] tw-border-0 tw-px-[8px] tw-py-[6px] tw-text-gray-900 tw-shadow-sm tw-ring-1 tw-ring-inset tw-ring-gray-300 placeholder:tw-text-gray-400 sm:tw-text-[14px] sm:tw-leading-[24px] focus:!tw-ring-2 focus:!tw-ring-inset focus:!tw-ring-black focus-visible:!tw-outline-none"
                        />
                      </div>
                      <div className="sm:!tw-col-span-3">
                        <input
                          type="text"
                          name="value"
                          value={property.value}
                          onChange={(e) => handlePropertyChange(property.id, e)}
                          placeholder="Value"
                          className="tw-block tw-w-full tw-rounded-[6px] tw-border-0 tw-px-[8px] tw-py-[6px] tw-text-gray-900 tw-shadow-sm tw-ring-1 tw-ring-inset tw-ring-gray-300 placeholder:tw-text-gray-400 sm:tw-text-[14px] sm:tw-leading-[24px] focus:!tw-ring-2 focus:!tw-ring-inset focus:!tw-ring-black focus-visible:!tw-outline-none"
                        />
                      </div>
                    </div>
                    <button
                      type="button"
                      className="tw-rounded-[6px] tw-bg-white tw-text-gray-400 hover:tw-text-gray-500 focus:tw-outline-none tw-p-[5px] tw-ring-1 tw-ring-inset tw-ring-gray-300"
                      onClick={() => handleRemoveProperty(property.id)}
                    >
                      <span className="tw-sr-only">Close</span>
                      <svg className="tw-size-[24px]" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                    {/* <button
                      type="button"
                      onClick={() => handleRemoveProperty(property.id)}
                      className="tw-inline-flex tw-w-full tw-justify-center tw-rounded-[6px] tw-bg-white tw-px-[12px] tw-py-[8px] tw-text-[14px] tw-font-semibold tw-text-gray-900 tw-shadow-sm tw-ring-1 tw-ring-inset tw-ring-gray-300 hover:tw-bg-gray-50 sm:tw-mt-0 sm:tw-w-auto"
                    >
                      Delete
                    </button> */}
                  </div>
                );
              })
            : ""}
          <div>
            <button
              className="tw-inline-flex tw-w-fit tw-justify-center tw-rounded-[6px] tw-bg-white tw-px-[12px] tw-py-[8px] tw-text-[14px] tw-font-semibold tw-text-gray-900 tw-shadow-sm tw-ring-1 tw-ring-inset tw-ring-gray-300 hover:tw-bg-gray-50 sm:tw-mt-0 sm:tw-w-auto"
              onClick={handleAddProperty}
            >
              {getTranslation("Add property", "Add property", "subscriptions")}
            </button>
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={modals?.orderAttributesModal}
        onClose={() => handleCloseModal("orderAttributesModal", false)}
        title={getTranslation("Order attributes", "Order attributes", "subscriptions")}
        primaryAction={{
          content: getTranslation("Ok button ( Modal )", "Ok", "general"),
          style: {
            color: `#${customerPortalData?.customizedata?.primaryButtonText} `,
            backgroundColor: `#${customerPortalData?.customizedata?.primaryButton}`,
          },
          loading: btnLoading["orderAttributesModal"],
          onAction: () => handleOrderAttributes("orderAttributesModal"),
        }}
        secondaryActions={{
          content: getTranslation("Cancel button ( Modal )", "Cancel", "general"),
          style: {
            color: `#${customerPortalData?.customizedata?.outlineButton} `,
            borderColor: `#${customerPortalData?.customizedata?.outlineButton}`,
          },
          onAction: () => handleCloseModal("orderAttributesModal", false),
        }}
      >
        <div className="tw-flex tw-mt-[8px] tw-flex-col tw-gap-[12px]">
          {orderAttributes?.length
            ? orderAttributes?.map((attribute, index) => {
                return (
                  <div className="tw-grid tw-grid-cols-[1fr_auto] !tw-gap-x-[12px]" key={index}>
                    <div className="!tw-grid grid-cols-1 !tw-gap-x-[12px] !tw-gap-y-[8px] sm:!tw-grid-cols-6">
                      <div className="sm:!tw-col-span-3">
                        <input
                          type="text"
                          name="key"
                          value={attribute.key}
                          onChange={(e) => handleAttributeChange(attribute.id, e)}
                          placeholder="Name"
                          className="tw-block tw-w-full tw-rounded-[6px] tw-border-0 tw-px-[8px] tw-py-[6px] tw-text-gray-900 tw-shadow-sm tw-ring-1 tw-ring-inset tw-ring-gray-300 placeholder:tw-text-gray-400 sm:tw-text-[14px] sm:tw-leading-[24px] focus:!tw-ring-2 focus:!tw-ring-inset focus:!tw-ring-black focus-visible:!tw-outline-none"
                        />
                      </div>
                      <div className="sm:!tw-col-span-3">
                        <input
                          type="text"
                          name="value"
                          value={attribute.value}
                          onChange={(e) => handleAttributeChange(attribute.id, e)}
                          placeholder="Value"
                          className="tw-block tw-w-full tw-rounded-[6px] tw-border-0 tw-px-[8px] tw-py-[6px] tw-text-gray-900 tw-shadow-sm tw-ring-1 tw-ring-inset tw-ring-gray-300 placeholder:tw-text-gray-400 sm:tw-text-[14px] sm:tw-leading-[24px] focus:!tw-ring-2 focus:!tw-ring-inset focus:!tw-ring-black focus-visible:!tw-outline-none"
                        />
                      </div>
                    </div>
                    <button
                      type="button"
                      className="tw-rounded-[6px] tw-bg-white tw-text-gray-400 hover:tw-text-gray-500 focus:tw-outline-none tw-p-[5px] tw-ring-1 tw-ring-inset tw-ring-gray-300"
                      onClick={() => handleRemoveAttribute(attribute.id)}
                    >
                      <span className="tw-sr-only">Close</span>
                      <svg className="tw-size-[24px]" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                    {/* <button
                      type="button"
                      onClick={() => handleRemoveAttribute(attribute.id)}
                      className="tw-inline-flex tw-w-full tw-justify-center tw-rounded-[6px] tw-bg-white tw-px-[12px] tw-py-[8px] tw-text-[14px] tw-font-semibold tw-text-gray-900 tw-shadow-sm tw-ring-1 tw-ring-inset tw-ring-gray-300 hover:tw-bg-gray-50 sm:tw-mt-0 sm:tw-w-auto"
                    >
                      Delete
                    </button> */}
                  </div>
                );
              })
            : ""}
          <div>
            <button
              className="tw-inline-flex tw-w-fit tw-justify-center tw-rounded-[6px] tw-bg-white tw-px-[12px] tw-py-[8px] tw-text-[14px] tw-font-semibold tw-text-gray-900 tw-shadow-sm tw-ring-1 tw-ring-inset tw-ring-gray-300 hover:tw-bg-gray-50 sm:tw-mt-0 sm:tw-w-auto"
              onClick={handleAddAttribute}
            >
              {getTranslation("Add order attributes", "Add order attributes", "subscriptions")}
            </button>
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={modals?.orderNoteModal}
        onClose={() => handleCloseModal("orderNoteModal", false)}
        title={getTranslation("Order note", "Order note", "subscriptions")}
        primaryAction={{
          content: getTranslation("Ok button ( Modal )", "Ok", "general"),
          style: {
            color: `#${customerPortalData?.customizedata?.primaryButtonText} `,
            backgroundColor: `#${customerPortalData?.customizedata?.primaryButton}`,
          },
          loading: btnLoading["orderNoteModal"],
          onAction: () => handleOrderNote("orderNoteModal"),
        }}
        secondaryActions={{
          content: getTranslation("Cancel button ( Modal )", "Cancel", "general"),
          style: {
            color: `#${customerPortalData?.customizedata?.outlineButton} `,
            borderColor: `#${customerPortalData?.customizedata?.outlineButton}`,
          },
          onAction: () => handleCloseModal("orderNoteModal", false),
        }}
      >
        <textarea
          name="orderNote"
          value={formData.orderNote}
          onChange={handleInputChange}
          className="tw-block tw-w-full tw-rounded-[6px] tw-border-0 tw-px-[8px] tw-py-[6px] tw-text-gray-900 tw-shadow-sm tw-ring-1 tw-ring-inset tw-ring-gray-300 placeholder:tw-text-gray-400 sm:tw-text-[14px] sm:tw-leading-[24px] focus:!tw-ring-2 focus:!tw-ring-inset focus:!tw-ring-black focus-visible:!tw-outline-none"
        />
      </Modal>

      <Modal
        isOpen={modals?.editSubscriptionProductModal}
        onClose={() => handleCloseModal("editSubscriptionProductModal", false)}
        title={getTranslation("Edit subscription product", "Edit subscription product", "subscriptions")}
        primaryAction={{
          content: getTranslation("Ok button ( Modal )", "Ok", "general"),
          style: {
            color: `#${customerPortalData?.customizedata?.primaryButtonText} `,
            backgroundColor: `#${customerPortalData?.customizedata?.primaryButton}`,
          },
          loading: btnLoading["editSubscriptionProductModal"],
          onAction: () => handleSaveSubscriptionProduct("editSubscriptionProductModal"),
        }}
        secondaryActions={{
          content: getTranslation("Cancel button ( Modal )", "Cancel", "general"),
          style: {
            color: `#${customerPortalData?.customizedata?.outlineButton} `,
            borderColor: `#${customerPortalData?.customizedata?.outlineButton}`,
          },
          onAction: () => handleCloseModal("editSubscriptionProductModal", false),
        }}
      >
        <div>
          <label for="productQuantity" className="tw-block tw-text-[14px] tw-leading-[24px] tw-font-medium tw-text-gray-900">
            {getTranslation("Quantity", "Quantity", "subscriptions")}
          </label>
          <div className="tw-mt-[8px]">
            <input
              type="number"
              name="productQuantity"
              id="productQuantity"
              value={formData.productQuantity}
              onChange={handleInputChange}
              className="tw-block tw-w-full tw-rounded-[6px] tw-border-0 tw-px-[8px] tw-py-[6px] tw-text-gray-900 tw-shadow-sm tw-ring-1 tw-ring-inset tw-ring-gray-300 placeholder:tw-text-gray-400 sm:tw-text-[14px] sm:tw-leading-[24px] focus:!tw-ring-2 focus:!tw-ring-inset focus:!tw-ring-black focus-visible:!tw-outline-none"
              placeholder="Enter quantity"
            />
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={modals?.removeSubscriptionProductModal}
        onClose={() => handleCloseModal("removeSubscriptionProductModal", false)}
        title={getTranslation("Remove subscription product", "Remove subscription product", "subscriptions")}
        primaryAction={{
          content: getTranslation("Ok button ( Modal )", "Ok", "general"),
          style: {
            color: `#${customerPortalData?.customizedata?.primaryButtonText} `,
            backgroundColor: `#${customerPortalData?.customizedata?.primaryButton}`,
          },
          loading: btnLoading["removeSubscriptionProductModal"],
          onAction: () => handleRemoveProduct("removeSubscriptionProductModal"),
        }}
        secondaryActions={{
          content: getTranslation("Cancel button ( Modal )", "Cancel", "general"),
          style: {
            color: `#${customerPortalData?.customizedata?.outlineButton} `,
            borderColor: `#${customerPortalData?.customizedata?.outlineButton}`,
          },
          onAction: () => handleCloseModal("removeSubscriptionProductModal", false),
        }}
      >
        <div>
          <p className="text-[14px] text-gray-500">
            {getTranslation("Remove subscription product message", "Are you sure you want to remove this product?", "subscriptions")}
          </p>
        </div>
      </Modal>

      <Modal
        isOpen={modals?.swapModal}
        onClose={() => handleCloseModal("swapModal", false)}
        title="Select a product to swap"
        primaryAction={{
          content: getTranslation("Ok button ( Modal )", "Ok", "general"),
          style: {
            color: `#${customerPortalData?.customizedata?.primaryButtonText} `,
            backgroundColor: `#${customerPortalData?.customizedata?.primaryButton}`,
          },
          loading: btnLoading["swapModal"],
          onAction: () => handleSwapProduct("swapModal"),
        }}
        secondaryActions={{
          content: getTranslation("Cancel button ( Modal )", "Cancel", "general"),
          style: {
            color: `#${customerPortalData?.customizedata?.outlineButton} `,
            borderColor: `#${customerPortalData?.customizedata?.outlineButton}`,
          },
          onAction: () => handleCloseModal("swapModal", false),
        }}
      >
        <div className="tw-flex tw-flex-col tw-h-full">
          <div className="tw-py-[12px] tw-sticky tw-border-b tw-border-solid tw-border-[#ebebeb] tw-bg-[#ffffff]">
            <input
              type="text"
              name="value"
              value={modalSearch}
              onChange={(e) => {
                setModalLoading(true);
                setToggleLoadProducts(true);
                setModalSearch(e.target.value);
              }}
              placeholder="Search"
              className="tw-block tw-w-full tw-rounded-[6px] tw-border-0 tw-px-[8px] tw-py-[6px] tw-text-gray-900 tw-shadow-sm tw-ring-1 tw-ring-inset tw-ring-gray-300 placeholder:tw-text-gray-400 sm:tw-text-[14px] sm:tw-leading-[24px] focus:!tw-ring-2 focus:!tw-ring-inset focus:!tw-ring-black focus-visible:!tw-outline-none"
            />
          </div>
          <div className="tw-overflow-auto tw-relative tw-z-10 !tw-max-h-[400px]">
            {modalLoading ? (
              <div className="modal-loading tw-flex tw-justify-center tw-items-center tw-w-full tw-p-[16px]">
                <div
                  className="tw-inline-block tw-h-[18px] tw-w-[18px] tw-animate-spin tw-rounded-full tw-border-[3px] tw-border-solid tw-border-current tw-border-e-transparent tw-align-[-0.125em] tw-text-surface motion-reduce:tw-animate-[spin_1.5s_linear_infinite] dark:tw-text-white"
                  role="status"
                >
                  <span className="!tw-absolute !-tw-m-px !tw-h-px !tw-w-px !tw-overflow-hidden !tw-whitespace-nowrap !tw-border-0 !tw-p-0 ![clip:tw-rect(0,0,0,0)]">
                    Loading...
                  </span>
                </div>
              </div>
            ) : !modalLoading && modalProductsList?.length > 0 ? (
              modalProductsList?.map((product, index) => {
                return (
                  <React.Fragment key={index}>
                    <div className="tw-flex tw-items-center tw-py-[8px] tw-px-[16px] tw-cursor-pointer tw-border-b tw-border-solid tw-border-[#ebebeb] tw-bg-[#ffffff]">
                      <div className="tw-flex-grow tw-flex-shrink-0 tw-basis-[0%]">
                        <div className="tw-flex tw-flex-col tw-gap-[4px]">
                          <div className="tw-flex tw-justify-between tw-gap-[4px]">
                            <div className="tw-flex tw-items-center tw-gap-[16px]">
                              <img src={product?.image || ""} alt={product?.title} className="tw-w-[40px] tw-h-[40px]" />
                              <p>{product?.title}</p>
                            </div>
                            {/* {product?.variants?.length == 1 && `$${product?.variants[0]?.price.toFixed(2)}`} */}
                          </div>
                        </div>
                      </div>
                    </div>
                    {product?.variants?.map((variant, j) => {
                      const isVariantChecked = Number(selectedVariantId) === Number(variant.shopify_variant_id);

                      return (
                        <div
                          key={j}
                          className="tw-flex tw-items-center tw-py-[8px] tw-px-[16px] tw-pl-[48px] tw-cursor-pointer tw-border-b tw-border-solid tw-border-[#ebebeb] tw-bg-[#ffffff]"
                          onClick={() => handleVariantChange(variant)}
                        >
                          <div className="tw-flex tw-mr-[12px] tw-pointer-events-none tw-min-w-[20px]">
                            <div className="tw-group tw-flex tw-items-center tw-size-[16px]">
                              <input checked={isVariantChecked} onChange={() => handleVariantChange(variant)} type="checkbox" />
                              <svg
                                fill="none"
                                viewBox="0 0 14 14"
                                className="tw-pointer-events-none tw-col-start-1 tw-row-start-1 tw-size-[14px] tw-self-center tw-justify-self-center tw-stroke-white tw-group-has-[:disabled]:tw-stroke-gray-950/25"
                              >
                                <path
                                  d="M3 8L6 11L11 3.5"
                                  strokeWidth={2}
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  className="tw-opacity-0 group-has-[:checked]:tw-opacity-100"
                                />
                                <path
                                  d="M3 7H11"
                                  strokeWidth={2}
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  className="tw-opacity-0 group-has-[:indeterminate]:tw-opacity-100"
                                />
                              </svg>
                            </div>
                          </div>
                          <div className="tw-flex-grow tw-flex-shrink-0 tw-basis-[0%]">
                            <div className="tw-flex tw-justify-between tw-gap-[4px]">
                              <p>{variant?.title}</p>
                              <p>{window.CUSTOMER_PORTAL_CONFIG.currency.symbol ? window.CUSTOMER_PORTAL_CONFIG.currency.symbol : "$"}{variant?.price?.toFixed(2)}</p>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </React.Fragment>
                );
              })
            ) : (
              <p>No results found for "{modalSearch}"</p>
            )}
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={modals?.addProductToSubscriptionModal}
        onClose={() => handleCloseModal("addProductToSubscriptionModal", false)}
        title={getTranslation("Add product", "Add product", "subscriptions")}
        primaryAction={{
          content: getTranslation("Ok button ( Modal )", "Ok", "general"),
          style: {
            color: `#${customerPortalData?.customizedata?.primaryButtonText} `,
            backgroundColor: `#${customerPortalData?.customizedata?.primaryButton}`,
          },
          loading: btnLoading["addProductToSubscriptionModal"],
          onAction: () => handleSwapProduct("addProductToSubscriptionModal"),
        }}
        secondaryActions={{
          content: getTranslation("Cancel button ( Modal )", "Cancel", "general"),
          style: {
            color: `#${customerPortalData?.customizedata?.outlineButton} `,
            borderColor: `#${customerPortalData?.customizedata?.outlineButton}`,
          },
          onAction: () => handleCloseModal("addProductToSubscriptionModal", false),
        }}
      >
        <div className="tw-flex tw-flex-col tw-h-full">
          <div className="tw-py-[12px] tw-sticky tw-border-b tw-border-solid tw-border-[#ebebeb] tw-bg-[#ffffff]">
            <input
              type="text"
              name="value"
              value={modalSearch}
              onChange={(e) => {
                setModalLoading(true);
                setToggleLoadProducts(true);
                setModalSearch(e.target.value);
              }}
              placeholder="Search"
              className="tw-block tw-w-full tw-rounded-[6px] tw-border-0 tw-px-[8px] tw-py-[6px] tw-text-gray-900 tw-shadow-sm tw-ring-1 tw-ring-inset tw-ring-gray-300 placeholder:tw-text-gray-400 sm:tw-text-[14px] sm:tw-leading-[24px] focus:!tw-ring-2 focus:!tw-ring-inset focus:!tw-ring-black focus-visible:!tw-outline-none"
            />
          </div>
          <div className="tw-overflow-auto tw-relative tw-z-10 !tw-max-h-[400px]">
            {modalLoading ? (
              <div className="modal-loading tw-flex tw-justify-center tw-items-center tw-w-full tw-p-[16px]">
                <div
                  className="tw-inline-block tw-h-[18px] tw-w-[18px] tw-animate-spin tw-rounded-full tw-border-[3px] tw-border-solid tw-border-current tw-border-e-transparent tw-align-[-0.125em] tw-text-surface motion-reduce:tw-animate-[spin_1.5s_linear_infinite] dark:tw-text-white"
                  role="status"
                >
                  <span className="!tw-absolute !-tw-m-px !tw-h-px !tw-w-px !tw-overflow-hidden !tw-whitespace-nowrap !tw-border-0 !tw-p-0 ![clip:tw-rect(0,0,0,0)]">
                    Loading...
                  </span>
                </div>
              </div>
            ) : !modalLoading && modalProductsList?.length > 0 ? (
              modalProductsList?.map((product, index) => {
                return (
                  <React.Fragment key={index}>
                    <div className="tw-flex tw-items-center tw-py-[8px] tw-px-[16px] tw-cursor-pointer tw-border-b tw-border-solid tw-border-[#ebebeb] tw-bg-[#ffffff]">
                      <div className="tw-flex-grow tw-flex-shrink-0 tw-basis-[0%]">
                        <div className="tw-flex tw-flex-col tw-gap-[4px]">
                          <div className="tw-flex tw-justify-between tw-gap-[4px]">
                            <div className="tw-flex tw-items-center tw-gap-[16px]">
                              <img src={product?.image || ""} alt={product?.title} className="tw-w-[40px] tw-h-[40px]" />
                              <p>{product?.title}</p>
                            </div>
                            {product?.variants?.length == 1 && `${window.CUSTOMER_PORTAL_CONFIG.currency.symbol ? window.CUSTOMER_PORTAL_CONFIG.currency.symbol : "$"}${product?.variants[0]?.price?.toFixed(2)}`}
                          </div>
                        </div>
                      </div>
                    </div>
                    {product?.variants?.map((variant, j) => {
                      const isVariantChecked = Number(selectedVariantId) === Number(variant.shopify_variant_id);

                      return (
                        <div
                          key={j}
                          className="tw-flex tw-items-center tw-py-[8px] tw-px-[16px] tw-pl-[48px] tw-cursor-pointer tw-border-b tw-border-solid tw-border-[#ebebeb] tw-bg-[#ffffff]"
                          onClick={() => handleVariantChange(variant)}
                        >
                          <div className="tw-flex tw-mr-[12px] tw-pointer-events-none tw-min-w-[20px]">
                            <div className="tw-group tw-flex tw-items-center tw-size-[16px]">
                              <input checked={isVariantChecked} onChange={() => handleVariantChange(variant)} type="checkbox" />
                              <svg
                                fill="none"
                                viewBox="0 0 14 14"
                                className="tw-pointer-events-none tw-col-start-1 tw-row-start-1 tw-size-[14px] tw-self-center tw-justify-self-center tw-stroke-white tw-group-has-[:disabled]:tw-stroke-gray-950/25"
                              >
                                <path
                                  d="M3 8L6 11L11 3.5"
                                  strokeWidth={2}
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  className="tw-opacity-0 group-has-[:checked]:tw-opacity-100"
                                />
                                <path
                                  d="M3 7H11"
                                  strokeWidth={2}
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  className="tw-opacity-0 group-has-[:indeterminate]:tw-opacity-100"
                                />
                              </svg>
                            </div>
                          </div>
                          <div className="tw-flex-grow tw-flex-shrink-0 tw-basis-[0%]">
                            <div className="tw-flex tw-justify-between tw-gap-[4px]">
                              <p>{variant?.title}</p>
                              <p>{window.CUSTOMER_PORTAL_CONFIG.currency.symbol ? window.CUSTOMER_PORTAL_CONFIG.currency.symbol : "$"}{variant?.price?.toFixed(2)}</p>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </React.Fragment>
                );
              })
            ) : (
              <p>No results found for "{modalSearch}"</p>
            )}
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={modals?.cancelSubscriptionModal}
        onClose={() => handleCloseModal("cancelSubscriptionModal", false)}
        title={getTranslation("Cancel Subscription", "Cancel Subscription", "subscriptions")}
        primaryAction={{
          content: getTranslation("Ok button ( Modal )", "Ok", "general"),
          style: {
            color: `#${customerPortalData?.customizedata?.primaryButtonText} `,
            backgroundColor: `#${customerPortalData?.customizedata?.primaryButton}`,
          },
          loading: btnLoading["cancelSubscriptionModal"],
          onAction: () => handleCancelSubscription("cancelSubscriptionModal"),
        }}
        secondaryActions={{
          content: getTranslation("Cancel button ( Modal )", "Cancel", "general"),
          style: {
            color: `#${customerPortalData?.customizedata?.outlineButton} `,
            borderColor: `#${customerPortalData?.customizedata?.outlineButton}`,
          },
          onAction: () => handleCloseModal("cancelSubscriptionModal", false),
        }}
      >
        <div>
          {cancellationFlowData?.askCancellationReason ? (
            <div className="tw-space-y-[12px]">
              {reasons.map((reason) => (
                <div key={reason.id} className="tw-flex tw-flex-col tw-space-y-[8px]">
                  <div className="tw-flex tw-items-center">
                    <input
                      id={reason.id}
                      name="selectedReason"
                      type="radio"
                      value={reason.reason}
                      checked={formData?.selectedReason === reason.reason}
                      onChange={handleInputChange}
                      className="tw-relative tw-size-[16px] tw-appearance-none tw-rounded-full tw-border tw-border-gray-300 tw-bg-white before:tw-absolute before:tw-inset-1 before:tw-rounded-full before:tw-bg-white checked:tw-border-black checked:tw-bg-black focus-visible:tw-outline focus-visible:tw-outline-2 focus-visible:tw-outline-offset-2 focus-visible:tw-outline-black disabled:tw-border-gray-300 disabled:tw-bg-gray-100 disabled:before:tw-bg-gray-400 forced-colors:tw-appearance-auto forced-colors:before:tw-hidden [&:not(:checked)]:before:tw-hidden"
                    />
                    <label
                      htmlFor={reason.id}
                      className="tw-block tw-text-[14px] tw-leading-[24px] tw-font-medium tw-text-gray-900"
                      style={{
                        marginLeft: "12px",
                      }}
                    >
                      {reason.reason}
                    </label>
                  </div>
                  {formData?.selectedReason === reason.reason && reason?.cancellation_option?.includes("offer_an_incentive") ? (
                    <>
                      {reason?.offer?.includes("apply_discount") ? (
                        <div className="tw-flex tw-flex-col tw-space-y-[12px] tw-pl-[28px]">
                          <p>
                            We’re offering you a {reason?.discount}% discount to keep your subscription. If you still want to cancel, you can proceed.
                          </p>
                          <button
                            type="button"
                            className="tw-min-w-[95px] tw-inline-flex tw-justify-center tw-rounded-[6px] !tw-px-[12px] !tw-py-[8px] tw-text-[14px] tw-font-semibold tw-shadow-sm tw-w-fit"
                            style={{
                              color: `#${customerPortalData?.customizedata?.primaryButtonText} `,
                              backgroundColor: `#${customerPortalData?.customizedata?.primaryButton}`,
                            }}
                            onClick={() => {
                              handleApplyDiscountOnSubscription("applyDiscountOnSubscription", reason?.discount);
                            }}
                          >
                            {btnLoading["applyDiscountOnSubscription"] ? (
                              <div
                                className="tw-inline-block tw-py-[2px] tw-h-[18px] tw-w-[18px] tw-animate-spin tw-rounded-full tw-border-[3px] tw-border-solid tw-border-current tw-border-e-transparent tw-align-[-0.125em] tw-text-surface motion-reduce:tw-animate-[spin_1.5s_linear_infinite] dark:tw-text-white"
                                role="status"
                              >
                                <span className="!tw-absolute !-tw-m-px !tw-h-px !tw-w-px !tw-overflow-hidden !tw-whitespace-nowrap !tw-border-0 !tw-p-0 ![clip:tw-rect(0,0,0,0)]">
                                  Loading...
                                </span>
                              </div>
                            ) : (
                              "Apply"
                            )}
                          </button>
                        </div>
                      ) : reason?.offer?.includes("skip_next_charge") ? (
                        <div className="tw-flex tw-flex-col tw-space-y-[12px] tw-pl-[28px]">
                          <p>We can skip your next order to give you some flexibility. If you still prefer to cancel, you can proceed.</p>
                          <button
                            type="button"
                            className="tw-min-w-[95px] tw-inline-flex tw-justify-center tw-rounded-[6px] !tw-px-[12px] !tw-py-[8px] tw-text-[14px] tw-font-semibold tw-shadow-sm tw-w-fit"
                            style={{
                              color: `#${customerPortalData?.customizedata?.primaryButtonText} `,
                              backgroundColor: `#${customerPortalData?.customizedata?.primaryButton}`,
                            }}
                            onClick={() => {
                              handleCloseModal("cancelSubscriptionModal", false);
                              handleModal("skipOrderModal", true, subscriptionDetails);
                            }}
                          >
                            Skip
                          </button>
                        </div>
                      ) : reason?.offer?.includes("delay_subscription") &&
                        subscriptionContractData?.billingPolicy?.intervalCount === subscriptionContractData?.deliveryPolicy?.intervalCount ? (
                        <div className="tw-flex tw-flex-col tw-space-y-[12px] tw-pl-[28px]">
                          <p>You can delay your subscription to a later date. If you’d rather cancel, you can proceed.</p>
                          <div>
                            <label for="delay" className="tw-block tw-text-[14px] tw-leading-[24px] tw-font-medium tw-text-gray-900">
                              Select Delay
                            </label>
                            <div className="tw-mt-[8px]">
                              <select
                                id="delay"
                                name="selectedDelay"
                                value={formData?.selectedDelay}
                                onChange={handleInputChange}
                                className="!tw-block !tw-w-full !tw-rounded-[6px] !tw-border-0 !tw-py-[10px] !tw-px-[12px] !tw-text-gray-900 !tw-shadow-sm !tw-ring-1 !tw-ring-inset !tw-ring-gray-300 focus:!tw-ring-2 focus:!tw-ring-inset focus:!tw-ring-black focus-visible:tw-outline-none sm:!tw-max-w-[320px] sm:!tw-text-[14px] sm:!tw-leading-[24px] after:!tw-content-none before:!tw-content-none"
                              >
                                <option value="">Select...</option>
                                {delayOptions[subscriptionContractData?.billingPolicy?.interval]?.map((option) => (
                                  <option key={option} value={option}>
                                    {`Delay by ${option} ${
                                      subscriptionContractData?.billingPolicy?.interval === "DAY"
                                        ? "day(s)"
                                        : subscriptionContractData?.billingPolicy?.interval === "WEEK"
                                        ? "week(s)"
                                        : subscriptionContractData?.billingPolicy?.interval === "MONTH"
                                        ? "month(s)"
                                        : "year(s)"
                                    }`}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>
                          <button
                            type="button"
                            className="tw-min-w-[95px] tw-inline-flex tw-justify-center tw-rounded-[6px] !tw-px-[12px] !tw-py-[8px] tw-text-[14px] tw-font-semibold tw-shadow-sm tw-w-fit"
                            style={{
                              color: `#${customerPortalData?.customizedata?.primaryButtonText} `,
                              backgroundColor: `#${customerPortalData?.customizedata?.primaryButton}`,
                            }}
                            disabled={formData?.selectedDelay === "" || btnLoading["delaySubscriptionModal"]}
                            onClick={() => {
                              handleDelaySubscription("delaySubscriptionModal");
                            }}
                          >
                            {btnLoading["delaySubscriptionModal"] ? (
                              <div
                                className="tw-inline-block tw-py-[2px] tw-h-[18px] tw-w-[18px] tw-animate-spin tw-rounded-full tw-border-[3px] tw-border-solid tw-border-current tw-border-e-transparent tw-align-[-0.125em] tw-text-surface motion-reduce:tw-animate-[spin_1.5s_linear_infinite] dark:tw-text-white"
                                role="status"
                              >
                                <span className="!tw-absolute !-tw-m-px !tw-h-px !tw-w-px !tw-overflow-hidden !tw-whitespace-nowrap !tw-border-0 !tw-p-0 ![clip:tw-rect(0,0,0,0)]">
                                  Loading...
                                </span>
                              </div>
                            ) : (
                              "Confirm Delay"
                            )}
                          </button>
                        </div>
                      ) : reason?.offer?.includes("swap_product") ? (
                        <div className="tw-flex tw-flex-col tw-space-y-[12px] tw-pl-[28px]">
                          <p>Not satisfied? You can swap to a different product. If you’d still like to cancel, you can proceed.</p>
                          <button
                            type="button"
                            className="tw-min-w-[95px] tw-inline-flex tw-justify-center tw-rounded-[6px] !tw-px-[12px] !tw-py-[8px] tw-text-[14px] tw-font-semibold tw-shadow-sm tw-w-fit"
                            style={{
                              color: `#${customerPortalData?.customizedata?.primaryButtonText} `,
                              backgroundColor: `#${customerPortalData?.customizedata?.primaryButton}`,
                            }}
                            onClick={() => {
                              handleCloseModal("cancelSubscriptionModal", false);
                              handleModal("swapModal", true, subscriptionDetails);
                            }}
                          >
                            Swap
                          </button>
                        </div>
                      ) : (
                        ""
                      )}
                    </>
                  ) : (
                    ""
                  )}
                </div>
              ))}
              <div className="tw-flex tw-items-center">
                <input
                  id="Other"
                  name="selectedReason"
                  type="radio"
                  value="other"
                  checked={formData?.selectedReason === "other"}
                  onChange={handleInputChange}
                  className="tw-relative tw-size-[16px] tw-appearance-none tw-rounded-full tw-border tw-border-gray-300 tw-bg-white before:tw-absolute before:tw-inset-1 before:tw-rounded-full before:tw-bg-white checked:tw-border-black checked:tw-bg-black focus-visible:tw-outline focus-visible:tw-outline-2 focus-visible:tw-outline-offset-2 focus-visible:tw-outline-black disabled:tw-border-gray-300 disabled:tw-bg-gray-100 disabled:before:tw-bg-gray-400 forced-colors:tw-appearance-auto forced-colors:before:tw-hidden [&:not(:checked)]:before:tw-hidden"
                />
                <label
                  htmlFor="Other"
                  className="tw-block tw-text-[14px] tw-leading-[24px] tw-font-medium tw-text-gray-900"
                  style={{
                    marginLeft: "12px",
                  }}
                >
                  {getTranslation("Other ( Reason )", "Other", "subscriptions")}
                </label>
              </div>
              <textarea
                name="selectedReasonOtherText"
                disabled={formData?.selectedReason !== "other"}
                value={formData.selectedReasonOtherText}
                onChange={handleInputChange}
                className="tw-block tw-w-full tw-rounded-[6px] tw-border-0 tw-px-[8px] tw-py-[6px] tw-text-gray-900 tw-shadow-sm tw-ring-1 tw-ring-inset tw-ring-gray-300 placeholder:tw-text-gray-400 sm:tw-text-[14px] sm:tw-leading-[24px] focus:!tw-ring-2 focus:!tw-ring-inset focus:!tw-ring-black focus-visible:!tw-outline-none"
              />
            </div>
          ) : (
            <p className="text-[14px] text-gray-500">
              {getTranslation("Cancel subscription message", "Are you sure you want to Cancel this Subscription?", "subscriptions")}
            </p>
          )}
        </div>
      </Modal>

      <Modal
        isOpen={modals?.activeSubscriptionModal}
        onClose={() => handleCloseModal("activeSubscriptionModal", false)}
        title={getTranslation("Active Subscription", "Active Subscription", "subscriptions")}
        primaryAction={{
          content: getTranslation("Ok button ( Modal )", "Ok", "general"),
          style: {
            color: `#${customerPortalData?.customizedata?.primaryButtonText} `,
            backgroundColor: `#${customerPortalData?.customizedata?.primaryButton}`,
          },
          loading: btnLoading["activeSubscriptionModal"],
          onAction: () => handleActiveSubscription("activeSubscriptionModal"),
        }}
        secondaryActions={{
          content: getTranslation("Cancel button ( Modal )", "Cancel", "general"),
          style: {
            color: `#${customerPortalData?.customizedata?.outlineButton} `,
            borderColor: `#${customerPortalData?.customizedata?.outlineButton}`,
          },
          onAction: () => handleCloseModal("activeSubscriptionModal", false),
        }}
      >
        <div>
          <p className="text-[14px] text-gray-500">
            {getTranslation("Active subscription message", "Are you sure you want to activate this Subscription?", "subscriptions")}
          </p>
        </div>
      </Modal>

      <Modal
        isOpen={modals?.pauseSubscriptionModal}
        onClose={() => handleCloseModal("pauseSubscriptionModal", false)}
        title={getTranslation("Paused Subscription", "Paused Subscription", "subscriptions")}
        primaryAction={{
          content: getTranslation("Ok button ( Modal )", "Ok", "general"),
          style: {
            color: `#${customerPortalData?.customizedata?.primaryButtonText} `,
            backgroundColor: `#${customerPortalData?.customizedata?.primaryButton}`,
          },
          loading: btnLoading["pauseSubscriptionModal"],
          onAction: () => handlePauseSubscription("pauseSubscriptionModal"),
        }}
        secondaryActions={{
          content: getTranslation("Cancel button ( Modal )", "Cancel", "general"),
          style: {
            color: `#${customerPortalData?.customizedata?.outlineButton} `,
            borderColor: `#${customerPortalData?.customizedata?.outlineButton}`,
          },
          onAction: () => handleCloseModal("pauseSubscriptionModal", false),
        }}
      >
        <div>
          <p className="text-[14px] text-gray-500">
            {getTranslation("Paused subscription message", "Are you sure you want to paused this Subscription?", "subscriptions")}
          </p>
        </div>
      </Modal>

      <Modal
        isOpen={modals?.removeDiscountModal}
        onClose={() => handleCloseModal("removeDiscountModal", false)}
        title={getTranslation("Remove discount", "Remove discount", "orders")}
        primaryAction={{
          content: getTranslation("Ok button ( Modal )", "Ok", "general"),
          style: {
            color: `#${customerPortalData?.customizedata?.primaryButtonText} `,
            backgroundColor: `#${customerPortalData?.customizedata?.primaryButton}`,
          },
          loading: btnLoading["removeDiscountModal"],
          onAction: () => handleRemoveDiscount("removeDiscountModal"),
        }}
        secondaryActions={{
          content: getTranslation("Cancel button ( Modal )", "Cancel", "general"),
          style: {
            color: `#${customerPortalData?.customizedata?.outlineButton} `,
            borderColor: `#${customerPortalData?.customizedata?.outlineButton}`,
          },
          onAction: () => handleCloseModal("removeDiscountModal", false),
        }}
      >
        <div>
          <p className="text-[14px] text-gray-500">
            {getTranslation("Remove discount message", "Are you sure you want to remove this discount?", "orders")}
          </p>
        </div>
      </Modal>

      <Modal
        isOpen={modals?.applyDiscountModal}
        onClose={() => handleCloseModal("applyDiscountModal", false)}
        title={getTranslation("Apply discount", "Apply discount", "orders")}
        primaryAction={{
          content: getTranslation("Ok button ( Modal )", "Ok", "general"),
          style: {
            color: `#${customerPortalData?.customizedata?.primaryButtonText} `,
            backgroundColor: `#${customerPortalData?.customizedata?.primaryButton}`,
          },
          loading: btnLoading["applyDiscountModal"],
          onAction: () => handleApplyDiscount("applyDiscountModal"),
        }}
        secondaryActions={{
          content: getTranslation("Cancel button ( Modal )", "Cancel", "general"),
          style: {
            color: `#${customerPortalData?.customizedata?.outlineButton} `,
            borderColor: `#${customerPortalData?.customizedata?.outlineButton}`,
          },
          onAction: () => handleCloseModal("applyDiscountModal", false),
        }}
      >
        <div>
          <input
            type="text"
            name="discountCode"
            value={formData.discountCode}
            onChange={handleInputChange}
            className="tw-block tw-w-full tw-rounded-[6px] tw-border-0 tw-px-[8px] tw-py-[6px] tw-text-gray-900 tw-shadow-sm tw-ring-1 tw-ring-inset tw-ring-gray-300 placeholder:tw-text-gray-400 sm:tw-text-[14px] sm:tw-leading-[24px] focus:!tw-ring-2 focus:!tw-ring-inset focus:!tw-ring-black focus-visible:!tw-outline-none"
            placeholder={getTranslation("Discount code placeholder", "Discount code", "orders")}
          />
        </div>
      </Modal>

      <Modal
        isOpen={modals?.upcomingOrderRescheduleModal}
        onClose={() => handleCloseModal("upcomingOrderRescheduleModal", false)}
        title={getTranslation("Reschedule", "Reschedule", "orders")}
        primaryAction={{
          content: getTranslation("Ok button ( Modal )", "Ok", "general"),
          style: {
            color: `#${customerPortalData?.customizedata?.primaryButtonText} `,
            backgroundColor: `#${customerPortalData?.customizedata?.primaryButton}`,
          },
          loading: btnLoading["upcomingOrderRescheduleModal"],
          onAction: () => handleUpcomingOrderReschedule("upcomingOrderRescheduleModal"),
        }}
        secondaryActions={{
          content: getTranslation("Cancel button ( Modal )", "Cancel", "general"),
          style: {
            color: `#${customerPortalData?.customizedata?.outlineButton} `,
            borderColor: `#${customerPortalData?.customizedata?.outlineButton}`,
          },
          onAction: () => handleCloseModal("upcomingOrderRescheduleModal", false),
        }}
      >
        <div>
          <label for="date" className="tw-block tw-text-[14px] tw-leading-[24px] tw-font-medium tw-text-gray-900">
            {getTranslation("Select a new next order date", "Select a new next order date", "orders")}
          </label>
          <div className="tw-mt-[8px]">
            <input
              type="date"
              name="upcomingOrderRescheduleDate"
              id="date"
              value={formData.upcomingOrderRescheduleDate}
              onChange={handleInputChange}
              className="tw-block tw-w-full tw-rounded-[6px] tw-border-0 tw-px-[8px] tw-py-[6px] tw-text-gray-900 tw-shadow-sm tw-ring-1 tw-ring-inset tw-ring-gray-300 placeholder:tw-text-gray-400 sm:tw-text-[14px] sm:tw-leading-[24px] focus:!tw-ring-2 focus:!tw-ring-inset focus:!tw-ring-black focus-visible:!tw-outline-none"
              placeholder="Select a date"
              aria-describedby="date-description"
            />
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={modals?.processOrderModal}
        onClose={() => handleCloseModal("processOrderModal", false)}
        title={getTranslation("Process order", "Process order", "orders")}
        primaryAction={{
          content: getTranslation("Ok button ( Modal )", "Ok", "general"),
          style: {
            color: `#${customerPortalData?.customizedata?.primaryButtonText} `,
            backgroundColor: `#${customerPortalData?.customizedata?.primaryButton}`,
          },
          loading: btnLoading["processOrderModal"],
          onAction: () => handleProcessOrder("processOrderModal"),
        }}
        secondaryActions={{
          content: getTranslation("Cancel button ( Modal )", "Cancel", "general"),
          style: {
            color: `#${customerPortalData?.customizedata?.outlineButton} `,
            borderColor: `#${customerPortalData?.customizedata?.outlineButton}`,
          },
          onAction: () => handleCloseModal("processOrderModal", false),
        }}
      >
        <div>
          <p className="text-[14px] text-gray-500">
            {getTranslation("Process order message", "Are you sure you want to process this Shopify order?", "orders")}
          </p>
        </div>
      </Modal>

      <Modal
        isOpen={modals?.moveAddressModal}
        onClose={() => handleCloseModal("moveAddressModal", false)}
        title={getTranslation("Move address", "Move address", "subscriptions")}
        primaryAction={{
          content: getTranslation("Ok button ( Modal )", "Ok", "general"),
          style: {
            color: `#${customerPortalData?.customizedata?.primaryButtonText} `,
            backgroundColor: `#${customerPortalData?.customizedata?.primaryButton}`,
          },
          loading: btnLoading["moveAddressModal"],
          onAction: () => handleMoveAddress("moveAddressModal"),
        }}
        secondaryActions={{
          content: getTranslation("Cancel button ( Modal )", "Cancel", "general"),
          style: {
            color: `#${customerPortalData?.customizedata?.outlineButton} `,
            borderColor: `#${customerPortalData?.customizedata?.outlineButton}`,
          },
          onAction: () => handleCloseModal("moveAddressModal", false),
        }}
      >
        <div>
          <div className="tw-space-y-[12px] tw-overflow-auto !tw-max-h-[400px]">
            {customerData?.customer_addresses?.map((address) => {
              const addressData = JSON.parse(address.data);
              const addressValue = `${addressData.first_name || ""}, ${addressData.last_name || ""}, ${addressData.address1}, ${
                addressData.address2 || ""
              }, ${addressData.city}, ${addressData.province}, ${addressData.country}, ${addressData.zip}`;

              return (
                <div key={address.id} className="tw-flex tw-items-start tw-gap-[8px]">
                  <input
                    id={address.id}
                    name="selectedSubscriptionAddress"
                    type="radio"
                    value={addressValue}
                    checked={formData?.selectedSubscriptionAddress === addressValue}
                    onChange={handleInputChange}
                    className="tw-relative tw-mt-[6px] tw-size-[16px] tw-appearance-none tw-rounded-full tw-border tw-border-gray-300 tw-bg-white before:tw-absolute before:tw-inset-1 before:tw-rounded-full before:tw-bg-white checked:tw-border-black checked:tw-bg-black focus-visible:tw-outline focus-visible:tw-outline-2 focus-visible:tw-outline-offset-2 focus-visible:tw-outline-black disabled:tw-border-gray-300 disabled:tw-bg-gray-100 disabled:before:tw-bg-gray-400 forced-colors:tw-appearance-auto forced-colors:before:tw-hidden [&:not(:checked)]:before:tw-hidden"
                  />
                  <div
                    className="tw-flex tw-flex-col tw-gap-[8px]"
                    style={{
                      flex: "1",
                    }}
                  >
                    <label htmlFor={address.id} className="tw-block tw-text-[14px] tw-leading-[24px] tw-font-medium tw-text-gray-900">
                      {`${addressData.first_name || ""} ${addressData.last_name || ""}`.trim()}
                    </label>
                    <p>
                      {[addressData.address1, addressData.address2, addressData.city, addressData.province, addressData.country, addressData.zip]
                        .filter((part) => part) // Remove null, undefined, or empty values
                        .join(", ") // Join remaining parts with a comma and space
                        .trim()}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={modals?.editAddressModal}
        onClose={() => handleCloseModal("editAddressModal", false)}
        title={getTranslation("Edit address", "Edit address", "subscriptions")}
        primaryAction={{
          content: getTranslation("Ok button ( Modal )", "Ok", "general"),
          style: {
            color: `#${customerPortalData?.customizedata?.primaryButtonText} `,
            backgroundColor: `#${customerPortalData?.customizedata?.primaryButton}`,
          },
          loading: btnLoading["editAddressModal"],
          onAction: () => handleEditSubscriptionAddress("editAddressModal"),
        }}
        secondaryActions={{
          content: getTranslation("Cancel button ( Modal )", "Cancel", "general"),
          style: {
            color: `#${customerPortalData?.customizedata?.outlineButton} `,
            borderColor: `#${customerPortalData?.customizedata?.outlineButton}`,
          },
          onAction: () => handleCloseModal("editAddressModal", false),
        }}
      >
        <div className="!tw-mt-[20px] !tw-grid grid-cols-1 !tw-gap-x-[12px] !tw-gap-y-[8px] sm:!tw-grid-cols-6">
          <div className="sm:!tw-col-span-3 !tw-flex !tw-flex-col !tw-justify-between tw-gap-[8px]">
            <label for="AddressFirstNameNew" className="!tw-block !tw-text-[14px] !tw-font-medium !tw-leading-[24px] !tw-text-gray-900">
              {getTranslation("First name", "First name", "general")}
            </label>
            <input
              type="text"
              id="AddressFirstNameNew"
              name="first_name"
              value={editAddressData?.first_name}
              onChange={handleChangeEditAddress}
              autoComplete="given-name"
              className="tw-block tw-w-full tw-rounded-[6px] tw-border-0 tw-px-[8px] tw-py-[6px] tw-text-gray-900 tw-shadow-sm tw-ring-1 tw-ring-inset tw-ring-gray-300 placeholder:tw-text-gray-400 sm:tw-text-[14px] sm:tw-leading-[24px] focus:!tw-ring-2 focus:!tw-ring-inset focus:!tw-ring-black focus-visible:!tw-outline-none"
            />
          </div>
          <div className="sm:!tw-col-span-3 !tw-flex !tw-flex-col !tw-justify-between tw-gap-[8px]">
            <label for="AddressLastNameNew" className="!tw-block !tw-text-[14px] !tw-font-medium !tw-leading-[24px] !tw-text-gray-900">
              {getTranslation("Last name", "Last name", "general")}
            </label>
            <input
              id="AddressLastNameNew"
              type="text"
              name="last_name"
              value={editAddressData.last_name}
              onChange={handleChangeEditAddress}
              autoComplete="family-name"
              className="tw-block tw-w-full tw-rounded-[6px] tw-border-0 tw-px-[8px] tw-py-[6px] tw-text-gray-900 tw-shadow-sm tw-ring-1 tw-ring-inset tw-ring-gray-300 placeholder:tw-text-gray-400 sm:tw-text-[14px] sm:tw-leading-[24px] focus:!tw-ring-2 focus:!tw-ring-inset focus:!tw-ring-black focus-visible:!tw-outline-none"
            />
          </div>
          <div className="sm:!tw-col-span-4 !tw-flex !tw-flex-col !tw-justify-between tw-gap-[8px]">
            <label for="AddressCompanyNew" className="!tw-block !tw-text-[14px] !tw-font-medium !tw-!tw-leading-[24px] !tw-text-gray-900">
              {getTranslation("Company", "Company", "general")}
            </label>
            <input
              type="text"
              id="AddressCompanyNew"
              name="company"
              value={editAddressData.company}
              onChange={handleChangeEditAddress}
              autoComplete="organization"
              className="tw-block tw-w-full tw-rounded-[6px] tw-border-0 tw-px-[8px] tw-py-[6px] tw-text-gray-900 tw-shadow-sm tw-ring-1 tw-ring-inset tw-ring-gray-300 placeholder:tw-text-gray-400 sm:tw-text-[14px] sm:tw-leading-[24px] focus:!tw-ring-2 focus:!tw-ring-inset focus:!tw-ring-black focus-visible:!tw-outline-none"
            />
          </div>
          <div className="!tw-col-span-full !tw-flex !tw-flex-col !tw-justify-between tw-gap-[8px]">
            <label for="AddressAddress1New" className="!tw-block !tw-text-[14px] !tw-font-medium !tw-leading-[24px] !tw-text-gray-900">
              {getTranslation("Address 1", "Address 1", "general")}
            </label>
            <input
              type="text"
              id="AddressAddress1New"
              name="address1"
              value={editAddressData.address1}
              onChange={handleChangeEditAddress}
              autoComplete="address-line1"
              className="tw-block tw-w-full tw-rounded-[6px] tw-border-0 tw-px-[8px] tw-py-[6px] tw-text-gray-900 tw-shadow-sm tw-ring-1 tw-ring-inset tw-ring-gray-300 placeholder:tw-text-gray-400 sm:tw-text-[14px] sm:tw-leading-[24px] focus:!tw-ring-2 focus:!tw-ring-inset focus:!tw-ring-black focus-visible:!tw-outline-none"
            />
          </div>
          <div className="!tw-col-span-full !tw-flex !tw-flex-col !tw-justify-between tw-gap-[8px]">
            <label for="AddressAddress2New" className="!tw-block !tw-text-[14px] !tw-font-medium !tw-!tw-leading-[24px] !tw-text-gray-900">
              {getTranslation("Address 2", "Address 2", "general")}
            </label>
            <input
              type="text"
              id="AddressAddress2New"
              name="address2"
              value={editAddressData.address2}
              onChange={handleChangeEditAddress}
              autoComplete="address-line2"
              className="tw-block tw-w-full tw-rounded-[6px] tw-border-0 tw-px-[8px] tw-py-[6px] tw-text-gray-900 tw-shadow-sm tw-ring-1 tw-ring-inset tw-ring-gray-300 placeholder:tw-text-gray-400 sm:tw-text-[14px] sm:tw-leading-[24px] focus:!tw-ring-2 focus:!tw-ring-inset focus:!tw-ring-black focus-visible:!tw-outline-none"
            />
          </div>
          <div className="sm:!tw-col-span-3 !tw-flex !tw-flex-col !tw-justify-between tw-gap-[8px]">
            <label for="AddressCountryNew" className="!tw-block !tw-text-[14px] !tw-font-medium !tw-!tw-leading-[24px] !tw-text-gray-900">
              {getTranslation("Country", "Country", "general")}
            </label>
            <CountrySelect country={editAddressData.country} handleChange={handleChangeEditAddress} />
          </div>
          <div className="sm:!tw-col-span-2 sm:!tw-col-start-1 !tw-flex !tw-flex-col !tw-justify-between tw-gap-[8px]">
            <label for="city" className="!tw-block !tw-text-[14px] !tw-font-medium !tw-leading-[24px] !tw-text-gray-900">
              {getTranslation("City", "City", "general")}
            </label>
            <input
              type="text"
              id="AddressCityNew"
              name="city"
              value={editAddressData.city}
              onChange={handleChangeEditAddress}
              autoComplete="address-level2"
              className="tw-block tw-w-full tw-rounded-[6px] tw-border-0 tw-px-[8px] tw-py-[6px] tw-text-gray-900 tw-shadow-sm tw-ring-1 tw-ring-inset tw-ring-gray-300 placeholder:tw-text-gray-400 sm:tw-text-[14px] sm:tw-leading-[24px] focus:!tw-ring-2 focus:!tw-ring-inset focus:!tw-ring-black focus-visible:!tw-outline-none"
            />
          </div>
          {provincesData?.length ? (
            <div className="sm:!tw-col-span-2 !tw-flex !tw-flex-col !tw-justify-between tw-gap-[8px]">
              <label for="AddressProvinceNew" className="!tw-block !tw-text-[14px] !tw-font-medium !tw-!tw-leading-[24px] !tw-text-gray-900">
                {getTranslation("Province", "Province", "general")}
              </label>
              <select
                id="AddressProvinceNew"
                name="province"
                value={editAddressData.province}
                onChange={handleChangeEditAddress}
                autoComplete="address-level1"
                className="!tw-block !tw-w-full !tw-rounded-[6px] !tw-border-0 !tw-py-[10px] !tw-px-[12px] !tw-text-gray-900 !tw-shadow-sm !tw-ring-1 !tw-ring-inset !tw-ring-gray-300 focus:!tw-ring-2 focus:!tw-ring-inset focus:!tw-ring-black focus-visible:tw-outline-none sm:!tw-max-w-[320px] sm:!tw-text-[14px] sm:!tw-leading-[24px] after:!tw-content-none before:!tw-content-none"
              >
                {provincesData?.map((province, index) => (
                  <option key={index} value={province[0]}>
                    {province[1]}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            ""
          )}
          <div className="sm:!tw-col-span-2 !tw-flex !tw-flex-col !tw-justify-between tw-gap-[8px]">
            <label for="AddressZipNew" className="!tw-block !tw-text-[14px] !tw-font-medium !tw-leading-[24px] !tw-text-gray-900">
              {getTranslation("Postal/ZIP code", "Postal/ZIP code", "general")}
            </label>
            <input
              type="text"
              id="AddressZipNew"
              name="zip"
              value={editAddressData.zip}
              onChange={handleChangeEditAddress}
              autocapitalize="characters"
              autoComplete="postal-code"
              className="tw-block tw-w-full tw-rounded-[6px] tw-border-0 tw-px-[8px] tw-py-[6px] tw-text-gray-900 tw-shadow-sm tw-ring-1 tw-ring-inset tw-ring-gray-300 placeholder:tw-text-gray-400 sm:tw-text-[14px] sm:tw-leading-[24px] focus:!tw-ring-2 focus:!tw-ring-inset focus:!tw-ring-black focus-visible:!tw-outline-none"
            />
          </div>
          <div className="!tw-col-span-full !tw-flex !tw-flex-col !tw-justify-between tw-gap-[8px]">
            <label for="AddressPhoneNew" className="!tw-block !tw-text-[14px] !tw-font-medium !tw-leading-[24px] !tw-text-gray-900">
              {getTranslation("Phone", "Phone", "general")}
            </label>
            <input
              type="tel"
              id="AddressPhoneNew"
              name="phone"
              value={editAddressData.phone}
              onChange={handleChangeEditAddress}
              autoComplete="tel"
              className="tw-block tw-w-full tw-rounded-[6px] tw-border-0 tw-px-[8px] tw-py-[6px] tw-text-gray-900 tw-shadow-sm tw-ring-1 tw-ring-inset tw-ring-gray-300 placeholder:tw-text-gray-400 sm:tw-text-[14px] sm:tw-leading-[24px] focus:!tw-ring-2 focus:!tw-ring-inset focus:!tw-ring-black focus-visible:!tw-outline-none"
            />
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={modals?.updatePaymentModal}
        onClose={() => handleCloseModal("updatePaymentModal", false)}
        title={getTranslation("Update payment method", "Update payment method", "subscriptions")}
        primaryAction={{
          content: getTranslation("Ok button ( Modal )", "Ok", "general"),
          style: {
            color: `#${customerPortalData?.customizedata?.primaryButtonText} `,
            backgroundColor: `#${customerPortalData?.customizedata?.primaryButton}`,
          },
          loading: btnLoading["updatePaymentModal"],
          onAction: () => handleUpdatePayment("updatePaymentModal"),
        }}
        secondaryActions={{
          content: getTranslation("Cancel button ( Modal )", "Cancel", "general"),
          style: {
            color: `#${customerPortalData?.customizedata?.outlineButton} `,
            borderColor: `#${customerPortalData?.customizedata?.outlineButton}`,
          },
          onAction: () => handleCloseModal("updatePaymentModal", false),
        }}
      >
        <div className="tw-space-y-[8px]">
          {subscriptionContractData?.customer?.paymentMethods?.nodes?.map((method) => (
            <div key={method.id} className="tw-flex tw-flex-col">
              <div className="tw-flex tw-items-center">
                <input
                  id={method.id}
                  name="selectedPaymentMethod"
                  type="radio"
                  value={method?.id}
                  checked={formData?.selectedPaymentMethod === method?.id}
                  onChange={handleInputChange}
                  className="tw-relative tw-size-[16px] tw-appearance-none tw-rounded-full tw-border tw-border-gray-300 tw-bg-white before:tw-absolute before:tw-inset-1 before:tw-rounded-full before:tw-bg-white checked:tw-border-black checked:tw-bg-black focus-visible:tw-outline focus-visible:tw-outline-2 focus-visible:tw-outline-offset-2 focus-visible:tw-outline-black disabled:tw-border-gray-300 disabled:tw-bg-gray-100 disabled:before:tw-bg-gray-400 forced-colors:tw-appearance-auto forced-colors:before:tw-hidden [&:not(:checked)]:before:tw-hidden"
                />
                <label
                  htmlFor={method.id}
                  className="tw-block tw-text-[14px] tw-leading-[24px] tw-font-medium tw-text-gray-900"
                  style={{
                    marginLeft: "12px",
                  }}
                >
                  {method?.instrument?.name}
                </label>
              </div>
              <div className="tw-flex tw-pl-[28px]">
                <p>{`Credit card ${method?.instrument?.maskedNumber} • Expires ${method?.instrument?.expiryMonth}/${method?.instrument?.expiryYear}`}</p>
              </div>
            </div>
          ))}
        </div>
      </Modal>

      <Modal
        isOpen={modals?.addUpsellProductModal}
        onClose={() => handleCloseModal("addUpsellProductModal", false)}
        title={getTranslation("Add product", "Add product", "subscriptions")}
        primaryAction={null}
        secondaryActions={null}
      >
        <div>
          <div className="tw-grid tw-grid-cols-1 md:tw-grid-cols-2 tw-gap-[24px]">
            <div className="tw-relative tw-h-[300px] tw-rounded-[6px] tw-overflow-hidden">
              <img src={upsellProductDetails?.product_image} alt="product" className="tw-w-full tw-h-full tw-object-contain" />
            </div>

            {/* Product Details */}
            <div className="tw-flex tw-flex-col tw-gap-[12px]">
              <h2 className="tw-text-[24px] tw-leading-[32px] tw-font-semibold">{upsellProductDetails?.product_title}</h2>

              <div className="tw-flex tw-items-center tw-gap-[8px]">
                <span className="tw-text-[20px] tw-font-bold">{window.CUSTOMER_PORTAL_CONFIG.currency.symbol ? window.CUSTOMER_PORTAL_CONFIG.currency.symbol : "$"}{calculateDiscountedPrice()?.toFixed(2)}</span>
                {upsellProductDetails?.product_price * formData?.upsellProductQuantity !== calculateDiscountedPrice() && (
                  <span className="tw-text-[14px] tw-text-gray-400 tw-line-through">
                    {window.CUSTOMER_PORTAL_CONFIG.currency.symbol ? window.CUSTOMER_PORTAL_CONFIG.currency.symbol : "$"}{upsellProductDetails?.product_price * formData?.upsellProductQuantity}
                  </span>
                )}
              </div>

              {/* <p className="tw-text-[14px] tw-leading-[20px] tw-text-gray-600">{upsellProductDetails?.product_description}</p> */}

              {/* Variant Selector */}
              {upsellProductDetails?.product_variants?.length > 1 && (
                <div className="sm:!tw-col-span-2 !tw-flex !tw-flex-col !tw-justify-between tw-gap-[8px]">
                  <label
                    for="upsellProductVariantField"
                    className="!tw-block !tw-text-[14px] !tw-font-medium !tw-!tw-leading-[24px] !tw-text-gray-900"
                  >
                    Variant
                  </label>
                  <select
                    id="upsellProductVariantField"
                    name="upsellProductVariant"
                    value={formData?.upsellProductVariant}
                    onChange={handleInputChange}
                    className="!tw-block !tw-w-full !tw-rounded-[6px] !tw-border-0 !tw-py-[10px] !tw-px-[12px] !tw-text-gray-900 !tw-shadow-sm !tw-ring-1 !tw-ring-inset !tw-ring-gray-300 focus:!tw-ring-2 focus:!tw-ring-inset focus:!tw-ring-black focus-visible:tw-outline-none sm:!tw-max-w-[320px] sm:!tw-text-[14px] sm:!tw-leading-[24px] after:!tw-content-none before:!tw-content-none"
                  >
                    {upsellProductDetails?.product_variants?.map((variant, index) => (
                      <option key={index} value={variant.shopify_variant_id}>
                        {variant?.variant_title}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Quantity Selector */}
              <div className="tw-flex tw-flex-col tw-items-start tw-gap-[4px]">
                <span className="!tw-block !tw-text-[14px] !tw-font-bold !tw-!tw-leading-[24px] !tw-text-black">Quantity:</span>
                <div className="tw-flex tw-items-center tw-gap-[8px] !tw-ring-1 !tw-ring-inset !tw-ring-gray-300">
                  <button
                    className="tw-h-[32px] tw-w-[32px] !tw-border-r !tw-border-solid !tw-border-gray-300"
                    onClick={handleDecrease}
                    disabled={formData?.upsellProductQuantity <= 1}
                  >
                    -
                  </button>
                  <input
                    type="number"
                    name="upsellProductQuantity"
                    value={formData?.upsellProductQuantity || 1}
                    onChange={(event) =>
                      setFormData((prevData) => ({
                        ...prevData,
                        upsellProductQuantity: Math.max(1, Number(event.target.value) || 1),
                      }))
                    }
                    className="tw-w-[32px] tw-text-center [appearance:tw-textfield] [&::-webkit-outer-spin-button]:tw-appearance-none [&::-webkit-inner-spin-button]:tw-appearance-none"
                    min="1"
                  />
                  <button className="tw-h-[32px] tw-w-[32px] !tw-border-l !tw-border-solid !tw-border-gray-300" onClick={handleIncrease}>
                    +
                  </button>
                </div>
              </div>

              {/* Purchase Options */}
              <div className="tw-flex tw-flex-col tw-gap-[8px]">
                <span className="!tw-block !tw-text-[14px] !tw-font-bold !tw-!tw-leading-[24px] !tw-text-black">Purchase options:</span>
                <div>
                  {(formData?.upsellSettings?.purchaseOptions === "one-time-subscription" ||
                    formData?.upsellSettings?.purchaseOptions === "one-time") &&
                    customerPermissions?.includes("oneTimePurchase") && (
                      <div className="tw-flex tw-items-center">
                        <input
                          id="oneTimePurchase"
                          name="selectedPurchaseType"
                          type="radio"
                          value="oneTimePurchase"
                          checked={formData?.selectedPurchaseType === "oneTimePurchase"}
                          onChange={handleInputChange}
                        />
                        <label htmlFor="oneTimePurchase" style={{ marginLeft: "12px" }}>
                          Add one-time
                          {formData?.upsellSettings?.oneTimeDiscountType !== "none" &&
                            `, save ${
                              formData?.upsellSettings?.oneTimeDiscountType === "percentage"
                                ? `${formData?.upsellSettings?.oneTimeDiscountValue}%`
                                : `${window.CUSTOMER_PORTAL_CONFIG.currency.symbol ? window.CUSTOMER_PORTAL_CONFIG.currency.symbol : "$"}${formData?.upsellSettings?.oneTimeDiscountValue}`
                            }`}
                        </label>
                      </div>
                    )}

                  {(formData?.upsellSettings?.purchaseOptions === "one-time-subscription" ||
                    formData?.upsellSettings?.purchaseOptions === "subscription") &&
                    customerPermissions?.includes("addProductsToSubscription") && (
                      <div className="tw-flex tw-items-center">
                        <input
                          id="subscriptionPurchase"
                          name="selectedPurchaseType"
                          type="radio"
                          value="subscriptionPurchase"
                          checked={formData?.selectedPurchaseType === "subscriptionPurchase"}
                          onChange={handleInputChange}
                        />
                        <label htmlFor="subscriptionPurchase" style={{ marginLeft: "12px" }}>
                          Add subscription
                          {formData?.upsellSettings?.subscriptionDiscountType !== "selling-plan" &&
                            `, save ${
                              formData?.upsellSettings?.subscriptionDiscountType === "percentage"
                                ? `${formData?.upsellSettings?.subscriptionDiscountValue}%`
                                : `${window.CUSTOMER_PORTAL_CONFIG.currency.symbol ? window.CUSTOMER_PORTAL_CONFIG.currency.symbol : "$"}${formData?.upsellSettings?.subscriptionDiscountValue}`
                            }`}
                        </label>
                      </div>
                    )}
                </div>
              </div>

              {/* Add to Cart Button */}
              <div className="tw-flex tw-flex-col tw-gap-[8px] tw-mt-auto">
                <button
                  onClick={() => handleAddToCartUpsellProduct("addToCartUpsellProduct")}
                  className="tw-w-full tw-rounded-[6px] tw-py-[10px] tw-px-[12px] tw-text-[14px] tw-leading-[20px] tw-font-medium tw-text-white tw-bg-[#000]"
                >
                  {btnLoading["addToCartUpsellProduct"] ? (
                    <div
                      className="tw-inline-block tw-h-[18px] tw-w-[18px] tw-animate-spin tw-rounded-full tw-border-[3px] tw-border-solid tw-border-current tw-border-e-transparent tw-align-[-0.125em] tw-text-surface motion-reduce:tw-animate-[spin_1.5s_linear_infinite] dark:tw-text-white"
                      role="status"
                    >
                      <span className="!tw-absolute !-tw-m-px !tw-h-px !tw-w-px !tw-overflow-hidden !tw-whitespace-nowrap !tw-border-0 !tw-p-0 ![clip:tw-rect(0,0,0,0)]">
                        Loading...
                      </span>
                    </div>
                  ) : (
                    "Add to Cart"
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </Modal>

      <div className="!tw-flex tw-my-[20px] !tw-gap-[20px]">
        {/* ---------------- Sidebar ---------------- */}
        <Sidebar
          activeSection={activeSection}
          onSectionChange={handleActiveSection}
          customerPortalData={customerPortalData}
          getTranslation={getTranslation}
          portalTemplates={portalTemplates}
        />

        {/* ---------------- Main Content ---------------- */}
        <div className="tw-w-[calc(100%-280px)] tw-flex-1 tw-flex tw-flex-col !tw-gap-[20px]">
          {/* <Home activeSection={activeSection} customerPortalData={customerPortalData} /> */}

          <section id="orders-section" data-section="content" className={`section ${activeSection === "orders" ? "" : "tw-hidden"}`}>
            {loading["orders"] ? (
              <SkeletonLoading />
            ) : orderDetails || upcomingOrderDetails ? (
              <>
                {selectedOrderTab === "Previous Orders" ? (
                  <OrderDetails
                    currencySymbol={currencySymbol}
                    orderDetails={orderDetails}
                    customerPortalData={customerPortalData}
                    getTranslation={getTranslation}
                    portalTemplates={portalTemplates}
                    handleBackToTable={handleBackToTable}
                  />
                ) : (
                  <UpcomingOrderDetails
                    currencySymbol={currencySymbol}
                    upcomingOrderDetails={upcomingOrderDetails}
                    handleModalUpComingOrder={handleModalUpComingOrder}
                    handleModalRemoveDiscount={handleModalRemoveDiscount}
                    customerPortalData={customerPortalData}
                    getTranslation={getTranslation}
                    handleBackToTable={handleBackToTable}
                  />
                )}
              </>
            ) : (
              <OrdersListing
                hasNextPage={hasNextPage}
                hasPreviousPage={hasPreviousPage}
                selectedOrderTab={selectedOrderTab}
                handleOrderSelectChange={handleOrderSelectChange}
                handleOrderTabClick={handleOrderTabClick}
                handlePagination={handlePagination}
                handleSelectOrder={handleSelectOrder}
                handleSelectUpcomingOrder={handleSelectUpcomingOrder}
                handleModalUpComingOrder={handleModalUpComingOrder}
                previousOrders={previousOrders}
                upcomingOrders={upcomingOrders}
                orders={orders}
                currencySymbol={currencySymbol}
                customerPortalData={customerPortalData}
                getTranslation={getTranslation}
                portalTemplates={portalTemplates}
              />
            )}
          </section>

          {loading["address"] ? (
            <GridSkeleton />
          ) : (
            <Addresses
              activeSection={activeSection}
              customerAddresses={customerAddresses}
              handleAddNew={handleAddNew}
              handleEdit={handleEdit}
              handleDelete={handleDelete}
              customerPortalData={customerPortalData}
              getTranslation={getTranslation}
            />
          )}

          {loading["subscription"] ? (
            <SkeletonLoading />
          ) : activeSubscription && activeSubscriptionLine && subscriptionDetails ? (
            <SubscriptionDetails
              currencySymbol={currencySymbol}
              subscriptionDetails={subscriptionDetails}
              productsData={productsData}
              subscriptionContractData={subscriptionContractData}
              handleModal={handleModal}
              customerPortalData={customerPortalData}
              getTranslation={getTranslation}
              modals={modals}
              validProfileData={validProfileData}
              validUpsellProducts={validUpsellProducts}
              getUpsellProductDetails={getUpsellProductDetails}
              generalUpsellProfileData={generalUpsellProfileData}
              customerPermissions={customerPermissions}
              portalTemplates={portalTemplates}
              handleBackToSubscription={handleBackToSubscription}
            />
          ) : (
            <Subscription
              activeSection={activeSection}
              selectedSubTab={selectedSubTab}
              handleSubSelectChange={handleSubSelectChange}
              handleSubTabClick={handleSubTabClick}
              activeSubscriptions={activeSubscriptions}
              inActiveSubscriptions={inActiveSubscriptions}
              handleSelectSubscription={handleSelectSubscription}
              handleModal={handleModal}
              customerPortalData={customerPortalData}
              getTranslation={getTranslation}
              portalTemplates={portalTemplates}
            />
          )}
        </div>
      </div>
    </>
  );
}
