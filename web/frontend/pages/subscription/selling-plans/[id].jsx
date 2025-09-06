import React, { useCallback, useContext, useEffect, useState } from "react";
import {
  Page,
  Layout,
  BlockStack,
  Card,
  Box,
  Icon,
  Text,
  InlineStack,
  Divider,
  Button,
  Checkbox,
  TextField,
  ChoiceList,
  FormLayout,
  Select,
  Banner,
  Toast,
  Scrollable,
  ResourceItem,
  Thumbnail,
  Spinner,
  Link,
  SkeletonThumbnail,
  SkeletonPage,
  SkeletonDisplayText,
  SkeletonBodyText,
} from "@shopify/polaris";
import { useAppBridge, useNavigate } from "@shopify/app-bridge-react";
import { AppContext } from "../../../components";
import { DeleteMajor, PlusMinor, SearchMajor } from "@shopify/polaris-icons";
import ReusableModal from "../../../components/global/ReusableModal";
import { getSessionToken } from "@shopify/app-bridge-utils";
import axios from "axios";
import { useLocation } from "react-router-dom";
import BreadCrumbs from "../../../components/BreadCrumbs";

function LoadingSkeleton() {
  return (
    <SkeletonPage primaryAction>
      <Layout>
        <Layout.Section>
          <BlockStack gap={"400"}>
            <Card>
              <FormLayout>
                <FormLayout.Group condensed>
                  <SkeletonDisplayText maxWidth="100%" />
                  <SkeletonDisplayText maxWidth="100%" />
                </FormLayout.Group>
                <FormLayout.Group>
                  <BlockStack gap={"200"}>
                    <SkeletonDisplayText />
                    <SkeletonBodyText lines={12} />
                  </BlockStack>
                </FormLayout.Group>
              </FormLayout>
            </Card>
            <Card>
              <BlockStack gap={"200"}>
                <SkeletonDisplayText />
                <SkeletonDisplayText maxWidth="100%" />
              </BlockStack>
            </Card>
            <Card padding={"0"}>
              <Box padding={"400"}>
                <BlockStack gap={"100"}>
                  <SkeletonDisplayText />
                  <SkeletonBodyText lines={1} />
                </BlockStack>
              </Box>
              <Divider />
              <Box padding={"400"}>
                <BlockStack gap={"400"}>
                  <SkeletonDisplayText />
                  <FormLayout>
                    <FormLayout.Group condensed>
                      <SkeletonDisplayText maxWidth="100%" />
                      <SkeletonDisplayText maxWidth="100%" />
                    </FormLayout.Group>
                  </FormLayout>
                  <FormLayout>
                    <FormLayout.Group condensed>
                      <SkeletonDisplayText maxWidth="100%" />
                      <SkeletonDisplayText maxWidth="100%" />
                    </FormLayout.Group>
                  </FormLayout>
                  <FormLayout>
                    <FormLayout.Group condensed>
                      <SkeletonDisplayText maxWidth="100%" />
                      <SkeletonDisplayText maxWidth="100%" />
                    </FormLayout.Group>
                  </FormLayout>
                </BlockStack>
              </Box>
            </Card>
          </BlockStack>
        </Layout.Section>
      </Layout>
    </SkeletonPage>
  );
}

