import React, { useCallback, useContext, useEffect, useState } from "react";
import BreadCrumbs from "../../../../components/BreadCrumbs";
import {
  Banner,
  BlockStack,
  Box,
  Button,
  Card,
  Checkbox,
  ChoiceList,
  Divider,
  Icon,
  IndexTable,
  InlineGrid,
  InlineStack,
  Layout,
  Link,
  Modal,
  Page,
  Scrollable,
  SkeletonBodyText,
  SkeletonDisplayText,
  SkeletonPage,
  SkeletonThumbnail,
  Spinner,
  Text,
  TextField,
  Thumbnail,
  Toast,
} from "@shopify/polaris";
import { useLocation, useNavigate } from "react-router-dom";
import { useAppBridge } from "@shopify/app-bridge-react";
import { AppContext } from "../../../../components";
import { DeleteMajor, SearchMajor } from "@shopify/polaris-icons";
import { getSessionToken } from "@shopify/app-bridge-utils";
import axios from "axios";

function SkeletonLoading() {
  return (
    <SkeletonPage>
      <Layout>
        <Layout.Section>
          <BlockStack gap={"400"}>
            <Card padding={"0"}>
              <Box padding={"400"}>
                <BlockStack gap={"100"}>
                  <SkeletonDisplayText />
                  <SkeletonBodyText lines={1} />
                </BlockStack>
              </Box>
              <Divider />
              <Box padding={"400"}>
                <InlineGrid columns={"1fr auto"}>
                  <InlineStack blockAlign="center" gap={"400"} wrap={false}>
                    <SkeletonThumbnail size="small" />
                    <SkeletonBodyText lines={2} />
                  </InlineStack>
                </InlineGrid>
              </Box>
            </Card>
            <Card>
              <BlockStack gap={"300"}>
                <BlockStack gap={"100"}>
                  <SkeletonDisplayText />
                  <SkeletonBodyText lines={1} />
                </BlockStack>
                <SkeletonBodyText lines={4} />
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
              <Box padding={"400"} paddingBlockEnd={"0"}>
                <BlockStack gap={"400"}>
                  <InlineStack align="space-between" blockAlign="center">
                    <SkeletonBodyText lines={1} />
                  </InlineStack>
                </BlockStack>
              </Box>
              <Box padding={"400"}>
                <BlockStack gap={"100"}>
                  <SkeletonDisplayText />
                  <SkeletonBodyText lines={1} />
                </BlockStack>
              </Box>
            </Card>
          </BlockStack>
        </Layout.Section>
      </Layout>
    </SkeletonPage>
  );
}

