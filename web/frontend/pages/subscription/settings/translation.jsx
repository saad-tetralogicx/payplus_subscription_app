import { useAppBridge } from "@shopify/app-bridge-react";
import {
  BlockStack,
  Box,
  Button,
  Card,
  Collapsible,
  Divider,
  Icon,
  InlineGrid,
  InlineStack,
  Layout,
  Page,
  Select,
  SkeletonDisplayText,
  SkeletonPage,
  Tabs,
  Text,
  TextField,
  Toast,
} from "@shopify/polaris";
import axios from "axios";
import React, { memo, useCallback, useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AppContext } from "../../../components";
import { getSessionToken } from "@shopify/app-bridge-utils";
import { ChevronDownMinor, ChevronUpMinor } from "@shopify/polaris-icons";
import BreadCrumbs from "../../../components/BreadCrumbs";

const LoadingSkeleton = memo(() => {
  return (
    <SkeletonPage primaryAction>
      <Layout>
        <Layout.Section>
          <BlockStack gap={"400"}>
            <Card>
              <SkeletonDisplayText maxWidth="100%" />
            </Card>
            <InlineGrid columns={3}>
              <SkeletonDisplayText maxWidth="100%" />
            </InlineGrid>
            <BlockStack gap="200">
              {[...Array(7)].map((_, index) => (
                <Card key={index}>
                  <SkeletonDisplayText maxWidth="100%" />
                </Card>
              ))}
            </BlockStack>
          </BlockStack>
        </Layout.Section>
      </Layout>
    </SkeletonPage>
  );
});

const LANGUAGE_OPTIONS = [
  { label: "English", value: "en" },
  { label: "French", value: "fr" },
  { label: "Spanish", value: "es" },
];

const TABS = [
  {
    id: "customer-portal-1",
    content: "Customer Portal",
    panelID: "customer-portal-content-1",
  },
  {
    id: "quick-actions-1",
    content: "Quick Actions",
    panelID: "quick-actions-content-1",
  },
];

