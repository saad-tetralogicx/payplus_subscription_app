import React, { useCallback, useContext, useEffect, useState } from "react";
import BreadCrumbs from "../../../../components/BreadCrumbs";
import {
  Banner,
  BlockStack,
  Box,
  Button,
  ButtonGroup,
  Card,
  Checkbox,
  ChoiceList,
  Collapsible,
  ColorPicker,
  Divider,
  DropZone,
  FormLayout,
  Icon,
  InlineGrid,
  InlineStack,
  Label,
  Layout,
  Link,
  List,
  Grid,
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
  Tabs,
  Text,
  TextField,
  Thumbnail,
  Toast,
} from "@shopify/polaris";
import { useLocation, useNavigate } from "react-router-dom";
import { useAppBridge } from "@shopify/app-bridge-react";
import { AppContext } from "../../../../components";
import { CircleAlertMajor, DeleteMajor, DragHandleMinor, PlusMinor } from "@shopify/polaris-icons";
import ClassicEditor from "@ckeditor/ckeditor5-build-classic";
import { CKEditor } from "@ckeditor/ckeditor5-react";
import { getSessionToken } from "@shopify/app-bridge-utils";
import axios from "axios";
import { DragDropContext, Draggable, Droppable } from "react-beautiful-dnd";
import tinycolor from "tinycolor2";

function generateSlug(text) {
  return text
    .toLowerCase() // Convert to lowercase
    .trim() // Remove leading/trailing spaces
    .replace(/[^a-z0-9\s]/g, "") // Remove special characters
    .replace(/\s+/g, "-"); // Replace spaces with hyphens
}

function SkeletonLoading() {
  return (
    <SkeletonPage>
      <Layout>
        <Layout.Section>
          <BlockStack gap={"400"}>
            <Card>
              <InlineGrid columns="1fr 1fr" gap={"400"}>
                <SkeletonDisplayText maxWidth="100%" />
                <SkeletonDisplayText maxWidth="100%" />
              </InlineGrid>
            </Card>
            <Card>
              <BlockStack gap={"300"}>
                <SkeletonDisplayText />
                <FormLayout>
                  <FormLayout.Group condensed>
                    <SkeletonDisplayText maxWidth="100%" />
                    <SkeletonDisplayText maxWidth="100%" />
                  </FormLayout.Group>
                  <SkeletonBodyText lines={6} />
                  <BlockStack gap={"200"}>
                    <SkeletonDisplayText />
                    <SkeletonBodyText lines={6} />
                  </BlockStack>
                  <BlockStack gap={"200"}>
                    <SkeletonDisplayText />
                    <SkeletonBodyText lines={6} />
                  </BlockStack>
                </FormLayout>
              </BlockStack>
            </Card>
          </BlockStack>
        </Layout.Section>
      </Layout>
    </SkeletonPage>
  );
}

