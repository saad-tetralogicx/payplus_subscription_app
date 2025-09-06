import { useAppBridge, useNavigate } from "@shopify/app-bridge-react";
import {
  Banner,
  BlockStack,
  Card,
  Icon,
  InlineStack,
  Layout,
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
import { ChevronRightMinor } from "@shopify/polaris-icons";
import React, { useCallback, useContext, useEffect, useState } from "react";
import { getSessionToken } from "@shopify/app-bridge/utilities";
import axios from "axios";
import { AppContext } from "../../../../components";
import BreadCrumbs from "../../../../components/BreadCrumbs";

export default function NotificationDetails() {
  const navigate = useNavigate();
  const appBridge = useAppBridge();
  const { apiUrl, selectedApp, setSelectedApp } = useContext(AppContext);
  const [loading, setLoading] = useState(true);
  const [btnLoading, setBtnLoading] = useState(false);
  const [errorToast, setErrorToast] = useState(false);
  const [successToast, setSuccessToast] = useState(false);
  const [toastMsg, setToastMsg] = useState("");
  const [toggleData, setToggleData] = useState(true);
  const [emailsList, setEmailsList] = useState([]);

  useEffect(() => {
    if (selectedApp !== "Subscription") {
      setSelectedApp("Subscription");
    }
  }, [selectedApp]);

  const toggleErrorMsgActive = useCallback(() => setErrorToast((errorToast) => !errorToast), []);
  const toggleSuccessMsgActive = useCallback(() => setSuccessToast((successToast) => !successToast), []);

  const toastErrorMsg = errorToast ? <Toast content={toastMsg} error onDismiss={toggleErrorMsgActive} /> : null;

  const toastSuccessMsg = successToast ? <Toast content={toastMsg} onDismiss={toggleSuccessMsgActive} /> : null;

  const fetchData = async () => {
    try {
      const sessionToken = await getSessionToken(appBridge);
      const response = await axios.get(`${apiUrl}get-slack-notifications`, {
        headers: {
          Authorization: `Bearer ${sessionToken}`,
        },
      });
      const { slack_notifications } = response?.data;
      setEmailsList(slack_notifications || []);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
      setToggleData(false);
      setBtnLoading(false);
    }
  };

  useEffect(() => {
    if (toggleData) {
      fetchData();
    }
  }, [toggleData]);

  function convertNumberToBoolean(value) {
    let booleanValue;
    if (value === 1) {
      booleanValue = true;
    } else {
      booleanValue = false;
    }
    return booleanValue;
  }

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
      const response = await axios.post(
        `${apiUrl}slack-notification-status-save/${Id}`,
        {
          active_status: enableValue,
        },
        {
          headers: {
            Authorization: `Bearer ${sessionToken}`,
          },
        },
      );
      if (response.data?.status == "success") {
        setSuccessToast(true);
        setToggleData(true);
        setToastMsg(response?.data?.message);
      } else {
        setErrorToast(true);
        setToastMsg(response?.data?.message);
      }
    } catch (error) {
      setBtnLoading(false);
      console.error("Error updating widget status", error);
    }
  };

  const handleNavigate = (id) => {
    const target = event.target;
    const isCheckbox = target.tagName === "INPUT" || target.tagName === "LABEL";
    if (!isCheckbox) {
      navigate(`/subscription/integrations/slack-notification/${id}`);
      event.stopPropagation();
    }
  };

  const pages = [
    { name: "Subscription", href: "/", current: false },
    { name: "Integrations", href: "/subscription/integrations", current: false },
    { name: "Slack Notification", href: "#", current: false },
  ];

  return (
    <>
       {/*<BreadCrumbs pages={pages} />*/}

      {loading ? (
        <SkeletonPage>
          <Layout>
            <Layout.Section>
              <Card>
                <Card>
                  <SkeletonBodyText lines={25} />
                </Card>
              </Card>
            </Layout.Section>
          </Layout>
        </SkeletonPage>
      ) : (
        <Page title="Slack Notification">
          <Layout>
            <Layout.Section>
              <Card>
                <Card padding={0}>
                  <ResourceList
                    resourceName={{ singular: "customer", plural: "customers" }}
                    items={emailsList}
                    renderItem={(item, index) => {
                      const { id, title, active_status } = item;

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
                                Sent to you automatically after orders are in transit.
                              </Text>
                            </BlockStack>
                            <InlineStack gap={"200"} blockAlign="center">
                              {btnLoading[id] ? (
                                <div
                                  className="toggleSpinner"
                                  style={{
                                    marginLeft: "0px",
                                    marginRight: "10px",
                                  }}
                                >
                                  <Spinner size="small" />
                                </div>
                              ) : (
                                <span>
                                  <input
                                    id={`toggle-${id}`}
                                    type="checkbox"
                                    name="status"
                                    className="tgl tgl-light"
                                    checked={convertNumberToBoolean(active_status)}
                                    onChange={() => {
                                      handleCheckboxChangeIsActive(id, active_status);
                                    }}
                                  />
                                  <label htmlFor={`toggle-${id}`} className="tgl-btn"></label>
                                </span>
                              )}
                              <Icon tone="base" source={ChevronRightMinor} />
                            </InlineStack>
                          </InlineStack>
                        </ResourceItem>
                      );
                    }}
                  />
                </Card>
              </Card>
            </Layout.Section>
            <Layout.Section></Layout.Section>
          </Layout>
          {toastSuccessMsg}
          {toastErrorMsg}
        </Page>
      )}
    </>
  );
}