export default function EditPlan() {
  const navigate = useNavigate();
  const location = useLocation();
  const sellingPlanId = location?.pathname?.split("/").pop();
  const appBridge = useAppBridge();
  const { apiUrl, selectedApp, setSelectedApp } = useContext(AppContext);
  const [btnLoading, setBtnLoading] = useState(false);
  const [errorToast, setErrorToast] = useState(false);
  const [successToast, setSuccessToast] = useState(false);
  const [toastMsg, setToastMsg] = useState("");
  const [selectedProductVariantIds, setSelectedProductVariantIds] = useState([]);
  const [sellingPlanData, setSellingPlanData] = useState({
    name: "",
    internal_name: "",
    selling_type: "selling plan",
    subscription_type: ["Recurring"],
    selected_product_variant_ids: [],
    sellingPlanGroupId: "",
    frequency_data: [
      {
        id: 1, // Unique ID for the first frequency
        sellingPlanId: "",
        delivery_interval: "2",
        delivery_interval_type: "week(s)",
        billing_interval: "4",
        selling_plan_label: "month",
        discount_type: "FIXED_AMOUNT",
        discount_value: "30",
        change_discount_after_number_of_payments: 1,
        how_many_payments_should_be_charge: "2nd payment",
        after_discount_type: "PERCENTAGE",
        after_discount_value: "20",
        do_charge_on_specifc_day_of_week_the_week_and_month: 1,
        select_day_of_the_month: "23",
        select_day_of_the_week: "same day of the week",
        // cutt_off_days: "12",
        cutt_off_days: "",
        min_billing_cycle: "Unset",
        max_billing_cycle: "Unlimited",
        selling_plan_description: "",
      },
    ],
    apply_same_configuration_for_all_frequencies: 0,
    min_billing_cycle: "Unset",
    max_billing_cycle: "Unlimited",
    selling_plan_description: "",
  });
  const [sellingPlanLabelErrors, setSellingPlanLabelErrors] = useState({});
  const [modalSearch, setModalSearch] = useState("");
  const [modalLoading, setModalLoading] = useState(true);
  const [loading, setLoading] = useState(true);
  const [productsModal, setProductsModal] = useState(false);
  const [toggleLoadProducts, setToggleLoadProducts] = useState(false);
  const [modalProductsList, setModalProductsList] = useState([]);
  const [productsList, setProductsList] = useState([]);
  const [totalVariantsCount, setTotalVariantsCount] = useState("");
  const [nextPageUrl, setNextPageUrl] = useState("");
  const [selectedProductList, setSelectedProductList] = useState([]);
  const [frequencyId, setFrequencyId] = useState(1);
  const [deliveryIntervalError, setDeliveryIntervalError] = useState("");
  const [billingIntervalError, setBillingIntervalError] = useState("");
  const [sellingPlanLabelError, setSellingPlanLabelError] = useState("");
  const [errors, setErrors] = useState({});

  const toggleErrorMsgActive = useCallback(() => setErrorToast((errorToast) => !errorToast), []);
  const toggleSuccessMsgActive = useCallback(() => setSuccessToast((successToast) => !successToast), []);

  const toastErrorMsg = errorToast ? <Toast content={toastMsg} error onDismiss={toggleErrorMsgActive} /> : null;

  const toastSuccessMsg = successToast ? <Toast content={toastMsg} onDismiss={toggleSuccessMsgActive} /> : null;

  useEffect(() => {
    if (selectedApp !== "Subscription") {
      setSelectedApp("Subscription");
    }
  }, [selectedApp]);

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

  const fetchSellingPlans = async () => {
    let sessionToken = await getSessionToken(appBridge);
    try {
      const response = await axios.get(`${apiUrl}edit-selling-plan/${sellingPlanId}`, {
        headers: {
          Authorization: `Bearer ${sessionToken}`,
        },
      });
      const { selling_plan } = response?.data;
      const frequencyData = JSON.parse(selling_plan?.frequency_data);
      setSelectedProductVariantIds(JSON.parse(selling_plan?.selected_product_variant_ids) || []);
      setSellingPlanData({
        name: selling_plan?.name || "",
        internal_name: selling_plan?.internal_name || "",
        sellingPlanGroupId: selling_plan?.sellingPlanGroupId || "",
        selling_type: selling_plan?.selling_type || "",
        remove_one_time: selling_plan?.remove_one_time || "",
        subscription_type: [selling_plan?.subscription_type || ""],
        selected_product_variant_ids: JSON.parse(selling_plan?.selected_product_variant_ids) || [],
        frequency_data: frequencyData || [],
        apply_same_configuration_for_all_frequencies: selling_plan?.apply_same_configuration_for_all_frequencies || 0,
        min_billing_cycle: selling_plan?.min_billing_cycle || "",
        max_billing_cycle: selling_plan?.max_billing_cycle || "",
        selling_plan_description: selling_plan?.selling_plan_description || "",
      });
    } catch (error) {
      setLoading(false);
    } finally {
      setBtnLoading(false);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSellingPlans();
  }, []);

  useEffect(() => {
    const totalVariantsCount = productsList?.reduce((total, product) => {
      return total + (product.variants?.length || 0);
    }, 0);

    setTotalVariantsCount(totalVariantsCount);
  }, [productsList]);

  const handleChangeValue = useCallback((field, value) => {
    setSellingPlanData((prevState) => ({
      ...prevState,
      [field]: value,
    }));
    setErrors((prevState) => ({
      ...prevState,
      [`${field}Error`]: false,
    }));
  }, []);

  const handleChangeCheckbox = (field, value) => {
    let enableValue = "";

    if (value == 0) {
      enableValue = 1;
    } else {
      enableValue = 0;
    }
    setSellingPlanData((prevState) => ({
      ...prevState,
      [field]: enableValue,
    }));
  };

  const subscriptionTypes = [
    // {
    //   label: "One-time",
    //   value: "One-time",
    //   helpText:
    //     "Your product(s) will have the option of being purchased as a one-time item. (Ex. Vitamins that can be purchased only once)",
    // },
    {
      label: "Recurring subscription",
      value: "Recurring",
      helpText: "Your product(s) will only be offered as a recurring subscription item. (Ex. Box of the month)",
    },
    {
      label: "Prepaid subscription",
      value: "Prepaid",
      helpText:
        "Allows customers to pay at a different interval than products are shipped. (Ex. Customer pays for 6 month subscription and receives subscription box every month for 6 months)",
    },
  ];

  const handleProductsModalOpen = useCallback(() => {
    setModalLoading(true);
    setProductsModal(true);
    setToggleLoadProducts(true);
  }, []);
  const handleProductsModalClose = useCallback(() => {
    setProductsModal(false);
    setModalLoading(false);
    setToggleLoadProducts(false);
    setModalSearch("");
  }, []);

  const handleModalSearchChange = useCallback((value) => {
    setModalLoading(true);
    setProductsModal(true);
    setModalSearch(value);
    setToggleLoadProducts(true);
  }, []);

  const handleAddFrequency = () => {
    setSellingPlanData((prevState) => {
      const lastFrequency =
        prevState.frequency_data.length > 0 ? prevState.frequency_data[prevState.frequency_data.length - 1] : null;

      // Calculate the new delivery_interval
      const newDeliveryInterval = lastFrequency ? String(parseInt(lastFrequency.delivery_interval) * 2) : "1"; // If no previous frequency, set to "1"

      const newFrequency = {
        id: Date.now(), // Generate a unique ID for the new frequency
        sellingPlanId: "",
        delivery_interval: newDeliveryInterval,
        delivery_interval_type: "month(s)",
        billing_interval: String(parseInt(newDeliveryInterval) * 2),
        selling_plan_label: "month",
        discount_type: "NONE",
        discount_value: "0",
        change_discount_after_number_of_payments: 0,
        how_many_payments_should_be_charge: "Initial Order",
        after_discount_type: "NONE",
        after_discount_value: "0",
        do_charge_on_specifc_day_of_week_the_week_and_month: 0,
        select_day_of_the_month: "same day of the month",
        select_day_of_the_week: "same day of the week",
        // cutt_off_days: "5",
        cutt_off_days: "",
        min_billing_cycle: "Unset",
        max_billing_cycle: "Unlimited",
        selling_plan_description: "",
      };

      // Append the new frequency to the frequency_data array
      return {
        ...prevState,
        frequency_data: [...prevState.frequency_data, newFrequency],
      };
    });
  };

  const handleFrequencyChange = (id, field, value) => {
    const newFrequencyData = sellingPlanData.frequency_data.map((frequency) =>
      frequency.id === id ? { ...frequency, [field]: value } : frequency,
    );
    setSellingPlanData((prevState) => ({
      ...prevState,
      frequency_data: newFrequencyData,
    }));
  };

  const handleFrequencyCheckboxChange = (id, field, value) => {
    let enableValue = "";

    if (value == 0) {
      enableValue = 1;
    } else {
      enableValue = 0;
    }
    const newFrequencyData = sellingPlanData.frequency_data.map((frequency) =>
      frequency.id === id ? { ...frequency, [field]: enableValue } : frequency,
    );
    setSellingPlanData((prevState) => ({
      ...prevState,
      frequency_data: newFrequencyData,
    }));
  };

  const handleRemoveFrequency = (id) => {
    const newFrequencyData = sellingPlanData.frequency_data.filter((frequency) => frequency.id !== id);
    setSellingPlanData((prevState) => ({
      ...prevState,
      frequency_data: newFrequencyData,
    }));
  };

  const validateBillingInterval = useCallback(
    (billingInterval, deliveryInterval) => {
      if (sellingPlanData?.subscription_type[0] === "Prepaid") {
        if (billingInterval.trim() === "") {
          setBillingIntervalError("Billing interval can't be blank.");
          return false;
        }
        if (parseInt(billingInterval) % parseInt(deliveryInterval) !== 0) {
          setBillingIntervalError("Billing interval has to represent a multiple of delivery interval.");
          return false;
        }
      }
      setBillingIntervalError("");
      return true;
    },
    [sellingPlanData?.subscription_type],
  );

  const validateSellingPlanLabel = useCallback(
    (id, value) => {
      setSellingPlanLabelErrors((prevErrors) => {
        const newErrors = { ...prevErrors };

        // Check if the value is empty
        if (value.trim() === "") {
          newErrors[id] = "Selling plan selector label has to be set.";
          return newErrors;
        }

        // Check for duplicate labels
        const duplicates = sellingPlanData.frequency_data.filter(
          (frequency) => frequency.selling_plan_label === value && Number(frequency.id) !== Number(id),
        );

        if (duplicates.length > 0) {
          newErrors[id] = "Selling plan selector label has to be unique.";
          duplicates.forEach((duplicate) => {
            newErrors[duplicate.id] = "Selling plan selector label has to be unique.";
          });
        } else {
          delete newErrors[id];
          // Remove errors for any previously conflicting labels
          sellingPlanData.frequency_data.forEach((frequency) => {
            if (frequency.selling_plan_label !== value) {
              delete newErrors[frequency.id];
            }
          });
        }

        return newErrors;
      });

      return Object.keys(sellingPlanLabelErrors).length === 0;
    },
    [sellingPlanData.frequency_data],
  );

  const validateDeliveryInterval = useCallback((value) => {
    if (value.trim() === "") {
      setDeliveryIntervalError("Delivery interval can't be blank.");
      return false;
    }
    setDeliveryIntervalError("");
    return true;
  }, []);

  const updateSelectedProductVariantIds = (product, variants) => {
    let selectedIds = [...selectedProductVariantIds];

    // Find the entry for this product
    const productEntry = selectedIds?.find(
      (entry) => Number(entry.shopify_product_id) === Number(product.shopify_product_id),
    );

    if (variants.length === 0) {
      // If there are no variants selected, remove the product entry
      selectedIds = selectedIds.filter(
        (entry) => Number(entry.shopify_product_id) !== Number(product.shopify_product_id),
      );
    } else if (productEntry) {
      // Update the existing product's variants
      productEntry.shopify_variant_ids = variants;
    } else {
      // Add new product with shopify_variant_ids
      selectedIds.push({
        shopify_product_id: product.shopify_product_id,
        product_title: product?.title,
        product_image: product?.image,
        product_price: product?.price,
        shopify_variant_ids: variants,
      });
    }

    setSelectedProductVariantIds(selectedIds);
  };

  const handleParentCheckboxChange = (product) => {
    const selectedIds = [...selectedProductVariantIds];
    const productEntry = selectedIds?.find(
      (entry) => Number(entry.shopify_product_id) === Number(product.shopify_product_id),
    );

    if (productEntry) {
      // If product is already selected, unselect it (remove both parent and its variants)
      updateSelectedProductVariantIds(product, []);
    } else {
      // Select the parent and all of its variants
      // const variantIds = product.variants.map((variant) => variant.shopify_variant_id);
      const variants = product?.variants?.map((variant) => ({
        shopify_variant_id: variant.shopify_variant_id,
        variant_title: variant.title, // Include variant title here
        variant_price: variant.price, // Include variant price here
      }));
      updateSelectedProductVariantIds(product, variants);
    }
  };

  const handleChildCheckboxChange = (product, variant) => {
    const selectedIds = [...selectedProductVariantIds];
    const productEntry = selectedIds?.find(
      (entry) => Number(entry.shopify_product_id) === Number(product?.shopify_product_id),
    );
    let variants = productEntry ? [...productEntry.shopify_variant_ids] : [];

    const variantExists = variants.some((v) => Number(v.shopify_variant_id) === Number(variant.shopify_variant_id));

    if (variantExists) {
      // If variant is already selected, unselect it
      variants = variants.filter((v) => Number(v.shopify_variant_id) !== Number(variant.shopify_variant_id));
    } else {
      // Select the variant
      variants.push({
        shopify_variant_id: variant.shopify_variant_id,
        variant_title: variant.title,
        variant_price: variant.price,
      });
    }

    // Update product and variant selections
    updateSelectedProductVariantIds(product, variants);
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

  const handleDeleteProduct = (shopify_product_id) => {
    // Remove the entire product entry based on shopify_product_id
    const updatedSelectedIds = sellingPlanData.selected_product_variant_ids.filter(
      (product) => Number(product.shopify_product_id) !== Number(shopify_product_id),
    );

    setSelectedProductVariantIds(updatedSelectedIds);

    // Update the state with the new product list
    setSellingPlanData({
      ...sellingPlanData,
      selected_product_variant_ids: updatedSelectedIds,
    });
  };

  const handleDeleteVariant = (shopify_product_id, shopify_variant_id) => {
    const updatedSelectedIds = sellingPlanData.selected_product_variant_ids
      .map((product) => {
        if (Number(product.shopify_product_id) === Number(shopify_product_id)) {
          // Filter out the variant based on its shopify_variant_id
          const updatedVariants = product.shopify_variant_ids.filter(
            (variant) => Number(variant.shopify_variant_id) !== Number(shopify_variant_id),
          );

          // If no variants are left, remove the product entirely
          if (updatedVariants.length === 0) {
            return null;
          }

          // Return the updated product with remaining variants
          return {
            ...product,
            shopify_variant_ids: updatedVariants,
          };
        }
        return product;
      })
      .filter(Boolean); // Filter out any null entries (products with no variants left)

    setSelectedProductVariantIds(updatedSelectedIds);

    // Update the state with the new variant list
    setSellingPlanData({
      ...sellingPlanData,
      selected_product_variant_ids: updatedSelectedIds,
    });
  };

  const validateFields = () => {
    let valid = true;
    let errors = {};

    if (sellingPlanData?.name.trim() === "") {
      errors.nameError = "Selling plan group name can't be blank.";
      valid = false;
    }

    if (sellingPlanData.internal_name.trim() === "") {
      errors.internal_nameError = "Selling plan group internal name can't be blank.";
      valid = false;
    }

    // Validate selected_product_variant_ids is not empty
    if (!sellingPlanData.selected_product_variant_ids || sellingPlanData.selected_product_variant_ids.length === 0) {
      errors.selected_product_variant_idsError = "Please select at least one product variant.";
      valid = false;
    }

    if (Object.keys(sellingPlanLabelErrors).length > 0) {
      valid = false;
    }

    if (billingIntervalError) {
      valid = false;
    }
    if (deliveryIntervalError) {
      valid = false;
    }

    setErrors(errors);
    return valid;
  };

  const handleSave = async (btnLoadingKey) => {
    if (!validateFields()) {
      return;
    }

    setBtnLoading((prev) => ({
      ...prev,
      [btnLoadingKey]: !prev[btnLoadingKey],
    }));

    try {
      let sessionToken = await getSessionToken(appBridge);
      const response = await axios.post(`${apiUrl}save-edit-selling-plan/${sellingPlanId}`, sellingPlanData, {
        headers: {
          Authorization: `Bearer ${sessionToken}`,
        },
      });
      if (response?.data?.status == "success") {
        setSuccessToast(true);
        setToastMsg(response?.data?.message);
        setTimeout(() => {
          navigate("/subscription/selling-plans");
        }, 1000);
      } else {
        setErrorToast(true);
        setToastMsg(response?.data?.message);
      }

      setBtnLoading(false);
      //   setTimeout(() => {
      //     navigate("/subscription/selling-plans");
      //   }, 1000);
    } catch (error) {
      setErrorToast(true);
      setToastMsg(error?.response?.data?.message);
      setBtnLoading(false);
    }
  };

  const pages = [
    { name: "Subscription", href: "/", current: false },
    { name: "Selling plans", href: "/subscription/selling-plans", current: false },
    { name: sellingPlanData?.internal_name, href: "#", current: false },
  ];

  return (
    <>
       {/*<BreadCrumbs pages={pages} />*/}
      {selectProducts(
        productsModal,
        handleProductsModalClose,
        selectedProductVariantIds,
        setSellingPlanData,
        sellingPlanData,
        setProductsModal,
        totalVariantsCount,
        modalSearch,
        handleModalSearchChange,
        handleScrollBottom,
        modalLoading,
        modalProductsList,
        handleParentCheckboxChange,
        handleChildCheckboxChange,
        setErrors,
      )}
      {loading ? (
        <LoadingSkeleton />
      ) : (
        <Page
          backAction={{url: '/subscription/selling-plans'}}
          title={sellingPlanData?.internal_name}
          // subtitle={
            // <BlockStack style={{justifyContent:'start'}}>
            // <img style={{width:'10px'}} src={'/web/frontend/assets/userGuid.svg'} /> <Link url={'https://script-and-theory.gitbook.io/all-in-one-commerce-docs/subscription/selling-plans/selling-plan-details'}   removeUnderline={true} monochrome={'6d7175'}   external={'6d7175'} target={'_blank'}>User guide</Link>
            // </BlockStack>
          // }
          primaryAction={{ content: "Save", onAction: () => handleSave("Save"), loading: btnLoading["Save"] }}
        >
          <Layout>
            <Layout.Section>
              <BlockStack gap={"400"}>
                <Card>
                  <FormLayout>
                    <FormLayout.Group condensed>
                      <TextField
                        label="Name"
                        value={sellingPlanData?.name}
                        onChange={(value) => handleChangeValue("name", value)}
                        autoComplete="off"
                        helpText="Displayed to customers on the product page."
                        placeholder="Subscribe and Save"
                        error={errors.nameError}
                      />
                      <TextField
                        label="Internal name"
                        value={sellingPlanData?.internal_name}
                        onChange={(value) => handleChangeValue("internal_name", value)}
                        autoComplete="off"
                        helpText="For internal purpose only. Customers won't see this."
                        error={errors.internal_nameError}
                      />
                    </FormLayout.Group>
                    <FormLayout.Group>
                      <ChoiceList
                        title="Subscription type"
                        choices={subscriptionTypes}
                        selected={sellingPlanData?.subscription_type}
                        onChange={(value) => handleChangeValue("subscription_type", value)}
                      />
                    </FormLayout.Group>
                    <FormLayout.Group>
                      <Checkbox
                        label="Do you want to remove the one-time purchase option from the product?"
                        checked={sellingPlanData?.remove_one_time}
                        onChange={(value) => handleChangeValue("remove_one_time", value)}
                      />
                    </FormLayout.Group>
                  </FormLayout>
                </Card>
                <Card padding={"0"}>
                  <Box padding={"400"} paddingBlockEnd={"0"}>
                    <Text as="h2" variant="headingMd">
                      Products
                    </Text>
                  </Box>
                  <Box
                    padding={"400"}
                    paddingBlockStart={"200"}
                    paddingBlockEnd={selectedProductList.length ? "200" : "400"}
                  >
                    <TextField
                      labelHidden
                      type="text"
                      placeholder="Search products"
                      value={modalSearch}
                      prefix={<Icon source={SearchMajor} tone="base" />}
                      onChange={(value) => handleModalSearchChange(value)}
                      autoComplete="off"
                      connectedRight={
                        <Button size="large" onClick={handleProductsModalOpen}>
                          Browse
                        </Button>
                      }
                      error={errors.selected_product_variant_idsError}
                    />
                  </Box>
                  {sellingPlanData?.selected_product_variant_ids?.length ? (
                    <Scrollable shadow style={{ maxHeight: "500px" }} focusable>
                      <Box paddingBlockStart={"300"} paddingBlockEnd={"200"}>
                        <table className="w-full min-w-full max-w-full border-collapse">
                          <thead>
                            <tr>
                              <th className="pl-4 pb-2 text-left whitespace-nowrap	">
                                <Text as="h3" variant="headingSm">
                                  Product
                                </Text>
                              </th>
                              <th className="pl-4 pb-2 text-right whitespace-nowrap	">
                                <Text as="h3" variant="headingSm" visuallyHidden>
                                  Remove
                                </Text>
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            {sellingPlanData?.selected_product_variant_ids?.map((product, index) => (
                              <>
                                <tr className="border-t border-solid border-[#ebebeb]" key={index}>
                                  <td className="pl-4 py-2 w-full align-top">
                                    <div className="flex">
                                      <div className="h-10 pr-3">
                                        {product?.product_image ? (
                                          <Thumbnail
                                            size="small"
                                            source={product?.product_image || ""}
                                            alt={product?.product_title}
                                          />
                                        ) : (
                                          <SkeletonThumbnail size="small" />
                                        )}
                                      </div>
                                      <Link removeUnderline>{product?.product_title}</Link>
                                    </div>
                                  </td>
                                  <td className="px-4 py-2 w-full align-top	text-right">
                                    <div className="flex items-center min-h-[32px]">
                                      <Button
                                        variant="tertiary"
                                        size="medium"
                                        textAlign="center"
                                        icon={DeleteMajor}
                                        onClick={() => handleDeleteProduct(product?.shopify_product_id)}
                                      />
                                    </div>
                                  </td>
                                </tr>
                                {product?.shopify_variant_ids?.length > 1 &&
                                  product?.shopify_variant_ids?.map((variant, j) => (
                                    <tr className="border-t border-solid border-[#ebebeb]" key={j}>
                                      <td className="pl-10 py-2 w-full">
                                        <Text>{variant?.variant_title}</Text>
                                      </td>
                                      <td className="px-4 py-2 w-full align-top	text-right">
                                        <div className="flex items-center min-h-[32px]">
                                          <Button
                                            variant="tertiary"
                                            size="medium"
                                            textAlign="center"
                                            icon={DeleteMajor}
                                            onClick={() =>
                                              handleDeleteVariant(
                                                product?.shopify_product_id,
                                                variant?.shopify_variant_id,
                                              )
                                            }
                                          />
                                        </div>
                                      </td>
                                    </tr>
                                  ))}
                              </>
                            ))}
                          </tbody>
                        </table>
                      </Box>
                    </Scrollable>
                  ) : (
                    ""
                  )}
                </Card>
                <Card padding={"0"}>
                  <Box padding={"400"}>
                    <BlockStack gap={"100"}>
                      <Text as="h2" variant="headingMd">
                        Set order schedule
                      </Text>
                      <Text as="span" tone="subdued">
                        Configure how frequently the orders will be charged and delivered
                      </Text>
                    </BlockStack>
                  </Box>
                  <Divider />
                  {sellingPlanData?.frequency_data?.map((frequency, index) => {
                    return (
                      <>
                        <SellingPlanFrequency
                          key={index}
                          index={index}
                          id={frequency?.id}
                          frequency={frequency}
                          sellingPlanData={sellingPlanData}
                          frequency_data_length={sellingPlanData?.frequency_data?.length}
                          handleFrequencyChange={handleFrequencyChange}
                          handleRemoveFrequency={handleRemoveFrequency}
                          handleFrequencyCheckboxChange={handleFrequencyCheckboxChange}
                          deliveryIntervalError={deliveryIntervalError}
                          billingIntervalError={billingIntervalError}
                          sellingPlanLabelErrors={sellingPlanLabelErrors}
                          validateBillingInterval={validateBillingInterval}
                          validateSellingPlanLabel={validateSellingPlanLabel}
                          validateDeliveryInterval={validateDeliveryInterval}
                        />
                        <Divider />
                      </>
                    );
                  })}

                  <Box padding={"400"}>
                    <InlineStack>
                      <Button size="medium" textAlign="center" icon={PlusMinor} onClick={handleAddFrequency}>
                        Add frequency
                      </Button>
                    </InlineStack>
                  </Box>
                </Card>
                <Card padding={"0"}>
                  <Box padding={"400"}>
                    <BlockStack gap={"100"}>
                      <Text as="h2" variant="headingMd">
                        Advanced options
                      </Text>
                      <Text as="span" tone="subdued">
                        Configure advanced configurations like minimum/maximum orders, plan description, etc.
                      </Text>
                    </BlockStack>
                  </Box>
                  <Divider />
                  <Box padding={"400"}>
                    <Checkbox
                      label="Apply same configuration for all frequencies available in the plan"
                      checked={!!sellingPlanData?.apply_same_configuration_for_all_frequencies}
                      onChange={() =>
                        handleChangeCheckbox(
                          "apply_same_configuration_for_all_frequencies",
                          sellingPlanData?.apply_same_configuration_for_all_frequencies,
                        )
                      }
                    />
                  </Box>
                  <Divider />
                  {!!!sellingPlanData?.apply_same_configuration_for_all_frequencies ? (
                    <div className="flex w-full">
                      <Box
                        style={{
                          width: "270px",
                          alignSelf: "stretch",
                          borderRight: "1px solid rgb(225, 227, 229)",
                          padding: "16px",
                        }}
                      >
                        <BlockStack gap={"400"}>
                          <Text as="h6" variant="headingSm">
                            Select frequency
                          </Text>
                          <BlockStack gap={"200"} align="start">
                            {sellingPlanData?.frequency_data?.map((frequency, index) => (
                              <Link
                                accessibilityLabel="Select frequency"
                                key={index}
                                removeUnderline={frequency?.id === frequencyId ? false : true}
                                onClick={() => setFrequencyId(frequency?.id)}
                              >
                                Deliver every {frequency?.selling_plan_label}
                              </Link>
                            ))}
                          </BlockStack>
                        </BlockStack>
                      </Box>
                      <Box
                        style={{
                          maxWidth: "calc(100% - 270px)",
                          flexGrow: "1",
                          alignSelf: "stretch",
                          border: "0",
                          padding: "16px",
                        }}
                      >
                        {sellingPlanData?.frequency_data?.map((frequency, index) => {
                          return (
                            frequency?.id == frequencyId && (
                              <BlockStack gap={"400"} key={index}>
                                <Text as="h6" variant="headingSm">
                                  Frequency: Deliver every {frequency?.selling_plan_label}
                                </Text>
                                <FormLayout>
                                  <FormLayout.Group condensed>
                                    <Select
                                      label="Minimum billing cycles"
                                      options={[
                                        {
                                          value: "Unset",
                                          label: "Unset",
                                        },
                                        ...Array.from({ length: 98 }, (_, i) => ({
                                          value: (i + 1).toString(),
                                          label: (i + 1).toString(),
                                        })),
                                      ]}
                                      onChange={(value) =>
                                        handleFrequencyChange(frequency?.id, "min_billing_cycle", value)
                                      }
                                      value={frequency?.min_billing_cycle}
                                      helpText="Minimum billing cycles before the customer can cancel. The initial order counts towards this limit."
                                    />
                                    <Select
                                      label="Maximum billing cycles"
                                      options={[
                                        {
                                          value: "Unlimited",
                                          label: "Unlimited",
                                        },
                                        ...Array.from({ length: 98 }, (_, i) => ({
                                          value: (i + 1).toString(),
                                          label: (i + 1).toString(),
                                        })),
                                      ]}
                                      onChange={(value) =>
                                        handleFrequencyChange(frequency?.id, "max_billing_cycle", value)
                                      }
                                      value={frequency?.max_billing_cycle}
                                      helpText="Number of billing cycles after which the subscription automatically expires. The initial order counts towards this limit."
                                    />
                                  </FormLayout.Group>
                                  <TextField
                                    label="Selling plan description"
                                    value={frequency?.selling_plan_description}
                                    onChange={(value) =>
                                      handleFrequencyChange(frequency?.id, "selling_plan_description", value)
                                    }
                                    multiline={4}
                                    helpText="Use this field for writing promotional text to describe subscription benefits, discounts, cancellation policy or anything else."
                                  />
                                </FormLayout>
                              </BlockStack>
                            )
                          );
                        })}
                      </Box>
                    </div>
                  ) : (
                    <Box padding={"400"}>
                      <FormLayout>
                        <FormLayout.Group condensed>
                          <Select
                            label="Minimum billing cycles"
                            options={[
                              {
                                value: "Unset",
                                label: "Unset",
                              },
                              ...Array.from({ length: 98 }, (_, i) => ({
                                value: (i + 1).toString(),
                                label: (i + 1).toString(),
                              })),
                            ]}
                            value={sellingPlanData?.min_billing_cycle}
                            onChange={(value) => handleChangeValue("min_billing_cycle", value)}
                            helpText="Minimum billing cycles before the customer can cancel. The initial order counts towards this limit."
                          />
                          <Select
                            label="Maximum billing cycles"
                            options={[
                              {
                                value: "Unlimited",
                                label: "Unlimited",
                              },
                              ...Array.from({ length: 98 }, (_, i) => ({
                                value: (i + 1).toString(),
                                label: (i + 1).toString(),
                              })),
                            ]}
                            value={sellingPlanData?.max_billing_cycle}
                            onChange={(value) => handleChangeValue("max_billing_cycle", value)}
                            helpText="Number of billing cycles after which the subscription automatically expires. The initial order counts towards this limit."
                          />
                        </FormLayout.Group>
                        <TextField
                          label="Selling plan description"
                          value={sellingPlanData?.selling_plan_description}
                          onChange={(value) => handleChangeValue("selling_plan_description", value)}
                          multiline={4}
                          helpText="Use this field for writing promotional text to describe subscription benefits, discounts, cancellation policy or anything else."
                        />
                      </FormLayout>
                    </Box>
                  )}
                </Card>
              </BlockStack>
            </Layout.Section>
            <Layout.Section></Layout.Section>
            <Layout.Section></Layout.Section>
          </Layout>
          {toastErrorMsg}
          {toastSuccessMsg}
        </Page>
      )}
    </>
  );
}

const SellingPlanFrequency = ({
  index,
  id,
  frequency,
  sellingPlanData,
  frequency_data_length,
  handleFrequencyChange,
  handleRemoveFrequency,
  handleFrequencyCheckboxChange,
  deliveryIntervalError,
  billingIntervalError,
  sellingPlanLabelErrors,
  validateBillingInterval,
  validateSellingPlanLabel,
  validateDeliveryInterval,
}) => {
  const [isLabelManuallyEdited, setIsLabelManuallyEdited] = useState(false);

  const handleBillingIntervalChange = useCallback(
    (value) => {
      handleFrequencyChange(id, "billing_interval", value);
      validateBillingInterval(value, frequency.delivery_interval);
    },
    [id, handleFrequencyChange, validateBillingInterval, frequency.delivery_interval],
  );

  const handleSellingPlanLabelChange = useCallback(
    (id, value) => {
      setIsLabelManuallyEdited(true);
      handleFrequencyChange(id, "selling_plan_label", value);
      validateSellingPlanLabel(id, value);
    },
    [id, handleFrequencyChange, validateSellingPlanLabel],
  );

  const updateSellingPlanLabel = useCallback(() => {
    if (!isLabelManuallyEdited) {
      let newLabel = "";
      if (parseInt(frequency.delivery_interval) === 1) {
        newLabel = frequency.delivery_interval_type.slice(0, -3); // Remove "(s)" from the end
      } else {
        newLabel = `${frequency.delivery_interval} ${frequency.delivery_interval_type.slice(0, -3)}s`;
      }
      handleFrequencyChange(id, "selling_plan_label", newLabel);
      validateSellingPlanLabel(id, newLabel);
    }
  }, [isLabelManuallyEdited, frequency.delivery_interval, frequency.delivery_interval_type, handleFrequencyChange, id]);

  useEffect(() => {
    updateSellingPlanLabel();
  }, [frequency.delivery_interval, frequency.delivery_interval_type]);

  const handleDeliveryIntervalChange = useCallback(
    (value) => {
      handleFrequencyChange(id, "delivery_interval", value);

      if (sellingPlanData?.subscription_type[0] === "Prepaid") {
        validateBillingInterval(frequency.billing_interval, value);
      }
      validateDeliveryInterval(value);
    },
    [
      id,
      handleFrequencyChange,
      sellingPlanData?.subscription_type,
      validateBillingInterval,
      frequency.billing_interval,
    ],
  );

  const daysOfMonths = [
    {
      value: "same day of the month",
      label: "The same day of the month as when the initial order was made",
    },
    { value: "1", label: "1" },
    { value: "2", label: "2" },
    { value: "3", label: "3" },
    { value: "4", label: "4" },
    { value: "5", label: "5" },
    { value: "6", label: "6" },
    { value: "7", label: "7" },
    { value: "8", label: "8" },
    { value: "9", label: "9" },
    { value: "10", label: "10" },
    { value: "11", label: "11" },
    { value: "12", label: "12" },
    { value: "13", label: "13" },
    { value: "14", label: "14" },
    { value: "15", label: "15" },
    { value: "16", label: "16" },
    { value: "17", label: "17" },
    { value: "18", label: "18" },
    { value: "19", label: "19" },
    { value: "20", label: "20" },
    { value: "21", label: "21" },
    { value: "22", label: "22" },
    { value: "23", label: "23" },
    { value: "24", label: "24" },
    { value: "25", label: "25" },
    { value: "26", label: "26" },
    { value: "27", label: "27" },
    { value: "28", label: "28" },
    { value: "29", label: "29" },
    { value: "30", label: "30" },
    { value: "31", label: "31" },
  ];
  const daysOfWeek = [
    {
      value: "same day of the week",
      label: "The same day of the week as when the initial order was made",
    },
    { value: "Monday", label: "Monday" },
    { value: "Tuesday", label: "Tuesday" },
    { value: "Wednesday", label: "Wednesday" },
    { value: "Thursday", label: "Thursday" },
    { value: "Friday", label: "Friday" },
    { value: "Saturday", label: "Saturday" },
    { value: "Sunday", label: "Sunday" },
  ];

  // Function to generate the array
  const generateArray = (len) => {
    return Array.from({ length: len }, (v, i) => {
      const value = (i + 1).toString();
      return { value: value, label: value };
    });
  };
  return (
    <Box padding={"400"}>
      <BlockStack gap={"400"}>
        <InlineStack align="space-between" blockAlign="center">
          <Text as="h3" variant="headingSm">
            Frequency {index + 1}
          </Text>
          {frequency_data_length > 1 && (
            <Button
              variant="plain"
              tone="critical"
              size="medium"
              textAlign="center"
              onClick={() => handleRemoveFrequency(id)}
            >
              Remove
            </Button>
          )}
        </InlineStack>
        <FormLayout>
          <FormLayout.Group condensed>
            <TextField
              label="Delivery interval"
              type="number"
              min={1}
              value={frequency?.delivery_interval}
              onChange={handleDeliveryIntervalChange}
              autoComplete="off"
              helpText="Set the delivery interval for this selling plan."
              connectedRight={
                <Select
                  label="Delivery interval type"
                  labelHidden
                  options={[
                    { label: "Day(s)", value: "day(s)" },
                    { label: "Week(s)", value: "week(s)" },
                    { label: "Month(s)", value: "month(s)" },
                    { label: "Year(s)", value: "year(s)" },
                  ]}
                  value={frequency?.delivery_interval_type}
                  onChange={(value) => handleFrequencyChange(id, "delivery_interval_type", value)}
                />
              }
              error={deliveryIntervalError}
            />
            {/* Prepaid Subscription Logic */}
            {sellingPlanData?.subscription_type[0] === "Prepaid" ? (
              <TextField
                label="Billing interval"
                type="number"
                min={1}
                value={frequency?.billing_interval}
                onChange={handleBillingIntervalChange}
                suffix={frequency?.delivery_interval_type}
                autoComplete="off"
                helpText="Set the billing interval which represents a multiple of delivery interval if you want to offer this as a pre-paid subscription plan."
                error={billingIntervalError}
              />
            ) : (
              <TextField
                label="Selling plan selector label"
                value={frequency?.selling_plan_label}
                onChange={(value) => handleSellingPlanLabelChange(id, value)}
                prefix="Deliver every"
                autoComplete="off"
                helpText="The selling plan label will display in interval selectors in subscription widget on product pages."
                error={sellingPlanLabelErrors[id]}
              />
            )}
          </FormLayout.Group>

          {/* Prepaid Banner Logic */}
          {sellingPlanData?.subscription_type[0] === "Prepaid" && (
            <FormLayout>
              {!billingIntervalError && (
                <Banner title="Prepaid configuration summary">
                  <Text>
                    Customer will pay for {frequency?.delivery_interval} deliveries every {frequency?.billing_interval}{" "}
                    {frequency?.delivery_interval_type}, which you will deliver every {frequency?.delivery_interval}{" "}
                    {frequency?.delivery_interval_type}.
                  </Text>
                </Banner>
              )}
              <TextField
                label="Selling plan label"
                value={frequency?.selling_plan_label}
                onChange={(value) => handleSellingPlanLabelChange(id, value)}
                prefix="Deliver every"
                autoComplete="off"
                helpText="The selling plan label will display in interval selectors in subscription widget on product pages."
                error={sellingPlanLabelErrors[id]}
              />
            </FormLayout>
          )}

          {/* Discount Type */}
          <FormLayout.Group condensed>
            <Select
              label="Discount type"
              options={[
                { label: "None", value: "NONE" },
                { label: "Fixed amount discount", value: "FIXED_AMOUNT" },
                { label: "Percentage discount", value: "PERCENTAGE" },
                { label: "Fixed product price", value: "PRICE" },
              ]}
              value={frequency?.discount_type}
              onChange={(value) => handleFrequencyChange(id, "discount_type", value)}
              helpText="You can give your customers a discount or a custom price if they subscribe."
            />
            {["FIXED_AMOUNT", "PERCENTAGE", "PRICE"].includes(frequency.discount_type) && (
              <TextField
                label={frequency.discount_type === "PRICE" ? "Subscription price" : "Discount value"}
                type="number"
                min={0}
                value={frequency?.discount_value}
                onChange={(value) => handleFrequencyChange(id, "discount_value", value)}
                suffix={frequency.discount_type === "PERCENTAGE" ? "%" : "USD"}
                autoComplete="off"
                helpText="Set the discount amount or the custom price."
              />
            )}
          </FormLayout.Group>
          <Checkbox
            label="Change discount after specific number of payments?"
            checked={!!frequency?.change_discount_after_number_of_payments}
            onChange={() =>
              handleFrequencyCheckboxChange(
                id,
                "change_discount_after_number_of_payments",
                frequency?.change_discount_after_number_of_payments,
              )
            }
          />
          {frequency?.change_discount_after_number_of_payments == 1 && (
            <FormLayout.Group condensed>
              <Select
                label="Change discount after"
                labelHidden
                options={[
                  { value: "Initial Order", label: "Initial Order" },
                  { value: "2nd payment", label: "2nd payment" },
                  { value: "3rd payment", label: "3rd payment" },
                  { value: "4th payment", label: "4th payment" },
                  { value: "5th payment", label: "5th payment" },
                  { value: "6th payment", label: "6th payment" },
                  { value: "7th payment", label: "7th payment" },
                  { value: "8th payment", label: "8th payment" },
                  { value: "9th payment", label: "9th payment" },
                  { value: "10th payment", label: "10th payment" },
                  { value: "11th payment", label: "11th payment" },
                  { value: "12th payment", label: "12th payment" },
                  { value: "13th payment", label: "13th payment" },
                  { value: "14th payment", label: "14th payment" },
                  { value: "15th payment", label: "15th payment" },
                  { value: "16th payment", label: "16th payment" },
                  { value: "17th payment", label: "17th payment" },
                  { value: "18th payment", label: "18th payment" },
                  { value: "19th payment", label: "19th payment" },
                  { value: "20th payment", label: "20th payment" },
                  { value: "21th payment", label: "21th payment" },
                  { value: "22th payment", label: "22th payment" },
                  { value: "23th payment", label: "23th payment" },
                  { value: "24th payment", label: "24th payment" },
                  { value: "25th payment", label: "25th payment" },
                  { value: "26th payment", label: "26th payment" },
                  { value: "27th payment", label: "27th payment" },
                  { value: "28th payment", label: "28th payment" },
                  { value: "29th payment", label: "29th payment" },
                ]}
                value={frequency?.how_many_payments_should_be_charge}
                onChange={(value) => handleFrequencyChange(id, "how_many_payments_should_be_charge", value)}
                helpText="Configure after how many payments should the discount be changed."
              />
              <FormLayout>
                <FormLayout.Group condensed>
                  <Select
                    label="Discount type"
                    labelHidden
                    options={[
                      { label: "None", value: "NONE" },
                      { label: "Fixed amount discount", value: "FIXED_AMOUNT" },
                      { label: "Percentage discount", value: "PERCENTAGE" },
                      { label: "Fixed product price", value: "PRICE" },
                    ]}
                    value={frequency?.after_discount_type}
                    onChange={(value) => handleFrequencyChange(id, "after_discount_type", value)}
                    helpText="Discount type"
                  />
                  {(frequency?.after_discount_type == "FIXED_AMOUNT" ||
                    frequency?.after_discount_type == "PERCENTAGE" ||
                    frequency?.after_discount_type == "PRICE") && (
                    <TextField
                      label={frequency.discount_type === "PRICE" ? "Subscription price" : "Discount value"}
                      labelHidden
                      type="number"
                      value={frequency?.after_discount_value}
                      onChange={(value) => handleFrequencyChange(id, "after_discount_value", value)}
                      suffix={frequency.discount_type === "PERCENTAGE" ? "%" : "USD"}
                      autoComplete="off"
                      helpText="Discount value"
                    />
                  )}
                </FormLayout.Group>
              </FormLayout>
            </FormLayout.Group>
          )}

          {/* Day of the Month / Week Logic */}
          {(frequency?.delivery_interval_type === "week(s)" || frequency?.delivery_interval_type === "month(s)") && (
            <>
              <Checkbox
                label="Do you charge on specific day of the week/month?"
                checked={!!frequency?.do_charge_on_specifc_day_of_week_the_week_and_month}
                onChange={() =>
                  handleFrequencyCheckboxChange(
                    id,
                    "do_charge_on_specifc_day_of_week_the_week_and_month",
                    frequency?.do_charge_on_specifc_day_of_week_the_week_and_month,
                  )
                }
              />
              {frequency?.do_charge_on_specifc_day_of_week_the_week_and_month == 1 && (
                <FormLayout.Group condensed>
                  {frequency?.delivery_interval_type === "month(s)" ? (
                    <Select
                      label="The day on which the subscription should renew"
                      options={daysOfMonths}
                      value={frequency?.select_day_of_the_month}
                      onChange={(value) => handleFrequencyChange(id, "select_day_of_the_month", value)}
                      helpText="This will apply only on subscription renewals. Customers will always get charged immediately when they place the initial order in your shop."
                    />
                  ) : (
                    <Select
                      label="The day on which the subscription should renew"
                      options={daysOfWeek}
                      value={frequency?.select_day_of_the_week}
                      onChange={(value) => handleFrequencyChange(id, "select_day_of_the_week", value)}
                      helpText="This will apply only on subscription renewals. Customers will always get charged immediately when they place the initial order in your shop."
                    />
                  )}
                  {frequency?.delivery_interval_type === "month(s)" &&
                    frequency?.select_day_of_the_month !== "same day of the month" &&
                    ""
                    // <Select
                    //   label="Number of cutoff days"
                    //   options={generateArray(31)}
                    //   value={frequency?.cutt_off_days}
                    //   onChange={(value) => handleFrequencyChange(id, "cutt_off_days", value)}
                    //   helpText="The number of days before the scheduled day when you want to ignore new subscriptions. If the subscription is created in this buffer period before the scheduled day, the next billing date will skip this scheduled day."
                    // />
                  }
                  {frequency?.delivery_interval_type === "week(s)" &&
                    frequency?.select_day_of_the_week !== "same day of the week" &&
                    ""
                    // <Select
                    //   label="Number of cutoff days"
                    //   options={generateArray(7)}
                    //   value={frequency?.cutt_off_days}
                    //   onChange={(value) => handleFrequencyChange(id, "cutt_off_days", value)}
                    //   helpText="The number of days before the scheduled day when you want to ignore new subscriptions. If the subscription is created in this buffer period before the scheduled day, the next billing date will skip this scheduled day."
                    // />
                  }
                </FormLayout.Group>
              )}
            </>
          )}
        </FormLayout>
      </BlockStack>
    </Box>
  );
};

function selectProducts(
  productsModal,
  handleProductsModalClose,
  selectedProductVariantIds,
  setSellingPlanData,
  sellingPlanData,
  setProductsModal,
  totalVariantsCount,
  modalSearch,
  handleModalSearchChange,
  handleScrollBottom,
  modalLoading,
  modalProductsList,
  handleParentCheckboxChange,
  handleChildCheckboxChange,
  setErrors,
) {
  return (
    <ReusableModal
      title="Select products"
      active={productsModal}
      onClose={handleProductsModalClose}
      primaryAction={{
        content: "Add",
        disabled: selectedProductVariantIds?.length === 0,
        onAction: () => {
          setSellingPlanData({
            ...sellingPlanData,
            selected_product_variant_ids: selectedProductVariantIds,
          });
          setErrors((prevState) => ({
            ...prevState,
            [`selected_product_variant_idsError`]: false,
          }));
          setProductsModal(false);
        },
      }}
      // secondaryActions={[
      //   {
      //     content: "Cancel",
      //     onAction: handleProductsModalClose,
      //   },
      // ]}
      footer={
        <Text>
          {selectedProductVariantIds?.reduce((total, product) => total + product?.shopify_variant_ids?.length, 0)}/
          {totalVariantsCount} variants selected
        </Text>
      }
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
                const productEntry = selectedProductVariantIds?.find(
                  (entry) => Number(entry.shopify_product_id) === Number(product.shopify_product_id),
                );

                return (
                  <React.Fragment key={index}>
                    <div
                      className="ResourceItem flex items-center py-2 px-4 cursor-pointer border-b border-solid border-[#ebebeb] bg-[#ffffff]"
                      onClick={() => handleParentCheckboxChange(product)}
                    >
                      <div className="ResourceListCheckboxContainer flex mr-3 pointer-events-none min-w-[20px]">
                        <Checkbox
                          labelHidden
                          checked={productEntry}
                          onChange={() => handleParentCheckboxChange(product)}
                        />
                      </div>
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
                    {product?.variants?.length > 1 &&
                      product?.variants?.map((variant, j) => {
                        const isChildChecked =
                          productEntry &&
                          productEntry?.shopify_variant_ids?.some(
                            (v) => Number(v.shopify_variant_id) === Number(variant.shopify_variant_id),
                          );

                        return (
                          <div
                            key={j}
                            className="ResourceChild flex items-center py-2 px-4 pl-12 cursor-pointer border-b border-solid border-[#ebebeb] bg-[#ffffff]"
                            onClick={() => handleChildCheckboxChange(product, variant)}
                          >
                            <div className="ResourceListCheckboxContainer flex mr-3 pointer-events-none min-w-[20px]">
                              <Checkbox
                                labelHidden
                                checked={isChildChecked}
                                onChange={() => handleChildCheckboxChange(product, variant)}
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
    </ReusableModal>
  );
}