export default function EditBuildBundle() {
  const navigate = useNavigate();
  const location = useLocation();
  const detailsBundleId = location?.pathname?.split("/").pop();
  const appBridge = useAppBridge();
  const { apiUrl, shop, appUrl, selectedApp, setSelectedApp } = useContext(AppContext);
  const [loading, setLoading] = useState(true);
  const [btnLoading, setBtnLoading] = useState(false);
  const [toggleLoadData, setToggleLoadData] = useState(true);
  const [errorToast, setErrorToast] = useState(false);
  const [successToast, setSuccessToast] = useState(false);
  const [toastMsg, setToastMsg] = useState("");
  const [status, setStatus] = useState(false);
  const [selected, setSelected] = useState(0);
  const [data, setData] = useState({
    name: "",
    internalName: "",
    description: "",
    footer: "",
    purchaseOptions: ["Subscription"],
    optionSelectedByDefault: "SUBSCRIPTION",
    displayOptions: ["Product cards"],
    bundleSizeOption: ["Fixed"],
    bundles: [
      {
        id: Date.now().toString(),
        size: "",
        size_label: "",
        set_as_default: 1,
        discount_value: "0",
        applicable_for_one_time_purchase: false,
        combine_with_shopify_discount: true,
        product_discount: true,
        order_discount: true,
        shipping_discount: true,
        same_limit_for_all_categories: false, // if true the use this max_qty_allowed other wise go to categories array and use it  max_qty_allowed
        max_qty_allowed: "0",
        category_lists: [],
      },
    ],
    bundleSizeRangeMinItem: "2",
    bundleSizeRangeMaxItem: "0",
    createCategories: ["no_categories"],
    categories: [],
    limitSameProductCount: ["no_limit"],
    sameLimitOnAllBoxSizes: true,
    sameLimitForAllCategories: false,
    maxQtyAllowed: "0",
    discounts: ["Fixed discount"],
    applyDiscountOnEachItem: false,
    discountEligibility: ["Based on item count"],
    rangeDiscountRates: [
      {
        id: Date.now().toString(),
        min: 3,
        discount_value: 20,
        applicable_for_one_time_purchase: false,
        combine_with_shopify_discount: false,
        product_discount: true,
        order_discount: true,
        shipping_discount: true,
      },
    ],
    addToCartRedirection: ["cart"],
    redirectionUrl: "",
  });

  const customizedataInitialList = {
    selectBundleSizeText: "Select bundle",
    selectFrequencyText: "Select frequency",
    oneTimePurchaseButtonText: "One time",
    selectProductsText: "Select your items",
    pageBackground: "ffffff",
    heading: "4a4a4a",
    text: "4a4a4a",
    buttonBorderRadius: "24",
    bundleTitle: "4a4a4a",
    bundleImageWidth: "450",
    bundleImageHeight: "1000",
    selectedButtonBackgroud: "4a4a4a",
    selectedButtonText: "ffffff",
    outlineButton: "4a4a4a",
    productCardBackground: "ffffff",
    productCardBorder: "ffffff",
    productCardBorderRadius: "4",
    productCardTitle: "4a4a4a",
    productCardDiscountedPrice: "7796a8",
    productCardPrice: "4a4a4a",
    productCardAddButtonBackground: "000000",
    productCardAddButtonText: "ffffff",
    productCardAddButtonBorder: "000000",
    productCardInputButtonBackground: "000000",
    productCardInputButtonText: "ffffff",
    productCardInputBackground: "ffffff",
    productCardInputText: "000000",
    productCardInputBorder: "000000",
    productCardImageHeight: "250",

    footerBackground: "eae7e0",
    progressBarBackground: "ffffff",
    progressBarFillColor: "757a4e",
    selectedProductCardBackground: "ffffff",
    selectedProductCardBorder: "ffffff",
    selectedProductCardBorderRadius: "4",
    showMoreLessText: "000000",
    addToCartButtonBackground: "000000",
    addToCartButtonText: "ffffff",
  };
  const [customizedata, setCustomizeData] = useState(customizedataInitialList);

  const [colorPicker, setColorPicker] = useState({
    alpha: 1,
    hue: 120,
    brightness: 1,
    saturation: 1,
  });

  const [popoverState, setPopoverState] = useState({});
  const [errors, setErrors] = useState({});

  const [bundleId, setBundleId] = useState(null);

  const [file, setFile] = useState();
  const [rejectedFile, setRejectedFile] = useState(null);
  const hasFileError = rejectedFile;
  const [sellingGroups, setSellingGroups] = useState([]);
  const [modalLoading, setModalLoading] = useState(false);
  const [sellingPlanModal, setSellingPlanModal] = useState(false);
  const [toggleLoadSellingPlans, setToggleLoadSellingPlans] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [selectedPlanProducts, setSelectedPlanProducts] = useState([]);

  const [openCategories, setOpenCategories] = useState({});
  const [rejectedCategoryFile, setRejectedCategoryFile] = useState(null);
  const hasCategoryError = rejectedCategoryFile;
  const [selectProductsModal, setSelectProductsModal] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedCategoryProductsIDs, setSelectedCategoryProductsIDs] = useState([]);

  const [viewProductsModal, setViewProductsModal] = useState(false);
  const [viewCategoryProducts, setViewCategoryProducts] = useState([]);

  const toggleErrorMsgActive = useCallback(() => setErrorToast((errorToast) => !errorToast), []);
  const toggleSuccessMsgActive = useCallback(() => setSuccessToast((successToast) => !successToast), []);

  const toastErrorMsg = errorToast ? <Toast content={toastMsg} error onDismiss={toggleErrorMsgActive} /> : null;

  const toastSuccessMsg = successToast ? <Toast content={toastMsg} onDismiss={toggleSuccessMsgActive} /> : null;

  const tabs = [
    {
      id: "create-fitted-2",
      content: "Create",
      panelID: "create-content-2",
    },
    {
      id: "customize-fitted-2",
      content: "Customize",
      panelID: "customize-Ccontent-2",
    },
  ];

  const fieldsGeneral = [
    { label: "Page background", key: "pageBackground" },
    { label: "Heading", key: "heading" },
    { label: "Text", key: "text" },
  ];

  const fieldsTitleAndImage = [{ label: "Bundle title", key: "bundleTitle" }];

  const fieldsSizeAndFrequencySelector = [
    { label: "Selected button backgroud", key: "selectedButtonBackgroud" },
    { label: "Selected button text", key: "selectedButtonText" },
    { label: "Outline button", key: "outlineButton" },
  ];

  const fieldsProductCard = [
    { label: "Card background", key: "productCardBackground" },
    { label: "Card border", key: "productCardBorder" },
    { label: "Title", key: "productCardTitle" },
    { label: "Discounted price", key: "productCardDiscountedPrice" },
    { label: "Price", key: "productCardPrice" },
    { label: "Add button background", key: "productCardAddButtonBackground" },
    { label: "Add button text", key: "productCardAddButtonText" },
    { label: "Add button border", key: "productCardAddButtonBorder" },
    { label: "Increase and decease button background", key: "productCardInputButtonBackground" },
    { label: "Increase and decease button text", key: "productCardInputButtonText" },
    { label: "Input background", key: "productCardInputBackground" },
    { label: "Input text", key: "productCardInputText" },
    { label: "Input border", key: "productCardInputBorder" },
  ];

  const fieldsFooter = [
    { label: "Footer background", key: "footerBackground" },
    { label: "Progress bar background", key: "progressBarBackground" },
    { label: "Progress bar fill color", key: "progressBarFillColor" },
    { label: "Selected product card background", key: "selectedProductCardBackground" },
    { label: "Selected product card border", key: "selectedProductCardBorder" },
    { label: "Show more less text", key: "showMoreLessText" },
    { label: "Add to cart button background", key: "addToCartButtonBackground" },
    { label: "Add to cart button text", key: "addToCartButtonText" },
  ];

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
      setFile(bundle?.bundle_image || "");
      setSelectedPlan(bundleData?.selectedPlan || null);

      const sellingPlanProduct = JSON.parse(bundleData?.selectedPlan?.selected_product_variant_ids);

      setSelectedPlanProducts(sellingPlanProduct || []);
      setData({
        name: bundle?.bundle_name,
        internalName: bundle?.bundle_internal_name,
        description: JSON.parse(bundle?.description) || "",
        footer: JSON.parse(bundle?.footer) || "",
        purchaseOptions: [bundle?.purchase_option || ""],
        optionSelectedByDefault: bundleData?.default_purchase_option,
        displayOptions: [bundle?.item_display_option || ""],
        bundleSizeOption: [bundle?.bundle_size_type || ""],
        bundles: bundleData?.bundle_sizes?.map((size) => ({
          id: size?.id,
          size: size?.size,
          size_label: size?.size_label,
          set_as_default: size?.set_as_default,
          discount_value: size?.discount_value,
          applicable_for_one_time_purchase: size?.applicable_for_one_time_purchase === "true",
          combine_with_shopify_discount: size?.combine_with_shopify_discount === "true",
          product_discount: size?.product_discount === "true",
          order_discount: size?.order_discount === "true",
          shipping_discount: size?.shipping_discount === "true",
          same_limit_for_all_categories: size?.same_limit_for_all_categories === "true",
          max_qty_allowed: size?.max_qty_allowed,
          category_lists: size?.category_lists,
        })) || [
          {
            id: Date.now().toString(),
            size: "",
            size_label: "",
            set_as_default: 1,
            discount_value: "0",
            applicable_for_one_time_purchase: false,
            combine_with_shopify_discount: true,
            product_discount: true,
            order_discount: true,
            shipping_discount: true,
            same_limit_for_all_categories: false, // if true the use this max_qty_allowed other wise go to categories array and use it  max_qty_allowed
            max_qty_allowed: "0",
            category_lists: [],
          },
        ],
        bundleSizeRangeMinItem: bundleData?.range_min_items,
        bundleSizeRangeMaxItem: bundleData?.range_max_items,
        createCategories: bundleData?.want_to_create_bundle_categories == 1 ? ["yes_categories"] : ["no_categories"],
        categories:
          bundleData?.categories?.map((category) => ({
            id: category?.id,
            title: category?.title,
            category_priority: category?.category_priority,
            products: category?.products || [],
            category_level_product_limit: category?.category_level_product_limit === "true",
            same_limit_for_all_bundle_sizes: category?.same_limit_for_all_bundle_sizes === "true",
            min: category?.min || "",
            max: category?.max || "",
            max_qty_allowed: category?.max_qty_allowed || "",
            bundle_lists: category?.bundle_lists || [],
            subtitle: category?.subtitle || "",
            category_image: category?.category_image,
          })) || [],
        limitSameProductCount: bundleData?.same_product_count_limit === "true" ? ["limit_quantity"] : ["no_limit"],
        sameLimitOnAllBoxSizes: bundleData?.same_limit_on_all_box_sizes === "true",
        sameLimitForAllCategories: bundleData?.same_limit_for_all_categories === "true",
        maxQtyAllowed: bundleData?.max_qty_allowed,
        discounts: [bundleData?.discount_type],
        applyDiscountOnEachItem: bundleData?.apply_discount_on_each_item === "true",
        discountEligibility: [bundleData?.discount_eligibility],
        rangeDiscountRates: bundleData?.range_discount_rates.map((range) => ({
          id: range?.id,
          min: range?.min,
          discount_value: range?.discount_value,
          applicable_for_one_time_purchase: range?.applicable_for_one_time_purchase === "true",
          combine_with_shopify_discount: range?.combine_with_shopify_discount === "true",
          product_discount: range?.product_discount === "true",
          order_discount: range?.order_discount === "true",
          shipping_discount: range?.shipping_discount === "true",
        })) || [
          {
            id: Date.now().toString(),
            min: 3,
            discount_value: 20,
            applicable_for_one_time_purchase: false,
            combine_with_shopify_discount: false,
            product_discount: true,
            order_discount: true,
            shipping_discount: true,
          },
        ],
        addToCartRedirection: [bundle?.cart_redirection || ""],
        redirectionUrl: bundle?.redirection_url || "",
      });
      setCustomizeData(bundleData?.customizedata || customizedataInitialList);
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

  const handleTabChange = useCallback((selectedTabIndex) => setSelected(selectedTabIndex), []);

  const handleChangeData = (fieldName, value) => {
    setData((prevFieldObject) => ({
      ...prevFieldObject,
      [fieldName]: value,
    }));
    setErrors((prevState) => ({
      ...prevState,
      [`${fieldName}Error`]: false,
    }));
  };

  const handleDropZoneDrop = useCallback((_dropFiles, acceptedFiles, rejectedFile) => {
    const file = acceptedFiles[0];
    setFile(file);
    setRejectedFile(rejectedFile[0]);
    setErrors((prevState) => ({
      ...prevState,
      ["fileError"]: false,
    }));
  }, []);

  const fileUpload = !file && <DropZone.FileUpload actionTitle="Add image" actionHint="Accepts .jpeg, and .png" />;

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

  const handleAddSize = () => {
    setData((prevData) => {
      const newBundle = {
        id: Date.now().toString(),
        size: "",
        size_label: "",
        set_as_default: 0,
        discount_value: "0",
        applicable_for_one_time_purchase: false,
        combine_with_shopify_discount: true,
        product_discount: true,
        order_discount: true,
        shipping_discount: true,
        same_limit_for_all_categories: false,
        max_qty_allowed: false,
        category_lists:
          prevData.categories.map((category) => ({
            id: category.id,
            title: category.title || "",
            max_qty_allowed: category.max_qty_allowed || "0",
          })) || [],
      };

      const updatedCategories = prevData?.categories?.map((category) => ({
        ...category,
        bundle_lists: [
          ...(category.bundle_lists || []),
          {
            id: newBundle.id,
            name: newBundle.size_label || "",
            size: newBundle.size || "",
            min: "0",
            max: "0",
          },
        ],
      }));

      return {
        ...prevData,
        bundles: [...prevData.bundles, newBundle],
        categories: updatedCategories,
      };
    });
  };

  const handleBundleChange = (id, field, value) => {
    setData((prevData) => {
      // Update bundles
      let updatedBundles = prevData?.bundles?.map((bundle) => {
        if (Number(bundle.id) === Number(id)) {
          // If updating `set_as_default`, ensure only this bundle is set as default
          if (field === "set_as_default" && value === 1) {
            return { ...bundle, [field]: value };
          }
          return { ...bundle, [field]: value };
        }

        // Reset `set_as_default` for other bundles if the current one is set as default
        if (field === "set_as_default" && value === 1) {
          return { ...bundle, set_as_default: 0 };
        }

        return bundle;
      });

      // Ensure at least one bundle is set as default
      const hasDefault = updatedBundles.some((bundle) => bundle.set_as_default === 1);
      if (!hasDefault && updatedBundles.length > 0) {
        updatedBundles = updatedBundles.map((bundle, index) =>
          index === 0 ? { ...bundle, set_as_default: 1 } : bundle,
        );
      }

      // Find the specific bundle that was changed
      const changedBundle = updatedBundles.find((bundle) => Number(bundle.id) === Number(id));

      // Update corresponding bundle_lists in categories
      const updatedCategories = prevData.categories.map((category) => {
        const updatedBundleLists = category.bundle_lists.map((bundleList) =>
          Number(bundleList.id) === Number(id)
            ? {
                ...bundleList,
                name: changedBundle.size_label || "",
                size: changedBundle.size || "",
              }
            : bundleList,
        );

        return {
          ...category,
          bundle_lists: updatedBundleLists,
        };
      });

      return { ...prevData, bundles: updatedBundles, categories: updatedCategories };
    });

    // Remove errors related to the specific bundle and field
    setErrors((prevErrors) => {
      const updatedErrors = { ...prevErrors };

      if (updatedErrors.bundleErrors?.[id]) {
        const bundleErrors = { ...updatedErrors.bundleErrors[id] };

        // Remove specific field error
        delete bundleErrors[field];

        // If no errors remain for this bundle, delete the bundleErrors entry
        if (Object.keys(bundleErrors).length === 0) {
          delete updatedErrors.bundleErrors[id];
        } else {
          updatedErrors.bundleErrors[id] = bundleErrors;
        }
      }

      return updatedErrors;
    });
  };

  const handleDeleteBundle = (id) => {
    setData((prevData) => {
      // Remove bundle from bundles
      const updatedBundles = prevData.bundles.filter((bundle) => Number(bundle.id) !== Number(id));

      // Remove corresponding bundle_lists from categories
      const updatedCategories = prevData.categories.map((category) => ({
        ...category,
        bundle_lists: category.bundle_lists.filter((bundleList) => Number(bundleList.id) !== Number(id)),
      }));

      return { ...prevData, bundles: updatedBundles, categories: updatedCategories };
    });
  };

  const handleAddCategory = () => {
    setData((prevData) => {
      const newCategory = {
        id: Date.now().toString(),
        title: "",
        subtitle: "",
        category_image: null,
        category_priority: 1,
        products: [],
        category_level_product_limit: true,
        same_limit_for_all_bundle_sizes: true,
        min: "0",
        max: "0",
        max_qty_allowed: 0,
        // Automatically add existing bundles to bundle_lists
        bundle_lists:
          prevData.bundles.map((bundle) => ({
            id: bundle.id,
            name: bundle.size_label || "",
            size: bundle.size || "",
            min: "0",
            max: "0",
          })) || [],
      };

      const updatedBundles = prevData?.bundles?.map((bundle) => ({
        ...bundle,
        category_lists: [
          ...(bundle?.category_lists || []), // Ensure this works even if undefined
          {
            id: newCategory.id,
            title: newCategory.title || "",
            max_qty_allowed: "0",
          },
        ],
      }));

      return {
        ...prevData,
        categories: [...prevData.categories, newCategory],
        bundles: updatedBundles,
      };
    });

    setBundleId(data?.bundles[0]?.id);
  };

  const handleOnDragEnd = (result) => {
    const { source, destination } = result;
    if (!destination) return;
    const reorderedCategories = Array.from(data.categories);
    const [reorderedItem] = reorderedCategories.splice(source.index, 1);
    reorderedCategories.splice(destination.index, 0, reorderedItem);
    setData((prevData) => ({
      ...prevData,
      categories: reorderedCategories,
    }));
  };

  const toggleCollapsible = (categoryId) => {
    setOpenCategories((prev) => ({
      ...prev,
      [categoryId]: !prev[categoryId],
    }));
  };

  const handleCategoryChange = (id, field, value) => {
    setData((prevData) => {
      const updatedCategories = prevData?.categories?.map((category) =>
        Number(category.id) === Number(id) ? { ...category, [field]: value } : category,
      );

      const changedCategory = updatedCategories.find((category) => Number(category.id) === Number(id));

      const updatedBundles = prevData.bundles.map((bundle) => {
        const updatedCategorLists = bundle.category_lists.map((categoryList) =>
          Number(categoryList.id) === Number(id)
            ? {
                ...categoryList,
                title: changedCategory.title || "",
              }
            : categoryList,
        );

        return {
          ...bundle,
          category_lists: updatedCategorLists,
        };
      });

      return { ...prevData, categories: updatedCategories, bundles: updatedBundles };
    });
  };

  const handleDropCategoryImage = (id, acceptedFiles) => {
    const updatedCategories = data.categories.map((category) =>
      Number(category.id) === Number(id) ? { ...category, category_image: acceptedFiles[0] } : category,
    );
    setData({ ...data, categories: updatedCategories });
  };

  const handleDeleteCategory = (categoryId) => {
    setData((prevData) => {
      const updatedCategories = prevData.categories?.filter((category) => Number(category.id) !== Number(categoryId));

      const updatedBundles = prevData?.bundles?.map((bundle) => ({
        ...bundle,
        category_lists: bundle.category_lists.filter((categorList) => Number(categorList.id) !== Number(categoryId)),
      }));

      return { ...prevData, categories: updatedCategories, bundles: updatedBundles };
    });
  };

  const handleMapProductModal = (categoryId) => {
    if (!selectedPlan) {
      setErrorToast(true);
      setToastMsg("Assign selling plan before mapping product");
    } else {
      const category = data?.categories?.find((cat) => cat.id === categoryId);
      setSelectedCategory(category);
      setSelectedCategoryProductsIDs(category?.products || []);
      setSelectProductsModal(true);
    }
  };

  const handleCategoryProductSelect = (product) => {
    setSelectedCategoryProductsIDs((prev) => {
      const isSelected = prev.find((p) => p.shopify_product_id === product.shopify_product_id);

      return isSelected
        ? prev.filter((p) => p.shopify_product_id !== product.shopify_product_id) // Deselect product
        : [...prev, product]; // Add product object
    });
  };

  const handleSaveProductsToCategory = () => {
    const updatedCategories = data?.categories.map((category) =>
      category.id === selectedCategory?.id
        ? { ...category, products: selectedCategoryProductsIDs } // Save full product objects
        : category,
    );

    // Update categories in data
    setData({ ...data, categories: updatedCategories });

    setSelectProductsModal(false);
  };

  const handleViewProducts = (categoryId) => {
    const category = data?.categories.find((cat) => cat.id === categoryId);
    setViewCategoryProducts(category?.products || []);
    setViewProductsModal(true);
  };

  const handleBundleLimitChange = (categoryId, bundleId, key, value) => {
    setData((prevData) => {
      const updatedCategories = prevData?.categories.map((category) => {
        if (Number(category.id) === Number(categoryId)) {
          const updatedBundles = category?.bundle_lists.map((bundle) => {
            if (Number(bundle.id) === Number(bundleId)) {
              return { ...bundle, [key]: value };
            }
            return bundle;
          });
          return { ...category, bundle_lists: updatedBundles };
        }
        return category;
      });
      return { ...prevData, categories: updatedCategories };
    });
  };

  const handleCategoryLimitChange = (bundleId, categoryId, key, value) => {
    setData((prevData) => {
      const updatedBundles = prevData?.bundles.map((bundle) => {
        if (Number(bundle.id) === Number(bundleId)) {
          const updatedCategories = bundle?.category_lists.map((category) => {
            if (Number(category.id) === Number(categoryId)) {
              return { ...category, [key]: value };
            }
            return category;
          });
          return { ...bundle, category_lists: updatedCategories };
        }
        return bundle;
      });
      return { ...prevData, bundles: updatedBundles };
    });
  };

  const renderChildren = useCallback(
    (isSelected) =>
      isSelected && (
        <Checkbox
          label="Apply discount on each eligible item in an order."
          checked={data?.applyDiscountOnEachItem}
          onChange={(newChecked) => handleChangeData("applyDiscountOnEachItem", newChecked)}
        />
      ),
    [handleChangeData, data?.discounts],
  );

  const handleAddRate = () => {
    setData((prevData) => {
      const newRate = {
        id: Date.now(),
        min: 0,
        discount_value: 0,
        combine_with_shopify_discount: false,
        product_discount: false,
        order_discount: false,
        shipping_discount: false,
        applicable_for_one_time_purchase: false,
      };

      return {
        ...prevData,
        rangeDiscountRates: [...prevData.rangeDiscountRates, newRate],
      };
    });
  };

  const handleRateChange = (rateId, field, value) => {
    setData((prevData) => {
      const updatedRates = prevData?.rangeDiscountRates?.map((rate) =>
        Number(rate.id) === Number(rateId) ? { ...rate, [field]: value } : rate,
      );

      return {
        ...prevData,
        rangeDiscountRates: updatedRates,
      };
    });

    // Remove the error for the specific rate if it exists
    setErrors((prevErrors) => {
      if (prevErrors?.ratesErrors?.[rateId]) {
        const updatedRatesErrors = { ...prevErrors.ratesErrors };
        delete updatedRatesErrors[rateId];

        return {
          ...prevErrors,
          ratesErrors: Object.keys(updatedRatesErrors).length ? updatedRatesErrors : undefined,
        };
      }

      return prevErrors;
    });
  };

  const handleDeleteRate = (rateId) => {
    setData((prevData) => {
      const updatedRates = prevData.rangeDiscountRates.filter((rate) => Number(rate.id) !== Number(rateId));

      return {
        ...prevData,
        rangeDiscountRates: updatedRates,
      };
    });
  };

  const handleChangeValue = useCallback((field, value) => {
    const hsbColor = tinycolor(`#${value}`).toHsv();
    const formattedHSB = {
      hue: hsbColor.h,
      saturation: hsbColor.s,
      brightness: hsbColor.v,
      alpha: hsbColor.a,
    };
    setCustomizeData((prevState) => ({
      ...prevState,
      [field]: value,
    }));
    setColorPicker(formattedHSB);
  }, []);

  const togglePopover = (field) => () => {
    setPopoverState((prevState) => ({
      ...prevState,
      [field]: !prevState[field],
    }));
  };

  const colorPickerFunc = (newColor, field) => {
    setColorPicker(newColor);

    const rgbaColor = tinycolor({
      h: newColor.hue,
      s: newColor.saturation,
      v: newColor.brightness,
      a: newColor.alpha,
    }).toRgb();
    const hexColor = tinycolor(rgbaColor).toHex8();
    setCustomizeData((prevState) => ({
      ...prevState,
      [field]: hexColor,
    }));
  };

  const validateFields = () => {
    let valid = true;
    let errors = {};

    if (data?.name.trim() === "") {
      errors.nameError = "Box Label can't be blank.";
      valid = false;
    }

    if (data.internalName.trim() === "") {
      errors.internalNameError = "Box internal name can't be blank.";
      valid = false;
    }

    if (!file) {
      errors.fileError = "Please upload an image for bundle.";
      valid = false;
    }

    if (!selectedPlan) {
      errors.selectedPlanError = "Select a selling plan";
      valid = false;
    }

    if (data?.addToCartRedirection.includes("custom_url") && !data?.redirectionUrl.trim() === "") {
      errors.redirectionUrlError = "Redirection URL cannot be empty";
      valid = false;
    }

    if (data.bundles && data.bundles.length > 0) {
      const bundleErrors = {};
      const sizes = new Set();
      const labels = new Set();

      data.bundles.forEach((bundle) => {
        const { id, size, size_label } = bundle;

        // Validate size_label (Box label)
        if (!size_label || size_label.trim() === "") {
          bundleErrors[id] = {
            ...bundleErrors[id],
            size_label: "Label cannot be empty",
          };
          valid = false;
        }

        // Validate size
        if (!size || parseInt(size) === 0) {
          bundleErrors[id] = {
            ...bundleErrors[id],
            size: "Size cannot be 0",
          };
          valid = false;
        }

        // Check for duplicate sizes
        if (size && sizes.has(size)) {
          bundleErrors[id] = {
            ...bundleErrors[id],
            size: "Size of the variants cannot be the same",
          };
          valid = false;
        } else if (size) {
          sizes.add(size);
        }

        // Check for duplicate labels
        if (size_label && labels.has(size_label)) {
          bundleErrors[id] = {
            ...bundleErrors[id],
            size_label: "Label of the variants cannot be the same",
          };
          valid = false;
        } else if (size_label) {
          labels.add(size_label);
        }
      });

      // Add bundle errors to main errors object if any exist
      if (Object.keys(bundleErrors).length > 0) {
        errors.bundleErrors = bundleErrors;
      }
    }

    // Validate categories
    if (data?.categories?.length > 0) {
      const categoryErrors = {};

      data.categories.forEach((category) => {
        if (!category.title || category.title.trim() === "") {
          categoryErrors[category?.id] = "Title cannot be empty";
          valid = false;
        }
      });

      if (Object.keys(categoryErrors).length > 0) {
        errors.categoryErrors = categoryErrors;
      }
    }

    if (data.bundleSizeOption.includes("Range") && data.rangeDiscountRates?.length > 0) {
      const ratesErrors = {};
      const minValues = new Set();
      const bundleRangeMinItem = parseInt(data.bundleSizeRangeMinItem) || 0;

      data.rangeDiscountRates.forEach((rate) => {
        const { id, min } = rate;

        const minValue = parseInt(min);

        if (!minValue || minValue === 0) {
          ratesErrors[id] = {
            ...ratesErrors[id],
            min: "Minimum items cannot be 0",
          };
          valid = false;
        }

        if (min && minValues.has(minValue)) {
          ratesErrors[id] = {
            ...ratesErrors[id],
            min: "Minimum items for discounts cannot be the same",
          };
          valid = false;
        } else if (min) {
          minValues.add(minValue);
        }

        if (minValue < bundleRangeMinItem) {
          ratesErrors[id] = {
            ...ratesErrors[id],
            min: `Minimum items for discounts cannot be less than minimum size of bundle`,
          };
          valid = false;
        }
      });

      if (Object.keys(ratesErrors).length > 0) {
        errors.ratesErrors = ratesErrors;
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
      bundle_type: "Build your bundle",
      bundle_name: data?.name,
      bundle_internal_name: data?.internalName,
      bundle_image: file,
      description: data?.description,
      footer: data?.footer,
      purchase_option: data?.purchaseOptions[0] || "",
      bundle_size_type: data?.bundleSizeOption[0] || "",
      item_display_option: data?.displayOptions[0] || "",
      selling_plan_id: selectedPlan?.id || "",
      cart_redirection: data?.addToCartRedirection[0] || "",
      redirection_url: data?.redirectionUrl || "",
      status: status ? 1 : 0,
      data: {
        selectedPlan: selectedPlan,
        purchase_option: data?.purchaseOptions[0] || "",
        default_purchase_option: data?.optionSelectedByDefault,
        bundle_size_type: data?.bundleSizeOption[0] || "",
        same_product_count_limit: data?.limitSameProductCount?.includes("no_limit") ? false : true,
        same_limit_on_all_box_sizes: data?.sameLimitOnAllBoxSizes,
        want_to_create_bundle_categories: data?.createCategories?.includes("no_categories") ? 0 : 1,
        same_limit_for_all_categories: data?.sameLimitForAllCategories,
        max_qty_allowed: data?.maxQtyAllowed || "0",
        discount_type: data?.discounts[0],
        apply_discount_on_each_item: data?.applyDiscountOnEachItem,
        discount_eligibility: data?.discountEligibility[0] || "",
        range_min_items: data?.bundleSizeRangeMinItem || "0",
        range_max_items: data?.bundleSizeRangeMaxItem || "0",
        range_discount_rates: data?.rangeDiscountRates || [],
        categories: data?.categories || [],
        bundle_sizes: data?.bundles || [],
        customizedata: customizedata,
      },
    };

    try {
      const sessionToken = await getSessionToken(appBridge);
      const response = await axios.post(`${apiUrl}subscription-bundle-update-save`, payload, {
        headers: {
          Authorization: `Bearer ${sessionToken}`,
          "Content-Type": "multipart/form-data",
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
                        {group?.internal_name}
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
                            setErrors((prevState) => ({
                              ...prevState,
                              ["selectedPlanError"]: false,
                            }));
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
        open={selectProductsModal}
        size="fullScreen"
        onClose={() => setSelectProductsModal(false)}
        title="Select products"
        primaryAction={{
          content: "Select",
          onAction: handleSaveProductsToCategory,
        }}
        secondaryActions={[
          {
            content: "Cancel",
            onAction: () => setSelectProductsModal(false),
          },
        ]}
      >
        <Scrollable shadow className="max-h-[300px]">
          {selectedPlanProducts?.map((product, index) => {
            const isAlreadyMapped = data?.categories.some(
              (cat) =>
                cat.id !== selectedCategory?.id &&
                (cat.products || []).some((p) => p.shopify_product_id === product.shopify_product_id),
            );
            const isSelected = selectedCategoryProductsIDs.some(
              (p) => p.shopify_product_id === product.shopify_product_id,
            );
            return (
              <div
                className="flex items-center py-2 px-4 cursor-pointer border-b border-solid border-[#ebebeb] bg-[#ffffff]"
                key={index}
              >
                <div className="flex mr-3 min-w-[20px]">
                  <Checkbox
                    labelHidden
                    checked={isSelected || isAlreadyMapped}
                    disabled={isAlreadyMapped}
                    onChange={() => handleCategoryProductSelect(product)}
                  />
                </div>
                <div
                  className="flex-grow flex-shrink-0 basis-[0%]"
                  onClick={() => handleCategoryProductSelect(product)}
                >
                  <BlockStack gap={"100"}>
                    <InlineStack blockAlign="center" gap={"400"} wrap={false}>
                      {product?.product_image ? (
                        <Thumbnail size="small" source={product?.product_image || ""} alt={product?.product_title} />
                      ) : (
                        <SkeletonThumbnail size="small" />
                      )}
                      <Text as="span" variant="bodyMd" fontWeight="regular">
                        {product?.product_title}
                      </Text>
                    </InlineStack>
                  </BlockStack>
                </div>
              </div>
            );
          })}
        </Scrollable>
      </Modal>

      <Modal
        open={viewProductsModal}
        size="fullScreen"
        onClose={() => setViewProductsModal(false)}
        title="Products in this category"
        secondaryActions={[
          {
            content: "Close",
            onAction: () => setViewProductsModal(false),
          },
        ]}
      >
        <Scrollable shadow className="max-h-[300px]">
          {viewCategoryProducts?.length > 0 ? (
            viewCategoryProducts.map((product, index) => (
              <div
                className="flex items-center py-2 px-4 border-b border-solid border-[#ebebeb] bg-[#ffffff]"
                key={index}
              >
                <InlineStack blockAlign="center" gap={"400"} wrap={false}>
                  {product?.product_image ? (
                    <Thumbnail size="small" source={product?.product_image} alt={product?.product_title} />
                  ) : (
                    <SkeletonThumbnail size="small" />
                  )}
                  <Text as="span" variant="bodyMd" fontWeight="regular">
                    {product?.product_title}
                  </Text>
                </InlineStack>
              </div>
            ))
          ) : (
            <Text as="span" variant="bodyMd" tone="subdued">
              No products are mapped to this category.
            </Text>
          )}
        </Scrollable>
      </Modal>

      {loading ? (
        <SkeletonLoading />
      ) : (
        <Page
          title="Edit bundle"
          // subtitle={
            // <BlockStack style={{justifyContent:'start'}}>
            // <img style={{width:'10px'}} src={'/web/frontend/assets/userGuid.svg'} /> <Link url={'https://script-and-theory.gitbook.io/all-in-one-commerce-docs/subscription/bundles/build-your-bundle'}   removeUnderline={true} monochrome={'6d7175'}   external={'6d7175'} target={'_blank'}>User guide</Link>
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
          backAction={{url: '/subscription/bundles'}}
        >
          <Layout>
            <Layout.Section>
              <BlockStack gap={"400"}>
                <Card padding={"0"}>
                  <Tabs tabs={tabs} selected={selected} onSelect={handleTabChange} fitted />
                </Card>
                {selected === 0 ? (
                  <>
                    <Card>
                      <BlockStack gap={"300"}>
                        <Text as="h2" variant="headingMd">
                          General
                        </Text>
                        <FormLayout>
                          <FormLayout.Group condensed>
                            <TextField
                              label="Name"
                              helpText="This will be visible to customers as the bundle name."
                              value={data?.name}
                              onChange={(value) => handleChangeData("name", value)}
                              placeholder="Enter bundle name"
                              error={errors?.nameError}
                            />
                            <TextField
                              label="Internal name"
                              helpText="For internal purposes. Customers won't see this."
                              value={data?.internalName}
                              onChange={(value) => handleChangeData("internalName", value)}
                              placeholder="Enter internal name"
                              error={errors?.internalNameError}
                            />
                          </FormLayout.Group>
                          <BlockStack gap={"100"}>
                            {hasFileError && (
                              <Banner title="The following file couldn’t be uploaded:" tone="critical">
                                <List type="bullet">
                                  <List.Item>{`"${rejectedFile.name}" is not supported. File type must be .jpg or .png.`}</List.Item>
                                </List>
                              </Banner>
                            )}
                            {file ? (
                              <>
                                <Label>Bundle image</Label>
                                <InlineStack blockAlign="center" align="space-between">
                                  {file && typeof file === "string" && `${appUrl}${file}`?.startsWith("https") ? (
                                    <img src={`${appUrl}${file}`} width={80} />
                                  ) : (
                                    <img src={window.URL.createObjectURL(file)} alt={file.name} width={80} />
                                  )}
                                  <Button
                                    onClick={() => setFile()}
                                    variant="primary"
                                    tone="critical"
                                    size="medium"
                                    textAlign="center"
                                  >
                                    Remove
                                  </Button>
                                </InlineStack>
                              </>
                            ) : (
                              <DropZone
                                label="Bundle image"
                                accept=".jpg,.png"
                                type="image"
                                allowMultiple={false}
                                onDrop={handleDropZoneDrop}
                              >
                                {fileUpload}
                              </DropZone>
                            )}
                            {errors?.fileError ? (
                              <InlineStack blockAlign="center" align="start" gap={"050"}>
                                <Box>
                                  <Icon source={CircleAlertMajor} tone="critical" />
                                </Box>
                                <Text as="span" variant="bodyMd" tone="critical">
                                  {errors?.fileError}
                                </Text>
                              </InlineStack>
                            ) : (
                              ""
                            )}
                          </BlockStack>
                          <BlockStack gap={"100"}>
                            <Label>Description (Optional)</Label>
                            <CKEditor
                              editor={ClassicEditor}
                              config={{
                                toolbar: {
                                  items: [
                                    "heading",
                                    "|",
                                    "bold",
                                    "italic",
                                    "strikethrough",
                                    "code",
                                    "|",
                                    "alignment",
                                    "|",
                                    "bulletedList",
                                    "numberedList",
                                    "outdent",
                                    "indent",
                                  ],
                                },
                                shouldNotGroupWhenFull: true,
                                placeholder: "Type here...",
                              }}
                              data={data?.description}
                              onChange={(event, editor) => {
                                const data = editor.getData();
                                handleChangeData("description", data);
                              }}
                            />
                            <Text as="span" variant="bodyMd" breakWord tone="subdued">
                              Talk about bundle benefits and configurations relevant for your customers. Highlight
                              bundle savings, flexibility to change items and skip or cancel anytime during the
                              subscription.
                            </Text>
                          </BlockStack>
                          <BlockStack gap={"100"}>
                            <Label>Footer (Optional)</Label>
                            <CKEditor
                              editor={ClassicEditor}
                              config={{
                                toolbar: {
                                  items: [
                                    "heading",
                                    "|",
                                    "bold",
                                    "italic",
                                    "strikethrough",
                                    "code",
                                    "|",
                                    "alignment",
                                    "|",
                                    "bulletedList",
                                    "numberedList",
                                    "outdent",
                                    "indent",
                                  ],
                                },
                                shouldNotGroupWhenFull: true,
                                placeholder: "Type here...",
                              }}
                              data={data?.footer}
                              onChange={(event, editor) => {
                                const data = editor.getData();
                                handleChangeData("footer", data);
                              }}
                            />
                            <Text as="span" variant="bodyMd" breakWord tone="subdued">
                              Use this as an extension of description section which is displayed at the bottom of the
                              page.
                            </Text>
                          </BlockStack>
                        </FormLayout>
                      </BlockStack>
                    </Card>
                    <Card>
                      <BlockStack gap={"300"}>
                        <Text as="h2" variant="headingMd">
                          Purchase options
                        </Text>
                        <ChoiceList
                          choices={[
                            { label: "Subscription", value: "Subscription" },
                            { label: "One time + subscription", value: "One time + subscription" },
                          ]}
                          selected={data?.purchaseOptions}
                          onChange={(selected) => handleChangeData("purchaseOptions", selected)}
                        />
                        {data?.purchaseOptions?.includes("One time + subscription") ? (
                          <Select
                            label="Option selected by default"
                            options={[
                              { label: "Subscription", value: "SUBSCRIPTION" },
                              { label: "One time", value: "ONETIME" },
                            ]}
                            onChange={(value) => handleChangeData("optionSelectedByDefault", value)}
                            value={data?.optionSelectedByDefault}
                          />
                        ) : (
                          ""
                        )}
                      </BlockStack>
                    </Card>
                    <Card>
                      <BlockStack gap={"300"}>
                        <Text as="h2" variant="headingMd">
                          Item display options
                        </Text>
                        <ChoiceList
                          choices={[
                            {
                              label: "Product cards",
                              value: "Product cards",
                              helpText:
                                "Display a card for each product. Customers will be able to choose specific variants from dropdown menus.",
                            },
                            {
                              label: "Variant cards",
                              value: "Variant cards",
                              helpText: "Display a card for each variant of a product.",
                            },
                          ]}
                          selected={data?.displayOptions}
                          onChange={(selected) => handleChangeData("displayOptions", selected)}
                        />
                      </BlockStack>
                    </Card>
                    <Card padding={"0"}>
                      <Box padding={"400"} paddingBlockEnd={"0"}>
                        <BlockStack>
                          <Text as="h2" variant="headingMd">
                            Link selling plan
                          </Text>
                          <Text as="span" tone="subdued">
                            To sell bundle on subscription, you must need to assign a selling plan. The products mapped
                            on selling plan will be auto-added in the bundle.
                          </Text>
                        </BlockStack>
                      </Box>
                      {!selectedPlan ? (
                        <Box padding={"400"}>
                          <Button size="medium" textAlign="center" onClick={handleSellingPlanModalOpen}>
                            Link selling plan
                          </Button>
                        </Box>
                      ) : (
                        <>
                          <Box padding={"400"}>
                            <BlockStack gap={"200"}>
                              <InlineStack align="space-between" blockAlign="center">
                                <Text variant="bodyMd" as="span" fontWeight="medium">
                                  Selected selling plan
                                </Text>
                                <Button
                                  variant="plain"
                                  size="medium"
                                  textAlign="center"
                                  onClick={handleSellingPlanModalOpen}
                                >
                                  Change plan
                                </Button>
                              </InlineStack>
                              <InlineStack align="space-between" blockAlign="center">
                                <Text variant="bodyMd" as="span" fontWeight="medium">
                                  {selectedPlan?.name}
                                </Text>
                                <Text as="span" variant="bodyMd">
                                  {selectedPlanProducts?.length > 1
                                    ? `${selectedPlanProducts?.length} products`
                                    : `${selectedPlanProducts?.length} product`}
                                </Text>
                              </InlineStack>
                            </BlockStack>
                          </Box>
                          <Divider />
                          <Box padding={"400"}>
                            <BlockStack gap={"200"}>
                              <Text as="h3" variant="headingSm">
                                Products
                              </Text>
                              <Scrollable>
                                {selectedPlanProducts?.map((product, index) => {
                                  return (
                                    <React.Fragment key={index}>
                                      <Box padding={"400"}>
                                        <InlineGrid columns={"auto 1fr"} gap={"400"}>
                                          <Thumbnail
                                            source={product?.product_image}
                                            size="small"
                                            alt={product?.product_title}
                                          />
                                          <InlineStack align="space-between" blockAlign="center" wrap={false}>
                                            <Text as="span" variant="bodyMd" fontWeight="medium">
                                              {product?.product_title}
                                            </Text>
                                            {product?.shopify_variant_ids?.length > 1 ? (
                                              <Text as="span" variant="bodyMd" tone="subdued">
                                                {product?.shopify_variant_ids?.length} of{" "}
                                                {product?.shopify_variant_ids?.length} variants mapped
                                              </Text>
                                            ) : (
                                              ""
                                            )}
                                          </InlineStack>
                                        </InlineGrid>
                                      </Box>
                                      {selectedPlanProducts?.length - 1 !== index && <Divider />}
                                    </React.Fragment>
                                  );
                                })}
                              </Scrollable>
                            </BlockStack>
                          </Box>
                          <Divider />
                          <Box padding={"400"}>
                            <Text as="span" variant="bodyMd">
                              If you need to add/remove products, then you would need to edit the products mapped on the
                              assigned selling plan
                            </Text>
                          </Box>
                        </>
                      )}
                    </Card>
                    <Card padding={"0"}>
                      <Box padding={"400"}>
                        <BlockStack gap={"300"}>
                          <BlockStack>
                            <Text as="h2" variant="headingMd">
                              Bundle size options
                            </Text>
                            <Text as="span" tone="subdued">
                              Configure how many items customers can add in a bundle
                            </Text>
                          </BlockStack>
                          <ChoiceList
                            choices={[
                              {
                                label: "Fixed",
                                value: "Fixed",
                                helpText: "Customers will have to add exact number of items.",
                              },
                              {
                                label: "Range",
                                value: "Range",
                                helpText: "Customers will need to satisfy min and max requirements.",
                              },
                            ]}
                            selected={data?.bundleSizeOption}
                            onChange={(selected) => handleChangeData("bundleSizeOption", selected)}
                          />
                        </BlockStack>
                      </Box>
                      <Divider />
                      {data?.bundleSizeOption?.includes("Fixed") ? (
                        <>
                          {data?.bundles?.map((bundle, index) => {
                            const bundleError = errors?.bundleErrors?.[bundle.id] || {};
                            return (
                              <React.Fragment key={index}>
                                <Box padding={"400"}>
                                  <BlockStack gap={"300"}>
                                    <InlineStack align="space-between" blockAlign="center" wrap={false}>
                                      <Text as="h3" variant="headingSm">
                                        Bundle {index + 1}
                                      </Text>
                                      {data?.bundles?.length > 1 ? (
                                        <Button
                                          size="medium"
                                          textAlign="center"
                                          icon={DeleteMajor}
                                          tone="critical"
                                          onClick={() => handleDeleteBundle(bundle.id)}
                                        />
                                      ) : (
                                        ""
                                      )}
                                    </InlineStack>
                                    <FormLayout>
                                      <FormLayout.Group condensed>
                                        <TextField
                                          type="number"
                                          min={1}
                                          label="Size"
                                          value={bundle?.size}
                                          onChange={(value) => handleBundleChange(bundle.id, "size", value)}
                                          placeholder="Enter variant size"
                                          error={bundleError.size}
                                        />
                                        <TextField
                                          label="Label"
                                          value={bundle?.size_label}
                                          onChange={(value) => handleBundleChange(bundle.id, "size_label", value)}
                                          placeholder="Enter variant label"
                                          error={bundleError.size_label}
                                        />
                                      </FormLayout.Group>
                                    </FormLayout>
                                    <Checkbox
                                      label="Set this as default selection"
                                      checked={bundle?.set_as_default == 1}
                                      onChange={() =>
                                        handleBundleChange(
                                          bundle.id,
                                          "set_as_default",
                                          bundle?.set_as_default == 1 ? 0 : 1,
                                        )
                                      }
                                    />
                                  </BlockStack>
                                </Box>
                                <Divider />
                              </React.Fragment>
                            );
                          })}
                          <Box padding={"400"}>
                            <Button size="medium" textAlign="center" icon={PlusMinor} onClick={handleAddSize}>
                              Add another size
                            </Button>
                          </Box>
                        </>
                      ) : (
                        ""
                      )}
                      {data?.bundleSizeOption?.includes("Range") ? (
                        <Box padding={"400"}>
                          <BlockStack gap={"300"}>
                            <TextField
                              label="Minimum items"
                              type="number"
                              min={2}
                              value={data?.bundleSizeRangeMinItem}
                              onChange={(value) => handleChangeData("bundleSizeRangeMinItem", value)}
                              helpText="Least number of items need to be added by customers."
                            />
                            <TextField
                              label="Maximum items"
                              type="number"
                              min={0}
                              value={data?.bundleSizeRangeMaxItem}
                              onChange={(value) => handleChangeData("bundleSizeRangeMaxItem", value)}
                              helpText="Maximum number of items which can be added by customers. If set to 0, the customers can add any number of items above the minimum items count."
                            />
                          </BlockStack>
                        </Box>
                      ) : (
                        ""
                      )}
                    </Card>
                    <Card padding={"0"}>
                      <Box padding={"400"}>
                        <BlockStack gap={"300"}>
                          <BlockStack>
                            <Text as="h2" variant="headingMd">
                              Categories
                            </Text>
                            <Text as="span" tone="subdued">
                              Create categories in bundles for better discovery, conversion and to set category level
                              item count limit
                            </Text>
                          </BlockStack>
                          <ChoiceList
                            choices={[
                              {
                                label: "No, I don't want to create categories in bundle",
                                value: "no_categories",
                              },
                              {
                                label: "Yes, I want to create categories in bundle",
                                value: "yes_categories",
                              },
                            ]}
                            selected={data?.createCategories}
                            onChange={(selected) => handleChangeData("createCategories", selected)}
                          />
                        </BlockStack>
                      </Box>
                      {data?.createCategories?.includes("yes_categories") ? (
                        <>
                          <Divider />
                          <DragDropContext onDragEnd={handleOnDragEnd}>
                            <Droppable droppableId="categories">
                              {(provided) => (
                                <div {...provided.droppableProps} ref={provided.innerRef}>
                                  {data?.categories?.map((category, index) => (
                                    <Draggable key={category.id} draggableId={category?.id?.toString()} index={index}>
                                      {(provided) => (
                                        <div ref={provided.innerRef} {...provided.draggableProps}>
                                          <Box padding={"400"}>
                                            <InlineGrid columns="auto 1fr" gap={"300"} alignItems="center">
                                              <Box {...provided.dragHandleProps}>
                                                <Icon source={DragHandleMinor} />
                                              </Box>
                                              <InlineStack align="space-between" blockAlign="center" wrap={false}>
                                                <Text as="span" variant="bodyMd" fontWeight="medium">
                                                  {category.title || `Category ${index + 1}`}
                                                </Text>
                                                <ButtonGroup>
                                                  <Button
                                                    size="medium"
                                                    textAlign="center"
                                                    onClick={() => toggleCollapsible(category.id)}
                                                  >
                                                    {openCategories[category.id] ? "Hide Details" : "Show Details"}
                                                  </Button>
                                                  <Button
                                                    size="medium"
                                                    textAlign="center"
                                                    icon={DeleteMajor}
                                                    tone="critical"
                                                    onClick={() => handleDeleteCategory(category.id)}
                                                  />
                                                </ButtonGroup>
                                              </InlineStack>
                                            </InlineGrid>
                                            <Collapsible
                                              open={openCategories[category.id] || false}
                                              id={`collapsible-${category.id}`}
                                              transition={{ duration: "300ms", timingFunction: "ease-in-out" }}
                                            >
                                              <Box paddingBlockStart={"400"}>
                                                <BlockStack gap={"300"}>
                                                  <TextField
                                                    label="Title"
                                                    helpText="Shown to customers"
                                                    value={category?.title || ""}
                                                    onChange={(value) =>
                                                      handleCategoryChange(category.id, "title", value)
                                                    }
                                                    error={errors?.categoryErrors?.[category.id]}
                                                  />
                                                  <TextField
                                                    label="Subtitle (optional)"
                                                    helpText="Shown below the title. Serves as description to category title."
                                                    value={category?.subtitle || ""}
                                                    onChange={(value) =>
                                                      handleCategoryChange(category.id, "subtitle", value)
                                                    }
                                                  />
                                                  <BlockStack gap={"100"}>
                                                    {hasCategoryError && (
                                                      <Banner
                                                        title="The following file couldn’t be uploaded:"
                                                        tone="critical"
                                                      >
                                                        <List type="bullet">
                                                          <List.Item>{`"${rejectedCategoryFile.name}" is not supported. File type must be .jpg or .png.`}</List.Item>
                                                        </List>
                                                      </Banner>
                                                    )}
                                                    {category?.category_image ? (
                                                      <>
                                                        <Label>Category image</Label>
                                                        <InlineStack blockAlign="center" align="space-between">
                                                          {category?.category_image &&
                                                          typeof category?.category_image === "string" &&
                                                          `${appUrl}${category?.category_image}`?.startsWith(
                                                            "https",
                                                          ) ? (
                                                            <img
                                                              src={`${appUrl}${category?.category_image}`}
                                                              width={80}
                                                            />
                                                          ) : (
                                                            <img
                                                              src={window.URL.createObjectURL(category?.category_image)}
                                                              alt={category?.category_image.name}
                                                              width={80}
                                                            />
                                                          )}
                                                          <Button
                                                            variant="primary"
                                                            tone="critical"
                                                            size="medium"
                                                            textAlign="center"
                                                            onClick={() =>
                                                              handleCategoryChange(category.id, "category_image", null)
                                                            }
                                                          >
                                                            Remove
                                                          </Button>
                                                        </InlineStack>
                                                      </>
                                                    ) : (
                                                      <DropZone
                                                        label="Bundle image"
                                                        accept=".jpg,.png"
                                                        type="image"
                                                        allowMultiple={false}
                                                        onDrop={(_droppedFiles, acceptedFiles, rejectedFiles) => {
                                                          setRejectedCategoryFile(rejectedFiles[0]);
                                                          handleDropCategoryImage(category.id, acceptedFiles);
                                                        }}
                                                      >
                                                        {!category?.category_image && (
                                                          <DropZone.FileUpload
                                                            actionTitle="Add image"
                                                            actionHint="Accepts .jpeg, and .png"
                                                          />
                                                        )}
                                                      </DropZone>
                                                    )}
                                                  </BlockStack>
                                                  <Divider />
                                                  <BlockStack gap={"100"}>
                                                    <Label>Products</Label>
                                                    <Text as="span" variant="bodyMd" breakWord tone="subdued">
                                                      Products listed below are in same order as they will appear in the
                                                      category section.
                                                    </Text>
                                                  </BlockStack>
                                                  {category?.products?.length ? (
                                                    <InlineStack blockAlign="center" align="space-between">
                                                      <Text as="span" variant="bodyMd">
                                                        {category?.products?.length} products mapped to the category.
                                                      </Text>
                                                      <ButtonGroup>
                                                        <Button
                                                          size="medium"
                                                          textAlign="center"
                                                          onClick={() => handleViewProducts(category.id)}
                                                        >
                                                          View products
                                                        </Button>
                                                        <Button
                                                          size="medium"
                                                          textAlign="center"
                                                          onClick={() => handleMapProductModal(category.id)}
                                                        >
                                                          Edit products
                                                        </Button>
                                                      </ButtonGroup>
                                                    </InlineStack>
                                                  ) : (
                                                    <Box>
                                                      <Button
                                                        size="medium"
                                                        textAlign="center"
                                                        onClick={() => handleMapProductModal(category.id)}
                                                      >
                                                        Map products
                                                      </Button>
                                                    </Box>
                                                  )}
                                                  <Divider />
                                                  <BlockStack gap={"100"}>
                                                    <Label>Category level product limit (optional)</Label>
                                                    <Text as="span" variant="bodyMd" breakWord tone="subdued">
                                                      Configure how many items a customer can add from a category
                                                    </Text>
                                                  </BlockStack>
                                                  <BlockStack gap={"200"}>
                                                    <Checkbox
                                                      label="Set category level product limit"
                                                      checked={category?.category_level_product_limit}
                                                      onChange={(checked) =>
                                                        handleCategoryChange(
                                                          category.id,
                                                          "category_level_product_limit",
                                                          checked,
                                                        )
                                                      }
                                                    />
                                                    {category?.category_level_product_limit &&
                                                    data?.bundleSizeOption?.includes("Fixed") ? (
                                                      <>
                                                        <Box paddingInlineStart={"800"}>
                                                          <Checkbox
                                                            label="Apply same limit for all the box sizes"
                                                            checked={category?.same_limit_for_all_bundle_sizes}
                                                            onChange={(checked) =>
                                                              handleCategoryChange(
                                                                category.id,
                                                                "same_limit_for_all_bundle_sizes",
                                                                checked,
                                                              )
                                                            }
                                                          />
                                                        </Box>
                                                      </>
                                                    ) : (
                                                      ""
                                                    )}

                                                    {category?.category_level_product_limit &&
                                                    data?.bundleSizeOption?.includes("Range") ? (
                                                      <FormLayout>
                                                        <FormLayout.Group condensed>
                                                          <TextField
                                                            type="number"
                                                            label="Minimum"
                                                            min={0}
                                                            max={Number(data?.bundleSizeRangeMaxItem) || 0}
                                                            value={category?.min}
                                                            onChange={(value) =>
                                                              handleCategoryChange(
                                                                category.id,
                                                                "min",
                                                                parseInt(value, 10),
                                                              )
                                                            }
                                                          />
                                                          <TextField
                                                            type="number"
                                                            label="Maximum"
                                                            min={0}
                                                            max={Number(data?.bundleSizeRangeMaxItem) || 0}
                                                            value={category?.max}
                                                            onChange={(value) =>
                                                              handleCategoryChange(
                                                                category.id,
                                                                "max",
                                                                parseInt(value, 10),
                                                              )
                                                            }
                                                          />
                                                        </FormLayout.Group>
                                                      </FormLayout>
                                                    ) : (
                                                      ""
                                                    )}

                                                    {category?.category_level_product_limit &&
                                                    category?.same_limit_for_all_bundle_sizes &&
                                                    data?.bundleSizeOption?.includes("Fixed") ? (
                                                      <FormLayout>
                                                        <FormLayout.Group condensed>
                                                          <TextField
                                                            type="number"
                                                            label="Minimum"
                                                            min={0}
                                                            max={Number(data?.bundles[0]?.size) || 0}
                                                            value={category?.min}
                                                            onChange={(value) =>
                                                              handleCategoryChange(
                                                                category.id,
                                                                "min",
                                                                parseInt(value, 10),
                                                              )
                                                            }
                                                          />
                                                          <TextField
                                                            type="number"
                                                            label="Maximum"
                                                            min={0}
                                                            max={Number(data?.bundles[0]?.size) || 0}
                                                            value={category?.max}
                                                            onChange={(value) =>
                                                              handleCategoryChange(
                                                                category.id,
                                                                "max",
                                                                parseInt(value, 10),
                                                              )
                                                            }
                                                          />
                                                        </FormLayout.Group>
                                                      </FormLayout>
                                                    ) : (
                                                      ""
                                                    )}
                                                  </BlockStack>
                                                  {category?.category_level_product_limit &&
                                                    !category?.same_limit_for_all_bundle_sizes &&
                                                    data?.bundleSizeOption?.includes("Fixed") &&
                                                    category?.bundle_lists?.length > 0 &&
                                                    category?.bundle_lists?.map((bundle) => {
                                                      return (
                                                        <BlockStack gap={"100"} key={bundle.id}>
                                                          {bundle?.name ? (
                                                            <Text as="span" variant="headingSm">
                                                              {bundle?.name}
                                                            </Text>
                                                          ) : (
                                                            ""
                                                          )}
                                                          <FormLayout>
                                                            <FormLayout.Group condensed>
                                                              <TextField
                                                                type="number"
                                                                label="Minimum"
                                                                min={0}
                                                                max={Number(bundle?.size) || 0}
                                                                value={bundle?.min || ""}
                                                                onChange={(value) =>
                                                                  handleBundleLimitChange(
                                                                    category.id,
                                                                    bundle.id,
                                                                    "min",
                                                                    parseInt(value, 10) || 0,
                                                                  )
                                                                }
                                                              />
                                                              <TextField
                                                                type="number"
                                                                label="Maximum"
                                                                min={0}
                                                                max={Number(bundle?.size) || 0}
                                                                value={bundle?.max || ""}
                                                                onChange={(value) =>
                                                                  handleBundleLimitChange(
                                                                    category.id,
                                                                    bundle.id,
                                                                    "max",
                                                                    parseInt(value, 10) || 0,
                                                                  )
                                                                }
                                                              />
                                                            </FormLayout.Group>
                                                          </FormLayout>
                                                        </BlockStack>
                                                      );
                                                    })}
                                                </BlockStack>
                                              </Box>
                                            </Collapsible>
                                          </Box>
                                          {data?.categories?.length - 1 !== index && <Divider />}
                                        </div>
                                      )}
                                    </Draggable>
                                  ))}
                                  {provided.placeholder}
                                </div>
                              )}
                            </Droppable>
                          </DragDropContext>

                          <Divider />
                          <Box padding={"400"}>
                            <Button size="medium" textAlign="center" onClick={handleAddCategory}>
                              Add category
                            </Button>
                          </Box>
                        </>
                      ) : (
                        ""
                      )}
                    </Card>
                    <Card padding={"0"}>
                      <Box padding={"400"}>
                        <BlockStack gap={"300"}>
                          <BlockStack>
                            <Text as="h2" variant="headingMd">
                              Limit same product count
                            </Text>
                            <Text as="span" tone="subdued">
                              Limit count of same product allowed to be added by a customer
                            </Text>
                          </BlockStack>
                          <ChoiceList
                            choices={[
                              {
                                label: "No, I don’t want to keep any limit.",
                                value: "no_limit",
                              },
                              {
                                label: "Yes, I want to limit quantity of same product",
                                value: "limit_quantity",
                              },
                            ]}
                            selected={data?.limitSameProductCount}
                            onChange={(selected) => handleChangeData("limitSameProductCount", selected)}
                          />
                        </BlockStack>
                      </Box>
                      {data?.limitSameProductCount?.includes("limit_quantity") &&
                      data?.createCategories?.includes("no_categories") ? (
                        <>
                          <Divider />
                          <Box padding={"400"}>
                            <BlockStack gap={"300"}>
                              <Checkbox
                                label="Set same limit on all the box sizes"
                                checked={data?.sameLimitOnAllBoxSizes}
                                onChange={(newChecked) => handleChangeData("sameLimitOnAllBoxSizes", newChecked)}
                              />
                              {data?.sameLimitOnAllBoxSizes ? (
                                <TextField
                                  label="Maximum quantity allowed"
                                  type="number"
                                  min={0}
                                  value={data?.maxQtyAllowed}
                                  onChange={(value) => handleChangeData("maxQtyAllowed", value)}
                                  helpText="If set to 0, there's no limit on the number of times same products can be added to the box."
                                />
                              ) : (
                                data?.bundles?.some((bundle) => bundle?.size) && (
                                  <BlockStack gap={"300"}>
                                    {data?.bundles?.map(
                                      (bundle, index) =>
                                        bundle?.size && (
                                          <BlockStack gap={"100"} key={index}>
                                            <Text as="span" variant="bodyMd" fontWeight="bold">
                                              {bundle.size} items
                                            </Text>
                                            <TextField
                                              label="Maximum quantity allowed"
                                              type="number"
                                              min={0}
                                              value={bundle?.max_qty_allowed}
                                              onChange={(value) =>
                                                handleBundleChange(bundle.id, "max_qty_allowed", value)
                                              }
                                            />
                                          </BlockStack>
                                        ),
                                    )}
                                    <Text as="span" variant="bodyMd" breakWord tone="subdued">
                                      If set to 0, there's no limit on the number of times same products can be added to
                                      the box.
                                    </Text>
                                  </BlockStack>
                                )
                              )}
                            </BlockStack>
                          </Box>
                        </>
                      ) : (
                        ""
                      )}
                      {data?.limitSameProductCount?.includes("limit_quantity") &&
                      data?.createCategories?.includes("yes_categories") &&
                      data?.categories?.length ? (
                        <>
                          <Divider />
                          <Box padding={"400"}>
                            <Checkbox
                              label="Set same limit on all the box sizes"
                              checked={data?.sameLimitOnAllBoxSizes}
                              onChange={(newChecked) => handleChangeData("sameLimitOnAllBoxSizes", newChecked)}
                            />
                          </Box>
                          <Divider />
                          <Box>
                            {data?.sameLimitOnAllBoxSizes ? (
                              <Box padding={"400"}>
                                <BlockStack gap={"300"}>
                                  <Checkbox
                                    label="Apply same limit for all categories"
                                    checked={data?.sameLimitForAllCategories}
                                    onChange={(newChecked) => handleChangeData("sameLimitForAllCategories", newChecked)}
                                  />
                                  {data?.sameLimitForAllCategories ? (
                                    <TextField
                                      label="Maximum quantity allowed"
                                      type="number"
                                      min={0}
                                      value={data?.maxQtyAllowed}
                                      onChange={(value) => handleChangeData("maxQtyAllowed", value)}
                                    />
                                  ) : (
                                    <BlockStack gap={"300"}>
                                      {data?.categories?.map((category, index) => (
                                        <BlockStack gap={"100"} key={index}>
                                          {category.title ? (
                                            <Text as="span" variant="bodyMd" fontWeight="bold">
                                              {category.title}
                                            </Text>
                                          ) : (
                                            ""
                                          )}
                                          <TextField
                                            label="Maximum quantity allowed"
                                            type="number"
                                            min={0}
                                            value={category?.max_qty_allowed}
                                            onChange={(value) =>
                                              handleCategoryChange(category.id, "max_qty_allowed", value)
                                            }
                                          />
                                        </BlockStack>
                                      ))}
                                    </BlockStack>
                                  )}
                                </BlockStack>
                              </Box>
                            ) : (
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
                                      {data?.bundles?.map((bundle, index) => (
                                        <Link
                                          key={index}
                                          removeUnderline={Number(bundle?.id) == Number(bundleId) ? false : true}
                                          onClick={() => setBundleId(bundle?.id)}
                                        >
                                          {bundle?.size_label}
                                        </Link>
                                      ))}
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
                                  {data?.bundles?.map((bundle, index) => {
                                    return (
                                      Number(bundle?.id) == Number(bundleId) && (
                                        <BlockStack gap={"200"} key={index}>
                                          <Text as="h6" variant="headingSm">
                                            <Text as="span" fontWeight="regular" variant="bodyMd">
                                              Selected variant:
                                            </Text>{" "}
                                            {bundle?.size_label}
                                          </Text>
                                          <Checkbox
                                            label="Apply same limit for all categories"
                                            checked={bundle?.same_limit_for_all_categories}
                                            onChange={(newChecked) =>
                                              handleBundleChange(bundle.id, "same_limit_for_all_categories", newChecked)
                                            }
                                          />
                                          {bundle?.same_limit_for_all_categories ? (
                                            <TextField
                                              label="Maximum quantity allowed"
                                              type="number"
                                              min={0}
                                              value={bundle?.max_qty_allowed}
                                              onChange={(value) =>
                                                handleBundleChange(bundle.id, "max_qty_allowed", value)
                                              }
                                            />
                                          ) : (
                                            <BlockStack gap={"300"}>
                                              {bundle?.category_lists?.map((category, index) => (
                                                <BlockStack gap={"100"} key={index}>
                                                  {category.title ? (
                                                    <Text as="span" variant="bodyMd" fontWeight="bold">
                                                      {category.title}
                                                    </Text>
                                                  ) : (
                                                    ""
                                                  )}
                                                  <TextField
                                                    label="Maximum quantity allowed"
                                                    type="number"
                                                    min={0}
                                                    max={bundle?.size}
                                                    value={category?.max_qty_allowed}
                                                    onChange={(value) =>
                                                      handleCategoryLimitChange(
                                                        bundle.id,
                                                        category.id,
                                                        "max_qty_allowed",
                                                        parseInt(value, 10) || 0,
                                                      )
                                                    }
                                                  />
                                                </BlockStack>
                                              ))}
                                            </BlockStack>
                                          )}
                                        </BlockStack>
                                      )
                                    );
                                  })}
                                </Box>
                              </div>
                            )}
                          </Box>
                        </>
                      ) : (
                        ""
                      )}
                    </Card>
                    <Card padding={"0"}>
                      <Box padding={"400"}>
                        <BlockStack gap={"300"}>
                          <BlockStack>
                            <Text as="h2" variant="headingMd">
                              Discounts
                            </Text>
                            <Text as="span" tone="subdued">
                              Configure multi-tiered discounts incentivizing bigger purchases
                            </Text>
                          </BlockStack>
                          <ChoiceList
                            choices={[
                              {
                                label: "Fixed discount",
                                value: "Fixed discount",
                                renderChildren,
                              },
                              {
                                label: "Percent discount",
                                value: "Percent discount",
                              },
                            ]}
                            selected={data?.discounts}
                            onChange={(selected) => handleChangeData("discounts", selected)}
                          />
                        </BlockStack>
                      </Box>
                      {data?.bundleSizeOption?.includes("Fixed") && data?.bundles?.some((bundle) => bundle?.size) && (
                        <>
                          <Divider />
                          <Box padding={"400"}>
                            <BlockStack gap={"300"}>
                              {data?.bundles?.map(
                                (bundle, index) =>
                                  bundle?.size && (
                                    <BlockStack gap={"200"} key={index}>
                                      <BlockStack gap={"100"}>
                                        <Text as="span" variant="bodyMd" fontWeight="bold">
                                          {bundle.size} items
                                        </Text>
                                        <TextField
                                          label="Discount value"
                                          type="number"
                                          prefix={data?.discounts?.includes("Fixed discount") ? (window.SHOPCURRENCY || '$') : ""}
                                          suffix={data?.discounts?.includes("Percent discount") ? "%" : ""}
                                          min={0}
                                          value={bundle?.discount_value}
                                          onChange={(value) => handleBundleChange(bundle.id, "discount_value", value)}
                                        />
                                      </BlockStack>
                                      {data?.purchaseOptions?.includes("One time + subscription") ? (
                                        <Checkbox
                                          label="Applicable for one time purchase"
                                          checked={bundle?.applicable_for_one_time_purchase}
                                          onChange={(newChecked) =>
                                            handleBundleChange(
                                              bundle.id,
                                              "applicable_for_one_time_purchase",
                                              newChecked,
                                            )
                                          }
                                        />
                                      ) : (
                                        ""
                                      )}
                                      <Checkbox
                                        label="Combine with other Shopify discounts"
                                        checked={bundle?.combine_with_shopify_discount}
                                        onChange={(newChecked) =>
                                          handleBundleChange(bundle.id, "combine_with_shopify_discount", newChecked)
                                        }
                                      />
                                      {bundle?.combine_with_shopify_discount ? (
                                        <Box paddingInlineStart={"800"}>
                                          <BlockStack gap={"200"}>
                                            <Checkbox
                                              label="Product discount"
                                              checked={bundle?.product_discount}
                                              onChange={(newChecked) =>
                                                handleBundleChange(bundle.id, "product_discount", newChecked)
                                              }
                                            />
                                            <Checkbox
                                              label="Order discount"
                                              checked={bundle?.order_discount}
                                              onChange={(newChecked) =>
                                                handleBundleChange(bundle.id, "order_discount", newChecked)
                                              }
                                            />
                                            <Checkbox
                                              label="Shipping discount"
                                              checked={bundle?.shipping_discount}
                                              onChange={(newChecked) =>
                                                handleBundleChange(bundle.id, "shipping_discount", newChecked)
                                              }
                                            />
                                          </BlockStack>
                                        </Box>
                                      ) : (
                                        ""
                                      )}
                                    </BlockStack>
                                  ),
                              )}
                            </BlockStack>
                          </Box>
                        </>
                      )}
                      {data?.bundleSizeOption?.includes("Range") ? (
                        <>
                          <Divider />
                          <Box padding={"400"}>
                            <BlockStack gap={"200"}>
                              <Text as="h3" variant="headingSm">
                                Discount eligibility
                              </Text>
                              <ChoiceList
                                choices={[
                                  { label: "Based on item count", value: "Based on item count" },
                                  { label: "Based on purchase amount", value: "Based on purchase amount" },
                                ]}
                                selected={data?.discountEligibility}
                                onChange={(selected) => handleChangeData("discountEligibility", selected)}
                              />
                            </BlockStack>
                          </Box>
                          <Divider />
                          {data?.rangeDiscountRates?.map((rate, index) => {
                            return (
                              <React.Fragment key={index}>
                                <Box padding={"400"}>
                                  <BlockStack gap={"200"}>
                                    <InlineStack align="space-between" blockAlign="center" wrap={false}>
                                      <Text as="h3" variant="headingSm">
                                        Discount rate {index + 1}
                                      </Text>
                                      {data?.rangeDiscountRates?.length > 1 ? (
                                        <Button
                                          size="medium"
                                          textAlign="center"
                                          icon={DeleteMajor}
                                          tone="critical"
                                          onClick={() => handleDeleteRate(rate.id)}
                                        />
                                      ) : (
                                        ""
                                      )}
                                    </InlineStack>
                                    <FormLayout>
                                      <FormLayout.Group condensed>
                                        <TextField
                                          label="Minimum items"
                                          type="number"
                                          min={0}
                                          value={rate?.min}
                                          onChange={(value) => handleRateChange(rate.id, "min", value)}
                                          error={errors?.ratesErrors?.[rate.id]?.min}
                                        />
                                        <TextField
                                          label="Discount value"
                                          type="number"
                                          prefix={data?.discounts?.includes("Fixed discount") ? (window.SHOPCURRENCY || '$') : ""}
                                          suffix={data?.discounts?.includes("Percent discount") ? "%" : ""}
                                          min={0}
                                          value={rate?.discount_value}
                                          onChange={(value) => handleRateChange(rate.id, "discount_value", value)}
                                        />
                                      </FormLayout.Group>
                                    </FormLayout>
                                    <Checkbox
                                      label="Combine with other Shopify discounts"
                                      checked={rate?.combine_with_shopify_discount}
                                      onChange={(newChecked) =>
                                        handleRateChange(rate.id, "combine_with_shopify_discount", newChecked)
                                      }
                                    />
                                    {rate?.combine_with_shopify_discount ? (
                                      <Box paddingInlineStart={"800"}>
                                        <BlockStack gap={"200"}>
                                          <Checkbox
                                            label="Product discount"
                                            checked={rate?.product_discount}
                                            onChange={(newChecked) =>
                                              handleRateChange(rate.id, "product_discount", newChecked)
                                            }
                                          />
                                          <Checkbox
                                            label="Order discount"
                                            checked={rate?.order_discount}
                                            onChange={(newChecked) =>
                                              handleRateChange(rate.id, "order_discount", newChecked)
                                            }
                                          />
                                          <Checkbox
                                            label="Shipping discount"
                                            checked={rate?.shipping_discount}
                                            onChange={(newChecked) =>
                                              handleRateChange(rate.id, "shipping_discount", newChecked)
                                            }
                                          />
                                        </BlockStack>
                                      </Box>
                                    ) : (
                                      ""
                                    )}
                                    {data?.purchaseOptions?.includes("One time + subscription") ? (
                                      <Checkbox
                                        label="Applicable for one time purchase"
                                        checked={rate?.applicable_for_one_time_purchase}
                                        onChange={(newChecked) =>
                                          handleRateChange(rate.id, "applicable_for_one_time_purchase", newChecked)
                                        }
                                      />
                                    ) : (
                                      ""
                                    )}
                                  </BlockStack>
                                </Box>
                                <Divider />
                              </React.Fragment>
                            );
                          })}
                          <Box padding={"400"}>
                            <Button size="medium" textAlign="center" icon={PlusMinor} onClick={handleAddRate}>
                              Add another rate
                            </Button>
                          </Box>
                        </>
                      ) : (
                        ""
                      )}
                    </Card>
                    <Card>
                      <BlockStack gap={"300"}>
                        <BlockStack>
                          <Text as="h2" variant="headingMd">
                            Add to cart redirection
                          </Text>
                          <Text as="span" tone="subdued">
                            Choose where customers should be redirected once they have added the bundle to cart
                          </Text>
                        </BlockStack>
                        <ChoiceList
                          choices={[
                            {
                              label: "Cart",
                              value: "cart",
                            },
                            {
                              label: "Checkout",
                              value: "checkout",
                            },
                            {
                              label: "Custom URL",
                              value: "custom_url",
                              renderChildren: (isSelected) =>
                                isSelected && (
                                  <TextField
                                    label="Custom URL"
                                    labelHidden
                                    value={data?.redirectionUrl}
                                    onChange={(value) => handleChangeData("redirectionUrl", value)}
                                    error={errors?.redirectionUrlError}
                                  />
                                ),
                            },
                            {
                              label: "None",
                              value: "none",
                            },
                          ]}
                          selected={data?.addToCartRedirection}
                          onChange={(selected) => handleChangeData("addToCartRedirection", selected)}
                        />
                      </BlockStack>
                    </Card>
                  </>
                ) : (
                  <>
                    <Card padding={"0"}>
                      <Box padding={"400"}>
                        <Text as="h2" variant="headingMd">
                          Text
                        </Text>
                      </Box>
                      <Divider />
                      <Box padding={"400"}>
                        <FormLayout>
                          <TextField
                            label="Select bundle size"
                            value={customizedata?.selectBundleSizeText}
                            onChange={(value) => handleChangeValue("selectBundleSizeText", value)}
                            helpText="Default value: Select bundle"
                          />
                          <TextField
                            label="Select frequency"
                            value={customizedata?.selectFrequencyText}
                            onChange={(value) => handleChangeValue("selectFrequencyText", value)}
                            helpText="Default value: Select frequency"
                          />
                          <TextField
                            label="One-time purchase button text"
                            value={customizedata?.oneTimePurchaseButtonText}
                            onChange={(value) => handleChangeValue("oneTimePurchaseButtonText", value)}
                            helpText="Default value: One time"
                          />
                          <TextField
                            label="Select products"
                            value={customizedata?.selectProductsText}
                            onChange={(value) => handleChangeValue("selectProductsText", value)}
                            helpText="Default value: Select your items"
                          />
                        </FormLayout>
                      </Box>
                    </Card>
                    <Card padding={"0"}>
                      <Box padding={"400"}>
                        <Text as="h2" variant="headingMd">
                          Styles
                        </Text>
                      </Box>
                      <Divider />
                      <Box padding={"400"}>
                        <BlockStack gap={"200"}>
                          <Text as="h2" variant="headingMd">
                            General
                          </Text>
                          <Grid gap={{ xs: "1rem", sm: "1rem", md: "1rem", lg: "1rem", xl: "1rem" }}>
                            {fieldsGeneral?.map((field) => (
                              <Grid.Cell key={field.key} columnSpan={{ xs: 6, sm: 2, md: 3, lg: 4, xl: 4 }}>
                                <ColorField
                                  field={field}
                                  value={customizedata[field.key]}
                                  handleChangeValue={(key, value) => handleChangeValue(key, value)}
                                  popoverActive={popoverState[field.key]}
                                  togglePopover={togglePopover(field.key)}
                                  colorPickerFunc={colorPickerFunc}
                                  colorPicker={colorPicker}
                                />
                              </Grid.Cell>
                            ))}
                            <Grid.Cell columnSpan={{ xs: 6, sm: 2, md: 3, lg: 4, xl: 4 }}>
                              <TextField
                                label="Button border radius"
                                type="number"
                                value={customizedata?.buttonBorderRadius}
                                onChange={(value) => handleChangeValue("buttonBorderRadius", value)}
                              />
                            </Grid.Cell>
                          </Grid>
                        </BlockStack>
                      </Box>
                      <Divider />
                      <Box padding={"400"}>
                        <BlockStack gap={"200"}>
                          <Text as="h2" variant="headingMd">
                            Title and image
                          </Text>
                          <Grid gap={{ xs: "1rem", sm: "1rem", md: "1rem", lg: "1rem", xl: "1rem" }}>
                            {fieldsTitleAndImage?.map((field) => (
                              <Grid.Cell key={field.key} columnSpan={{ xs: 6, sm: 2, md: 3, lg: 4, xl: 4 }}>
                                <ColorField
                                  field={field}
                                  value={customizedata[field.key]}
                                  handleChangeValue={(key, value) => handleChangeValue(key, value)}
                                  popoverActive={popoverState[field.key]}
                                  togglePopover={togglePopover(field.key)}
                                  colorPickerFunc={colorPickerFunc}
                                  colorPicker={colorPicker}
                                />
                              </Grid.Cell>
                            ))}
                            <Grid.Cell columnSpan={{ xs: 6, sm: 2, md: 3, lg: 4, xl: 4 }}>
                              <TextField
                                label="Bundle image width"
                                value={customizedata?.bundleImageWidth}
                                onChange={(value) => handleChangeValue("bundleImageWidth", value)}
                              />
                            </Grid.Cell>
                            <Grid.Cell columnSpan={{ xs: 6, sm: 2, md: 3, lg: 4, xl: 4 }}>
                              <TextField
                                label="Bundle image height"
                                value={customizedata?.bundleImageHeight}
                                onChange={(value) => handleChangeValue("bundleImageWidth", value)}
                              />
                            </Grid.Cell>
                          </Grid>
                        </BlockStack>
                      </Box>
                      <Divider />
                      <Box padding={"400"}>
                        <BlockStack gap={"200"}>
                          <Text as="h2" variant="headingMd">
                            Bundle size and frequency selector
                          </Text>
                          <Grid gap={{ xs: "1rem", sm: "1rem", md: "1rem", lg: "1rem", xl: "1rem" }}>
                            {fieldsSizeAndFrequencySelector?.map((field) => (
                              <Grid.Cell key={field.key} columnSpan={{ xs: 6, sm: 2, md: 3, lg: 4, xl: 4 }}>
                                <ColorField
                                  field={field}
                                  value={customizedata[field.key]}
                                  handleChangeValue={(key, value) => handleChangeValue(key, value)}
                                  popoverActive={popoverState[field.key]}
                                  togglePopover={togglePopover(field.key)}
                                  colorPickerFunc={colorPickerFunc}
                                  colorPicker={colorPicker}
                                />
                              </Grid.Cell>
                            ))}
                          </Grid>
                        </BlockStack>
                      </Box>
                      <Divider />
                      <Box padding={"400"}>
                        <BlockStack gap={"200"}>
                          <Text as="h2" variant="headingMd">
                            Product card
                          </Text>
                          <Grid gap={{ xs: "1rem", sm: "1rem", md: "1rem", lg: "1rem", xl: "1rem" }}>
                            {fieldsProductCard?.map((field) => (
                              <Grid.Cell key={field.key} columnSpan={{ xs: 6, sm: 2, md: 3, lg: 4, xl: 4 }}>
                                <ColorField
                                  field={field}
                                  value={customizedata[field.key]}
                                  handleChangeValue={(key, value) => handleChangeValue(key, value)}
                                  popoverActive={popoverState[field.key]}
                                  togglePopover={togglePopover(field.key)}
                                  colorPickerFunc={colorPickerFunc}
                                  colorPicker={colorPicker}
                                />
                              </Grid.Cell>
                            ))}
                            <Grid.Cell columnSpan={{ xs: 6, sm: 2, md: 3, lg: 4, xl: 4 }}>
                              <TextField
                                label="Card Border radius"
                                type="number"
                                min={0}
                                value={customizedata?.productCardBorderRadius}
                                onChange={(value) => handleChangeValue("productCardBorderRadius", value)}
                              />
                            </Grid.Cell>
                            <Grid.Cell columnSpan={{ xs: 6, sm: 2, md: 3, lg: 4, xl: 4 }}>
                              <TextField
                                label="Image height"
                                type="number"
                                min={0}
                                value={customizedata?.productCardImageHeight}
                                onChange={(value) => handleChangeValue("productCardImageHeight", value)}
                              />
                            </Grid.Cell>
                          </Grid>
                        </BlockStack>
                      </Box>
                      <Divider />
                      <Box padding={"400"}>
                        <BlockStack gap={"200"}>
                          <Text as="h2" variant="headingMd">
                            Footer
                          </Text>
                          <Grid gap={{ xs: "1rem", sm: "1rem", md: "1rem", lg: "1rem", xl: "1rem" }}>
                            {fieldsFooter?.map((field) => (
                              <Grid.Cell key={field.key} columnSpan={{ xs: 6, sm: 2, md: 3, lg: 4, xl: 4 }}>
                                <ColorField
                                  field={field}
                                  value={customizedata[field.key]}
                                  handleChangeValue={(key, value) => handleChangeValue(key, value)}
                                  popoverActive={popoverState[field.key]}
                                  togglePopover={togglePopover(field.key)}
                                  colorPickerFunc={colorPickerFunc}
                                  colorPicker={colorPicker}
                                />
                              </Grid.Cell>
                            ))}
                            <Grid.Cell columnSpan={{ xs: 6, sm: 2, md: 3, lg: 4, xl: 4 }}>
                              <TextField
                                label="Selected product card border radius"
                                type="number"
                                min={0}
                                value={customizedata?.selectedProductCardBorderRadius}
                                onChange={(value) => handleChangeValue("selectedProductCardBorderRadius", value)}
                              />
                            </Grid.Cell>
                          </Grid>
                        </BlockStack>
                      </Box>
                    </Card>
                  </>
                )}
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

const ColorField = ({
  field,
  value,
  handleChangeValue,
  popoverActive,
  togglePopover,
  colorPickerFunc,
  colorPicker,
}) => {
  return (
    <TextField
      label={field?.label}
      value={value || ""}
      onChange={(value) => handleChangeValue(field?.key, value)}
      autoComplete="off"
      prefix="#"
      connectedLeft={
        <Popover
          active={popoverActive}
          activator={
            <button
              onClick={togglePopover}
              type="button"
              tabIndex="0"
              style={{
                borderRadius: "3px",
                border: "none",
                padding: "0",
                margin: "0",
                display: "flex",
                cursor: "pointer",
                outline: "none",
              }}
            >
              <div
                style={{
                  borderRadius: "3px",
                  height: "2rem",
                  width: "2rem",
                  background:
                    "repeating-conic-gradient(#fff 0deg, #fff 25%, #f6f6f7 0deg, #f6f6f7 50%) center / 0.5rem 0.5rem",
                  boxShadow: "rgba(0, 0, 0, 0.19) 0px 0px 0px 1px inset",
                  flexShrink: 0,
                }}
              >
                <div
                  style={{
                    borderRadius: "inherit",
                    boxShadow: "inherit",
                    height: "100%",
                    width: "100%",
                    background: `#${value}`,
                  }}
                ></div>
              </div>
            </button>
          }
          autofocusTarget="first-node"
          onClose={togglePopover}
        >
          <ColorPicker onChange={(newColor) => colorPickerFunc(newColor, field?.key)} color={colorPicker} />
        </Popover>
      }
    />
  );
};
