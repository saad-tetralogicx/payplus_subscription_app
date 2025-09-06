import { TitleBar, useAppBridge } from "@shopify/app-bridge-react";
import {
  BlockStack,
  Box,
  Card,
  Divider,
  Icon,
  InlineStack,
  Layout,
  Link,
  Modal,
  Page,
  ResourceItem,
  ResourceList,
  SkeletonBodyText,
  SkeletonDisplayText,
  SkeletonPage,
  Spinner,
  Text,
  Toast,
} from "@shopify/polaris";
import React, { useCallback, useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronRightMinor } from "@shopify/polaris-icons";
import { getSessionToken } from "@shopify/app-bridge-utils";
import axios from "axios";
import BreadCrumbs from "../../components/BreadCrumbs";
import { Knob } from "../../components/Knob";
import { AppContext } from "../../components";

export default function AdvanceCustomerPortal() {
  const navigate = useNavigate();
  const appBridge = useAppBridge();
  const { apiUrl, selectedApp, setSelectedApp } = useContext(AppContext);

  // State declarations
  const [btnLoading, setBtnLoading] = useState({});
  const [toasts, setToasts] = useState({ error: false, success: false, msg: "" });
  const [toggleLoadData, setToggleLoadData] = useState(true);
  const [loading, setLoading] = useState(true);
  const [portalTemplates, setPortalTemplates] = useState([]);

  const [isTemplateModalOpen, setIsTemplateModalOpen] = useState(false);

  useEffect(() => {
    if (selectedApp !== "") {
      setSelectedApp("");
    }
  }, [selectedApp]);
  // Toast handler
  const toggleToast = useCallback((type, msg = "") => {
    setToasts((prev) => ({ ...prev, [type]: !prev[type], msg }));
  }, []);

  // Data fetching
  const fetchData = async () => {
    try {
      const sessionToken = await getSessionToken(appBridge);
      const response = await axios.get(`${apiUrl}get-portal-templates`, {
        headers: { Authorization: `Bearer ${sessionToken}` },
      });
      const { portal_templates, advanced_customer_portal } = response?.data;
      setPortalTemplates(portal_templates || []);
    } catch {
      toggleToast("error", "Failed to load data");
    } finally {
      setToggleLoadData(false);
      setLoading(false);
      setBtnLoading(false);
    }
  };

  useEffect(() => {
    if (toggleLoadData) fetchData();
  }, [toggleLoadData]);

  const handleNavigate = (id) => {
    const target = event.target;
    const isCheckbox = target.tagName === "INPUT" || target.tagName === "LABEL";
    if (!isCheckbox) {
      navigate(`/advance-customer-portal/${id}`);
      event.stopPropagation();
    }
  };

  // const handleCheckboxChangeIsActive = async (Id, value) => {
  //   let sessionToken = await getSessionToken(appBridge);
  //   let enableValue = "";
  //   setBtnLoading((prev) => {
  //     let toggleId;
  //     if (prev[Id]) {
  //       toggleId = { [Id]: false };
  //     } else {
  //       toggleId = { [Id]: true };
  //     }
  //     return { ...toggleId };
  //   });

  //   if (value == 0) {
  //     enableValue = 1;
  //   } else {
  //     enableValue = 0;
  //   }

  //   try {
  //     const response = await axios.get(
  //       `${apiUrl}subscription-notification-status-save/${Id}?active_status=${enableValue}`,
  //       {
  //         headers: {
  //           Authorization: `Bearer ${sessionToken}`,
  //         },
  //       },
  //     );
  //     if (response.data?.status == "success") {
  //       toggleToast("success", "Status updated successfully!");
  //       setToggleLoadData(true);
  //     } else {
  //       toggleToast("error", "Failed to update status. Please try again.");
  //     }
  //   } catch (error) {
  //     setBtnLoading(false);
  //   }
  // };

  const pages = [{ name: "Advance Customer Portal", href: "/advance-customer-portal", current: false }];

  return (
    <>
       {/*<BreadCrumbs pages={pages} />*/}
      {toasts.error && <Toast content={toasts.msg} error onDismiss={() => toggleToast("error")} />}
      {toasts.success && <Toast content={toasts.msg} onDismiss={() => toggleToast("success")} />}

      <Modal
        open={isTemplateModalOpen}
        onClose={() => setIsTemplateModalOpen(false)}
        title="Add New Template"
        primaryAction={{
          content: "Add",
          // onAction: handleChange,
        }}
        secondaryActions={[
          {
            content: "Cancel",
            onAction: () => setIsTemplateModalOpen(false),
          },
        ]}
      ></Modal>

      {loading ? (
        <SkeletonPage>
          <Layout>
            <Layout.Section>
              <BlockStack gap={"400"}>
                <Card padding={"0"}>
                  <Box padding={"400"}>
                    <SkeletonDisplayText />
                  </Box>
                  <Divider />
                  <Box padding={"400"}>
                    <SkeletonBodyText lines={25} />
                  </Box>
                </Card>
              </BlockStack>
            </Layout.Section>
          </Layout>
        </SkeletonPage>
      ) : (
        <Page
          title="Advance Customer Portal"
          primaryAction={{
            content: "Add Template",
            onAction: () => setIsTemplateModalOpen(true),
          }}
        >
          <Layout>
            <Layout.Section>
              <BlockStack gap={"400"}>
                <Card padding={"0"}>
                  <Box padding={"400"}>
                    <Text as="h3" variant="headingMd">
                      Templates
                    </Text>
                  </Box>
                  <Divider />
                  <ResourceList
                    resourceName={{ singular: "notification", plural: "notifications" }}
                    items={portalTemplates}
                    renderItem={(item, index) => {
                      const { id, template_name, description, is_hide_template } = item;

                      return (
                        <ResourceItem
                          onClick={() => handleNavigate(id)}
                          id={id}
                          accessibilityLabel={`View details for ${template_name}`}
                        >
                          <InlineStack align="space-between" blockAlign="center">
                            <BlockStack>
                              <Text variant="headingSm" as="h6">
                                {template_name}
                              </Text>
                              <Text variant="bodyMd" tone="subdued">
                                {description}
                              </Text>
                            </BlockStack>
                            <InlineStack gap={"200"} blockAlign="center">
                              {btnLoading[id] ? (
                                <span
                                  className="toggleSpinner"
                                  style={{
                                    marginLeft: "0px",
                                    marginRight: "5px",
                                  }}
                                >
                                  <Spinner size="small" />
                                </span>
                              ) : (
                                <Knob
                                  selected={is_hide_template === 1 ? true : false}
                                  ariaLabel="Status"
                                  // onClick={(e) => {
                                  //   e.stopPropagation();
                                  //   handleCheckboxChangeIsActive(id, active_status);
                                  // }}
                                />
                              )}
                              <Icon tone="base" source={ChevronRightMinor} />
                            </InlineStack>
                          </InlineStack>
                        </ResourceItem>
                      );
                    }}
                  />
                </Card>
              </BlockStack>
            </Layout.Section>
            <Layout.Section></Layout.Section>
          </Layout>
        </Page>
      )}
    </>
  );
}