export default function EditPresetFixed() {
  const navigate = useNavigate();
  const location = useLocation();
  const detailsBundleId = location?.pathname?.split("/").pop();
  const appBridge = useAppBridge();
  const { apiUrl, selectedApp, setSelectedApp } = useContext(AppContext);
  const [loading, setLoading] = useState(true);
  const [btnLoading, setBtnLoading] = useState(false);
  const [toggleLoadData, setToggleLoadData] = useState(true);
  const [errorToast, setErrorToast] = useState(false);
  const [successToast, setSuccessToast] = useState(false);
  const [toastMsg, setToastMsg] = useState("");
  const [status, setStatus] = useState(false);
  const [modalSearch, setModalSearch] = useState("");
  const [modalLoading, setModalLoading] = useState(true);
  const [productsModal, setProductsModal] = useState(false);
  const [productVariantsModal, setProductVariantsModal] = useState(false);
  const [toggleLoadProducts, setToggleLoadProducts] = useState(false);
  const [productsList, setProductsList] = useState([]);
  const [modalProductsList, setModalProductsList] = useState([]);
  const [nextPageUrl, setNextPageUrl] = useState("");

  const [data, setData] = useState({
    purchaseOptions: ["One time + subscription"],
    applyConfigToAllVariants: true,
    typeOfDiscountOffered: ["Fixed discount"],
    applyDiscountForAllOptions: false,
    discountValue: "0",
    discountValueOneTime: "0",
    discountValueSubscription: "0",
    parentProduct: null,
  });

  const [errors, setErrors] = useState({});

  const [selectedBundleProductID, setSelectedBundleProductID] = useState("");
  const [selectedBundleProduct, setSelectedBundleProduct] = useState(null);

  const [productSellingGroups, setProductSellingGroups] = useState([]);
  const [sellingGroups, setSellingGroups] = useState([]);
  const [sellingPlanModal, setSellingPlanModal] = useState(false);
  const [toggleLoadSellingPlans, setToggleLoadSellingPlans] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [selectedPlanProducts, setSelectedPlanProducts] = useState([]);

  const [variantId, setVariantId] = useState(null);
  const [selectedProductVariantIds, setSelectedProductVariantIds] = useState([]);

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
      const response = await axios.get(`${apiUrl}subscription-bundle-detail/${detailsBundleId}`, {
        headers: {
          Authorization: `Bearer ${sessionToken}`,
        },
      });
      const { bundle } = response?.data;
      const bundleData = JSON.parse(bundle?.data);

      setStatus(bundle?.status == 1 ? true : false);
      setSelectedPlan(bundleData?.selectedPlan || null);
      setSelectedBundleProduct(bundleData?.selectedBundleProduct || null);
      setSelectedBundleProductID(bundleData?.selectedBundleProductID || "");
      setProductSellingGroups(bundleData?.productSellingGroups || []);
      setVariantId(bundleData?.parent_product?.variants?.[0]?.shopify_variant_id);
      setData({
        purchaseOptions: [bundle?.purchase_option || ""],
        applyConfigToAllVariants: bundleData?.applyConfigToAllVariants || false,
        typeOfDiscountOffered: [bundleData?.typeOfDiscountOffered || ""],
        applyDiscountForAllOptions: bundleData?.applyDiscountForAllOptions || false,
        discountValue: bundleData?.discountValue || "0",
        discountValueOneTime: bundleData?.discountValueOneTime || "0",
        discountValueSubscription: bundleData?.discountValueSubscription || "0",
        parentProduct: bundleData?.parent_product || null,
      });
    } catch (error) {
      setLoading(false);
    } finally {
      setToggleLoadData(false);
      setBtnLoading(false);
      setLoading(false);
    }
  };

  useEffect(() => {
    if (toggleLoadData) fetchDetails();
  }, [toggleLoadData]);

  const fetchProductList = async () => {
    let sessionToken = await getSessionToken(appBridge);
    try {
      const response = await axios.get(`${apiUrl}product-variants?search=${modalSearch}`, {
        headers: {
          Authorization: `Bearer ${sessionToken}`,
        },
      });
      const { products } = response?.data;

      if (selectedBundleProduct && selectedBundleProduct.shopify_product_id) {
        const filteredProducts = products?.data.filter(
          (product) => product.shopify_product_id !== selectedBundleProduct.shopify_product_id,
        );
        setModalProductsList(filteredProducts);
        setProductsList((prevProducts) => {
          const allProducts = [...prevProducts, ...filteredProducts];
          const uniqueProducts = Array.from(new Set(allProducts.map((product) => product.shopify_product_id))).map(
            (id) => allProducts.find((product) => Number(product.shopify_product_id) === Number(id)),
          );
          return uniqueProducts;
        });
      } else {
        setModalProductsList(products?.data);
        setProductsList((prevProducts) => {
          const allProducts = [...prevProducts, ...products?.data];
          const uniqueProducts = Array.from(new Set(allProducts.map((product) => product.shopify_product_id))).map(
            (id) => allProducts.find((product) => Number(product.shopify_product_id) === Number(id)),
          );
          return uniqueProducts;
        });
      }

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
      fetchProductList();
    }
  }, [toggleLoadProducts, modalSearch]);

  const fetchProductSellingGroups = async () => {
    let sessionToken = await getSessionToken(appBridge);
    try {
      const response = await axios.get(
        `${apiUrl}get-product-selling-groups?shopify_product_id=${selectedBundleProduct?.shopify_product_id}`,
        {
          headers: {
            Authorization: `Bearer ${sessionToken}`,
          },
        },
      );
      const { selling_groups } = response?.data;
      if (selling_groups?.length > 0) {
        setProductSellingGroups(selling_groups || []);
        setSelectedPlan(null);
      } else {
        setProductSellingGroups([]);
      }
    } catch (error) {
      setModalLoading(false);
    } finally {
      setProductsModal(false);
    }
  };

  useEffect(() => {
    if (selectedBundleProduct) {
      fetchProductSellingGroups();
    }
  }, [selectedBundleProduct]);

  const fetchSellingPlans = async () => {
    let sessionToken = await getSessionToken(appBridge);
    try {
      const response = await axios.get(`${apiUrl}get-selling-groups`, {
        headers: {
          Authorization: `Bearer ${sessionToken}`,
        },
      });
      const { selling_groups } = response?.data;
      setSellingGroups(selling_groups || []);
    } catch (error) {
      setModalLoading(false);
    } finally {
      setModalLoading(false);
      setToggleLoadSellingPlans(false);
    }
  };

  useEffect(() => {
    if (toggleLoadSellingPlans) {
      fetchSellingPlans();
    }
  }, [toggleLoadSellingPlans]);

  const handleChangeData = (fieldName, value) => {
    setData((prevFieldObject) => ({
      ...prevFieldObject,
      [fieldName]: value,
    }));

    if (
      data?.applyConfigToAllVariants &&
      fieldName === "discountValueOneTime" &&
      parseFloat(value) < parseFloat(data?.discountValueSubscription)
    ) {
      setErrors((prevState) => ({
        ...prevState,
        [`discountError`]: false,
      }));
    }

    if (
      data?.applyConfigToAllVariants &&
      fieldName === "discountValueSubscription" &&
      parseFloat(value) > parseFloat(data?.discountValueOneTime)
    ) {
      setErrors((prevState) => ({
        ...prevState,
        [`discountError`]: false,
      }));
    }
  };

  const handleModalSearchChange = useCallback((value) => {
    setModalLoading(true);
    setProductsModal(true);
    setModalSearch(value);
    setToggleLoadProducts(true);
  }, []);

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

  const updateSelectedProductVariantIds = (product, variants) => {
    console.log("updateSelectedProductVariantIds", product, variants);
    const updatedVariants = variants.map((variant) => ({
      shopify_product_id: product.shopify_product_id,
      shopify_variant_id: variant.shopify_variant_id,
      title: `${product?.title} - ${variant.variant_title}`,
      price: variant.price,
    }));

    let updatedSelectedIds = [...selectedProductVariantIds];

    // Remove existing entries for this product
    updatedSelectedIds = updatedSelectedIds.filter(
      (entry) => Number(entry.shopify_product_id) !== Number(product.shopify_product_id),
    );

    // Add the updated variants (if any)
    if (updatedVariants.length > 0) {
      updatedSelectedIds = [...updatedSelectedIds, ...updatedVariants];
    }

    setSelectedProductVariantIds(updatedSelectedIds);
  };

  const handleParentCheckboxChange = (product) => {
    const productEntry = selectedProductVariantIds?.find(
      (entry) => Number(entry.shopify_product_id) === Number(product.shopify_product_id),
    );

    if (productEntry) {
      // If product is already selected, unselect it (remove all variants)
      updateSelectedProductVariantIds(product, []);
    } else {
      // Select the parent and all of its variants
      const variants = product?.variants?.map((variant) => ({
        shopify_variant_id: variant.shopify_variant_id,
        variant_title: variant.title,
        price: variant.price,
      }));
      updateSelectedProductVariantIds(product, variants);
    }
  };

  const handleChildCheckboxChange = (product, variant) => {
    const selectedIds = [...selectedProductVariantIds];
    const productEntryVariants = selectedIds.filter(
      (entry) => Number(entry.shopify_product_id) === Number(product?.shopify_product_id),
    );

    const variantExists = productEntryVariants.some(
      (entry) => Number(entry.shopify_variant_id) === Number(variant.shopify_variant_id),
    );

    let variants = productEntryVariants.map((entry) => ({
      shopify_variant_id: entry.shopify_variant_id,
      variant_title: entry.title.split(" - ")[1], // Extract variant title
      price: entry.price,
    }));

    if (variantExists) {
      // If variant is already selected, unselect it
      variants = variants.filter((v) => Number(v.shopify_variant_id) !== Number(variant.shopify_variant_id));
    } else {
      // Select the variant
      variants.push({
        shopify_variant_id: variant.shopify_variant_id,
        variant_title: variant.title,
        price: variant.price,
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

  const handleManualProductSelect = (id) => {
    setSelectedBundleProductID((prevCheckedProduct) => (prevCheckedProduct === id ? "" : id));
  };

  const handleManualProductsSaveModal = (btnLoadingKey) => {
    setProductsModal(false);
    setBtnLoading((prev) => ({
      ...prev,
      [btnLoadingKey]: !prev[btnLoadingKey],
    }));

    // Find the selected product based on the selectedBundleProductID
    const selectedProd = productsList?.find((product) => product?.shopify_product_id === selectedBundleProductID);

    setSelectedBundleProduct(selectedProd);

    // Add the new object to parentProduct
    if (selectedProd) {
      setData((prevData) => ({
        ...prevData,
        parentProduct: {
          shopify_product_id: selectedProd.shopify_product_id,
          product_title: selectedProd.title,
          product_image: selectedProd.image,
          variants: selectedProd?.variants?.map((variant) => ({
            shopify_product_id: variant.shopify_product_id,
            shopify_variant_id: variant.shopify_variant_id,
            variant_title: variant.title,
            price: "",
            one_time_price: "",
            type_of_discount_offered: ["Fixed discount"],
            apply_discount_for_all_options: false,
            discount_value: "0",
            discount_value_one_time: "0",
            discount_value_subscription: "0",
            items: [],
          })),
        },
      }));
      setVariantId(selectedProd?.variants?.[0]?.shopify_variant_id);
    }

    setErrors((prevState) => ({
      ...prevState,
      [`parentProductError`]: false,
      [`selectedBundleProductError`]: false,
    }));
  };

  const handleSellingPlanModalOpen = useCallback(() => {
    setModalLoading(true);
    setSellingPlanModal(true);
    setToggleLoadSellingPlans(true);
  }, []);

  const handleSelectPlan = (group) => {
    setSelectedPlan(group);

    const sellingPlanProduct = JSON.parse(group?.selected_product_variant_ids);

    setSelectedPlanProducts(sellingPlanProduct || []);
    setSellingPlanModal(false);
  };

  const handleChangeVariantData = (variantId, field, value) => {
    // Create a copy of the current parentProduct and variants
    const updatedVariants = data?.parentProduct?.variants?.map((variant) => {
      // Check if the current variant matches the given variantId
      if (Number(variant?.shopify_variant_id) === Number(variantId)) {
        // Update the variant with the new field and value
        return {
          ...variant,
          [field]: value,
        };
      }
      return variant;
    });

    // Update the parentProduct with the new variants
    setData((prevData) => ({
      ...prevData,
      parentProduct: {
        ...prevData?.parentProduct,
        variants: updatedVariants,
      },
    }));

    if (!data?.applyConfigToAllVariants && field === "discount_value_one_time") {
      setErrors((prevState) => ({
        ...prevState,
        [`discountError_${variantId}`]: false,
      }));
    }
  };

  const handleSelectProductVariant = (variant) => {
    setSelectedProductVariantIds(
      variant?.items?.map(
        (item) =>
          ({
            shopify_product_id: item?.shopify_product_id,
            shopify_variant_id: item?.shopify_variant_id,
            title: item?.title,
            price: item?.price,
          } || []),
      ),
    );
    setVariantId(variant?.shopify_variant_id);
  };

  const handleProductsVariantsModalOpen = useCallback(() => {
    setModalLoading(true);
    setProductVariantsModal(true);
    setToggleLoadProducts(true);
  }, []);

  const handleAddItemsVariant = () => {
    const updatedVariants = data?.parentProduct?.variants?.map((variant) => {
      if (Number(variant?.shopify_variant_id) === Number(variantId)) {
        // Create the item structure you need to add
        const newItems =
          selectedProductVariantIds?.map((selectedProduct) => ({
            shopify_variant_id: selectedProduct.shopify_variant_id,
            shopify_product_id: selectedProduct.shopify_product_id,
            title: selectedProduct.title,
            quantity: 1,
            price: selectedProduct?.price,
          })) || [];

        // Update the variant with new items
        return {
          ...variant,
          items: newItems, // Adding the new items
        };
      }
      return variant; // Return the variant unchanged if it doesn't match
    });

    // Update the parentProduct with the new variants
    setData((prevData) => ({
      ...prevData,
      parentProduct: {
        ...prevData?.parentProduct,
        variants: updatedVariants,
      },
    }));

    setProductVariantsModal(false); // Close the modal after updating
    setErrors((prevState) => ({
      ...prevState,
      [`bundleVariantsError`]: false,
    }));
  };

  const handleDeleteItemVariant = (variantId, variantItem) => {
    // Create a copy of the parentProduct to avoid mutating the original data
    const updatedParentProduct = { ...data.parentProduct };

    // Find the variant and update its items
    const variant = updatedParentProduct.variants.find((v) => Number(v.shopify_variant_id) === Number(variantId));

    if (variant) {
      variant.items = variant.items.filter(
        (item) => Number(item.shopify_variant_id) !== Number(variantItem?.shopify_variant_id),
      );
    }

    // Update the state with the modified parentProduct
    setData({
      ...data,
      parentProduct: updatedParentProduct,
    });

    // handleChildCheckboxChange(variantItem, variantItem);
  };

  const handleQuantityChange = (variantId, itemId, newQuantity) => {
    // Create a copy of the parentProduct to avoid mutating the original data
    const updatedParentProduct = { ...data.parentProduct };

    // Find the variant and update its item's quantity
    const variant = updatedParentProduct.variants.find((v) => Number(v.shopify_variant_id) === Number(variantId));

    if (variant) {
      const item = variant.items.find((i) => Number(i.shopify_variant_id) === Number(itemId));
      if (item) {
        item.quantity = Number(newQuantity); // Update the quantity
      }
    }

    // Update the state with the modified parentProduct
    setData({
      ...data,
      parentProduct: updatedParentProduct,
    });
  };

  const calculateSubscriptionPrice = (data, selectedPlan, productSellingGroups, variant, variantId) => {
    // If no subscription plan is selected, return 0
    if (!selectedPlan && !productSellingGroups?.length) return 0;

    // Calculate total variant price
    const variantTotal =
      data?.parentProduct?.variants?.reduce((total, variant) => {
        if (Number(variant.shopify_variant_id) === Number(variantId)) {
          return total + (variant?.items?.reduce((sum, item) => sum + item.price * item.quantity, 0) || 0);
        }
        return total;
      }, 0) || 0;

    if (data?.purchaseOptions?.includes("Subscription") && data?.applyConfigToAllVariants) {
      const discountType = data?.typeOfDiscountOffered?.[0];
      const discountValue = parseFloat(data?.discountValue || "0");
      switch (discountType) {
        case "Fixed discount":
          // Subtract fixed discount amount
          return Math.max(variantTotal - discountValue, 0);

        case "Percentage":
          // Apply percentage discount
          return variantTotal * (1 - discountValue / 100);

        case "Fixed price":
          // Use fixed price directly
          return discountValue;

        default:
          // No discount applied
          return variantTotal;
      }
    }

    if (data?.purchaseOptions?.includes("Subscription") && !data?.applyConfigToAllVariants) {
      const discountType = variant?.type_of_discount_offered?.[0];
      const discount_value = parseFloat(variant?.discount_value || "0");

      console.log("discountType", discountType);
      console.log("discount_value", discount_value);
      switch (discountType) {
        case "Fixed discount":
          // Subtract fixed discount amount
          return Math.max(variantTotal - discount_value, 0);

        case "Percentage":
          // Apply percentage discount
          return variantTotal * (1 - discount_value / 100);

        case "Fixed price":
          // Use fixed price directly
          return discount_value;

        default:
          // No discount applied
          return variantTotal;
      }
    }

    if (
      data?.purchaseOptions?.includes("One time + subscription") &&
      data?.applyConfigToAllVariants &&
      data?.applyDiscountForAllOptions
    ) {
      const discountType = data?.typeOfDiscountOffered?.[0];
      const discountValue = parseFloat(data?.discountValue || "0");
      switch (discountType) {
        case "Fixed discount":
          // Subtract fixed discount amount
          return Math.max(variantTotal - discountValue, 0);

        case "Percentage":
          // Apply percentage discount
          return variantTotal * (1 - discountValue / 100);

        case "Fixed price":
          // Use fixed price directly
          return discountValue;

        default:
          // No discount applied
          return variantTotal;
      }
    }

    if (
      data?.purchaseOptions?.includes("One time + subscription") &&
      data?.applyConfigToAllVariants &&
      !data?.applyDiscountForAllOptions
    ) {
      const discountType = data?.typeOfDiscountOffered?.[0];
      const discountValueSubscription = parseFloat(data?.discountValueSubscription || "0");
      switch (discountType) {
        case "Fixed discount":
          // Subtract fixed discount amount
          return Math.max(variantTotal - discountValueSubscription, 0);

        case "Percentage":
          // Apply percentage discount
          return variantTotal * (1 - discountValueSubscription / 100);

        case "Fixed price":
          // Use fixed price directly
          return discountValueSubscription;

        default:
          // No discount applied
          return variantTotal;
      }
    }

    if (
      data?.purchaseOptions?.includes("One time + subscription") &&
      !data?.applyConfigToAllVariants &&
      variant?.apply_discount_for_all_options
    ) {
      const discountType = variant?.type_of_discount_offered?.[0];
      const discount_value = parseFloat(variant?.discount_value || "0");
      switch (discountType) {
        case "Fixed discount":
          // Subtract fixed discount amount
          return Math.max(variantTotal - discount_value, 0);

        case "Percentage":
          // Apply percentage discount
          return variantTotal * (1 - discount_value / 100);

        case "Fixed price":
          // Use fixed price directly
          return discount_value;

        default:
          // No discount applied
          return variantTotal;
      }
    }

    if (
      data?.purchaseOptions?.includes("One time + subscription") &&
      !data?.applyConfigToAllVariants &&
      !variant?.apply_discount_for_all_options
    ) {
      const discountType = variant?.type_of_discount_offered?.[0];
      const discount_value_subscription = parseFloat(variant?.discount_value_subscription || "0");
      switch (discountType) {
        case "Fixed discount":
          // Subtract fixed discount amount
          return Math.max(variantTotal - discount_value_subscription, 0);

        case "Percentage":
          // Apply percentage discount
          return variantTotal * (1 - discount_value_subscription / 100);

        case "Fixed price":
          // Use fixed price directly
          return discount_value_subscription;

        default:
          // No discount applied
          return variantTotal;
      }
    }

    // Determine discount type and calculation
  };

  const calculateOneTimePrice = (data, variant, variantId) => {
    // Calculate total variant price
    const variantTotal =
      data?.parentProduct?.variants?.reduce((total, variant) => {
        if (Number(variant.shopify_variant_id) === Number(variantId)) {
          return total + (variant?.items?.reduce((sum, item) => sum + item.price * item.quantity, 0) || 0);
        }
        return total;
      }, 0) || 0;

    if (
      data?.purchaseOptions?.includes("One time + subscription") &&
      data?.applyConfigToAllVariants &&
      data?.applyDiscountForAllOptions
    ) {
      const discountType = data?.typeOfDiscountOffered?.[0];
      const discountValue = parseFloat(data?.discountValue || "0");
      switch (discountType) {
        case "Fixed discount":
          // Subtract fixed discount amount
          return Math.max(variantTotal - discountValue, 0);

        case "Percentage":
          // Apply percentage discount
          return variantTotal * (1 - discountValue / 100);

        case "Fixed price":
          // Use fixed price directly
          return discountValue;

        default:
          // No discount applied
          return variantTotal;
      }
    }

    if (
      data?.purchaseOptions?.includes("One time + subscription") &&
      data?.applyConfigToAllVariants &&
      !data?.applyDiscountForAllOptions
    ) {
      const discountType = data?.typeOfDiscountOffered?.[0];
      const discountValueOneTime = parseFloat(data?.discountValueOneTime || "0");
      switch (discountType) {
        case "Fixed discount":
          // Subtract fixed discount amount
          return Math.max(variantTotal - discountValueOneTime, 0);

        case "Percentage":
          // Apply percentage discount
          return variantTotal * (1 - discountValueOneTime / 100);

        case "Fixed price":
          // Use fixed price directly
          return discountValueOneTime;

        default:
          // No discount applied
          return variantTotal;
      }
    }

    if (
      data?.purchaseOptions?.includes("One time + subscription") &&
      !data?.applyConfigToAllVariants &&
      variant?.apply_discount_for_all_options
    ) {
      const discountType = variant?.type_of_discount_offered?.[0];
      const discount_value = parseFloat(variant?.discount_value || "0");
      switch (discountType) {
        case "Fixed discount":
          // Subtract fixed discount amount
          return Math.max(variantTotal - discount_value, 0);

        case "Percentage":
          // Apply percentage discount
          return variantTotal * (1 - discount_value / 100);

        case "Fixed price":
          // Use fixed price directly
          return discount_value;

        default:
          // No discount applied
          return variantTotal;
      }
    }

    if (
      data?.purchaseOptions?.includes("One time + subscription") &&
      !data?.applyConfigToAllVariants &&
      !variant?.apply_discount_for_all_options
    ) {
      const discountType = variant?.type_of_discount_offered?.[0];
      const discount_value_one_time = parseFloat(variant?.discount_value_one_time || "0");
      switch (discountType) {
        case "Fixed discount":
          // Subtract fixed discount amount
          return Math.max(variantTotal - discount_value_one_time, 0);

        case "Percentage":
          // Apply percentage discount
          return variantTotal * (1 - discount_value_one_time / 100);

        case "Fixed price":
          // Use fixed price directly
          return discount_value_one_time;

        default:
          // No discount applied
          return variantTotal;
      }
    }

    // Determine discount type and calculation
  };

  const validateFields = () => {
    let valid = true;
    let errors = {};

    if (!selectedBundleProduct) {
      errors.selectedBundleProductError = "You must select a bundle product";
      valid = false;
    }

    if (!productSellingGroups?.length && !selectedPlan) {
      errors.selectedPlanError = "You must select at least one selling plan";
      valid = false;
    }

    if (!data?.parentProduct) {
      errors.parentProductError = "You must assign at least one product to all the bundle variants";
      valid = false;
    }

    const hasEmptyItems = data?.parentProduct?.variants?.some(
      (variant) => !variant.items || variant.items.length === 0,
    );

    if (hasEmptyItems) {
      errors.bundleVariantsError = "You must assign at least one product to all the bundle variants";
      valid = false;
    }

    if (data?.purchaseOptions?.includes("One time + subscription")) {
      if (data?.applyConfigToAllVariants) {
        // Global discount validation
        if (!data?.applyDiscountForAllOptions) {
          const oneTimeDiscount = parseFloat(data?.discountValueOneTime || 0);
          const subscriptionDiscount = parseFloat(data?.discountValueSubscription || 0);

          if (oneTimeDiscount >= subscriptionDiscount) {
            errors.discountError = "One-time discount must be less than subscription discount";
            valid = false;
          }
        }
      } else {
        // Variant-specific discount validation
        data?.parentProduct?.variants?.forEach((variant) => {
          if (!variant?.apply_discount_for_all_options) {
            const oneTimeDiscount = parseFloat(variant?.discount_value_one_time || 0);
            const subscriptionDiscount = parseFloat(variant?.discount_value_subscription || 0);

            if (oneTimeDiscount >= subscriptionDiscount) {
              errors[`discountError_${variant.shopify_variant_id}`] =
                "One-time discount must be less than subscription discount";
              valid = false;
            }
          }
        });
      }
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

    const payload = {
      id: detailsBundleId,
      bundle_type: "Preset fixed",
      bundle_internal_name: selectedBundleProduct?.title,
      handle: selectedBundleProduct?.handle || "",
      shopify_product_id: selectedBundleProduct?.shopify_product_id,
      purchase_option: data?.purchaseOptions[0] || "",
      status: status ? 1 : 0,
      selling_plan_ids: productSellingGroups?.length
        ? productSellingGroups?.map((item) => item?.id)
        : !productSellingGroups?.length && selectedPlan
        ? [selectedPlan?.id]
        : "",
      data: {
        purchase_option: data?.purchaseOptions[0] || "",
        parent_product: data?.parentProduct,
        applyConfigToAllVariants: data?.applyConfigToAllVariants,
        typeOfDiscountOffered: data?.typeOfDiscountOffered[0] || "",
        applyDiscountForAllOptions: data?.applyDiscountForAllOptions,
        discountValue: data?.discountValue,
        discountValueOneTime: data?.discountValueOneTime,
        discountValueSubscription: data?.discountValueSubscription,
        selectedBundleProduct: selectedBundleProduct || null,
        selectedBundleProductID: selectedBundleProductID || "",
        productSellingGroups: productSellingGroups || [],
        selectedPlan: selectedPlan || null,
      },
    };

    try {
      const sessionToken = await getSessionToken(appBridge);
      const response = await axios.post(`${apiUrl}subscription-bundle-update-save`, payload, {
        headers: {
          Authorization: `Bearer ${sessionToken}`,
        },
      });
      if (response?.data?.status == "success") {
        setSuccessToast(true);
        setToastMsg(response?.data?.message);
        setTimeout(() => {
          navigate("/subscription/bundles");
        }, 1000);
      } else {
        setErrorToast(true);
        setToastMsg(response?.data?.message);
      }
      setBtnLoading(false);
    } catch (error) {
      setErrorToast(true);
      setToastMsg(error?.response?.data?.message);
      setBtnLoading(false);
    }
  };

  const pages = [
    { name: "Subscription", href: "/", current: false },
    { name: "Bundles", href: "/subscription/bundles", current: false },
    { name: "Edit bundle", href: "#", current: false },
  ];
  return (
    <>
       {/*<BreadCrumbs pages={pages} />*/}

      <Modal
        open={productsModal}
        size="fullScreen"
        onClose={handleProductsModalClose}
        title="Select product"
        primaryAction={{
          content: "Select",
          disabled: selectedBundleProductID == "",
          onAction: () => handleManualProductsSaveModal("Select product"),
        }}
        secondaryActions={[
          {
            content: "Cancel",
            onAction: handleProductsModalClose,
          },
        ]}
      >
        <Box paddingBlockStart={3} paddingBlockEnd={3} paddingInlineStart={4} paddingInlineEnd={4}>
          <TextField
            labelHidden
            type="text"
            placeholder="Search products"
            value={modalSearch}
            prefix={<Icon source={SearchMajor} tone="base" />}
            onChange={handleModalSearchChange}
            autoComplete="off"
          />
        </Box>
        <Divider />
        <div className="ResourceListContainer overflow-auto relative z-10">
          <Scrollable onScrolledToBottom={handleScrollBottom} shadow className="ScrollableContainer">
            {modalLoading ? (
              <div className="modal-loading flex justify-center items-center w-full p-4">
                <Spinner size="large" />
              </div>
            ) : !modalLoading && modalProductsList?.length > 0 ? (
              modalProductsList?.map((product, index) => {
                const isSelectedId = selectedBundleProductID == product.shopify_product_id;
                return (
                  <div className="flex items-center py-2 px-4 cursor-pointer border-b border-solid border-[#ebebeb] bg-[#ffffff]">
                    <div className="flex mr-3 min-w-[20px]">
                      <Checkbox
                        labelHidden
                        checked={isSelectedId}
                        onChange={() => handleManualProductSelect(product.shopify_product_id)}
                      />
                    </div>
                    <div
                      className="flex-grow flex-shrink-0 basis-[0%]"
                      onClick={() => handleManualProductSelect(product.shopify_product_id)}
                    >
                      <BlockStack gap={"100"}>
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
                      </BlockStack>
                    </div>
                  </div>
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
      </Modal>

      <Modal
        open={sellingPlanModal}
        size="fullScreen"
        onClose={() => setSellingPlanModal(false)}
        title="Assign Selling Plan"
        secondaryActions={[
          {
            content: "Cancel",
            onAction: () => setSellingPlanModal(false),
          },
        ]}
      >
        {!modalLoading && sellingGroups?.length > 0 ? (
          <>
            <Box padding={"400"}>
              <Text as="span" variant="bodyMd">
                Showing {sellingGroups?.length} Selling Plans
              </Text>
            </Box>
            <Divider />
          </>
        ) : (
          ""
        )}
        <Scrollable shadow className="ScrollableContainer">
          {modalLoading ? (
            <div className="modal-loading flex justify-center items-center w-full p-4">
              <Spinner size="large" />
            </div>
          ) : !modalLoading && sellingGroups?.length > 0 ? (
            sellingGroups?.map((group, index) => {
              const isSelected = Number(selectedPlan?.id) === Number(group?.id);
              return (
                <React.Fragment key={index}>
                  <Box padding={"400"}>
                    <InlineStack align="space-between" blockAlign="center">
                      <Text variant="headingMd" as="h3">
                        {group?.name}
                      </Text>
                      {isSelected ? (
                        <Text variant="bodyMd" tone="subdued">
                          Currently selected
                        </Text>
                      ) : (
                        <Button
                          variant="primary"
                          size="medium"
                          textAlign="center"
                          onClick={() => {
                            handleSelectPlan(group);
                          }}
                        >
                          Select
                        </Button>
                      )}
                    </InlineStack>
                  </Box>
                  {sellingGroups?.length - 1 !== index && <Divider />}
                </React.Fragment>
              );
            })
          ) : (
            <Box padding={"400"}>
              <Text as="span" variant="bodyMd" tone="subdued">
                NO selling plans
              </Text>
            </Box>
          )}
        </Scrollable>
      </Modal>

      <Modal
        open={productVariantsModal}
        size="fullScreen"
        onClose={() => setProductVariantsModal(false)}
        title="Select products"
        primaryAction={{
          content: "Select",
          onAction: handleAddItemsVariant,
        }}
        secondaryActions={[
          {
            content: "Cancel",
            onAction: () => setProductVariantsModal(false),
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
                            </InlineStack>
                          </BlockStack>
                        </div>
                      </div>
                      {product?.variants?.map((variant, j) => {
                        const isChildChecked = selectedProductVariantIds.some(
                          (entry) =>
                            Number(entry.shopify_product_id) === Number(product.shopify_product_id) &&
                            Number(entry.shopify_variant_id) === Number(variant.shopify_variant_id),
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
      </Modal>

      {loading ? (
        <SkeletonLoading />
      ) : (
        <Page
          title="Edit bundle"
          backAction={{url: '/subscription/bundles'}}
          // subtitle={
            // <BlockStack style={{justifyContent:'start'}}>
            // <img style={{width:'10px'}} src={'/web/frontend/assets/userGuid.svg'} /> <Link url={'https://script-and-theory.gitbook.io/all-in-one-commerce-docs/subscription/bundles/preset-fixed-bundles'}   removeUnderline={true} monochrome={'6d7175'}   external={'6d7175'} target={'_blank'}>User guide</Link>
            // </BlockStack>
          // }
          primaryAction={{
            content: "Save",
            loading: btnLoading["Save"],
            onAction: () => handleSave("Save"),
          }}
          secondaryActions={[
            {
              content: (
                <span
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                  }}
                >
                  <input
                    id={`toggle-${1}`}
                    type="checkbox"
                    name="status"
                    className="tgl tgl-light"
                    checked={status}
                    onChange={() => setStatus(!status)}
                  />
                  <label htmlFor={`toggle-${1}`} className="tgl-btn"></label>

                  <Text>Active/Inactive</Text>
                </span>
              ),
            },
          ]}
        >
          <Layout>
            <Layout.Section>
              <BlockStack gap={"400"}>
                <Card padding={"0"}>
                  <Box padding={"400"}>
                    <BlockStack>
                      <Text as="h2" variant="headingMd">
                        Bundle parent product
                      </Text>
                      <Text as="span" tone="subdued">
                        Link a Shopify product representing your bundle on storefront.
                      </Text>
                    </BlockStack>
                  </Box>
                  {selectedBundleProduct ? (
                    <>
                      <Divider />
                      <Box padding={"400"}>
                        <InlineGrid columns={"1fr auto"}>
                          <InlineStack blockAlign="center" gap={"400"}>
                            <Thumbnail size="small" source={selectedBundleProduct?.image} />
                            <BlockStack>
                              <Text as="span" variant="bodyMd">
                                {selectedBundleProduct?.title}
                              </Text>
                              <Text as="span" tone="subdued">
                                {selectedBundleProduct?.variants?.length} variants
                              </Text>
                            </BlockStack>
                          </InlineStack>
                          {/* <Button size="medium" variant="plain" textAlign="center" onClick={handleProductsModalOpen}>
                          Change product
                        </Button> */}
                        </InlineGrid>
                      </Box>
                    </>
                  ) : (
                    <Box padding={"400"} paddingBlockStart={"0"}>
                      <BlockStack gap={"200"}>
                        <Text>Select the bundle product</Text>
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
                          error={errors.selectedBundleProductError}
                        />
                      </BlockStack>
                    </Box>
                  )}
                </Card>
                <Card>
                  <BlockStack gap={"300"}>
                    <BlockStack>
                      <Text as="h2" variant="headingMd">
                        Purchase options
                      </Text>
                      <Text as="span" tone="subdued">
                        Define how customers can purchase this bundle
                      </Text>
                    </BlockStack>
                    <ChoiceList
                      choices={[
                        { label: "Subscription only", value: "Subscription" },
                        { label: "Subscription + one-time", value: "One time + subscription" },
                      ]}
                      selected={data?.purchaseOptions}
                      onChange={(selected) => handleChangeData("purchaseOptions", selected)}
                    />
                  </BlockStack>
                </Card>
                <Card padding={"0"}>
                  <Box padding={"400"}>
                    <BlockStack>
                      <Text as="h2" variant="headingMd">
                        Link selling plan
                      </Text>
                      <Text as="span" tone="subdued">
                        To sell bundle on subscription, you must need to assign a selling plan. The products mapped on
                        selling plan will be auto-added in the bundle.
                      </Text>
                    </BlockStack>
                  </Box>
                  {productSellingGroups?.length > 0 && !selectedPlan ? (
                    <>
                      <Divider />
                      <Box padding={"400"} paddingBlockEnd={"0"}>
                        <BlockStack gap={"400"}>
                          <InlineStack align="space-between" blockAlign="center">
                            <Text variant="bodyMd" as="span" fontWeight="regular">
                              Linked selling plans
                            </Text>
                          </InlineStack>
                        </BlockStack>
                      </Box>
                      {productSellingGroups?.map((plan, index) => {
                        const frequencyData = JSON.parse(plan?.frequency_data);
                        const frequencyDataCount = frequencyData?.length;
                        return (
                          <React.Fragment>
                            <Box padding={"400"}>
                              <BlockStack gap={"100"}>
                                <Text variant="bodyMd" as="span" fontWeight="medium" key={index}>
                                  {plan?.name}
                                </Text>
                                <Text as="span" variant="bodyMd" tone="subdued">
                                  {`${frequencyDataCount} delivery ${
                                    frequencyDataCount > 1 ? "frequencies" : "frequency"
                                  }`}
                                </Text>
                              </BlockStack>
                            </Box>
                            <Divider />
                          </React.Fragment>
                        );
                      })}
                    </>
                  ) : !productSellingGroups?.length && selectedPlan ? (
                    <>
                      <Divider />
                      <Box padding={"400"} paddingBlockEnd={"0"}>
                        <BlockStack gap={"400"}>
                          <InlineStack align="space-between" blockAlign="center">
                            <Text variant="bodyMd" as="span" fontWeight="regular">
                              Linked selling plans
                            </Text>
                            <Button
                              variant="plain"
                              size="medium"
                              textAlign="center"
                              onClick={handleSellingPlanModalOpen}
                            >
                              Change selling plan
                            </Button>
                          </InlineStack>
                        </BlockStack>
                      </Box>
                      <Box padding={"400"}>
                        <BlockStack gap={"100"}>
                          <Text variant="bodyMd" as="span" fontWeight="medium">
                            {selectedPlan?.name}
                          </Text>
                          <Text as="span" variant="bodyMd" tone="subdued">
                            {`${JSON.parse(selectedPlan?.frequency_data)?.length} delivery ${
                              JSON.parse(selectedPlan?.frequency_data)?.length > 1 ? "frequencies" : "frequency"
                            }`}
                          </Text>
                        </BlockStack>
                      </Box>
                    </>
                  ) : (
                    <Box padding={"400"} paddingBlockStart={"0"}>
                      <BlockStack gap={"400"}>
                        <Text as="span" variant="bodyMd">
                          No selling plan is linked to the bundle product
                        </Text>
                        <Box>
                          <Button size="medium" textAlign="center" onClick={handleSellingPlanModalOpen}>
                            Link selling plan
                          </Button>
                        </Box>
                        {errors?.selectedPlanError ? (
                          <Banner tone="critical">
                            <Text as="span" variant="bodyMd">
                              {errors?.selectedPlanError}
                            </Text>
                          </Banner>
                        ) : (
                          ""
                        )}
                      </BlockStack>
                    </Box>
                  )}
                </Card>
                <Card padding={"0"}>
                  <Box padding={"400"}>
                    <BlockStack>
                      <Text as="h2" variant="headingMd">
                        Discounts
                      </Text>
                      <Text as="span" tone="subdued">
                        Configure discounts based on combination of variant and purchase type
                      </Text>
                    </BlockStack>
                  </Box>
                  <Divider />
                  <Box padding={"400"}>
                    <Checkbox
                      label="Apply same configuration for all the variants of bundle product"
                      checked={data?.applyConfigToAllVariants}
                      onChange={(newChecked) => handleChangeData("applyConfigToAllVariants", newChecked)}
                    />
                  </Box>
                  <Divider />
                  {data?.applyConfigToAllVariants && data?.parentProduct ? (
                    <Box padding={"400"}>
                      <BlockStack gap={"300"}>
                        <ChoiceList
                          title="Type of discount offered"
                          choices={[
                            { label: "Fixed discount", value: "Fixed discount" },
                            { label: "Percentage", value: "Percentage" },
                            { label: "Fixed price", value: "Fixed price" },
                          ]}
                          selected={data?.typeOfDiscountOffered}
                          onChange={(selected) => handleChangeData("typeOfDiscountOffered", selected)}
                        />
                        {data?.purchaseOptions?.includes("One time + subscription") ? (
                          <Checkbox
                            label="Apply same discount for all purchase options"
                            checked={data?.applyDiscountForAllOptions}
                            onChange={(newChecked) => handleChangeData("applyDiscountForAllOptions", newChecked)}
                          />
                        ) : (
                          ""
                        )}
                        {data?.purchaseOptions?.includes("Subscription") ||
                        (data?.purchaseOptions?.includes("One time + subscription") &&
                          data?.applyDiscountForAllOptions) ? (
                          <TextField
                            label="Discount value"
                            type="number"
                            prefix={
                              data?.typeOfDiscountOffered?.includes("Fixed discount") ||
                              data?.typeOfDiscountOffered?.includes("Fixed price")
                                ? (window.SHOPCURRENCY || '$')
                                : ""
                            }
                            suffix={data?.typeOfDiscountOffered?.includes("Percentage") ? "%" : ""}
                            min={0}
                            value={data?.discountValue}
                            onChange={(value) => handleChangeData("discountValue", value)}
                          />
                        ) : (
                          <>
                            <TextField
                              label="One-time"
                              type="number"
                              prefix={
                                data?.typeOfDiscountOffered?.includes("Fixed discount") ||
                                data?.typeOfDiscountOffered?.includes("Fixed price")
                                  ? (window.SHOPCURRENCY || '$')
                                  : ""
                              }
                              suffix={data?.typeOfDiscountOffered?.includes("Percentage") ? "%" : ""}
                              min={0}
                              value={data?.discountValueOneTime}
                              onChange={(value) => handleChangeData("discountValueOneTime", value)}
                              error={errors?.discountError}
                            />
                            <TextField
                              label="Subscription"
                              type="number"
                              prefix={
                                data?.typeOfDiscountOffered?.includes("Fixed discount") ||
                                data?.typeOfDiscountOffered?.includes("Fixed price")
                                  ? (window.SHOPCURRENCY || '$')
                                  : ""
                              }
                              suffix={data?.typeOfDiscountOffered?.includes("Percentage") ? "%" : ""}
                              min={0}
                              value={data?.discountValueSubscription}
                              onChange={(value) => handleChangeData("discountValueSubscription", value)}
                            />
                          </>
                        )}
                      </BlockStack>
                    </Box>
                  ) : (
                    data?.parentProduct && (
                      <div className="flex w-full">
                        <Box
                          style={{
                            width: "200px",
                            alignSelf: "stretch",
                            borderRight: "1px solid rgb(225, 227, 229)",
                            padding: "16px",
                          }}
                        >
                          <BlockStack gap={"200"}>
                            <Text as="h6" variant="headingSm">
                              Select bundle variant
                            </Text>
                            <BlockStack gap={"200"} align="start">
                              {data?.parentProduct?.variants?.length > 1 ? (
                                data?.parentProduct?.variants?.map((variant, index) => (
                                  <Link
                                    key={index}
                                    removeUnderline={
                                      Number(variant?.shopify_variant_id) == Number(variantId) ? false : true
                                    }
                                    onClick={() => handleSelectProductVariant(variant)}
                                  >
                                    {variant?.variant_title}
                                  </Link>
                                ))
                              ) : (
                                <Link
                                  removeUnderline={
                                    Number(data?.parentProduct?.variants[0]?.shopify_variant_id) == Number(variantId)
                                      ? false
                                      : true
                                  }
                                  onClick={() => handleSelectProductVariant(data?.parentProduct?.variants[0])}
                                >
                                  {data?.parentProduct?.product_title}
                                </Link>
                              )}
                            </BlockStack>
                          </BlockStack>
                        </Box>
                        <Box
                          style={{
                            maxWidth: "calc(100% - 200px)",
                            flexGrow: "1",
                            alignSelf: "stretch",
                            border: "0",
                            padding: "16px",
                          }}
                        >
                          {data?.parentProduct?.variants?.map((variant, index) => {
                            return (
                              Number(variant?.shopify_variant_id) == Number(variantId) && (
                                <BlockStack gap={"200"} key={index}>
                                  <Text as="h6" variant="headingSm">
                                    <Text as="span" fontWeight="regular" variant="bodyMd">
                                      Selected variant:
                                    </Text>{" "}
                                    {data?.parentProduct?.variants?.length > 1
                                      ? variant?.variant_title
                                      : data?.parentProduct?.product_title}
                                  </Text>
                                  <BlockStack gap={"300"}>
                                    <ChoiceList
                                      title="Type of discount offered"
                                      choices={[
                                        { label: "Fixed discount", value: "Fixed discount" },
                                        { label: "Percentage", value: "Percentage" },
                                        { label: "Fixed price", value: "Fixed price" },
                                      ]}
                                      selected={variant?.type_of_discount_offered}
                                      onChange={(selected) =>
                                        handleChangeVariantData(
                                          variant?.shopify_variant_id,
                                          "type_of_discount_offered",
                                          selected,
                                        )
                                      }
                                    />
                                    {data?.purchaseOptions?.includes("One time + subscription") ? (
                                      <Checkbox
                                        label="Apply same discount for all purchase options"
                                        checked={variant?.apply_discount_for_all_options}
                                        onChange={(newChecked) =>
                                          handleChangeVariantData(
                                            variant?.shopify_variant_id,
                                            "apply_discount_for_all_options",
                                            newChecked,
                                          )
                                        }
                                      />
                                    ) : (
                                      ""
                                    )}
                                    {data?.purchaseOptions?.includes("Subscription") ||
                                    (data?.purchaseOptions?.includes("One time + subscription") &&
                                      variant?.apply_discount_for_all_options) ? (
                                      <TextField
                                        label="Discount value"
                                        type="number"
                                        prefix={
                                          data?.typeOfDiscountOffered?.includes("Fixed discount") ||
                                          data?.typeOfDiscountOffered?.includes("Fixed price")
                                            ? (window.SHOPCURRENCY || '$')
                                            : ""
                                        }
                                        suffix={data?.typeOfDiscountOffered?.includes("Percentage") ? "%" : ""}
                                        min={0}
                                        value={variant?.discount_value}
                                        onChange={(value) =>
                                          handleChangeVariantData(variant?.shopify_variant_id, "discount_value", value)
                                        }
                                      />
                                    ) : (
                                      <>
                                        <TextField
                                          label="One-time"
                                          type="number"
                                          prefix={
                                            variant?.type_of_discount_offered?.includes("Fixed discount") ||
                                            variant?.type_of_discount_offered?.includes("Fixed price")
                                              ? (window.SHOPCURRENCY || '$')
                                              : ""
                                          }
                                          suffix={variant?.type_of_discount_offered?.includes("Percentage") ? "%" : ""}
                                          min={0}
                                          value={variant?.discount_value_one_time}
                                          onChange={(value) =>
                                            handleChangeVariantData(
                                              variant?.shopify_variant_id,
                                              "discount_value_one_time",
                                              value,
                                            )
                                          }
                                          error={errors?.[`discountError_${variant?.shopify_variant_id}`]}
                                        />
                                        <TextField
                                          label="Subscription"
                                          type="number"
                                          prefix={
                                            variant?.type_of_discount_offered?.includes("Fixed discount") ||
                                            variant?.type_of_discount_offered?.includes("Fixed price")
                                              ? (window.SHOPCURRENCY || '$')
                                              : ""
                                          }
                                          suffix={variant?.type_of_discount_offered?.includes("Percentage") ? "%" : ""}
                                          min={0}
                                          value={variant?.discount_value_subscription}
                                          onChange={(value) =>
                                            handleChangeVariantData(
                                              variant?.shopify_variant_id,
                                              "discount_value_subscription",
                                              value,
                                            )
                                          }
                                        />
                                      </>
                                    )}
                                  </BlockStack>
                                </BlockStack>
                              )
                            );
                          })}
                        </Box>
                      </div>
                    )
                  )}
                </Card>
                <Card padding={"0"}>
                  <Box padding={"400"}>
                    <BlockStack>
                      <Text as="h2" variant="headingMd">
                        Products
                      </Text>
                      <Text as="span" tone="subdued">
                        Declare the actual product variants and quantities to be sold as part of the bundle
                      </Text>
                      {errors?.parentProductError ? (
                        <Box paddingBlockStart={"200"}>
                          <Banner tone="critical">
                            <Text as="span" variant="bodyMd">
                              {errors?.parentProductError}
                            </Text>
                          </Banner>
                        </Box>
                      ) : (
                        ""
                      )}
                    </BlockStack>
                  </Box>
                  {data?.parentProduct ? (
                    <>
                      <Divider />
                      <div className="flex w-full">
                        <Box
                          style={{
                            width: "200px",
                            alignSelf: "stretch",
                            borderRight: "1px solid rgb(225, 227, 229)",
                            padding: "16px",
                          }}
                        >
                          <BlockStack gap={"200"}>
                            <Text as="h6" variant="headingSm">
                              Select bundle variant
                            </Text>
                            <BlockStack gap={"200"} align="start">
                              {data?.parentProduct?.variants?.length > 1 ? (
                                data?.parentProduct?.variants?.map((variant, index) => (
                                  <Link
                                    key={index}
                                    removeUnderline={
                                      Number(variant?.shopify_variant_id) == Number(variantId) ? false : true
                                    }
                                    onClick={() => handleSelectProductVariant(variant)}
                                  >
                                    {variant?.variant_title}
                                  </Link>
                                ))
                              ) : (
                                <Link
                                  removeUnderline={
                                    Number(data?.parentProduct?.variants[0]?.shopify_variant_id) == Number(variantId)
                                      ? false
                                      : true
                                  }
                                  onClick={() => handleSelectProductVariant(data?.parentProduct?.variants[0])}
                                >
                                  {data?.parentProduct?.product_title}
                                </Link>
                              )}
                            </BlockStack>
                          </BlockStack>
                        </Box>
                        <Box
                          style={{
                            maxWidth: "calc(100% - 200px)",
                            flexGrow: "1",
                            alignSelf: "stretch",
                            border: "0",
                            padding: "16px",
                          }}
                        >
                          {data?.parentProduct?.variants?.map((variant, index) => {
                            const oneTimeTotal = calculateOneTimePrice(data, variant, variantId);
                            const subscriptionTotal = calculateSubscriptionPrice(
                              data,
                              selectedPlan,
                              productSellingGroups,
                              variant,
                              variantId,
                            );
                            variant.one_time_price = oneTimeTotal?.toFixed(2);
                            variant.price = subscriptionTotal?.toFixed(2);

                            return (
                              Number(variant?.shopify_variant_id) == Number(variantId) && (
                                <BlockStack gap={"200"} key={index}>
                                  <Text as="h6" variant="headingSm">
                                    <Text as="span" fontWeight="regular" variant="bodyMd">
                                      Selected variant:
                                    </Text>{" "}
                                    {data?.parentProduct?.variants?.length > 1
                                      ? variant?.variant_title
                                      : data?.parentProduct?.product_title}
                                  </Text>
                                  <BlockStack gap={"400"}>
                                    {variant?.items && variant?.items?.length ? (
                                      <IndexTable
                                        resourceName={{
                                          singular: "item",
                                          plural: "items",
                                        }}
                                        itemCount={variant?.items.length}
                                        selectable={false}
                                        headings={[
                                          { title: "Variant title" },
                                          { title: "Quantity" },
                                          { title: "Price" },
                                          { title: "Action" },
                                        ]}
                                      >
                                        {variant?.items?.map((item, index) => {
                                          return (
                                            <IndexTable.Row id={index} key={index} position={index}>
                                              <IndexTable.Cell>
                                                <div className="max-w-[300px] whitespace-break-spaces">
                                                  <Text variant="bodyMd" fontWeight="bold" as="span">
                                                    {item?.title}
                                                  </Text>
                                                </div>
                                              </IndexTable.Cell>
                                              <IndexTable.Cell>
                                                <Box padding={"200"}>
                                                  <TextField
                                                    label="Quantity"
                                                    labelHidden
                                                    type="number"
                                                    value={item?.quantity}
                                                    onChange={(value) =>
                                                      handleQuantityChange(
                                                        variant.shopify_variant_id,
                                                        item.shopify_variant_id,
                                                        value,
                                                      )
                                                    }
                                                  />
                                                </Box>
                                              </IndexTable.Cell>
                                              <IndexTable.Cell>{window.SHOPCURRENCY || '$'}{item?.price?.toFixed(2)}</IndexTable.Cell>
                                              <IndexTable.Cell>
                                                <Button
                                                  size="medium"
                                                  textAlign="center"
                                                  icon={DeleteMajor}
                                                  onClick={() =>
                                                    handleDeleteItemVariant(variant.shopify_variant_id, item)
                                                  }
                                                />
                                              </IndexTable.Cell>
                                            </IndexTable.Row>
                                          );
                                        })}
                                      </IndexTable>
                                    ) : (
                                      ""
                                    )}
                                    <Box>
                                      <Button
                                        size="medium"
                                        textAlign="center"
                                        onClick={handleProductsVariantsModalOpen}
                                      >
                                        Add items
                                      </Button>
                                    </Box>
                                    {errors?.bundleVariantsError ? (
                                      <Banner tone="critical">
                                        <Text as="span" variant="bodyMd">
                                          {errors?.bundleVariantsError}
                                        </Text>
                                      </Banner>
                                    ) : (
                                      ""
                                    )}
                                    <Divider />
                                    <BlockStack gap={"100"}>
                                      <Text as="span" variant="bodyMd">
                                        Total ({variant?.items?.length || 0} item)
                                      </Text>
                                      <Text as="span" variant="bodyMd" fontWeight="medium">
                                        Bundle pricing
                                      </Text>
                                      {data?.purchaseOptions?.includes("One time + subscription") ? (
                                        <InlineStack align="space-between" wrap={false} blockAlign="center">
                                          <Text as="span" variant="bodyMd">
                                            One-time
                                          </Text>
                                          <Text as="span" variant="bodyMd">
                                            {window.SHOPCURRENCY || '$'}{oneTimeTotal?.toFixed(2)}
                                          </Text>
                                        </InlineStack>
                                      ) : (
                                        ""
                                      )}
                                      <InlineStack align="space-between" wrap={false} blockAlign="center">
                                        <Text as="span" variant="bodyMd">
                                          Subscription{" "}
                                          <Text as="span" variant="bodyMd" tone="subdued">
                                            (for all selling plans)
                                          </Text>
                                        </Text>
                                        <Text as="span" variant="bodyMd">
                                          {window.SHOPCURRENCY || '$'}{subscriptionTotal?.toFixed(2)}
                                        </Text>
                                      </InlineStack>
                                    </BlockStack>
                                  </BlockStack>
                                </BlockStack>
                              )
                            );
                          })}
                        </Box>
                      </div>
                    </>
                  ) : (
                    ""
                  )}
                </Card>
              </BlockStack>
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