const initialCustomerPortalThemesData = [
  {
    id: 1,
    heading: "General",
    type: "general",
    types: [
      {
        key: "general_labels_buttons",
        display: false,
        title: "Labels & Buttons",
        fields: [
          {
            id: 1,
            label: "Select a new next order date",
            value: "Select a new next order date",
          },
          {
            id: 2,
            label: "Ok button ( Modal )",
            value: "Ok",
          },
          {
            id: 3,
            label: "Cancel button ( Modal )",
            value: "Cancel",
          },
        ],
      },
      {
        key: "general_navigation",
        display: false,
        title: "Navigation",
        fields: [
          {
            id: 1,
            label: "My Orders",
            value: "My Orders",
          },
          {
            id: 2,
            label: "Address Book",
            value: "Address Book",
          },
          {
            id: 3,
            label: "Subscription",
            value: "Subscription",
          },
          {
            id: 4,
            label: "Back",
            value: "Back",
          },
          {
            id: 5,
            label: "Back to shop",
            value: "Back to shop",
          },
          {
            id: 6,
            label: "Logout",
            value: "Log out",
          },
        ],
      },
      {
        key: "general_form",
        display: false,
        title: "Form",
        fields: [
          {
            id: 1,
            label: "First name",
            value: "First name",
          },
          {
            id: 2,
            label: "Last name",
            value: "Last name",
          },
          {
            id: 3,
            label: "Company",
            value: "Company",
          },
          {
            id: 4,
            label: "Address 1",
            value: "Address 1",
          },
          {
            id: 5,
            label: "Address 2",
            value: "Address 2",
          },
          {
            id: 6,
            label: "Country",
            value: "Country",
          },
          {
            id: 7,
            label: "City",
            value: "City",
          },
          {
            id: 8,
            label: "Postal/ZIP code",
            value: "Postal/ZIP code",
          },
          {
            id: 9,
            label: "Phone",
            value: "Phone",
          },
          {
            id: 10,
            label: "Set as Default Address",
            value: "Set as Default Address",
          },
        ],
      },
    ],
  },
  {
    id: 2,
    heading: "My Orders",
    type: "orders",
    types: [
      {
        key: "orders_tabs",
        display: false,
        title: "Tabs",
        fields: [
          {
            id: 1,
            label: "Previous Orders",
            value: "Previous Orders",
          },
          {
            id: 2,
            label: "Upcoming Orders",
            value: "Upcoming Orders",
          },
        ],
      },
      {
        key: "orders_general",
        display: false,
        title: "General",
        fields: [
          {
            id: 1,
            label: "Order",
            value: "Order",
          },
          {
            id: 2,
            label: "Date",
            value: "Date",
          },
          {
            id: 3,
            label: "Total",
            value: "Total",
          },
          {
            id: 4,
            label: "Payment",
            value: "Payment",
          },
          {
            id: 5,
            label: "Fulfillment",
            value: "Fulfillment",
          },
          {
            id: 6,
            label: "Items",
            value: "Items",
          },
          {
            id: 7,
            label: "Status",
            value: "Status",
          },
          {
            id: 8,
            label: "Action",
            value: "Action",
          },
          {
            id: 9,
            label: "Product",
            value: "Product",
          },
          {
            id: 10,
            label: "Sku",
            value: "Sku",
          },
          {
            id: 11,
            label: "Quantity",
            value: "Quantity",
          },
          {
            id: 12,
            label: "Price",
            value: "Price",
          },
          {
            id: 13,
            label: "Subtotal",
            value: "Subtotal",
          },
          {
            id: 14,
            label: "Total",
            value: "Total",
          },
          {
            id: 15,
            label: "Discount",
            value: "Discount",
          },
          {
            id: 16,
            label: "Shipping",
            value: "Shipping",
          },
          {
            id: 17,
            label: "Billing address",
            value: "Billing address",
          },
          {
            id: 18,
            label: "Payment status:",
            value: "Payment status:",
          },
          {
            id: 19,
            label: "Shipping address",
            value: "Shipping address",
          },
          {
            id: 20,
            label: "Fulfillment status:",
            value: "Fulfillment status:",
          },
        ],
      },
      {
        key: "orders_actions",
        display: false,
        title: "Actions",
        fields: [
          {
            id: 1,
            label: "Skip order",
            value: "Skip order",
          },

          {
            id: 2,
            label: "Order attributes",
            value: "Order attributes",
          },
          {
            id: 3,
            label: "Order note",
            value: "Order note",
          },
          {
            id: 4,
            label: "Process order",
            value: "Process order",
          },
          {
            id: 5,
            label: "Add discount ( Upcoming orders Details )",
            value: "Add discount",
          },
          {
            id: 6,
            label: "Add order attribute ( Modal )",
            value: "Add order attribute",
          },
        ],
      },
      {
        key: "orders_modals",
        display: false,
        title: "Modals",
        fields: [
          {
            id: 1,
            label: "Skip order",
            value: "Skip order",
          },
          {
            id: 2,
            label: "Skip order message",
            value: "Are you sure you want to skip this order?",
          },
          {
            id: 3,
            label: "Order attributes",
            value: "Order attributes",
          },
          {
            id: 4,
            label: "Order note",
            value: "Order note",
          },
          {
            id: 5,
            label: "Process order",
            value: "Process order",
          },
          {
            id: 6,
            label: "Process order message",
            value: "Are you sure you want to process this Shopify order?",
          },
          {
            id: 7,
            label: "Apply discount ( Upcoming orders Details )",
            value: "Apply discount",
          },
          {
            id: 8,
            label: "Remove discount ( Upcoming orders Details )",
            value: "Remove discount",
          },
          {
            id: 9,
            label: "Remove discount message",
            value: "Are you sure you want to remove this discount?",
          },
        ],
      },
    ],
  },
  {
    id: 3,
    heading: "Address Book",
    type: "addresses",
    types: [
      {
        key: "address_general",
        display: false,
        title: "General",
        fields: [
          {
            id: 1,
            label: "Default",
            value: "Default",
          },
        ],
      },
      {
        key: "address_actions",
        display: false,
        title: "Actions",
        fields: [
          {
            id: 1,
            label: "Add new address",
            value: "Add new address",
          },
          {
            id: 2,
            label: "Edit",
            value: "Edit",
          },
          {
            id: 3,
            label: "Delete",
            value: "Delete",
          },
        ],
      },
      {
        key: "address_modals",
        display: false,
        title: "Modals",
        fields: [
          {
            id: 1,
            label: "Add new address",
            value: "Add new address",
          },
          {
            id: 2,
            label: "Edit Address",
            value: "Edit address",
          },
          {
            id: 3,
            label: "Delete Address",
            value: "Delete Address",
          },
          {
            id: 4,
            label: "Delete Address Message",
            value: "Are you sure you want to delete this address?",
          },
        ],
      },
    ],
  },
  {
    id: 4,
    heading: "Subscription",
    type: "subscriptions",
    types: [
      {
        key: "subscription_tabs",
        display: false,
        title: "Tabs",
        fields: [
          {
            id: 1,
            label: "Active",
            value: "Active",
          },
          {
            id: 2,
            label: "Inactive",
            value: "Inactive",
          },
        ],
      },
      {
        key: "subscription_general",
        display: false,
        title: "General",
        fields: [
          {
            id: 1,
            label: "Subscription id",
            value: "Subscription id",
          },
          {
            id: 2,
            label: "Product/Variant",
            value: "Product/Variant",
          },
          {
            id: 3,
            label: "Price",
            value: "Price",
          },
          {
            id: 4,
            label: "Quantity",
            value: "Quantity",
          },
          {
            id: 5,
            label: "Next billing date",
            value: "Next billing date",
          },
          {
            id: 6,
            label: "Frequency",
            value: "Frequency",
          },
          {
            id: 7,
            label: "Status",
            value: "Status",
          },
          {
            id: 8,
            label: "Action",
            value: "Action",
          },
          {
            id: 9,
            label: "Next billing:",
            value: "Next billing:",
          },
          {
            id: 10,
            label: "Shipping Details",
            value: "Shipping Details",
          },
          {
            id: 11,
            label: "Payment Method",
            value: "Payment Method",
          },
        ],
      },
      {
        key: "subscription_actions",
        display: false,
        title: "Actions",
        fields: [
          {
            id: 1,
            label: "Skip order",
            value: "Skip order",
          },
          {
            id: 2,
            label: "Reschedule next order",
            value: "Reschedule next order",
          },
          {
            id: 3,
            label: "Order attributes",
            value: "Order attributes",
          },
          {
            id: 4,
            label: "Order note",
            value: "Order note",
          },
          {
            id: 5,
            label: "Edit line item properties",
            value: "Edit line item properties",
          },
          {
            id: 6,
            label: "Edit subscription product",
            value: "Edit subscription product",
          },
          {
            id: 7,
            label: "Remove subscription product",
            value: "Remove subscription product",
          },
          {
            id: 8,
            label: "Swap product",
            value: "Swap product",
          },
          {
            id: 9,
            label: "Pause subscription",
            value: "Pause subscription",
          },
          {
            id: 10,
            label: "Active subscription",
            value: "Active subscription",
          },
          {
            id: 11,
            label: "Cancel subscription",
            value: "Cancel subscription",
          },
          {
            id: 12,
            label: "Move address",
            value: "Move address",
          },
          {
            id: 13,
            label: "Edit address",
            value: "Edit address",
          },
        ],
      },
      {
        key: "subscription_modals",
        display: false,
        title: "Modals",
        fields: [
          {
            id: 1,
            label: "Skip order",
            value: "Skip order",
          },
          {
            id: 2,
            label: "Skip order message",
            value: "Are you sure you want to skip this order?",
          },
          {
            id: 3,
            label: "Reschedule next order",
            value: "Reschedule next order",
          },
          {
            id: 4,
            label: "Order attributes",
            value: "Order attributes",
          },
          {
            id: 5,
            label: "Order note",
            value: "Order note",
          },
          {
            id: 6,
            label: "Edit line item properties",
            value: "Edit line item properties",
          },
          {
            id: 7,
            label: "Edit subscription product",
            value: "Edit subscription product",
          },
          {
            id: 8,
            label: "Remove subscription product",
            value: "Remove subscription product",
          },
          {
            id: 9,
            label: "Remove subscription product message",
            value: "Are you sure you want to remove this product?",
          },
          {
            id: 10,
            label: "Select a product to swap",
            value: "Select a product to swap",
          },
          {
            id: 11,
            label: "Paused Subscription",
            value: "Paused Subscription",
          },
          {
            id: 12,
            label: "Paused subscription message",
            value: "Are you sure you want to paused this Subscription?",
          },
          {
            id: 13,
            label: "Active Subscription",
            value: "Active Subscription",
          },
          {
            id: 14,
            label: "Active subscription message",
            value: "Are you sure you want to activate this Subscription?",
          },
          {
            id: 15,
            label: "Cancel Subscription",
            value: "Cancel Subscription",
          },
          {
            id: 16,
            label: "Cancel subscription message",
            value: "Are you sure you want to cancel this Subscription?",
          },
          {
            id: 17,
            label: "Move address",
            value: "Move address",
          },
          {
            id: 18,
            label: "Edit address",
            value: "Edit address",
          },
          {
            id: 19,
            label: "Other ( Reason )",
            value: "Other",
          },
        ],
      },
    ],
  },
];

