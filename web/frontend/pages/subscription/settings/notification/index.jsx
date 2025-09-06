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
import { AppContext } from "../../../../components";
import axios from "axios";
import BreadCrumbs from "../../../../components/BreadCrumbs";
import { Knob } from "../../../../components/Knob";

export default function Notification() {
  const navigate = useNavigate();
  const appBridge = useAppBridge();
  const { apiUrl, selectedApp, setSelectedApp } = useContext(AppContext);

  // State declarations
  const [btnLoading, setBtnLoading] = useState({});
  const [toasts, setToasts] = useState({ error: false, success: false, msg: "" });
  const [toggleLoadData, setToggleLoadData] = useState(true);
  const [loading, setLoading] = useState(true);
  const [customerNotifications, setCustomerNotifications] = useState([]);
  const [storeOwnerNotifications, setStoreOwnerNotifications] = useState([]);

  useEffect(() => {
    if (selectedApp !== "Subscription") {
      setSelectedApp("Subscription");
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
      const response = await axios.get(`${apiUrl}subscription-notifications`, {
        headers: { Authorization: `Bearer ${sessionToken}` },
      });
      const { subscription_notifications } = response?.data;
      const customer_notifications = subscription_notifications?.filter(
        (item) => item?.email_type === "Customer notifications",
      );
      const store_owner_notifications = subscription_notifications?.filter(
        (item) => item?.email_type === "Store owner notifications",
      );
      setCustomerNotifications(customer_notifications || []);
      setStoreOwnerNotifications(store_owner_notifications || []);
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
      navigate(`/subscription/settings/notification/${id}`);
      event.stopPropagation();
    }
  };

  const handleCheckboxChangeIsActive = async (Id, value) => {
    let sessionToken = await getSessionToken(appBridge);
    let enableValue = "";
    setBtnLoading((prev) => {
      let toggleId;
      if (prev[Id]) {
        toggleId = { [Id]: false };
      } else {
        toggleId = { [Id]: true };
      }
      return { ...toggleId };
    });

    if (value == 0) {
      enableValue = 1;
    } else {
      enableValue = 0;
    }

    try {
      const response = await axios.get(
        `${apiUrl}subscription-notification-status-save/${Id}?active_status=${enableValue}`,
        {
          headers: {
            Authorization: `Bearer ${sessionToken}`,
          },
        },
      );
      if (response.data?.status == "success") {
        toggleToast("success", "Status updated successfully!");
        setToggleLoadData(true);
      } else {
        toggleToast("error", "Failed to update status. Please try again.");
      }
    } catch (error) {
      setBtnLoading(false);
    }
  };

  const pages = [
    { name: "Subscription", href: "/", current: false },
    { name: "Settings", href: "/subscription/settings", current: false },
    { name: "Notification", href: "#", current: false },
  ];

  return (
    <>
       {/*<BreadCrumbs pages={pages} />*/}
      {toasts.error && <Toast content={toasts.msg} error onDismiss={() => toggleToast("error")} />}
      {toasts.success && <Toast content={toasts.msg} onDismiss={() => toggleToast("success")} />}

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
          title="Notification"
          backAction={{url: '/subscription/settings'}}
          subtitle={
            <BlockStack>
              <Text as={'span'} variant={'bodyMd'}>Notifications are automatically sent out to either the store owner or the customer.</Text>
              {/*<BlockStack style={{justifyContent:'start'}}>*/}
              {/*  <img style={{width:'10px'}} src={'/web/frontend/assets/userGuid.svg'} /> <Link url={'https://script-and-theory.gitbook.io/all-in-one-commerce-docs/subscription/settings/notifications'}   removeUnderline={true} monochrome={'6d7175'}   external={'6d7175'} target={'_blank'}>User guide</Link>*/}
              {/*</BlockStack>*/}
            </BlockStack>
          }
        >
          <Layout>
            <Layout.Section>
              <BlockStack gap={"400"}>
                <Card padding={"0"}>
                  <Box padding={"400"}>
                    <Text as="h3" variant="headingMd">
                      Customer notifications
                    </Text>
                  </Box>
                  <Divider />
                  <ResourceList
                    resourceName={{ singular: "notification", plural: "notifications" }}
                    items={customerNotifications}
                    renderItem={(item, index) => {
                      const { id, title, description, active_status } = item;

                      return (
                        <ResourceItem
                          onClick={() => handleNavigate(id)}
                          id={id}
                          accessibilityLabel={`View details for ${title}`}
                        >
                          <InlineStack align="space-between" blockAlign="center">
                            <BlockStack>
                              <Text variant="headingSm" as="h6">
                                {title}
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
                                  selected={active_status}
                                  ariaLabel="Status"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleCheckboxChangeIsActive(id, active_status);
                                  }}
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
                <Card padding={"0"}>
                  <Box padding={"400"}>
                    <Text as="h3" variant="headingMd">
                      Store owner notifications
                    </Text>
                  </Box>
                  <Divider />
                  <ResourceList
                    resourceName={{ singular: "notification", plural: "notifications" }}
                    items={storeOwnerNotifications}
                    renderItem={(item, index) => {
                      const { id, title, description, active_status } = item;

                      return (
                        <ResourceItem
                          onClick={() => handleNavigate(id)}
                          id={id}
                          accessibilityLabel={`View details for ${title}`}
                        >
                          <InlineStack align="space-between" blockAlign="center">
                            <BlockStack>
                              <Text variant="headingSm" as="h6">
                                {title}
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
                                  selected={active_status}
                                  ariaLabel="Status"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleCheckboxChangeIsActive(id, active_status);
                                  }}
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
