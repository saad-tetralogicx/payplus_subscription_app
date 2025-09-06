import React, { useCallback, useContext, useEffect, useState } from "react";
import {
  BlockStack,
  Box,
  Card,
  Checkbox,
  ColorPicker,
  Divider,
  Layout,
  Page,
  Popover,
  Select,
  SkeletonBodyText,Link,
  SkeletonDisplayText,
  SkeletonPage,
  Text,
  TextField,
  Toast,
} from "@shopify/polaris";
import BreadCrumbs from "../../../components/BreadCrumbs";
import { useNavigate } from "react-router-dom";
import { useAppBridge } from "@shopify/app-bridge-react";
import { AppContext } from "../../../components";
import { getSessionToken } from "@shopify/app-bridge-utils";
import axios from "axios";
import tinycolor from "tinycolor2";

export default function PaymentRecovery() {
  const navigate = useNavigate();
  const appBridge = useAppBridge();
  const { apiUrl, selectedApp, setSelectedApp } = useContext(AppContext);

  // State declarations
  const [btnLoading, setBtnLoading] = useState({});
  const [toasts, setToasts] = useState({ error: false, success: false, msg: "" });
  const [toggleLoadData, setToggleLoadData] = useState(true);
  const [loading, setLoading] = useState(true);

  const customizedataInitialList = {
    retry_failed_payment: 3,
    when_all_tries_are_done: "cancelled", // Pause subscription
    delay_day_before_retrying_a_failed_payment: 1, // 1-5, 7,14
    configure_delay_settings: true, // if its true the ignore delay_day_before_retrying_a_failed_payment
    tries_list: [
      // 3,5,7 is according to retry_failed_payment, index is the nmbr of tries, and value is the number of days for tries
      3,
      5, 7,
    ],
  };
  const [customizedata, setCustomizeData] = useState(customizedataInitialList);

  useEffect(() => {
    if (selectedApp !== "Subscription") {
      setSelectedApp("Subscription");
    }
  }, [selectedApp]);

  const fetchDetails = async () => {
    let sessionToken = await getSessionToken(appBridge);
    try {
      const response = await axios.get(`${apiUrl}get-payment-setting`, {
        headers: {
          Authorization: `Bearer ${sessionToken}`,
        },
      });
      const { payment_retry_setting } = response?.data;
      const data = JSON.parse(payment_retry_setting?.data);
      console.log("datadatadata", data);
      setCustomizeData(data);
    } catch (error) {
      setLoading(false);
    } finally {
      setBtnLoading(false);
      setLoading(false);
      setToggleLoadData(false);
    }
  };

  useEffect(() => {
    if (toggleLoadData) {
      fetchDetails();
    }
  }, [toggleLoadData]);

  const toggleToast = useCallback((type, msg = "") => {
    setToasts((prev) => ({ ...prev, [type]: !prev[type], msg }));
  }, []);

  const handleChangeValue = useCallback((value, field) => {
    console.log(field);
    setCustomizeData((prevState) => {
      let updatedState = { ...prevState, [field]: field == "when_all_tries_are_done" ? value : Number(value) };

      if (field === "retry_failed_payment") {
        const retryCount = Number(value);
        const currentTriesList = prevState.tries_list || [];

        // Adjust tries_list based on the new retry_failed_payment value
        if (retryCount > currentTriesList.length) {
          // Add default values (e.g., 1) for new retries
          updatedState.tries_list = [...currentTriesList, ...Array(retryCount - currentTriesList.length).fill(1)];
        } else {
          // Truncate tries_list if retries are reduced
          updatedState.tries_list = currentTriesList.slice(0, retryCount);
        }
      }

      return updatedState;
    });
  }, []);

  // Generate rows dynamically based on retry_failed_payment
  const rows = [];

  for (let i = 0; i < customizedata?.retry_failed_payment; i++) {
    rows.push(
      <>
        <div
          key={i}
          style={{
            width: "60%",
            marginBottom: i + 1 !== customizedata?.retry_failed_payment ? "10px" : 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div>
            <p>Number {i + 1} retry</p>
          </div>
          <div style={{ width: "40%" }}>
            <Select
              value={customizedata?.tries_list[i] || 1} // Default to 1 if undefined
              options={[
                { value: 1, label: "1 day" },
                { value: 2, label: "2 days" },
                { value: 3, label: "3 days" },
                { value: 4, label: "4 days" },
                { value: 5, label: "5 days" },
                { value: 7, label: "7 days" },
                { value: 14, label: "14 days" },
              ]}
              onChange={(value) => handleDelayChange(parseInt(value), i)}
            />
          </div>
          <div>
            <p>after previous attempt</p>
          </div>
        </div>
      </>,
    );
  }

  // Handle changes for retry_failed_payment
  const handleRetryChange = (value) => {
    const newTriesList = Array(value).fill(1); // Default each retry to 1 day
    setCustomizeData((prevState) => ({
      ...prevState,
      retry_failed_payment: value,
      tries_list: newTriesList,
    }));
  };

  // Handle changes for delay for a specific retry
  const handleDelayChange = (value, index) => {
    const updatedTriesList = [...customizedata.tries_list];
    updatedTriesList[index] = value;
    setCustomizeData((prevState) => ({
      ...prevState,
      tries_list: updatedTriesList,
    }));
  };

  const handleSave = async (btnLoadingKey) => {
    setBtnLoading((prev) => ({
      ...prev,
      [btnLoadingKey]: !prev[btnLoadingKey],
    }));

    try {
      let sessionToken = await getSessionToken(appBridge);
      console.log("customizedata", customizedata);
      const response = await axios.post(
        `${apiUrl}save-payment-setting`,
        {
          data: customizedata,
        },
        {
          headers: {
            Authorization: `Bearer ${sessionToken}`,
          },
        },
      );
      toggleToast("success", response?.data?.message);
      setToggleLoadData(true);
    } catch (error) {
      toggleToast("error", error?.response?.data?.message || "Failed to save");
      setBtnLoading(false);
    }
  };

  const pages = [
    { name: "Subscription", href: "/", current: false },
    { name: "Settings", href: "/subscription/settings", current: false },
    { name: "Payment retry", href: "#", current: false },
  ];

  return (
    <>
       {/*<BreadCrumbs pages={pages} />*/}
      {toasts.error && <Toast content={toasts.msg} error onDismiss={() => toggleToast("error")} />}
      {toasts.success && <Toast content={toasts.msg} onDismiss={() => toggleToast("success")} />}

      {loading ? (
        <SkeletonPage primaryAction>
          <Layout>
            <Layout.Section>
              <BlockStack gap={"400"}>
                <Card padding={"0"}>
                  <Box padding={"400"}>
                    <BlockStack gap={"400"}>
                      <BlockStack gap={"200"}>
                        <SkeletonDisplayText size="small" />
                        <SkeletonBodyText lines={1} />
                      </BlockStack>
                      <SkeletonBodyText lines={10} />
                    </BlockStack>
                  </Box>
                  <Divider />
                  <Box padding={"400"}>
                    <BlockStack gap={"400"}>
                      <BlockStack gap={"200"}>
                        <SkeletonDisplayText size="small" />
                        <SkeletonBodyText lines={1} />
                      </BlockStack>
                      <SkeletonBodyText lines={10} />
                    </BlockStack>
                  </Box>
                </Card>
              </BlockStack>
            </Layout.Section>
          </Layout>
        </SkeletonPage>
      ) : (
        <Page
          title="Payment retry"
          backAction={{url: '/subscription/settings'}}
          subtitle={
            <BlockStack>
              <Text as={'span'} variant={'bodyMd'}>Handle the upcoming orders payment for customers.</Text>
              {/*<BlockStack style={{justifyContent:'start'}}>*/}
              {/*  <img style={{width:'10px'}} src={'/web/frontend/assets/userGuid.svg'} /> <Link url={'https://script-and-theory.gitbook.io/all-in-one-commerce-docs/subscription/settings/payment-retry'}   removeUnderline={true} monochrome={'6d7175'}   external={'6d7175'} target={'_blank'}>User guide</Link>*/}
              {/*</BlockStack>*/}
            </BlockStack>
          }
          primaryAction={{
            content: "Save",
            loading: btnLoading["Save"],
            onAction: () => handleSave("Save"),
          }}
        >
          <Layout>
            <Layout.Section>
              <BlockStack gap={"400"}>
                <Card padding={"0"}>
                  <Box padding={"400"}>
                    <BlockStack gap={"200"}>
                      <BlockStack>
                        <Text as="h2" variant="headingMd">
                          Retry schedule
                        </Text>
                        {/*<Text as="span" tone="subdued">*/}
                        {/*    Choose which order actions can be taken by customers*/}
                        {/*</Text>*/}
                      </BlockStack>

                      <Select
                        label={"Retry failed payments"}
                        value={customizedata?.retry_failed_payment}
                        options={[
                          { value: 0, label: "Don't Retry" },
                          { value: 1, label: "1 time" },
                          { value: 2, label: "2 times" },
                          { value: 3, label: "3 times" },
                          { value: 4, label: "4 times" },
                          { value: 5, label: "5 times" },
                          { value: 6, label: "6 times" },
                          { value: 7, label: "7 times" },
                          { value: 8, label: "8 times" },
                          { value: 9, label: "9 times" },
                          { value: 10, label: "10 times" },
                        ]}
                        onChange={(value) => handleChangeValue(value, "retry_failed_payment")}
                      />

                      <Select
                        label={"Delay before retrying a failed payment"}
                        value={customizedata?.delay_day_before_retrying_a_failed_payment}
                        options={[
                          { value: 1, label: "1 day" },
                          { value: 2, label: "2 days" },
                          { value: 3, label: "3 days" },
                          { value: 4, label: "4 days" },
                          { value: 5, label: "5 days" },
                          { value: 7, label: "7 days" },
                          { value: 14, label: "14 days" },
                        ]}
                        disabled={customizedata?.retry_failed_payment == 0 || customizedata?.configure_delay_settings}
                        onChange={(value) => handleChangeValue(value, "delay_day_before_retrying_a_failed_payment")}
                      />

                      <Checkbox
                        label="Configure delay settings based on the retry attempt"
                        checked={customizedata?.configure_delay_settings}
                        onChange={(value) =>
                          handleChangeValue(!customizedata?.configure_delay_settings, "configure_delay_settings")
                        }
                      />

                      {customizedata?.configure_delay_settings == 1 && rows?.length > 0 && <Card>{rows}</Card>}
                    </BlockStack>
                  </Box>
                  <Divider />
                  <Box padding={"400"}>
                    <BlockStack gap={"200"}>
                      <BlockStack>
                        <Text as="h2" variant="headingMd">
                          When all the retries are done
                        </Text>
                        {/*<Text as="span" tone="subdued">*/}
                        {/*    Choose which subscription actions can be taken by customers*/}
                        {/*</Text>*/}
                      </BlockStack>
                      <Select
                        label={"Choose action"}
                        value={customizedata?.when_all_tries_are_done}
                        options={[
                          { value: "cancelled", label: "Cancel subscription" },
                          { value: "paused", label: "Paused subscription" },
                        ]}
                        helpText={`After all retries, the subscription will be ${customizedata?.when_all_tries_are_done} `}
                        onChange={(value) => handleChangeValue(value, "when_all_tries_are_done")}
                      />
                    </BlockStack>
                  </Box>
                  <Divider />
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