export default function translation() {
  const navigate = useNavigate();
  const appBridge = useAppBridge();
  const { apiUrl, selectedApp, setSelectedApp } = useContext(AppContext);

  // Grouped related state
  const [btnLoading, setBtnLoading] = useState({});
  const [toasts, setToasts] = useState({ error: false, success: false, msg: "" });
  const [toggleLoadData, setToggleLoadData] = useState(true);
  const [loading, setLoading] = useState(true);
  const [customerPortalThemes, setCustomerPortalThemes] = useState(initialCustomerPortalThemesData);
  const [quickActions, setQuickActions] = useState([]);
  const [selectedTab, setSelectedTab] = useState(0);
  const [selectedLanguageCode, setSelectedLanguageCode] = useState("en");
  const [openSections, setOpenSections] = useState({});

  useEffect(() => {
    if (selectedApp !== "Subscription") {
      setSelectedApp("Subscription");
    }
  }, [selectedApp]);

  // Optimized toast handler
  const toggleToast = useCallback((type, msg = "") => {
    setToasts((prev) => ({ ...prev, [type]: !prev[type], msg }));
  }, []);

  // Optimized data fetching
  const fetchData = useCallback(async () => {
    try {
      const sessionToken = await getSessionToken(appBridge);
      const response = await axios.get(`${apiUrl}subscription-translation?language_code=${selectedLanguageCode}`, {
        headers: { Authorization: `Bearer ${sessionToken}` },
      });

      const { subscription_translation, language_subscription_translation } = response?.data;
      const customer_portal_themes =
        JSON.parse(language_subscription_translation?.data) || initialCustomerPortalThemesData;
      // const customer_portal_themes = initialCustomerPortalThemesData;
      const quick_action = JSON.parse(subscription_translation?.quick_action) || [];

      setCustomerPortalThemes(customer_portal_themes);
      setQuickActions(quick_action);
      setOpenSections(quick_action.reduce((acc, _, index) => ({ ...acc, [index]: false }), {}));
    } catch (error) {
      toggleToast("error", "Failed to load data");
    } finally {
      setLoading(false);
      setBtnLoading({});
    }
  }, [appBridge, apiUrl, selectedLanguageCode]);

  useEffect(() => {
    if (toggleLoadData) {
      fetchData();
    }
  }, [toggleLoadData, selectedLanguageCode]);

  const handleTabChange = useCallback((selectedTabIndex) => {
    setSelectedTab(selectedTabIndex);
  }, []);

  const handleToggle = useCallback((index) => {
    setOpenSections((prev) => ({ ...prev, [index]: !prev[index] }));
  }, []);

  const handleExpandAll = useCallback(() => {
    setOpenSections((prev) =>
      Object.keys(prev).reduce((acc, key) => {
        acc[key] = true;
        return acc;
      }, {}),
    );
  }, []);

  const handleCollapseAll = useCallback(() => {
    setOpenSections((prev) =>
      Object.keys(prev).reduce((acc, key) => {
        acc[key] = false;
        return acc;
      }, {}),
    );
  }, []);

  const handleInputChange = useCallback((value, itemIndex, typeIndex, fieldIndex) => {
    setCustomerPortalThemes((prev) => {
      // Create a copy of the array to modify
      const updatedThemes = [...prev];

      // Find the navigation field value that matches any heading
      if (prev[itemIndex].types[typeIndex]?.key === "general_navigation") {
        const currentField = prev[itemIndex].types[typeIndex].fields[fieldIndex];

        // Find and update the matching heading
        updatedThemes.forEach((theme) => {
          if (theme.heading === currentField.value) {
            theme.heading = value;
          }
        });
      }

      // Update the field value
      updatedThemes[itemIndex].types[typeIndex].fields[fieldIndex].value = value;

      return updatedThemes;
    });
  }, []);

  const handleLanguageChange = useCallback((value) => {
    setSelectedLanguageCode(value);
    setLoading(true);
    setToggleLoadData(true);
  }, []);

  const handleSave = useCallback(
    async (key) => {
      setBtnLoading((prev) => ({ ...prev, [key]: true }));
      try {
        const sessionToken = await getSessionToken(appBridge);
        const response = await axios.post(
          `${apiUrl}subscription-translation-save`,
          {
            quick_action: quickActions,
            language_code: selectedLanguageCode,
            data: customerPortalThemes,
          },
          { headers: { Authorization: `Bearer ${sessionToken}` } },
        );
        console.log("response", response);
        if (response?.data?.status === "success") {
          toggleToast("success", response?.data?.message);
        } else {
          toggleToast("error", response?.data?.message);
        }
      } catch (error) {
        toggleToast("error", "Failed to save changes");
      } finally {
        setBtnLoading((prev) => ({ ...prev, [key]: false }));
      }
    },
    [quickActions, selectedLanguageCode, apiUrl, appBridge, customerPortalThemes],
  );

  const BREADCRUMBS = [
    { name: "Subscription", href: "/", current: false },
    { name: "Settings", href: "/subscription/settings", current: false },
    { name: "Translation", href: "#", current: true },
  ];

  return (
    <>
      {/*<BreadCrumbs pages={BREADCRUMBS} />*/}
      {toasts.error && <Toast content={toasts.msg} error onDismiss={() => toggleToast("error")} />}
      {toasts.success && <Toast content={toasts.msg} onDismiss={() => toggleToast("success")} />}

      {loading ? (
        <LoadingSkeleton />
      ) : (
        <Page
          backAction={{url: '/subscription/settings'}}
          title="Translations"
          subtitle="Update the text that your customers see."
          primaryAction={{ content: "Save", loading: btnLoading["Save"], onAction: () => handleSave("Save") }}
        >
          <Layout>
            <Layout.Section>
              <BlockStack gap={"400"}>
                <Card padding={"0"}>
                  <Tabs tabs={TABS} selected={selectedTab} onSelect={handleTabChange} fitted />
                </Card>

                {selectedTab === 0 ? (
                  <>
                    <InlineGrid columns={3}>
                      <Select
                        label="Language"
                        options={LANGUAGE_OPTIONS}
                        onChange={handleLanguageChange}
                        value={selectedLanguageCode}
                      />
                    </InlineGrid>

                    <BlockStack gap={"200"}>
                      {customerPortalThemes?.map((item, itemIndex) => (
                        <Card padding={"0"} key={itemIndex}>
                          <div
                            className="p-4 cursor-pointer"
                            onClick={() => handleToggle(itemIndex)}
                            aria-expanded={openSections[itemIndex]}
                          >
                            <InlineStack align="space-between" blockAlign="center" wrap={false}>
                              <Text as="h3" variant="headingMd">
                                {item?.heading}
                              </Text>
                              <Box>
                                <Icon source={openSections[itemIndex] ? ChevronUpMinor : ChevronDownMinor} />
                              </Box>
                            </InlineStack>
                          </div>
                          <Divider />
                          <Collapsible
                            open={openSections[itemIndex]}
                            id={`collapsible-${itemIndex}`}
                            transition={{ duration: "500ms", timingFunction: "ease-in-out" }}
                            expandOnPrint
                          >
                            <Box padding={"400"}>
                              <BlockStack gap={"800"}>
                                {item?.types?.map((type, typeIndex) => (
                                  <BlockStack gap={"300"} key={typeIndex}>
                                    <Text as="span" variant="headingSm">
                                      {type?.title}
                                    </Text>
                                    <BlockStack gap={"200"}>
                                      {type?.fields?.map((field, fieldIndex) => (
                                        <TextField
                                          key={fieldIndex}
                                          label={field?.label}
                                          value={field?.value}
                                          onChange={(value) =>
                                            handleInputChange(value, itemIndex, typeIndex, fieldIndex)
                                          }
                                        />
                                      ))}
                                    </BlockStack>
                                  </BlockStack>
                                ))}
                              </BlockStack>
                            </Box>
                          </Collapsible>
                        </Card>
                      ))}
                    </BlockStack>
                  </>
                ) : (
                  ""
                )}
              </BlockStack>
            </Layout.Section>
            <Layout.Section>
              {/* <Card>
              <InlineStack align="space-between">
                <Button onClick={handleExpandAll}>Expand All</Button>
                <Button onClick={handleCollapseAll}>Collapse All</Button>
              </InlineStack>
            </Card> */}
            </Layout.Section>
            <Layout.Section></Layout.Section>
          </Layout>
        </Page>
      )}
    </>
  );
}
