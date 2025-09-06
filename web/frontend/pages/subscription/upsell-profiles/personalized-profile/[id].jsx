import {
  Autocomplete,
  BlockStack,
  Box,
  Button,
  ButtonGroup,
  Card,
  Checkbox,
  ChoiceList,
  Divider,
  EmptyState,
  FormLayout,
  Icon,
  InlineGrid,
  InlineStack,
  Layout,
  Link,
  Modal,
  Page,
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
} from "@shopify/polaris";
import React, { useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { useAppBridge, useNavigate } from "@shopify/app-bridge-react";
import {
  CircleCancelMinor,
  CollectionsMajor,
  DeleteMajor,
  DragHandleMinor,
  EditMajor,
  PlusMinor,
  ProductsFilledMinor,
  SearchMajor,
  SearchMinor,
  TickSmallMinor,
} from "@shopify/polaris-icons";
import { getSessionToken } from "@shopify/app-bridge-utils";
import axios from "axios";
import { DragDropContext, Draggable, Droppable } from "react-beautiful-dnd";
import { CKEditor } from "@ckeditor/ckeditor5-react";
import ClassicEditor from "@ckeditor/ckeditor5-build-classic";
import BreadCrumbs from "../../../../components/BreadCrumbs";
import { AppContext } from "../../../../components";
import { useLocation } from "react-router-dom";

export default function CreatePersonalizedProfile() {
  const navigate = useNavigate();
  const appBridge = useAppBridge();
  const location = useLocation();
  const profileId = location?.pathname?.split("/").pop();
  const { apiUrl, appUrl, selectedApp, setSelectedApp } = useContext(AppContext);
  const [loading, setLoading] = useState(true);
  const [btnLoading, setBtnLoading] = useState(false);
  const [errorToast, setErrorToast] = useState(false);
  const [successToast, setSuccessToast] = useState(false);
  const [toastMsg, setToastMsg] = useState("");
  const [status, setStatus] = useState(false);

  const [data, setData] = useState({
    name: "",
    upsell_header_text: "",
    upsell_items_to_show: ["continue_showing_above_recommended_items_only"],
  });

  const [errors, setErrors] = useState({});

  const debounceTimer = useRef(null);

  const [upsellSettings, setUpsellSettings] = useState({
    purchaseOptions: "one-time-subscription",
    oneTimeDiscountType: "none",
    oneTimeDiscountValue: 0,
    subscriptionDiscountType: "selling-plan",
    subscriptionDiscountValue: 0,
  });

  const [displayRulesArray, setDisplayRulesArray] = useState([]);
  const [inputValueRule, setInputValueRule] = useState([]);
  const [selectedOptionsRule, setSelectedOptionsRule] = useState([]);
  const [textFieldValue, setTextFieldValue] = useState([]);
  const [textFieldErrors, setTextFieldErrors] = useState([]);
  const [selectConditionValue, setSelectConditionValue] = useState([]);
  const deselectedOptions = useMemo(
    () => [
      {
        label: (
          <Text as="h3" variant="headingMd">
            Subscription based
          </Text>
        ),
        value: "subscription_based",
        disabled: true,
      },
      // { label: "Type of subscription plan", value: "type_of_subscription_plan" },
      { label: "Total specific subscription orders", value: "total_specific_subscription_orders" },
      { label: "Total specific subscription spent", value: "total_specific_subscription_spent" },
      { label: "Discount code present", value: "discount_code_present" },
      { label: "Discount code not present", value: "discount_code_not_present" },
      {
        label: (
          <Text as="h3" variant="headingMd">
            Product based
          </Text>
        ),
        value: "product_based",
        disabled: true,
      },
      { label: "Products in subscription (any of)", value: "products_in_subscription_any_of" },
      { label: "Products not in subscription (any of)", value: "products_not_in_subscription_any_of" },
      // { label: "Specific collection products present (any of)", value: "specific_collection_products_present_any_of" },
      { label: "Number of products in subscription", value: "number_of_products_in_subscription" },
      // { label: "Weight of products (in grams)", value: "weight_of_products_in_grams" },
      { label: "Product title", value: "product_title" },
      { label: "Variant title", value: "variant_title" },
      {
        label: (
          <Text as="h3" variant="headingMd">
            Customer based
          </Text>
        ),
        value: "customer_based",
        disabled: true,
      },
      { label: "Total customer orders", value: "total_customer_orders" },
      { label: "Total customer spent", value: "total_customer_spent" },
      // { label: "Total subscription orders", value: "total_subscription_orders" },
      // { label: "Total subscription spent", value: "total_subscription_spent" },
      { label: "Customer tag present", value: "customer_tag_present" },
      { label: "Customer tag not present", value: "customer_tag_not_present" },
      // {
      //   label: (
      //     <Text as="h3" variant="headingMd">
      //       Bundle based
      //     </Text>
      //   ),
      //   value: "customer_based",
      //   disabled: true,
      // },
      // { label: "Bundles in subscription (any of)", value: "bundles_in_subscription_any_of" },
      // { label: "Bundles not in subscription (any of)", value: "bundles_not_in_subscription_any_of" },
      // {
      //   label: (
      //     <Text as="h3" variant="headingMd">
      //       Demographic based
      //     </Text>
      //   ),
      //   value: "demographic_based",
      //   disabled: true,
      // },
      // { label: "Country", value: "country" },
    ],
    [],
  );

  const [optionsRule, setOptionsRule] = useState(deselectedOptions);

  const [toggleLoadProducts, setToggleLoadProducts] = useState(false);
  const [toggleLoadCollections, setToggleLoadCollections] = useState(false);

  const [modalSearch, setModalSearch] = useState("");
  const [modalLoading, setModalLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalType, setModalType] = useState("");
  const [modalContext, setModalContext] = useState("");
  const [nextPageUrl, setNextPageUrl] = useState("");

  const [modalProductsList, setModalProductsList] = useState([]);

  const [collectionsList, setCollectionsList] = useState([]);

  const [upsellSettingsModal, setUpsellSettingsModal] = useState(false);

  // Add these new state variables
  const [editingVariant, setEditingVariant] = useState(null);
  const [editingProduct, setEditingProduct] = useState(null);

  const [selectedRecommendedProducts, setSelectedRecommendedProducts] = useState([]);
  const [recommendedProducts, setRecommendedProducts] = useState([]);

  const [ruleIndex, setRuleIndex] = useState("");
  const [subRuleIndex, setSubRuleIndex] = useState("");

  const [selectedProductsInSubscription, setSelectedProductsInSubscription] = useState([]);
  const [productsInSubscription, setProductsInSubscription] = useState([]);

  const [activeProductListModal, setActiveProductListModal] = useState(false);

  const [selectedCollectionInSubscription, setSelectedCollectionInSubscription] = useState(null);
  const [collectionsInSubscription, setCollectionsInSubscription] = useState(null);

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
      const response = await axios.get(`${apiUrl}subscription-upsell-profile-detail/${profileId}`, {
        headers: {
          Authorization: `Bearer ${sessionToken}`,
        },
      });
      const { profile } = response?.data;
      const data = profile?.data && JSON.parse(profile.data);
      setStatus(data?.status);
      setData((prev) => ({
        ...prev,
        name: data?.name || "",
        upsell_header_text: data?.upsellHeaderText || "",
        upsell_items_to_show: data?.upsellItemsToShow || ["continue_showing_above_recommended_items_only"],
      }));

      const resultArraySelectedOptionsRule = data?.custom_rules?.map((rule) => {
        const innerArray = rule?.custom_sub_rules.map((subRule) => {
          if (subRule && subRule.rule_name) {
            return [subRule.rule_name];
          }
          return [];
        });
        return innerArray;
      });

      const resultArrayInputValueRule = data?.custom_rules?.map((rule) => {
        const uniqueRuleNames = new Set();
        rule?.custom_sub_rules.forEach((subRule) => {
          if (subRule && subRule.rule_name) {
            const ruleName = deselectedOptions?.find((item) => item?.value == subRule.rule_name);
            if (ruleName) {
              uniqueRuleNames.add(ruleName.label);
            }
          }
        });
        return Array.from(uniqueRuleNames);
      });

      const updatedSelectConditionValue = data?.custom_rules?.map((rule) => {
        return rule.custom_sub_rules.map((subRule) => {
          return subRule.selected_condition_select_value;
        });
      });

      const updatedTextFieldValue = data?.custom_rules?.map((rule) =>
        rule?.custom_sub_rules.map((subRule) => ({
          selected_condition_min_value: subRule.selected_condition_min_value || "",
          selected_condition_max_value: subRule.selected_condition_max_value || "",
          ...(subRule.selected_condition_input_value && {
            selected_condition_input_value: subRule.selected_condition_input_value || "",
          }),
          ...(subRule.selected_condition_discount_code && {
            selected_condition_discount_code: subRule.selected_condition_discount_code || "",
          }),
        })),
      );

      setDisplayRulesArray(data?.custom_rules || []);
      setSelectedOptionsRule(resultArraySelectedOptionsRule || []);
      setInputValueRule(resultArrayInputValueRule || []);
      setTextFieldValue(updatedTextFieldValue || []);
      setSelectConditionValue(updatedSelectConditionValue || []);
      setRecommendedProducts(data?.products || []);
      setLoading(false);
    } catch (error) {
      setLoading(false);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const fetchProducts = async () => {
    let sessionToken = await getSessionToken(appBridge);
    try {
      const response = await axios.get(`${apiUrl}product-variants?search=${modalSearch}`, {
        headers: {
          Authorization: `Bearer ${sessionToken}`,
        },
      });
      const { products } = response?.data;
      setModalProductsList(products?.data);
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
      fetchProducts();
    }
  }, [toggleLoadProducts, modalSearch]);

  const fetchCollections = async () => {
    let sessionToken = await getSessionToken(appBridge);
    try {
      const response = await axios.get(`${apiUrl}get-all-collections?search=${modalSearch}`, {
        headers: {
          Authorization: `Bearer ${sessionToken}`,
        },
      });
      if (response?.status == 200) {
        setCollectionsList(response?.data?.all_collections);
        setModalLoading(false);
        setToggleLoadCollections(false);
      }
    } catch (error) {
      setModalLoading(false);
      setToggleLoadCollections(false);
    } finally {
      setModalLoading(false);
      setToggleLoadCollections(false);
    }
  };

  useEffect(() => {
    if (toggleLoadCollections) {
      fetchCollections();
    }
  }, [toggleLoadCollections, modalSearch]);

  const handleChangeData = useCallback((field, value) => {
    setData((prev) => ({ ...prev, [field]: value }));
    setUpsellSettings((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [`${field}Error`]: "" }));
  }, []);

  const handleSelectConditionChange = useCallback((value, rowIndex, colIndex) => {
    setSelectConditionValue((prev) => {
      const updatedValues = prev.length > 0 ? [...prev] : [[]];
      if (!Array.isArray(updatedValues[rowIndex])) {
        updatedValues[rowIndex] = Array.from({ length: colIndex + 1 }, () => null);
      }
      updatedValues[rowIndex][colIndex] = value || "";
      return updatedValues;
    });

    setDisplayRulesArray((prevState) => {
      return prevState.map((row, i) => {
        if (i === rowIndex && row.custom_sub_rules) {
          return {
            ...row,
            custom_sub_rules: row.custom_sub_rules.map((col, j) => {
              if (j === colIndex) {
                return {
                  ...col,
                  selected_condition_select_value: value,
                };
              }
              return col;
            }),
          };
        }
        return row;
      });
    });
  }, []);

  const handleTextFieldValueChange = useCallback((key, value, rowIndex, colIndex) => {
    // Handle the textFieldValue state
    setTextFieldValue((prev) => {
      const updatedValues = [...prev];

      // Initialize row if it doesn't exist
      if (!updatedValues[rowIndex]) {
        updatedValues[rowIndex] = [];
      }

      // Initialize column if it doesn't exist or is not an object
      if (!updatedValues[rowIndex][colIndex] || typeof updatedValues[rowIndex][colIndex] !== "object") {
        updatedValues[rowIndex][colIndex] = {};
      }

      // Update the specific value
      updatedValues[rowIndex][colIndex] = {
        ...updatedValues[rowIndex][colIndex],
        [key]: value,
      };

      return updatedValues;
    });

    setDisplayRulesArray((prevState) => {
      return prevState.map((row, i) => {
        if (i === rowIndex && row.custom_sub_rules) {
          return {
            ...row,
            custom_sub_rules: row.custom_sub_rules.map((col, j) => {
              if (j === colIndex) {
                return {
                  ...col,
                  [key]: value === "" ? null : value, // Store null if empty
                  selected_condition_min_value:
                    key === "selected_condition_min_value"
                      ? value === ""
                        ? null
                        : Number(value)
                      : col.selected_condition_min_value,
                  selected_condition_max_value:
                    key === "selected_condition_max_value"
                      ? value === ""
                        ? null
                        : Number(value)
                      : col.selected_condition_max_value,
                };
              }
              return col;
            }),
          };
        }
        return row;
      });
    });

    // Remove the error for the specific field being changed
    setTextFieldErrors((prevErrors) => {
      const updatedErrors = [...prevErrors];

      if (!updatedErrors[rowIndex]) {
        updatedErrors[rowIndex] = [];
      }

      if (!updatedErrors[rowIndex][colIndex]) {
        updatedErrors[rowIndex][colIndex] = {};
      }

      updatedErrors[rowIndex][colIndex] = {
        ...updatedErrors[rowIndex][colIndex],
        [key]: "",
      };

      return updatedErrors;
    });
  }, []);

  const handleChangeDisplayRuleArray = () => {
    const newCustomRule = {
      id: displayRulesArray?.length + 1, // You need to implement or use a function to generate a unique ID
      rule_name: `rule_${displayRulesArray?.length + 1}`,
      custom_sub_rules: [
        {
          id: displayRulesArray?.length + 1, // You need to implement or use a function to generate a unique ID
          sub_rule_name: `sub_rule_${displayRulesArray?.length + 1}`,
          rule_id: "",
          rule_name: "",
        },
        // Add additional sub-rules as needed
      ],
    };

    // Update the state with the new custom rule
    setDisplayRulesArray((prevDisplayRulesArray) => [...prevDisplayRulesArray, newCustomRule]);
  };

  const handleAddOrRule = (ruleIndex) => {
    setDisplayRulesArray((prevState) => {
      const updatedState = JSON.parse(JSON.stringify(prevState));
      const newSubRule = {
        id: updatedState[ruleIndex].custom_sub_rules?.length + 1,
        sub_rule_name: `sub_rule_${updatedState[ruleIndex].custom_sub_rules?.length + 1}`,
        rule_id: "",
        rule_name: "",
      };
      updatedState[ruleIndex].custom_sub_rules.push(newSubRule);
      return updatedState;
    });
  };

  const handleRemoveItem = (i, j) => {
    // Create a copy of displayRulesArray
    const updatedRulesArray = [...displayRulesArray];

    // Remove the custom_sub_rules at index j from customRule at index i
    updatedRulesArray[i].custom_sub_rules.splice(j, 1);

    // If there are no more custom_sub_rules, remove the customRule as well
    if (updatedRulesArray[i].custom_sub_rules?.length === 0) {
      updatedRulesArray.splice(i, 1);
    }

    // Update the state to trigger a re-render
    setDisplayRulesArray(updatedRulesArray);

    setTextFieldValue((prev) => {
      const updatedValues = [...prev];

      // Check if updatedValues[i] exists and is an array
      if (Array.isArray(updatedValues[i])) {
        // Remove the value at index j
        updatedValues[i].splice(j, 1);

        // If the array at updatedValues[i] is empty after removal, remove it as well
        if (updatedValues[i]?.length === 0) {
          updatedValues.splice(i, 1);
        }
      }

      return updatedValues;
    });

    setInputValueRule((prev) => {
      const updatedValues = [...prev];

      // Check if updatedValues[i] exists and is an array
      if (Array.isArray(updatedValues[i])) {
        // Remove the value at index j
        updatedValues[i].splice(j, 1);

        // If the array at updatedValues[i] is empty after removal, remove it as well
        if (updatedValues[i]?.length === 0) {
          updatedValues.splice(i, 1);
        }
      }

      return updatedValues;
    });

    setSelectedOptionsRule((prev) => {
      const updatedValues = [...prev];
      // Check if updatedValues[i] exists and is an array
      if (Array.isArray(updatedValues[i])) {
        // Remove the value at index j
        updatedValues[i].splice(j, 1);

        // If the array at updatedValues[i] is empty after removal, remove it as well
        if (updatedValues[i]?.length === 0) {
          updatedValues.splice(i, 1);
        }
      }

      return updatedValues;
    });

    setSelectConditionValue((prev) => {
      const updatedValues = [...prev];
      // Check if updatedValues[i] exists and is an array
      if (Array.isArray(updatedValues[i])) {
        // Remove the value at index j
        updatedValues[i].splice(j, 1);

        // If the array at updatedValues[i] is empty after removal, remove it as well
        if (updatedValues[i]?.length === 0) {
          updatedValues.splice(i, 1);
        }
      }

      return updatedValues;
    });
  };

  const updateTextRule = useCallback(
    (value, rowIndex, colIndex) => {
      setInputValueRule((prev) => {
        const updatedValues = prev?.length > 0 ? [...prev] : [[]];
        if (!Array.isArray(updatedValues[rowIndex])) {
          updatedValues[rowIndex] = Array.from({ length: colIndex + 1 }, () => null);
        }
        updatedValues[rowIndex][colIndex] = value ? value : "";
        return updatedValues;
      });

      if (value === "") {
        setOptionsRule(deselectedOptions);
        return;
      }

      const filterRegex = new RegExp(value, "i");
      const resultOptions = deselectedOptions.filter((option) => option.label.match(filterRegex));
      setOptionsRule(resultOptions);
    },
    [deselectedOptions],
  );

  const updateSelectionRule = useCallback(
    (selected, rowIndex, colIndex) => {
      const selectedValue = selected.map((selectedItem) => {
        const matchedOption = optionsRule.find((option) => {
          return option.value == selectedItem;
        });
        return matchedOption && matchedOption.value;
      });
      const selectedLabel = selected.map((selectedItem) => {
        const matchedOption = optionsRule.find((option) => {
          return option.value == selectedItem;
        });
        return matchedOption && matchedOption.label;
      });

      setSelectedOptionsRule((prevValues) => {
        const updatedValues = prevValues?.length > 0 ? [...prevValues] : [[]];
        if (!Array.isArray(updatedValues[rowIndex])) {
          updatedValues[rowIndex] = Array.from({ length: colIndex + 1 }, () => null);
        }
        updatedValues[rowIndex][colIndex] = selected;
        return updatedValues;
      });

      setInputValueRule((prev) => {
        const updatedValues = prev?.length > 0 ? [...prev] : [[]];
        if (!Array.isArray(updatedValues[rowIndex])) {
          updatedValues[rowIndex] = Array.from({ length: colIndex + 1 }, () => null);
        }
        updatedValues[rowIndex][colIndex] = selectedLabel ? selectedLabel : "";
        return updatedValues;
      });

      setSelectConditionValue((prev) => {
        const updatedValues = prev?.length > 0 ? [...prev] : [[]];
        if (!Array.isArray(updatedValues[rowIndex])) {
          updatedValues[rowIndex] = Array.from({ length: colIndex + 1 }, () => null);
        }
        updatedValues[rowIndex][colIndex] =
          selected[0] === "product_title" ? "contains" : selected[0] === "variant_title" ? "contains" : "";
        return updatedValues;
      });

      setTextFieldValue((prev) => {
        const updatedValues = prev?.length > 0 ? [...prev] : [[]];
        if (!Array.isArray(updatedValues[rowIndex])) {
          updatedValues[rowIndex] = Array.from({ length: colIndex + 1 }, () => null);
        }
        updatedValues[rowIndex][colIndex] = "";
        return updatedValues;
      });

      // Update the rule_id in the displayRulesArray
      setDisplayRulesArray((prevState) => {
        return prevState.map((row, i) => {
          if (i === rowIndex && row.custom_sub_rules) {
            return {
              ...row,
              custom_sub_rules: row.custom_sub_rules.map((col, j) => {
                if (j === colIndex) {
                  return {
                    ...col,
                    rule_id: j + 1,
                    rule_name: selectedValue[0],
                    selected_condition_select_value:
                      selectedValue[0] === "product_title"
                        ? "contains"
                        : selectedValue[0] === "variant_title"
                        ? "contains"
                        : "",
                    selected_condition_input_value: null,
                    selected_condition_min_value: null,
                    selected_condition_max_value: null,
                    selected_condition_discount_code: null,
                    products_in_subscription: [],
                  };
                }
                return col;
              }),
            };
          }
          return row;
        });
      });

      // Remove the rule_name error for the specific field
      setTextFieldErrors((prevErrors) => {
        const updatedErrors = prevErrors?.length > 0 ? [...prevErrors] : [[]];
        if (!Array.isArray(updatedErrors[rowIndex])) {
          updatedErrors[rowIndex] = Array.from({ length: colIndex + 1 }, () => ({}));
        }
        updatedErrors[rowIndex][colIndex] = {
          ...updatedErrors[rowIndex][colIndex],
          rule_name: "", // Clear the rule_name error
        };
        return updatedErrors;
      });
    },
    [optionsRule],
  );

  const handleModalOpenRule = useCallback(
    (type, context, rowIndex, colIndex, selected) => {
      setRuleIndex(rowIndex);
      setSubRuleIndex(colIndex);
      setModalType(type);
      setModalContext(context);
      setModalLoading(true);
      setModalOpen(true);
      setModalSearch("");

      if (type === "products" && context === "products_in_subscription") {
        setSelectedProductsInSubscription(selected || []);
        setProductsInSubscription(selected || []);
      } else if (type === "collections" && context === "specific_collection_products_present") {
        setSelectedCollectionInSubscription(selected || null);
        setCollectionsInSubscription(selected || null);
      }

      switch (type) {
        case "products":
          setModalSearch("");
          setToggleLoadProducts(true);
          break;
        case "collections":
          setModalSearch("");
          setToggleLoadCollections(true);
          break;
      }
    },
    [modalOpen],
  );

  const handleSelectedProductListModal = useCallback(
    (type, context, selectedList, rowIndex, colIndex) => {
      if (type === "products" && context === "products_in_subscription") {
        setSelectedProductsInSubscription(selectedList);
        setProductsInSubscription(selectedList);
      } else if (type === "collections" && context === "specific_collection_products_present") {
        setSelectedCollectionInSubscription(selectedList);
        setCollectionsInSubscription(selectedList);
      }
      setRuleIndex(rowIndex);
      setSubRuleIndex(colIndex);
      setModalType(type);
      setModalContext(context);
      setActiveProductListModal(!activeProductListModal);
    },
    [activeProductListModal],
  );

  const handleModalOpen = (type, context) => {
    setModalType(type);
    setModalContext(context);
    setModalLoading(true);
    setModalOpen(true);

    setUpsellSettings({
      purchaseOptions: "one-time-subscription",
      oneTimeDiscountType: "none",
      oneTimeDiscountValue: 0,
      subscriptionDiscountType: "selling-plan",
      subscriptionDiscountValue: 0,
    });

    setModalSearch("");
    setToggleLoadProducts(true);
  };

  const handleModalSearchChange = useCallback(
    (value, type) => {
      setModalSearch(value);
      setModalLoading(true);

      // Clear the previous debounce timer
      if (debounceTimer.current) {
        clearTimeout(debounceTimer.current);
      }

      debounceTimer.current = setTimeout(() => {
        switch (type) {
          case "products":
            setToggleLoadProducts(true);
            break;
          case "collections":
            setToggleLoadCollections(true);
            break;
          default:
            break;
        }
      }, 300);
    },
    [modalSearch],
  );

  // ------------------------- PRODUCTS -------------------------

  const updateSelectedProductVariantIds = (product, variants, modalContext) => {
    let selectedIds =
      modalContext === "recommended" ? [...selectedRecommendedProducts] : [...selectedProductsInSubscription];

    // Find the entry for this product
    const productEntry = selectedIds?.find(
      (entry) => Number(entry.shopify_product_id) === Number(product.shopify_product_id),
    );

    if (variants.length === 0) {
      selectedIds = selectedIds.filter(
        (entry) => Number(entry.shopify_product_id) !== Number(product.shopify_product_id),
      );
    } else if (productEntry) {
      productEntry.product_variants = variants;
    } else {
      // Add new product with variants and default upsellSettings
      selectedIds.push({
        shopify_product_id: product.shopify_product_id,
        product_title: product?.title,
        product_image: product?.image,
        product_price: product?.price,
        product_variants: variants,
      });
    }

    if (modalContext === "recommended") {
      setSelectedRecommendedProducts(selectedIds);
    } else {
      setSelectedProductsInSubscription(selectedIds);
    }
  };

  const handleParentCheckboxChange = (product, modalContext) => {
    const selectedIds =
      modalContext === "recommended" ? [...selectedRecommendedProducts] : [...selectedProductsInSubscription];
    const productEntry = selectedIds?.find(
      (entry) => Number(entry.shopify_product_id) === Number(product.shopify_product_id),
    );

    if (productEntry) {
      updateSelectedProductVariantIds(product, [], modalContext);
    } else {
      const variants = product?.variants?.map((variant) => ({
        shopify_variant_id: variant.shopify_variant_id,
        variant_title: variant.title, // Include variant title here
        variant_price: variant.price, // Include variant price here
      }));
      updateSelectedProductVariantIds(product, variants, modalContext);
    }
  };

  const handleChildCheckboxChange = (product, variant, modalContext) => {
    const selectedIds =
      modalContext === "recommended" ? [...selectedRecommendedProducts] : [...selectedProductsInSubscription];
    const productEntry = selectedIds?.find(
      (entry) => Number(entry.shopify_product_id) === Number(product?.shopify_product_id),
    );
    let variants = productEntry ? [...productEntry.product_variants] : [];

    const variantExists = variants?.some((v) => Number(v.shopify_variant_id) === Number(variant.shopify_variant_id));

    if (variantExists) {
      variants = variants?.filter((v) => Number(v.shopify_variant_id) !== Number(variant.shopify_variant_id));
    } else {
      // Select the variant
      variants.push({
        shopify_variant_id: variant.shopify_variant_id,
        variant_title: variant.title,
        variant_price: variant.price,
      });
    }

    // Update product and variant selections
    updateSelectedProductVariantIds(product, variants, modalContext);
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

      setNextPageUrl(products?.next_page_url || "");
      setModalLoading(false);
      setToggleLoadProducts(false);
    } catch (error) {
      setModalLoading(false);
    } finally {
      setModalLoading(false);
    }
  };

  // ------------------------- RECOMMENDED PRODUCTS -------------------------

  const handleSelectRecommendedProducts = () => {
    // Apply current upsellSettings to newly selected products and their variants
    const updatedProducts = selectedRecommendedProducts?.map((product) => ({
      ...product,
      product_variants: product.product_variants.map((variant) => ({
        ...variant,
        upsellSettings: variant.upsellSettings || { ...upsellSettings },
      })),
    }));

    setSelectedRecommendedProducts(updatedProducts);
    setModalOpen(false);
    setUpsellSettingsModal(true);
  };

  const handleEditVariantSettings = (product, variant) => {
    // Store the product and variant being edited
    setEditingProduct(product);
    setEditingVariant(variant);

    // Load the variant's existing settings
    setUpsellSettings(
      variant.upsellSettings || {
        purchaseOptions: "one-time-subscription",
        oneTimeDiscountType: "none",
        oneTimeDiscountValue: 0,
        subscriptionDiscountType: "selling-plan",
        subscriptionDiscountValue: 0,
      },
    );
    setUpsellSettingsModal(true);
  };

  const handleSaveRecommendedProducts = () => {
    if (editingVariant && editingProduct) {
      // Update only the specific variant's settings
      const updatedProducts = recommendedProducts.map((product) => {
        if (Number(product.shopify_product_id) === Number(editingProduct.shopify_product_id)) {
          return {
            ...product,
            product_variants: product.product_variants.map((variant) => {
              if (Number(variant.shopify_variant_id) === Number(editingVariant.shopify_variant_id)) {
                return {
                  ...variant,
                  upsellSettings: { ...upsellSettings },
                };
              }
              return variant;
            }),
          };
        }
        return product;
      });

      setSelectedRecommendedProducts(updatedProducts);

      // Update recommendedProducts only if the product exists there
      setRecommendedProducts((prevRecommendedProducts) => {
        return prevRecommendedProducts.map((product) => {
          if (Number(product.shopify_product_id) === Number(editingProduct.shopify_product_id)) {
            return updatedProducts.find((p) => Number(p.shopify_product_id) === Number(product.shopify_product_id));
          }
          return product;
        });
      });

      // Reset editing states
      setEditingVariant(null);
      setEditingProduct(null);
    } else {
      // Handle bulk update for newly added products
      const updatedProducts = selectedRecommendedProducts?.map((product) => ({
        ...product,
        product_variants: product.product_variants.map((variant) => ({
          ...variant,
          upsellSettings: { ...upsellSettings },
        })),
      }));

      setSelectedRecommendedProducts(updatedProducts);

      // Update recommendedProducts while preserving existing products
      setRecommendedProducts((prevRecommendedProducts) => {
        const newRecommendedProducts = [...prevRecommendedProducts];

        updatedProducts.forEach((updatedProduct) => {
          const existingProductIndex = newRecommendedProducts.findIndex(
            (p) => Number(p.shopify_product_id) === Number(updatedProduct?.shopify_product_id),
          );

          if (existingProductIndex === -1) {
            // Product doesn't exist, add it
            newRecommendedProducts.push(updatedProduct);
          } else {
            // Product exists, check variants
            const existingProduct = newRecommendedProducts[existingProductIndex];
            const updatedVariants = [...existingProduct.product_variants];

            updatedProduct.product_variants.forEach((newVariant) => {
              const existingVariantIndex = updatedVariants.findIndex(
                (v) => Number(v.shopify_variant_id) === Number(newVariant.shopify_variant_id),
              );

              if (existingVariantIndex === -1) {
                // Variant doesn't exist, add it
                updatedVariants.push(newVariant);
              } else {
                // Update existing variant
                updatedVariants[existingVariantIndex] = newVariant;
              }
            });

            // Update product with merged variants
            newRecommendedProducts[existingProductIndex] = {
              ...existingProduct,
              product_variants: updatedVariants,
            };
          }
        });

        return newRecommendedProducts;
      });
    }

    setUpsellSettingsModal(false);
    setUpsellSettings({
      purchaseOptions: "one-time-subscription",
      oneTimeDiscountType: "none",
      oneTimeDiscountValue: 0,
      subscriptionDiscountType: "selling-plan",
      subscriptionDiscountValue: 0,
    });
    setSelectedRecommendedProducts([]);
  };

  const handleDeleteVariant = (productId, variantId) => {
    // Helper function to handle the deletion logic
    const updateProductsList = (prevProducts) => {
      const updatedProducts = [...prevProducts];
      const productIndex = updatedProducts.findIndex(
        (product) => Number(product.shopify_product_id) === Number(productId),
      );

      if (productIndex === -1) return prevProducts;

      const product = updatedProducts[productIndex];

      // If this is the only variant, remove the entire product
      if (product.product_variants.length === 1) {
        return updatedProducts.filter((p) => Number(p.shopify_product_id) !== Number(productId));
      }

      // Otherwise, just remove the specific variant
      product.product_variants = product.product_variants.filter(
        (variant) => Number(variant.shopify_variant_id) !== Number(variantId),
      );

      return updatedProducts;
    };

    setSelectedRecommendedProducts((prevProducts) => updateProductsList(prevProducts));
    setRecommendedProducts((prevProducts) => updateProductsList(prevProducts));
  };

  // Drag and drop handling
  const handleOnDragEnd = ({ source, destination }) => {
    if (!destination) return;
    const reorderedItems = Array.from(recommendedProducts);
    const [reorderedItem] = reorderedItems.splice(source.index, 1);
    reorderedItems.splice(destination.index, 0, reorderedItem);
    setRecommendedProducts(reorderedItems);
  };

  // ------------------------- PRODUCTS IN SUBSCRIPTION -------------------------

  const handleSelectProductsInSubscription = () => {
    setProductsInSubscription(selectedProductsInSubscription);

    setDisplayRulesArray((prevState) => {
      return prevState.map((row, i) => {
        if (i === ruleIndex && row.custom_sub_rules) {
          return {
            ...row,
            custom_sub_rules: row.custom_sub_rules.map((col, j) => {
              if (j === subRuleIndex) {
                return {
                  ...col,
                  products_in_subscription: selectedProductsInSubscription,
                };
              }
              return col;
            }),
          };
        }
        return row;
      });
    });

    setModalOpen(false);
    setSelectedProductsInSubscription([]);
    setProductsInSubscription([]);
  };

  // ------------------------- COLLECTIONS IN SUBSCRIPTION -------------------------

  const handleSelectCollection = (collection) => {
    setSelectedCollectionInSubscription(collection || null);
  };

  const handleSelectCollectionsInSubscription = () => {
    setCollectionsInSubscription(selectedCollectionInSubscription);

    setDisplayRulesArray((prevState) => {
      return prevState.map((row, i) => {
        if (i === ruleIndex && row.custom_sub_rules) {
          return {
            ...row,
            custom_sub_rules: row.custom_sub_rules.map((col, j) => {
              if (j === subRuleIndex) {
                return {
                  ...col,
                  specific_collection_products_present: selectedCollectionInSubscription,
                };
              }
              return col;
            }),
          };
        }
        return row;
      });
    });

    setModalOpen(false);
    setSelectedCollectionInSubscription([]);
    setCollectionsInSubscription([]);
  };

  const validateFields = () => {
    let valid = true;
    let newErrors = {};

    // Validate name field
    if (!data?.name?.trim()) {
      newErrors.nameError = "Profile's name can't be blank.";
      valid = false;
    }

    // Set errors state with the new errors
    setErrors(newErrors);

    // Validate recommended products
    if (recommendedProducts?.length === 0) {
      setErrorToast(true);
      setToastMsg("Please select at least 1 item to proceed.");
      return false;
    }

    // Validate display rules
    if (displayRulesArray?.length === 0) {
      setErrorToast(true);
      setToastMsg("Please select at least 1 condition to proceed.");
      return false;
    }

    // Validate rule names in display rules
    if (displayRulesArray?.length) {
      const updatedErrors = displayRulesArray.map((rule, rowIndex) => {
        return rule.custom_sub_rules.map((subRule, colIndex) => {
          const errors = {
            rule_name: subRule.rule_name?.trim() === "" ? "Condition is required." : "",
          };

          if (errors.rule_name) {
            valid = false;
          }

          return errors;
        });
      });

      setTextFieldErrors(updatedErrors);
    }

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
      const payload = {
        data: {
          name: data?.name,
          status: status,
          custom_rules: displayRulesArray,
          products: recommendedProducts,
          upsellItemsToShow: data?.upsell_items_to_show,
          upsellHeaderText: data?.upsell_header_text,
        },
      };

      const response = await axios.post(`${apiUrl}subscription-upsell-profile-update-save/${profileId}`, payload, {
        headers: {
          Authorization: `Bearer ${sessionToken}`,
        },
      });
      setSuccessToast(true);
      setToastMsg(response.data.message);
      setBtnLoading(false);
      setTimeout(() => {
        navigate("/subscription/upsell-profiles");
      }, 1000);
    } catch (error) {
      setErrorToast(true);
      setToastMsg(error?.response?.data?.message);
      console.error("Error while saving:", error);
      setBtnLoading(false);
    }
  };

  const pages = [
    { name: "Subscription", href: "/", current: false },
    { name: "Upselling", href: "/subscription/upsell-profiles", current: false },
    { name: "Edit personalized profile", href: "#", current: true },
  ];

  return (
    <>
       {/*<BreadCrumbs pages={pages} />*/}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={modalType === "products" ? "Select products" : "Select collections"}
        primaryAction={{
          content: "Select",
          onAction: () => {
            modalType === "products" && modalContext === "recommended"
              ? handleSelectRecommendedProducts()
              : modalType === "products" && modalContext === "products_in_subscription"
              ? handleSelectProductsInSubscription()
              : modalType === "collections" && modalContext === "specific_collection_products_present"
              ? handleSelectCollectionsInSubscription()
              : "";
          },
        }}
        secondaryActions={[
          {
            content: "Cancel",
            onAction: () => setModalOpen(false),
          },
        ]}
      >
        <div className="ModalBodyWrapper flex flex-col h-full">
          <div className="SearchAreaWrapper py-3 px-4 sticky border-b border-solid border-[#ebebeb] bg-[#ffffff]">
            <TextField
              label="Search"
              labelHidden
              type="text"
              placeholder={`Search ${modalType}`}
              value={modalSearch}
              prefix={<Icon source={SearchMajor} tone="base" />}
              onChange={(value) => handleModalSearchChange(value, modalType)}
              clearButton
              onClearButtonClick={() => handleModalSearchChange("", modalType)}
              autoComplete="off"
            />
          </div>
          <div className="ResourceListContainer overflow-auto relative z-10">
            {modalType === "products" ? (
              <Scrollable onScrolledToBottom={handleScrollBottom} shadow className="ScrollableContainer">
                {modalLoading ? (
                  <div className="modal-loading flex justify-center items-center w-full p-4">
                    <Spinner size="large" />
                  </div>
                ) : !modalLoading && modalProductsList?.length > 0 ? (
                  modalProductsList?.map((product, index) => {
                    const productEntry =
                      modalContext === "recommended"
                        ? selectedRecommendedProducts?.find(
                            (entry) => Number(entry.shopify_product_id) === Number(product.shopify_product_id),
                          )
                        : selectedProductsInSubscription?.find(
                            (entry) => Number(entry.shopify_product_id) === Number(product.shopify_product_id),
                          );

                    return (
                      <React.Fragment key={index}>
                        <div
                          className="ResourceItem flex items-center py-2 px-4 cursor-pointer border-b border-solid border-[#ebebeb] bg-[#ffffff]"
                          onClick={() => handleParentCheckboxChange(product, modalContext)}
                        >
                          <div className="ResourceListCheckboxContainer flex mr-3 pointer-events-none min-w-[20px]">
                            <Checkbox
                              labelHidden
                              checked={productEntry}
                              onChange={() => handleParentCheckboxChange(product, modalContext)}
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
                              productEntry?.product_variants?.some(
                                (v) => Number(v.shopify_variant_id) === Number(variant.shopify_variant_id),
                              );

                            return (
                              <div
                                key={j}
                                className="ResourceChild flex items-center py-2 px-4 pl-12 cursor-pointer border-b border-solid border-[#ebebeb] bg-[#ffffff]"
                                onClick={() => handleChildCheckboxChange(product, variant, modalContext)}
                              >
                                <div className="ResourceListCheckboxContainer flex mr-3 pointer-events-none min-w-[20px]">
                                  <Checkbox
                                    labelHidden
                                    checked={isChildChecked}
                                    onChange={() => handleChildCheckboxChange(product, variant, modalContext)}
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
            ) : modalType === "collections" ? (
              <Scrollable shadow className="ScrollableContainer">
                {modalLoading ? (
                  <div className="modal-loading flex justify-center items-center w-full p-4">
                    <Spinner size="large" />
                  </div>
                ) : !modalLoading && collectionsList?.length > 0 ? (
                  collectionsList?.map((collection, index) => {
                    const collectionEntry =
                      Number(selectedCollectionInSubscription?.shopify_collection_id) ===
                      Number(collection.shopify_collection_id);
                    return (
                      <React.Fragment key={index}>
                        <div className="ResourceItem flex items-center py-2 px-4 cursor-pointer border-b border-solid border-[#ebebeb] bg-[#ffffff]">
                          <div className="ResourceListCheckboxContainer flex mr-3 pointer-events-none min-w-[20px]">
                            {collection?.image ? (
                              <Thumbnail size="small" source={collection?.image || ""} alt={collection?.title} />
                            ) : (
                              <SkeletonThumbnail size="small" />
                            )}
                          </div>
                          <div className="RendererContainer flex-grow flex-shrink-0 basis-[0%]">
                            <InlineStack align="space-between" blockAlign="center" gap={"400"} wrap={false}>
                              <Text as="span" variant="bodyMd" fontWeight="regular">
                                {collection?.title}
                              </Text>
                              <Button
                                size="medium"
                                disabled={collectionEntry}
                                textAlign="center"
                                onClick={() => handleSelectCollection(collection)}
                              >
                                <InlineStack gap={"050"}>
                                  {collectionEntry && <Icon tone="subdued" source={TickSmallMinor} />}
                                  {collectionEntry ? "Selected" : "Select"}
                                </InlineStack>
                              </Button>
                            </InlineStack>
                          </div>
                        </div>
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
            ) : (
              ""
            )}
          </div>
        </div>
      </Modal>

      <Modal
        open={upsellSettingsModal}
        onClose={() => {
          setUpsellSettingsModal(false);
          setEditingVariant(null);
          setEditingProduct(null);
        }}
        title={editingVariant ? "Edit settings" : "Upsell settings"}
        primaryAction={{
          content: "Save",
          onAction: handleSaveRecommendedProducts,
        }}
        secondaryActions={[
          {
            content: "Cancel",
            onAction: () => {
              setUpsellSettings({
                purchaseOptions: "one-time-subscription",
                oneTimeDiscountType: "none",
                oneTimeDiscountValue: 0,
                subscriptionDiscountType: "selling-plan",
                subscriptionDiscountValue: 0,
              });
              setUpsellSettingsModal(false);
              setEditingVariant(null);
              setEditingProduct(null);
            },
          },
        ]}
      >
        <Box padding={"400"}>
          <BlockStack gap={"400"}>
            <Select
              label="Purchase options"
              options={[
                { label: "One-time & subscription", value: "one-time-subscription" },
                { label: "One-time", value: "one-time" },
                { label: "Subscription", value: "subscription" },
              ]}
              value={upsellSettings.purchaseOptions}
              onChange={(value) => handleChangeData("purchaseOptions", value)}
              helpText="Subscription options will only be available for products mapped to a selling plan."
            />
            {(upsellSettings?.purchaseOptions === "one-time-subscription" ||
              upsellSettings?.purchaseOptions === "one-time") && (
              <InlineGrid alignItems="center" gap={"400"} columns={["oneThird", "twoThirds"]}>
                <Text as="span" variant="bodyMd">
                  One-time add-on discount:
                </Text>
                <InlineGrid
                  alignItems="center"
                  gap={"200"}
                  columns={upsellSettings?.oneTimeDiscountType !== "none" ? "1fr 1fr" : "1fr"}
                >
                  <Select
                    label="One-time discount type"
                    labelHidden
                    options={[
                      { label: "None", value: "none" },
                      { label: "Percentage", value: "percentage" },
                      { label: "Fixed", value: "fixed" },
                    ]}
                    value={upsellSettings.oneTimeDiscountType}
                    onChange={(value) => handleChangeData("oneTimeDiscountType", value)}
                  />
                  {upsellSettings?.oneTimeDiscountType !== "none" && (
                    <TextField
                      label="Value"
                      labelHidden
                      type="number"
                      min={0}
                      suffix={upsellSettings?.oneTimeDiscountType === "percentage" ? "%" : (window.SHOPCURRENCY || '$')}
                      value={upsellSettings.oneTimeDiscountValue}
                      onChange={(value) => handleChangeData("oneTimeDiscountValue", value)}
                    />
                  )}
                </InlineGrid>
              </InlineGrid>
            )}
            {(upsellSettings?.purchaseOptions === "one-time-subscription" ||
              upsellSettings?.purchaseOptions === "subscription") && (
              <InlineGrid alignItems="center" gap={"400"} columns={["oneThird", "twoThirds"]}>
                <Text as="span" variant="bodyMd">
                  Subscription discount:
                </Text>
                <InlineGrid
                  alignItems="center"
                  gap={"200"}
                  columns={upsellSettings?.subscriptionDiscountType !== "selling-plan" ? "1fr 1fr" : "1fr"}
                >
                  <Select
                    label="Subscription discount type"
                    labelHidden
                    options={[
                      { label: "Based on selling plan", value: "selling-plan" },
                      { label: "Percentage", value: "percentage" },
                      { label: "Fixed", value: "fixed" },
                    ]}
                    value={upsellSettings.subscriptionDiscountType}
                    onChange={(value) => handleChangeData("subscriptionDiscountType", value)}
                  />
                  {upsellSettings?.subscriptionDiscountType !== "selling-plan" && (
                    <TextField
                      label="Value"
                      labelHidden
                      type="number"
                      min={0}
                      suffix={upsellSettings?.subscriptionDiscountType === "percentage" ? "%" : (window.SHOPCURRENCY || '$')}
                      value={upsellSettings.subscriptionDiscountValue}
                      onChange={(value) => handleChangeData("subscriptionDiscountValue", value)}
                    />
                  )}
                </InlineGrid>
              </InlineGrid>
            )}
          </BlockStack>
        </Box>
      </Modal>

      <Modal
        open={activeProductListModal}
        onClose={() => setActiveProductListModal(false)}
        title={`Selected ${modalType === "products" ? "products" : "collections"}`}
        secondaryActions={[
          {
            content: "Close",
            onAction: () => setActiveProductListModal(false),
          },
        ]}
      >
        <div className="ModalBodyWrapper flex flex-col h-full">
          <div className="ResourceListContainer overflow-auto relative z-10">
            {modalType === "products" ? (
              <Scrollable shadow className="ScrollableContainer">
                {productsInSubscription?.length > 0 ? (
                  productsInSubscription?.map((product, index) => {
                    return (
                      <React.Fragment key={index}>
                        <div className="ResourceItem flex items-center py-2 px-4 cursor-pointer border-b border-solid border-[#ebebeb] bg-[#ffffff]">
                          <div className="RendererContainer flex-grow flex-shrink-0 basis-[0%]">
                            <BlockStack gap={"100"}>
                              <InlineStack align="space-between" gap={"0"}>
                                <InlineStack blockAlign="center" gap={"400"} wrap={false}>
                                  {product?.product_image ? (
                                    <Thumbnail
                                      size="small"
                                      source={product?.product_image || ""}
                                      alt={product?.product_title}
                                    />
                                  ) : (
                                    <SkeletonThumbnail size="small" />
                                  )}
                                  <Text as="span" variant="bodyMd" fontWeight="regular">
                                    {product?.product_title}
                                  </Text>
                                </InlineStack>
                                {product?.product_variants?.length == 1 && (
                                  <InlineStack blockAlign="center" gap={"400"}>
                                    <Box>
                                      <Box minWidth="2000">
                                        <Text as="span" variant="bodyMd" alignment="end">
                                          {window.SHOPCURRENCY || '$'}{product?.product_variants[0]?.variant_price.toFixed(2)}
                                        </Text>
                                      </Box>
                                    </Box>
                                  </InlineStack>
                                )}
                              </InlineStack>
                            </BlockStack>
                          </div>
                        </div>
                        {product?.product_variants?.length > 1 &&
                          product?.product_variants?.map((variant, j) => {
                            return (
                              <div
                                key={j}
                                className="ResourceChild flex items-center py-2 px-4 pl-12 cursor-pointer border-b border-solid border-[#ebebeb] bg-[#ffffff]"
                              >
                                <div className="RendererContainer flex-grow flex-shrink-0 basis-[0%]">
                                  <BlockStack gap={"100"}>
                                    <InlineStack align="space-between" blockAlign="center" gap={"0"}>
                                      <InlineStack gap={"100"}>
                                        <InlineStack gap={"0"}>
                                          <div className="mr-2 break-words">{variant?.variant_title}</div>
                                        </InlineStack>
                                      </InlineStack>
                                      <InlineStack blockAlign="end" gap={"400"}>
                                        <Box>
                                          <Box minWidth="2000">
                                            <Text as="span" variant="bodyMd" alignment="end">
                                              {window.SHOPCURRENCY || '$'}{variant?.variant_price.toFixed(2)}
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
                      No results found"
                    </Text>
                  </Box>
                )}
              </Scrollable>
            ) : modalType === "collections" ? (
              <div className="ResourceItem flex items-center py-2 px-4 cursor-pointer border-b border-solid border-[#ebebeb] bg-[#ffffff]">
                <div className="RendererContainer flex-grow flex-shrink-0 basis-[0%]">
                  <BlockStack gap={"100"}>
                    <InlineStack blockAlign="center" gap={"400"} wrap={false}>
                      {collectionsInSubscription?.image ? (
                        <Thumbnail
                          size="small"
                          source={collectionsInSubscription?.image || ""}
                          alt={collectionsInSubscription?.title}
                        />
                      ) : (
                        <SkeletonThumbnail size="small" />
                      )}
                      <Text as="span" variant="bodyMd" fontWeight="regular">
                        {collectionsInSubscription?.title}
                      </Text>
                    </InlineStack>
                  </BlockStack>
                </div>
              </div>
            ) : (
              ""
            )}
          </div>
        </div>
      </Modal>

      {loading ? (
        <SkeletonPage primaryAction>
          <Layout>
            <Layout.Section>
              <BlockStack gap={"400"}>
                <Card>
                  <BlockStack gap={"300"}>
                    <BlockStack gap={"200"}>
                      <SkeletonDisplayText size="small" />
                      <SkeletonBodyText lines={1} />
                    </BlockStack>
                    <SkeletonBodyText />
                  </BlockStack>
                </Card>
                <Card padding={"0"}>
                  <Box padding={"400"}>
                    <BlockStack gap={"200"}>
                      <SkeletonDisplayText size="small" />
                      <SkeletonBodyText lines={1} />
                    </BlockStack>
                  </Box>
                  <Divider />
                  <Box padding={"400"}>
                    <SkeletonBodyText lines={10} />
                  </Box>
                </Card>
                <Card padding={"0"}>
                  <Box padding={"400"}>
                    <BlockStack gap={"200"}>
                      <SkeletonDisplayText size="small" />
                      <SkeletonBodyText lines={1} />
                    </BlockStack>
                  </Box>
                  <Divider />
                  <Box padding={"400"}>
                    <SkeletonBodyText lines={10} />
                  </Box>
                </Card>
              </BlockStack>
            </Layout.Section>
          </Layout>
        </SkeletonPage>
      ) : (
        <Page
          backAction={{url: '/subscription/upsell-profiles'}}
          title="Edit personalized profile"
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
                <Card>
                  <BlockStack gap={"300"}>
                    <Text as="h2" variant="headingMd">
                      Name
                    </Text>
                    <TextField
                      label="Name"
                      labelHidden
                      helpText="Name field is for internal use only. Customer won't see this."
                      value={data.name}
                      onChange={(value) => handleChangeData("name", value)}
                      error={errors.nameError}
                    />
                  </BlockStack>
                </Card>
                <Card padding={"0"}>
                  <Box padding={"400"}>
                    <BlockStack>
                      <Text as="h2" variant="headingMd">
                        Conditions
                      </Text>
                      <Text as="span" tone="subdued">
                        Add conditions for which the curated reccomendations need to be shown.
                      </Text>
                    </BlockStack>
                  </Box>
                  {displayRulesArray?.length > 0 ? (
                    <>
                      <Divider />
                      <Box padding={"400"}>
                        <BlockStack gap={"025"}>
                          {displayRulesArray?.map((customRule, i) => (
                            <>
                              <Box
                                key={i}
                                background="bg-surface-info"
                                borderColor="border-info"
                                borderRadius="200"
                                borderStyle="solid"
                                borderWidth="025"
                                padding="300"
                              >
                                {customRule?.custom_sub_rules?.map((customSubRules, j) => {
                                  return (
                                    <React.Fragment key={`or_${i}_${j}`}>
                                      <Box
                                        background="bg-surface-caution"
                                        borderColor="border-caution"
                                        borderRadius="200"
                                        borderStyle="solid"
                                        borderWidth="050"
                                        padding="300"
                                      >
                                        <InlineGrid columns={"1fr auto"} gap={"200"} alignItems="end">
                                          <FormLayout>
                                            <FormLayout.Group condensed>
                                              <Autocomplete
                                                textField={
                                                  <Autocomplete.TextField
                                                    label="Condition"
                                                    labelHidden={
                                                      customSubRules?.rule_name === "products_in_subscription_any_of" ||
                                                      customSubRules?.rule_name ===
                                                        "products_not_in_subscription_any_of" ||
                                                      customSubRules?.rule_name ===
                                                        "specific_collection_products_present_any_of"
                                                        ? true
                                                        : false
                                                    }
                                                    value={inputValueRule[i]?.[j] || ""}
                                                    prefix={<Icon source={SearchMinor} tone="base" />}
                                                    onChange={(value) => updateTextRule(value, i, j)}
                                                    error={textFieldErrors[i]?.[j]?.rule_name || ""}
                                                    placeholder="Search"
                                                    autoComplete="off"
                                                  />
                                                }
                                                options={optionsRule}
                                                selected={selectedOptionsRule[i]?.[j] || ""}
                                                onSelect={(selected) => updateSelectionRule(selected, i, j)}
                                              />
                                              {customSubRules?.rule_name === "type_of_subscription_plan" && (
                                                <Select
                                                  label="Type of subscription plan"
                                                  options={[
                                                    { label: "Select", value: "" },
                                                    { label: "Monthly", value: "monthly" },
                                                    { label: "Yearly", value: "yearly" },
                                                  ]}
                                                  onChange={(value) => handleSelectConditionChange(value, i, j)}
                                                  value={selectConditionValue[i]?.[j] || ""}
                                                />
                                              )}

                                              {(customSubRules?.rule_name === "total_specific_subscription_orders" ||
                                                customSubRules?.rule_name === "total_specific_subscription_spent" ||
                                                customSubRules?.rule_name === "number_of_products_in_subscription" ||
                                                customSubRules?.rule_name === "weight_of_products_in_grams" ||
                                                customSubRules?.rule_name === "total_customer_orders" ||
                                                customSubRules?.rule_name === "total_customer_spent" ||
                                                customSubRules?.rule_name === "total_subscription_orders" ||
                                                customSubRules?.rule_name === "total_subscription_spent") && (
                                                <TextField
                                                  label="Minimum (Greater or equal to)"
                                                  type="number"
                                                  min={0}
                                                  value={textFieldValue[i]?.[j]?.selected_condition_min_value || ""}
                                                  onChange={(value) =>
                                                    handleTextFieldValueChange(
                                                      "selected_condition_min_value",
                                                      value,
                                                      i,
                                                      j,
                                                    )
                                                  }
                                                  placeholder="No limit"
                                                />
                                              )}
                                              {(customSubRules?.rule_name === "total_specific_subscription_orders" ||
                                                customSubRules?.rule_name === "total_specific_subscription_spent" ||
                                                customSubRules?.rule_name === "number_of_products_in_subscription" ||
                                                customSubRules?.rule_name === "weight_of_products_in_grams" ||
                                                customSubRules?.rule_name === "total_customer_orders" ||
                                                customSubRules?.rule_name === "total_customer_spent" ||
                                                customSubRules?.rule_name === "total_subscription_orders" ||
                                                customSubRules?.rule_name === "total_subscription_spent") && (
                                                <TextField
                                                  label="Maximum (Less or equal to)"
                                                  type="number"
                                                  min={0}
                                                  value={textFieldValue[i]?.[j]?.selected_condition_max_value || ""}
                                                  onChange={(value) =>
                                                    handleTextFieldValueChange(
                                                      "selected_condition_max_value",
                                                      value,
                                                      i,
                                                      j,
                                                    )
                                                  }
                                                  placeholder="No limit"
                                                />
                                              )}
                                              {(customSubRules?.rule_name === "discount_code_present" ||
                                                customSubRules?.rule_name === "discount_code_not_present") && (
                                                <TextField
                                                  label="Discount code"
                                                  type="text"
                                                  value={textFieldValue[i]?.[j]?.selected_condition_discount_code || ""}
                                                  onChange={(value) =>
                                                    handleTextFieldValueChange(
                                                      "selected_condition_discount_code",
                                                      value,
                                                      i,
                                                      j,
                                                    )
                                                  }
                                                />
                                              )}
                                              {(customSubRules?.rule_name === "products_in_subscription_any_of" ||
                                                customSubRules?.rule_name === "products_not_in_subscription_any_of") &&
                                                customSubRules?.products_in_subscription?.length > 0 && (
                                                  <Button
                                                    onClick={() =>
                                                      handleSelectedProductListModal(
                                                        "products",
                                                        "products_in_subscription",
                                                        customSubRules?.products_in_subscription,
                                                        i,
                                                        j,
                                                      )
                                                    }
                                                    icon={ProductsFilledMinor}
                                                    size="large"
                                                    fullWidth
                                                  >
                                                    <div className="tag-body">
                                                      <Tag>{customSubRules?.products_in_subscription?.length || 0}</Tag>
                                                    </div>
                                                  </Button>
                                                )}
                                              {(customSubRules?.rule_name === "products_in_subscription_any_of" ||
                                                customSubRules?.rule_name ===
                                                  "products_not_in_subscription_any_of") && (
                                                <Button
                                                  onClick={() => {
                                                    handleModalOpenRule(
                                                      "products",
                                                      "products_in_subscription",
                                                      i,
                                                      j,
                                                      customSubRules?.products_in_subscription,
                                                    );
                                                  }}
                                                  size="large"
                                                  fullWidth
                                                >
                                                  {customSubRules?.products_in_subscription?.length > 0
                                                    ? "Change products"
                                                    : "Add products"}
                                                </Button>
                                              )}
                                              {customSubRules?.rule_name ===
                                                "specific_collection_products_present_any_of" &&
                                                customSubRules?.specific_collection_products_present && (
                                                  <Button
                                                    onClick={() =>
                                                      handleSelectedProductListModal(
                                                        "collections",
                                                        "specific_collection_products_present",
                                                        customSubRules?.specific_collection_products_present,
                                                        i,
                                                        j,
                                                      )
                                                    }
                                                    icon={CollectionsMajor}
                                                    size="large"
                                                    fullWidth
                                                  >
                                                    <div className="tag-body ml-1">Selected collection</div>
                                                  </Button>
                                                )}
                                              {customSubRules?.rule_name ===
                                                "specific_collection_products_present_any_of" && (
                                                <Button
                                                  onClick={() => {
                                                    handleModalOpenRule(
                                                      "collections",
                                                      "specific_collection_products_present",
                                                      i,
                                                      j,
                                                      customSubRules?.specific_collection_products_present,
                                                    );
                                                  }}
                                                  size="large"
                                                  fullWidth
                                                >
                                                  {customSubRules?.specific_collection_products_present
                                                    ? "Change collection"
                                                    : "Add collections"}
                                                </Button>
                                              )}
                                              {(customSubRules?.rule_name === "product_title" ||
                                                customSubRules?.rule_name === "variant_title") && (
                                                <Select
                                                  label="Type "
                                                  options={[
                                                    { label: "Contains", value: "contains" },
                                                    { label: "Does not contain", value: "does_not_contain" },
                                                  ]}
                                                  onChange={(value) => handleSelectConditionChange(value, i, j)}
                                                  value={selectConditionValue[i]?.[j] || ""}
                                                />
                                              )}
                                              {(customSubRules?.rule_name === "product_title" ||
                                                customSubRules?.rule_name === "variant_title" ||
                                                customSubRules?.rule_name === "customer_tag_present" ||
                                                customSubRules?.rule_name === "customer_tag_not_present") && (
                                                <TextField
                                                  label={
                                                    customSubRules?.rule_name === "product_title"
                                                      ? "Product title"
                                                      : customSubRules?.rule_name === "variant_title"
                                                      ? "Variant title"
                                                      : customSubRules?.rule_name === "customer_tag_present" ||
                                                        customSubRules?.rule_name === "customer_tag_not_present"
                                                      ? "Tag"
                                                      : ""
                                                  }
                                                  type="text"
                                                  value={textFieldValue[i]?.[j]?.selected_condition_input_value || ""}
                                                  onChange={(value) =>
                                                    handleTextFieldValueChange(
                                                      "selected_condition_input_value",
                                                      value,
                                                      i,
                                                      j,
                                                    )
                                                  }
                                                  placeholder={
                                                    customSubRules?.rule_name === "customer_tag_present" ||
                                                    customSubRules?.rule_name === "customer_tag_not_present"
                                                      ? ""
                                                      : "Not set"
                                                  }
                                                />
                                              )}
                                            </FormLayout.Group>
                                          </FormLayout>
                                          <Box paddingBlockEnd={"050"}>
                                            <Button
                                              disabled={
                                                displayRulesArray?.length == 1 &&
                                                customRule?.custom_sub_rules?.length == 1
                                              }
                                              icon={CircleCancelMinor}
                                              accessibilityLabel="Remove item"
                                              onClick={() => handleRemoveItem(i, j)}
                                            />
                                          </Box>
                                        </InlineGrid>
                                      </Box>
                                      {j < customRule?.custom_sub_rules?.length - 1 && (
                                        <div className="flex w-full justify-center">
                                          <div className="flex flex-col items-center">
                                            <div className="h-4 w-px border-l  border-amber-400"></div>
                                            <div className=" flex rounded-full border border-amber-400 bg-amber-100 px-3 py-1 text-amber-800">
                                              <span className="Polaris-Text--root Polaris-Text--semibold">OR</span>
                                            </div>
                                            <div className="h-4 w-px border-l  border-amber-400"></div>
                                          </div>
                                        </div>
                                      )}
                                    </React.Fragment>
                                  );
                                })}
                                <div className="flex w-full justify-center">
                                  <div className="flex flex-col items-center">
                                    <div className="h-4 w-px border-l  border-amber-400"></div>
                                    <Button icon={PlusMinor} onClick={() => handleAddOrRule(i)}>
                                      OR
                                    </Button>
                                  </div>
                                </div>
                              </Box>
                              {i < displayRulesArray?.length - 1 && (
                                <div className="flex w-full justify-center">
                                  <div className="flex flex-col items-center">
                                    <div className="h-4 w-px border-l border-sky-400"></div>
                                    <div className="flex rounded-full border border-sky-400 bg-sky-100 px-3 py-1 text-sky-800">
                                      <span className="Polaris-Text--root Polaris-Text--semibold">AND</span>
                                    </div>
                                    <div className="h-4 w-px border-l border-sky-400"></div>
                                  </div>
                                </div>
                              )}
                            </>
                          ))}
                          {displayRulesArray?.length ? (
                            <div className="flex w-full justify-center">
                              <div className="flex flex-col items-center">
                                <div className="h-4 w-px border-l  border-amber-400"></div>
                                <Button icon={PlusMinor} onClick={handleChangeDisplayRuleArray}>
                                  AND
                                </Button>
                              </div>
                            </div>
                          ) : (
                            ""
                          )}
                        </BlockStack>
                      </Box>
                    </>
                  ) : (
                    <>
                      <Divider />
                      <Box padding={"400"}>
                        <Button
                          size="medium"
                          textAlign="center"
                          icon={PlusMinor}
                          onClick={handleChangeDisplayRuleArray}
                        >
                          Add condition
                        </Button>
                      </Box>
                    </>
                  )}
                </Card>
                <Card padding={"0"}>
                  <Box padding={"400"}>
                    <BlockStack>
                      <Text as="h2" variant="headingMd">
                        Recommended items
                      </Text>
                      <Text as="span" tone="subdued">
                        Select items to be displayed in the upsell section.
                      </Text>
                    </BlockStack>
                  </Box>
                  <Divider />
                  {recommendedProducts?.length > 0 ? (
                    <>
                      <Box paddingBlock={"200"} paddingInline={"400"}>
                        <InlineStack align="space-between" blockAlign="center" wrap={false}>
                          <Text as="h3" variant="headingSm">
                            Products
                          </Text>
                          <Button
                            size="medium"
                            textAlign="center"
                            onClick={() => handleModalOpen("products", "recommended")}
                          >
                            Add products
                          </Button>
                        </InlineStack>
                      </Box>
                      <Divider />
                      <Scrollable shadow style={{ maxHeight: "500px" }} focusable>
                        <DragDropContext onDragEnd={handleOnDragEnd}>
                          <Droppable droppableId="droppable-1" type="PRODUCTS">
                            {(provided) => {
                              return (
                                <div {...provided.droppableProps} ref={provided.innerRef}>
                                  {recommendedProducts?.map((product, index) => {
                                    return (
                                      <Draggable
                                        key={product.shopify_product_id}
                                        draggableId={product?.shopify_product_id?.toString()}
                                        index={index}
                                      >
                                        {(provided) => (
                                          <div
                                            ref={provided.innerRef}
                                            {...provided.draggableProps}
                                            {...provided.dragHandleProps}
                                          >
                                            <Box paddingBlock={"200"} paddingInline={"400"}>
                                              <InlineStack align="start" blockAlign="center" gap={"300"} wrap={false}>
                                                <Box>
                                                  <Icon source={DragHandleMinor} />
                                                </Box>
                                                {product?.product_image ? (
                                                  <Thumbnail
                                                    size="small"
                                                    source={product?.product_image || ""}
                                                    alt={product?.product_title}
                                                  />
                                                ) : (
                                                  <SkeletonThumbnail size="small" />
                                                )}
                                                <div className="flex-grow flex-shrink basis-0">
                                                  <InlineStack align="space-between" blockAlign="center" gap={"300"}>
                                                    <Text>{product?.product_title}</Text>
                                                    {product?.product_variants?.length === 1 ? (
                                                      <ButtonGroup>
                                                        <Button
                                                          variant="tertiary"
                                                          size="medium"
                                                          textAlign="center"
                                                          icon={EditMajor}
                                                          onClick={() =>
                                                            handleEditVariantSettings(
                                                              product,
                                                              product.product_variants[0],
                                                            )
                                                          }
                                                        />
                                                        <Button
                                                          variant="tertiary"
                                                          size="medium"
                                                          textAlign="center"
                                                          icon={DeleteMajor}
                                                          onClick={() =>
                                                            handleDeleteVariant(
                                                              product.shopify_product_id,
                                                              product.product_variants[0].shopify_variant_id,
                                                            )
                                                          }
                                                        />
                                                      </ButtonGroup>
                                                    ) : (
                                                      ""
                                                    )}
                                                  </InlineStack>
                                                </div>
                                              </InlineStack>
                                            </Box>
                                            <Divider />
                                            {product?.product_variants?.length > 1 &&
                                              product?.product_variants?.map((variant, j) => (
                                                <>
                                                  <Box
                                                    paddingBlock={"200"}
                                                    paddingInlineStart={"1000"}
                                                    paddingInline={"400"}
                                                    key={variant?.shopify_variant_id}
                                                  >
                                                    <InlineStack align="space-between" blockAlign="center" gap={"300"}>
                                                      <Text>{variant?.variant_title}</Text>
                                                      <ButtonGroup>
                                                        <Button
                                                          variant="tertiary"
                                                          size="medium"
                                                          textAlign="center"
                                                          icon={EditMajor}
                                                          onClick={() => handleEditVariantSettings(product, variant)}
                                                        />
                                                        <Button
                                                          variant="tertiary"
                                                          size="medium"
                                                          textAlign="center"
                                                          icon={DeleteMajor}
                                                          onClick={() =>
                                                            handleDeleteVariant(
                                                              product.shopify_product_id,
                                                              variant.shopify_variant_id,
                                                            )
                                                          }
                                                        />
                                                      </ButtonGroup>
                                                    </InlineStack>
                                                  </Box>
                                                  {product?.product_variants?.length - 1 !== j && <Divider />}
                                                </>
                                              ))}
                                          </div>
                                        )}
                                      </Draggable>
                                    );
                                  })}
                                  {provided.placeholder}
                                </div>
                              );
                            }}
                          </Droppable>
                        </DragDropContext>
                      </Scrollable>
                    </>
                  ) : (
                    <EmptyState
                      heading="No recommended items found"
                      action={{ content: "Add items", onAction: () => handleModalOpen("products", "recommended") }}
                      image="https://cdn.shopify.com/s/files/1/0262/4071/2726/files/emptystate-files.png"
                    />
                  )}
                </Card>
                <Card>
                  <BlockStack gap={"300"}>
                    <Text as="h2" variant="headingMd">
                      Which items to show if customer wants to see more upsell products?
                    </Text>
                    <ChoiceList
                      choices={[
                        {
                          label: "Continue showing above recommended items only",
                          value: "continue_showing_above_recommended_items_only",
                        },
                        {
                          label: "Show all upsell items added in general profile",
                          value: "show_all_upsell_items_added_in_general_profile",
                        },
                      ]}
                      selected={data.upsell_items_to_show}
                      onChange={(value) => handleChangeData("upsell_items_to_show", value)}
                    />
                  </BlockStack>
                </Card>
                <Card padding={"0"}>
                  <Box padding={"400"}>
                    <BlockStack>
                      <Text as="h2" variant="headingMd">
                        Upsell header text
                      </Text>
                      <Text as="span" tone="subdued">
                        Drice more with upsell with personalized HTML enabled content as replacemnet for generic Upsell
                        header on customer portal.
                      </Text>
                    </BlockStack>
                  </Box>
                  <Divider />
                  <Box padding={"400"}>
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
                      data={data?.upsell_header_text}
                      onChange={(event, editor) => {
                        const data = editor.getData();
                        handleChangeData("upsell_header_text", data);
                      }}
                    />
                  </Box>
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
