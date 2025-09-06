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
  Collapsible,
  Modal,
  ResourceList,
  SkeletonPage,
  SkeletonDisplayText,
  SkeletonBodyText,
} from "@shopify/polaris";
import { useAppBridge, useNavigate } from "@shopify/app-bridge-react";
import { AppContext } from "../../../components";
import { ChevronDownMinor, ChevronRightMinor, DeleteMajor, PlusMinor, SearchMajor } from "@shopify/polaris-icons";
import ReusableModal from "../../../components/global/ReusableModal";
import { getSessionToken } from "@shopify/app-bridge-utils";
import axios from "axios";
import { useLocation } from "react-router-dom";
import BreadCrumbs from "../../../components/BreadCrumbs";

const initialCustomerGroup = [
  {
    id: Date.now(),
    name: "",
    selling_type: "product",
    subscription_type: "Recurring",
    remove_one_time: false,
    sellingPlanGroupId: "",
    selected_product_variant_ids: [],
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
        change_discount_after_number_of_payments: 0,
        how_many_payments_should_be_charge: "2nd payment",
        after_discount_type: "PERCENTAGE",
        after_discount_value: "20",
        do_charge_on_specifc_day_of_week_the_week_and_month: 0,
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
  },
];

export default function EditProducts() {
  const navigate = useNavigate();
  const location = useLocation();
  const productId = location?.pathname?.split("/").pop();
  const appBridge = useAppBridge();
  const { apiUrl, selectedApp, setSelectedApp } = useContext(AppContext);
  const [btnLoading, setBtnLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [errorToast, setErrorToast] = useState(false);
  const [successToast, setSuccessToast] = useState(false);
  const [toastMsg, setToastMsg] = useState("");
  const [productDetails, setProductDetails] = useState("");
  const [selectedVariantIds, setSelectedVariantIds] = useState({});
  const [sellingPlanData, setSellingPlanData] = useState(initialCustomerGroup);
  const [sellingPlanLabelErrors, setSellingPlanLabelErrors] = useState({});
  const [areAllSelected, setAreAllSelected] = useState(false);

  const [openStates, setOpenStates] = useState(
    sellingPlanData?.reduce((acc, item, index) => {
      acc[item.id] = index === 0; // First item open (true), others closed (false)
      return acc;
    }, {}),
  );

  const handleToggle = useCallback(
    (id) => {
      setOpenStates((prevState) => ({
        ...prevState,
        [id]: !prevState[id], // Toggle only the specific id
      }));
    },
    [setOpenStates],
  );

  const [frequencyId, setFrequencyId] = useState(1);
  const [deliveryIntervalError, setSeliveryIntervalError] = useState("");
  const [billingIntervalError, setBillingIntervalError] = useState("");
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

  const fetchSellingProductDetails = async () => {
    let sessionToken = await getSessionToken(appBridge);
    try {
      const response = await axios.get(`${apiUrl}edit-selling-product/${productId}`, {
        headers: {
          Authorization: `Bearer ${sessionToken}`,
        },
      });
      const { selling_product } = response?.data;
      setSelectedVariantIds(JSON.parse(selling_product?.has_selling_plans[0]?.selected_product_variant_ids)[0]);
      setSellingPlanData(
        selling_product?.has_selling_plans.map((item) => ({
          id: item?.id,
          name: item?.name || "",
          selling_type: item?.selling_type || "",
          subscription_type: item?.subscription_type || "",
          remove_one_time: item?.remove_one_time || 0,
          sellingPlanGroupId: item?.sellingPlanGroupId,
          selected_product_variant_ids: JSON.parse(item?.selected_product_variant_ids) || [],
          frequency_data: JSON.parse(item?.frequency_data) || [],
          apply_same_configuration_for_all_frequencies: item?.apply_same_configuration_for_all_frequencies || 0,
          min_billing_cycle: item?.min_billing_cycle,
          max_billing_cycle: item?.max_billing_cycle,
          selling_plan_description: item?.selling_plan_description,
        })) || initialCustomerGroup,
      );
    } catch (error) {
      setLoading(false);
    } finally {
      setBtnLoading(false);
      setLoading(false);
    }
  };

  //   useEffect(() => {
  //     fetchSellingProductDetails();
  //   }, []);

  const fetchData = async () => {
    let sessionToken = await getSessionToken(appBridge);
    try {
      const response = await axios.get(`${apiUrl}product-variants?product_id=${productId}`, {
        headers: {
          Authorization: `Bearer ${sessionToken}`,
        },
      });
      const { products } = response?.data;
      setProductDetails(products?.data[0]);
      fetchSellingProductDetails();
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  //   const handleSelectedVariantChange = (variantId) => {
  //     setSelectedVariantIds((prevSelected) => {
  //       if (prevSelected.includes(variantId)) {
  //         // If the variant is already selected, remove it
  //         return prevSelected.filter((id) => id !== variantId);
  //       } else {
  //         // Otherwise, add it to the selected variants
  //         return [...prevSelected, variantId];
  //       }
  //     });
  //   };

  const handleSelectedVariantChange = (variantId, variantTitle) => {
    let newSelectedObject = {};

    // Create the new object based on the current state
    setSelectedVariantIds((prevSelected) => {
      if (prevSelected.shopify_product_id) {
        // Check if variant already exists
        const variantExists = prevSelected.shopify_variant_ids.find(
          (variant) => variant.shopify_variant_id === variantId,
        );

        if (variantExists) {
          // Remove the variant if it exists
          const updatedVariants = prevSelected.shopify_variant_ids.filter(
            (variant) => variant.shopify_variant_id !== variantId,
          );

          // If no variants are left, reset the object
          if (updatedVariants.length === 0) {
            newSelectedObject = {};
          } else {
            newSelectedObject = {
              ...prevSelected,
              shopify_variant_ids: updatedVariants,
            };
          }
        } else {
          // Add the new variant to the selected variants
          newSelectedObject = {
            ...prevSelected,
            shopify_variant_ids: [
              ...prevSelected.shopify_variant_ids,
              { shopify_variant_id: variantId, variant_title: variantTitle },
            ],
          };
        }
      } else {
        // If no product is selected, create a new product object with the variant
        newSelectedObject = {
          shopify_product_id: productDetails?.shopify_product_id,
          product_title: productDetails?.title,
          product_image: productDetails?.image,
          shopify_variant_ids: [{ shopify_variant_id: variantId, variant_title: variantTitle }],
        };
      }

      // Return the previous state to avoid updating twice
      return prevSelected;
    });

    // Update the state with the new object
    setSelectedVariantIds(newSelectedObject);

    const updatedSellingPlanData = sellingPlanData.map((plan) => ({
      ...plan,
      selected_product_variant_ids: [newSelectedObject],
    }));

    setSellingPlanData(updatedSellingPlanData);
  };

  const handleAlldVariantChange = () => {
    if (selectedVariantIds?.shopify_variant_ids?.length) {
      setSelectedVariantIds({});
      const updatedSellingPlanData = sellingPlanData.map((plan) => ({
        ...plan,
        selected_product_variant_ids: [],
      }));

      setSellingPlanData(updatedSellingPlanData);
    } else {
      setSelectedVariantIds({
        shopify_product_id: productDetails?.shopify_product_id,
        product_title: productDetails?.title,
        product_image: productDetails?.image,
        shopify_variant_ids:
          productDetails?.variants?.map((variant) => ({
            shopify_variant_id: variant?.shopify_variant_id,
            variant_title: variant?.title,
          })) || [],
      });
      const updatedSellingPlanData = sellingPlanData.map((plan) => ({
        ...plan,
        selected_product_variant_ids: [
          {
            shopify_product_id: productDetails?.shopify_product_id,
            product_title: productDetails?.title,
            product_image: productDetails?.image,
            shopify_variant_ids:
              productDetails?.variants?.map((variant) => ({
                shopify_variant_id: variant?.shopify_variant_id,
                variant_title: variant?.title,
              })) || [],
          },
        ],
      }));

      setSellingPlanData(updatedSellingPlanData);
    }
    setAreAllSelected(!areAllSelected); // Toggle master checkbox state
  };

  const handleAddPurchaseOption = () => {
    const newPurchaseOption = {
      id: Date.now(),
      name: "",
      selling_type: "product",
      subscription_type: "Recurring",
      remove_one_time: false,
      sellingPlanGroupId: "",
      selected_product_variant_ids: [selectedVariantIds],
      frequency_data: [
        {
          id: Date.now(), // Unique ID for the first frequency
          sellingPlanId: "",
          delivery_interval: "2",
          delivery_interval_type: "week(s)",
          billing_interval: "4",
          selling_plan_label: "month",
          discount_type: "FIXED_AMOUNT",
          discount_value: "30",
          change_discount_after_number_of_payments: 0,
          how_many_payments_should_be_charge: "2nd payment",
          after_discount_type: "PERCENTAGE",
          after_discount_value: "20",
          do_charge_on_specifc_day_of_week_the_week_and_month: 0,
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
    };

    // Update the state by adding the new object to the array
    setSellingPlanData((prevData) => [...prevData, newPurchaseOption]);
  };

  const handleRemovePurchaseOption = (id) => {
    const updatedSellingPlanData = sellingPlanData.filter((plan) => Number(plan.id) !== Number(id));
    setSellingPlanData(updatedSellingPlanData);
  };

  const handleChangeValue = useCallback(
    (key, value, id) => {
      const updatedData = sellingPlanData.map((item) =>
        Number(item.id) === Number(id) ? { ...item, [key]: value } : item,
      );

      setSellingPlanData(updatedData);
      setErrors((prevState) => ({
        ...prevState,
        [`${key}Error`]: false,
      }));
    },
    [sellingPlanData],
  );

  const handleChangeCheckbox = (key, value, id) => {
    let enableValue = "";

    if (value == 0) {
      enableValue = 1;
    } else {
      enableValue = 0;
    }

    const updatedData = sellingPlanData.map((item) =>
      Number(item.id) === Number(id) ? { ...item, [key]: enableValue } : item,
    );

    setSellingPlanData(updatedData);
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

  const handleAddFrequency = (id) => {
    setSellingPlanData((prevState) => {
      // Find the item by its id
      const updatedData = prevState.map((item) => {
        if (Number(item.id) === Number(id)) {
          // Get the last frequency from the frequency_data array
          const lastFrequency =
            item.frequency_data?.length > 0 ? item.frequency_data[item.frequency_data.length - 1] : null;

          // Calculate the new delivery_interval
          const newDeliveryInterval = lastFrequency ? String(parseInt(lastFrequency.delivery_interval) * 2) : "1"; // If no previous frequency, set to "1"

          // Create the new frequency object
          const newFrequency = {
            id: Date.now(), // Generate a unique ID for the new frequency
            sellingPlanId: "", // Set the selling plan ID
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

          // Update the item's frequency_data array with the new frequency
          return {
            ...item,
            frequency_data: [...item.frequency_data, newFrequency],
          };
        }

        // Return the item unchanged if the id doesn't match
        return item;
      });

      // Update the state with the new sellingPlanData array
      return updatedData;
    });
  };

  const handleFrequencyChange = (frequencyId, field, value, sellingPlanId) => {
    setSellingPlanData((prevState) => {
      // Find and update the correct selling plan based on the sellingPlanId
      const updatedData = prevState.map((sellingPlan) => {
        if (Number(sellingPlan.id) === Number(sellingPlanId)) {
          // Find and update the correct frequency within the frequency_data array
          const updatedFrequencyData = sellingPlan.frequency_data.map((frequency) =>
            frequency.id === frequencyId ? { ...frequency, [field]: value } : frequency,
          );

          // Return the selling plan with the updated frequency data
          return {
            ...sellingPlan,
            frequency_data: updatedFrequencyData,
          };
        }

        // Return the selling plan unchanged if the id doesn't match
        return sellingPlan;
      });

      // Return the updated state with the new sellingPlanData
      return updatedData;
    });
  };

  const handleFrequencyCheckboxChange = (frequencyId, field, value, sellingPlanId) => {
    let enableValue = "";

    if (value == 0) {
      enableValue = 1;
    } else {
      enableValue = 0;
    }
    setSellingPlanData((prevState) => {
      // Find and update the correct selling plan based on the sellingPlanId
      const updatedData = prevState.map((sellingPlan) => {
        if (Number(sellingPlan.id) === Number(sellingPlanId)) {
          // Find and update the correct frequency within the frequency_data array
          const updatedFrequencyData = sellingPlan.frequency_data.map((frequency) =>
            frequency.id === frequencyId ? { ...frequency, [field]: enableValue } : frequency,
          );

          // Return the selling plan with the updated frequency data
          return {
            ...sellingPlan,
            frequency_data: updatedFrequencyData,
          };
        }

        // Return the selling plan unchanged if the id doesn't match
        return sellingPlan;
      });

      // Return the updated state with the new sellingPlanData
      return updatedData;
    });
  };

  const handleRemoveFrequency = (frequencyId, sellingPlanId) => {
    setSellingPlanData((prevState) => {
      // Map through the sellingPlanData array to find the correct selling plan by sellingPlanId
      const updatedData = prevState.map((sellingPlan) => {
        if (Number(sellingPlan.id) === Number(sellingPlanId)) {
          // Filter out the frequency with the matching frequencyId from the frequency_data array
          const updatedFrequencyData = sellingPlan.frequency_data.filter((frequency) => frequency.id !== frequencyId);

          // Return the selling plan with the updated frequency data
          return {
            ...sellingPlan,
            frequency_data: updatedFrequencyData,
          };
        }

        // Return the selling plan unchanged if the id doesn't match
        return sellingPlan;
      });

      // Update the state with the new sellingPlanData array
      return updatedData;
    });
  };

  const validateBillingInterval = useCallback((data, billingInterval, deliveryInterval) => {
    if (data?.subscription_type[0] === "Prepaid") {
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
  }, []);

  const validateSellingPlanLabel = useCallback(
    (frequencyId, value, sellingPlanId) => {
      setSellingPlanLabelErrors((prevErrors) => {
        const newErrors = { ...prevErrors };

        // Check if the value is empty
        if (value.trim() === "") {
          newErrors[frequencyId] = "Selling plan selector label has to be set.";
          return newErrors;
        }

        // Find the corresponding selling plan and its frequency data
        const currentPlan = sellingPlanData.find((plan) => plan.id === sellingPlanId);

        if (!currentPlan) {
          return newErrors; // If no plan found, return the current errors
        }

        // Check for duplicate labels within the frequency data of the current plan
        const duplicates = currentPlan.frequency_data.filter(
          (frequency) => frequency.selling_plan_label === value && Number(frequency.id) !== Number(frequencyId),
        );

        if (duplicates.length > 0) {
          newErrors[frequencyId] = "Selling plan selector label has to be unique.";
          duplicates.forEach((duplicate) => {
            newErrors[duplicate.id] = "Selling plan selector label has to be unique.";
          });
        } else {
          // No duplicates, remove error for this frequency
          delete newErrors[frequencyId];

          // Remove errors for any previously conflicting labels
          currentPlan.frequency_data.forEach((frequency) => {
            if (frequency.selling_plan_label !== value) {
              delete newErrors[frequency.id];
            }
          });
        }

        return newErrors;
      });

      // Return true if there are no errors, false otherwise
      return Object.keys(sellingPlanLabelErrors).length === 0;
    },
    [sellingPlanData],
  );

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

    setErrors(errors);
    return valid;
  };

  const handleSave = async (btnLoadingKey) => {
    // if (!validateFields()) {
    //   return;
    // }

    setBtnLoading((prev) => ({
      ...prev,
      [btnLoadingKey]: !prev[btnLoadingKey],
    }));
    const data = {
      product_id: productId,
      sellingPlanData: sellingPlanData,
    };
    try {
      let sessionToken = await getSessionToken(appBridge);
      const response = await axios.post(`${apiUrl}save-edit-selling-product`, data, {
        headers: {
          Authorization: `Bearer ${sessionToken}`,
        },
      });
      if (response?.data?.status == "success") {
        setSuccessToast(true);
        setToastMsg(response?.data?.message);
          setTimeout(() => {
              navigate("/subscription/products");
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

  const validateDeliveryInterval = useCallback((value) => {
    if (value.trim() === "") {
      setSeliveryIntervalError("Delivery interval can't be blank.");
      return false;
    }
    setSeliveryIntervalError("");
    return true;
  }, []);

  if (loading) {
    return (
      <SkeletonPage primaryAction>
        <Layout>
          <Layout.Section>
            <BlockStack gap={"400"}>
              <Card>
                <BlockStack gap={"400"}>
                  <SkeletonDisplayText />
                  <SkeletonDisplayText maxWidth="100%" />
                  <SkeletonBodyText lines={13} />
                </BlockStack>
              </Card>
              <Card padding={"0"}>
                <Box padding={"400"}>
                  <SkeletonDisplayText maxWidth="100%" />
                </Box>
                <Divider />
                <Box padding={"400"}>
                  <SkeletonDisplayText maxWidth="100%" />
                </Box>
                <Divider />
                <Box padding={"400"}>
                  <SkeletonDisplayText maxWidth="100%" />
                </Box>
              </Card>
            </BlockStack>
          </Layout.Section>
        </Layout>
      </SkeletonPage>
    );
  }

  const pages = [
    { name: "Subscription", href: "/", current: false },
    { name: "Selling products", href: "/subscription/products", current: false },
    { name: productDetails?.title, href: "#", current: false },
  ];

  return (
    <>
       {/*<BreadCrumbs pages={pages} />*/}
      <Page
        backAction={{url: '/subscription/products'}}
        // // subtitle={
        //   // <BlockStack style={{justifyContent:'start'}}>
        //   //     <img style={{width:'10px'}} src={'/web/frontend/assets/userGuid.svg'} /> <Link url={'https://script-and-theory.gitbook.io/all-in-one-commerce-docs/subscription/selling-products/selling-product-details'}   removeUnderline={true} monochrome={'6d7175'}   external={'6d7175'} target={'_blank'}>User guide</Link>
        //   // </BlockStack>
        // {/*}*/}
        title={productDetails?.title}
        primaryAction={{ content: "Save", onAction: () => handleSave("Save"), loading: btnLoading["Save"] }}
        secondaryActions={[
          {
            content: "Add purchase option",
            icon: PlusMinor,
            onAction: handleAddPurchaseOption,
          },
        ]}
      >
        <Layout>
          <Layout.Section>
            <BlockStack gap={"400"}>
              <Card padding={"0"}>
                <Box padding={"400"} paddingBlockEnd={"0"}>
                  <Text as="h2" variant="headingMd">
                    Product variants
                  </Text>
                </Box>
                <Box>
                  <Box paddingBlock={"200"}>
                    <div className="ResourceItem flex items-center py-2 px-4 cursor-pointer border-b border-solid border-[#ebebeb] bg-[#ffffff]">
                      <div className="RendererContainer flex-grow flex-shrink-0 basis-[0%]">
                        <BlockStack gap={"100"}>
                          <InlineStack align="space-between" gap={"0"}>
                            <InlineStack blockAlign="center" gap={"400"} wrap={false}>
                              {productDetails?.image ? (
                                <Thumbnail
                                  size="small"
                                  source={productDetails?.image || ""}
                                  alt={productDetails?.title}
                                />
                              ) : (
                                <SkeletonThumbnail size="small" />
                              )}
                              <Text as="span" variant="bodyMd" fontWeight="regular">
                                {productDetails?.title}
                              </Text>
                            </InlineStack>
                          </InlineStack>
                        </BlockStack>
                      </div>
                    </div>
                    <div
                      className="ResourceChild flex items-center py-3 px-4 cursor-pointer border-b border-solid border-[#ebebeb] bg-[#ffffff]"
                      onClick={handleAlldVariantChange}
                    >
                      <div className="ResourceListCheckboxContainer flex mr-3 pointer-events-none min-w-[20px]">
                        <Checkbox
                          labelHidden
                          checked={selectedVariantIds?.shopify_variant_ids?.length}
                          onChange={handleAlldVariantChange}
                        />
                      </div>
                      <div className="RendererContainer flex-grow flex-shrink-0 basis-[0%]">
                        <BlockStack gap={"100"}>
                          <InlineStack align="space-between" blockAlign="center" gap={"0"}>
                            <InlineStack gap={"100"}>
                              <InlineStack gap={"0"}>
                                <div className="mr-2 break-words">
                                  {selectedVariantIds?.shopify_variant_ids?.length
                                    ? `${selectedVariantIds?.shopify_variant_ids?.length} selected`
                                    : `Showing ${productDetails?.variants?.length} variants`}
                                </div>
                              </InlineStack>
                            </InlineStack>
                          </InlineStack>
                        </BlockStack>
                      </div>
                    </div>
                    <Scrollable style={{ maxHeight: "400px" }}>
                      {productDetails?.variants?.map((variant, index) => {
                        // const isChecked = selectedVariantIds.includes(variant?.shopify_variant_id); // Use variant.id for tracking
                        const isChecked =
                          Number(selectedVariantIds.shopify_product_id) ===
                            Number(productDetails?.shopify_product_id) &&
                          selectedVariantIds.shopify_variant_ids.some(
                            (v) => Number(v.shopify_variant_id) === Number(variant?.shopify_variant_id),
                          );
                        return (
                          <div
                            key={index}
                            className={`ResourceChild flex items-center py-3 px-4 pl-12 cursor-pointer ${
                              index == productDetails?.variants?.length - 1
                                ? ""
                                : "border-b border-solid border-[#ebebeb]"
                            }  bg-[#ffffff]`}
                            onClick={() => handleSelectedVariantChange(variant?.shopify_variant_id, variant?.title)}
                          >
                            <div className="ResourceListCheckboxContainer flex mr-3 pointer-events-none min-w-[20px]">
                              <Checkbox
                                labelHidden
                                checked={isChecked}
                                onChange={() =>
                                  handleSelectedVariantChange(variant?.shopify_variant_id, variant?.title)
                                } // Handle checkbox change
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
                    </Scrollable>
                  </Box>
                </Box>
              </Card>
              <Card padding={"0"}>
                {sellingPlanData?.map((data, index) => {
                  return (
                    <>
                      <Box padding={"400"}>
                        <BlockStack gap={"400"} key={index}>
                          <InlineStack wrap={false} align="center" blockAlign="center" gap={"200"}>
                            <Button
                              onClick={() => handleToggle(data?.id)}
                              ariaExpanded={openStates[data?.id]}
                              ariaControls={`collapsible-${data?.id}`}
                              icon={openStates[data?.id] ? ChevronDownMinor : ChevronRightMinor}
                              variant="tertiary"
                              fullWidth
                              textAlign="start"
                            >
                              <Text as="h2" variant="headingMd">{`Purchase option ${index + 1}`}</Text>
                            </Button>
                            {sellingPlanData?.length > 1 && (
                              <Box>
                                <Button
                                  onClick={() => handleRemovePurchaseOption(data?.id)}
                                  variant="tertiary"
                                  tone="critical"
                                  icon={DeleteMajor}
                                />
                              </Box>
                            )}
                          </InlineStack>
                          <Collapsible
                            open={openStates[data?.id]}
                            id={`collapsible-${data?.id}`}
                            transition={{ duration: "200ms", timingFunction: "ease-in-out" }}
                            expandOnPrint
                          >
                            <BlockStack gap={"400"}>
                              <FormLayout>
                                <FormLayout.Group condensed>
                                  <TextField
                                    label="Name"
                                    value={data?.name}
                                    onChange={(value) => handleChangeValue("name", value, data?.id)}
                                    autoComplete="off"
                                    helpText="Displayed to customers on the product page."
                                    placeholder="Subscribe and Save"
                                    error={errors.nameError}
                                  />
                                </FormLayout.Group>
                                <FormLayout.Group>
                                  <ChoiceList
                                    title="Subscription type"
                                    choices={subscriptionTypes}
                                    selected={[data?.subscription_type]}
                                    onChange={(value) => handleChangeValue("subscription_type", value[0], data?.id)}
                                  />
                                </FormLayout.Group>
                                <FormLayout.Group>
                                  <Checkbox
                                    label="Do you want to remove the one-time purchase option from the product?"
                                    checked={data?.remove_one_time}
                                    onChange={(value) => handleChangeValue("remove_one_time", value, data?.id)}
                                  />
                                </FormLayout.Group>
                              </FormLayout>
                              <Box
                                borderWidth="025"
                                borderStyle="solid"
                                borderColor="border-subdued"
                                borderRadius="200"
                              >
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
                                {data?.frequency_data?.map((frequency, index) => {
                                  return (
                                    <>
                                      <SellingPlanFrequency
                                        key={index}
                                        index={index}
                                        id={frequency?.id}
                                        frequency={frequency}
                                        data={data}
                                        frequency_data_length={data?.frequency_data?.length}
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
                                    <Button
                                      size="medium"
                                      textAlign="center"
                                      icon={PlusMinor}
                                      onClick={() => handleAddFrequency(data?.id)}
                                    >
                                      Add frequency
                                    </Button>
                                  </InlineStack>
                                </Box>
                              </Box>
                              <Box
                                borderWidth="025"
                                borderStyle="solid"
                                borderColor="border-subdued"
                                borderRadius="200"
                              >
                                <Box padding={"400"}>
                                  <BlockStack gap={"100"}>
                                    <Text as="h2" variant="headingMd">
                                      Advanced options
                                    </Text>
                                    <Text as="span" tone="subdued">
                                      Configure advanced configurations like minimum/maximum orders, plan description,
                                      etc.
                                    </Text>
                                  </BlockStack>
                                </Box>
                                <Divider />
                                <Box padding={"400"}>
                                  <Checkbox
                                    label="Apply same configuration for all frequencies available in the plan"
                                    checked={!!data?.apply_same_configuration_for_all_frequencies}
                                    onChange={() =>
                                      handleChangeCheckbox(
                                        "apply_same_configuration_for_all_frequencies",
                                        data?.apply_same_configuration_for_all_frequencies,
                                        data?.id,
                                      )
                                    }
                                  />
                                </Box>
                                <Divider />
                                {!!!data?.apply_same_configuration_for_all_frequencies ? (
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
                                          {data?.frequency_data?.map((frequency, index) => (
                                            <Button
                                              key={index}
                                              variant="plain"
                                              size="medium"
                                              textAlign="left"
                                              onClick={() => setFrequencyId(frequency?.id)}
                                            >
                                              Deliver every {frequency?.selling_plan_label}
                                            </Button>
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
                                      {data?.frequency_data?.map((frequency, index) => {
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
                                                      handleFrequencyChange(
                                                        frequency?.id,
                                                        "min_billing_cycle",
                                                        value,
                                                        data?.id,
                                                      )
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
                                                      handleFrequencyChange(
                                                        frequency?.id,
                                                        "max_billing_cycle",
                                                        value,
                                                        data?.id,
                                                      )
                                                    }
                                                    value={frequency?.max_billing_cycle}
                                                    helpText="Number of billing cycles after which the subscription automatically expires. The initial order counts towards this limit."
                                                  />
                                                </FormLayout.Group>
                                                <TextField
                                                  label="Selling plan description"
                                                  value={frequency?.selling_plan_description}
                                                  onChange={(value) =>
                                                    handleFrequencyChange(
                                                      frequency?.id,
                                                      "selling_plan_description",
                                                      value,
                                                      data?.id,
                                                    )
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
                                          value={data?.min_billing_cycle}
                                          onChange={(value) => handleChangeValue("min_billing_cycle", value, data?.id)}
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
                                          value={data?.max_billing_cycle}
                                          onChange={(value) => handleChangeValue("max_billing_cycle", value, data?.id)}
                                          helpText="Number of billing cycles after which the subscription automatically expires. The initial order counts towards this limit."
                                        />
                                      </FormLayout.Group>
                                      <TextField
                                        label="Selling plan description"
                                        value={data?.selling_plan_description}
                                        onChange={(value) =>
                                          handleChangeValue("selling_plan_description", value, data?.id)
                                        }
                                        multiline={4}
                                        helpText="Use this field for writing promotional text to describe subscription benefits, discounts, cancellation policy or anything else."
                                      />
                                    </FormLayout>
                                  </Box>
                                )}
                              </Box>
                            </BlockStack>
                          </Collapsible>
                        </BlockStack>
                      </Box>
                      {index !== sellingPlanData?.length - 1 && <Divider />}
                    </>
                  );
                })}
              </Card>
            </BlockStack>
          </Layout.Section>
          <Layout.Section></Layout.Section>
          <Layout.Section></Layout.Section>
        </Layout>
        {toastErrorMsg}
        {toastSuccessMsg}
      </Page>
    </>
  );
}

const SellingPlanFrequency = ({
  index,
  id,
  frequency,
  data,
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
      handleFrequencyChange(id, "billing_interval", value, data?.id);
      validateBillingInterval(data, value, frequency.delivery_interval);
    },
    [id, handleFrequencyChange, validateBillingInterval, frequency.delivery_interval],
  );

  const handleSellingPlanLabelChange = useCallback(
    (id, value, dataId) => {
      setIsLabelManuallyEdited(true);
      handleFrequencyChange(id, "selling_plan_label", value, dataId);
      validateSellingPlanLabel(id, value, dataId);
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
      handleFrequencyChange(id, "selling_plan_label", newLabel, data?.id);
      validateSellingPlanLabel(id, newLabel, data?.id);
    }
  }, [isLabelManuallyEdited, frequency.delivery_interval, frequency.delivery_interval_type, handleFrequencyChange, id]);

  // useEffect(() => {
  //   updateSellingPlanLabel();
  // }, [frequency.delivery_interval, frequency.delivery_interval_type]);

  const handleDeliveryIntervalChange = useCallback(
    (value) => {
      handleFrequencyChange(id, "delivery_interval", value, data?.id);

      if (data?.subscription_type === "Prepaid") {
        validateBillingInterval(data, frequency.billing_interval, value);
      }
      validateDeliveryInterval(value);
    },
    [id, handleFrequencyChange, data?.subscription_type, validateBillingInterval, frequency.billing_interval],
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
              onClick={() => handleRemoveFrequency(id, data?.id)}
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
                  onChange={(value) => handleFrequencyChange(id, "delivery_interval_type", value, data?.id)}
                />
              }
              error={deliveryIntervalError}
            />
            {/* Prepaid Subscription Logic */}
            {data?.subscription_type === "Prepaid" ? (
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
                onChange={(value) => handleSellingPlanLabelChange(id, value, data?.id)}
                prefix="Deliver every"
                autoComplete="off"
                helpText="The selling plan label will display in interval selectors in subscription widget on product pages."
                error={sellingPlanLabelErrors[id]}
              />
            )}
          </FormLayout.Group>

          {/* Prepaid Banner Logic */}
          {data?.subscription_type === "Prepaid" && (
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
                onChange={(value) => handleSellingPlanLabelChange(id, value, data?.id)}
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
              onChange={(value) => handleFrequencyChange(id, "discount_type", value, data?.id)}
              helpText="You can give your customers a discount or a custom price if they subscribe."
            />
            {["FIXED_AMOUNT", "PERCENTAGE", "PRICE"].includes(frequency.discount_type) && (
              <TextField
                label={frequency.discount_type === "PRICE" ? "Subscription price" : "Discount value"}
                type="number"
                min={0}
                value={frequency?.discount_value}
                onChange={(value) => handleFrequencyChange(id, "discount_value", value, data?.id)}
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
                data?.id,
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
                onChange={(value) => handleFrequencyChange(id, "how_many_payments_should_be_charge", value, data?.id)}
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
                    onChange={(value) => handleFrequencyChange(id, "after_discount_type", value, data?.id)}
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
                      onChange={(value) => handleFrequencyChange(id, "after_discount_value", value, data?.id)}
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
                    data?.id,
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
                      onChange={(value) => handleFrequencyChange(id, "select_day_of_the_month", value, data?.id)}
                      helpText="This will apply only on subscription renewals. Customers will always get charged immediately when they place the initial order in your shop."
                    />
                  ) : (
                    <Select
                      label="The day on which the subscription should renew"
                      options={daysOfWeek}
                      value={frequency?.select_day_of_the_week}
                      onChange={(value) => handleFrequencyChange(id, "select_day_of_the_week", value, data?.id)}
                      helpText="This will apply only on subscription renewals. Customers will always get charged immediately when they place the initial order in your shop."
                    />
                  )}
                  {frequency?.delivery_interval_type === "month(s)" &&
                    frequency?.select_day_of_the_month !== "same day of the month" && (
                        ""
                      // <Select
                      //   label="Number of cutoff days"
                      //   options={generateArray(31)}
                      //   value={frequency?.cutt_off_days}
                      //   onChange={(value) => handleFrequencyChange(id, "cutt_off_days", value, data?.id)}
                      //   helpText="The number of days before the scheduled day when you want to ignore new subscriptions. If the subscription is created in this buffer period before the scheduled day, the next billing date will skip this scheduled day."
                      // />
                    )}
                  {frequency?.delivery_interval_type === "week(s)" &&
                    frequency?.select_day_of_the_week !== "same day of the week" && (
                        ""
                      // <Select
                      //   label="Number of cutoff days"
                      //   options={generateArray(7)}
                      //   value={frequency?.cutt_off_days}
                      //   onChange={(value) => handleFrequencyChange(id, "cutt_off_days", value, data?.id)}
                      //   helpText="The number of days before the scheduled day when you want to ignore new subscriptions. If the subscription is created in this buffer period before the scheduled day, the next billing date will skip this scheduled day."
                      // />
                    )}
                </FormLayout.Group>
              )}
            </>
          )}
        </FormLayout>
      </BlockStack>
    </Box>
  );
};
