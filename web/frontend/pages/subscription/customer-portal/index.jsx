import React, { useCallback, useContext, useEffect, useState } from "react";
import {
  Page,
  LegacyCard,
  Layout,
  BlockStack,
  Card,
  Box,
  ActionList,
  Icon,
  Text,
  InlineStack,
  LegacyStack,
  Divider,
  Button,
  Link,
  SkeletonPage,
  SkeletonBodyText,
  SkeletonDisplayText,
  Badge,
  Grid,
  ChoiceList,
  Toast,
  ColorPicker,
  Popover,
  TextField,
} from "@shopify/polaris";
import BreadCrumbs from "../../../components/BreadCrumbs";
import { Knob } from "../../../components/Knob";
import { useNavigate } from "react-router-dom";
import { useAppBridge } from "@shopify/app-bridge-react";
import { AppContext } from "../../../components";
import { getSessionToken } from "@shopify/app-bridge-utils";
import axios from "axios";
import tinycolor from "tinycolor2";

export default function CustomerPortal() {
  const navigate = useNavigate();
  const appBridge = useAppBridge();
  const { apiUrl, selectedApp, setSelectedApp } = useContext(AppContext);

  // State declarations
  const [btnLoading, setBtnLoading] = useState({});
  const [toasts, setToasts] = useState({ error: false, success: false, msg: "" });
  const [toggleLoadData, setToggleLoadData] = useState(true);
  const [loading, setLoading] = useState(true);

  const [selectedActions, setSelectedActions] = useState([]);
  const customizedataInitialList = {
    text: "000000",
    inputBorder: "D9D9D9",
    borderColor: "d1d5db",
    primaryButton: "000000",
    primaryButtonText: "FFFFFF",
    outlineButton: "000000",
    underlineButton: "000000",
    sidebarSeparator: "D9D9D9",
    sidebarItemHover: "D1D4DB",
    sidebarActiveItemBackground: "E0E0E0",
    sidebarText: "000000",
    sidebarBackground: "FFFFFF",
    subscriptionLabelExpired: "808080",
    subscriptionLabelExpiredText: "000000",
    subscriptionLabelCancelled: "E60023",
    subscriptionLabelCancelledText: "ffffff",
    subscriptionLabelActive: "198754",
    subscriptionLabelActiveText: "ffffff",
    subscriptionLabelPaused: "FFC107",
    subscriptionLabelPausedText: "ffffff",
    orderLabelPaid: "198754",
    orderLabelPaidText: "ffffff",
    orderLabelScheduled: "198754",
    orderLabelScheduledText: "ffffff",
    orderLabelFailed: "E60023",
    orderLabelFailedText: "ffffff",
    orderLabelSkipped: "FFC107",
    orderLabelSkippedText: "000000",
    orderLabelProcessing: "FFDF95",
    orderLabelProcessingText: "000000",
  };
  const [customizedata, setCustomizeData] = useState(customizedataInitialList);

  const [colorPicker, setColorPicker] = useState({
    alpha: 1,
    hue: 120,
    brightness: 1,
    saturation: 1,
  });

  const [popoverState, setPopoverState] = useState({});

  const fieldsConfig = [
    { label: "Text", key: "text" },
    { label: "Input border", key: "inputBorder" },
    { label: "Border Color", key: "borderColor" },
    { label: "Primary button", key: "primaryButton" },
    { label: "Primary button text", key: "primaryButtonText" },
    { label: "Outline button", key: "outlineButton" },
    // { label: "Underline button", key: "underlineButton" },
  ];

  const fieldsConfigSidebar = [
    { label: "Separator", key: "sidebarSeparator" },
    { label: "Text", key: "sidebarText" },
    { label: "Background", key: "sidebarBackground" },
    { label: "Item hover", key: "sidebarItemHover" },
    { label: "Active item background", key: "sidebarActiveItemBackground" },
  ];

  const fieldsConfigSubscriptionLabel = [
    { label: "Expired", key: "subscriptionLabelExpired" },
    { label: "Expired text", key: "subscriptionLabelExpiredText" },
    { label: "Cancelled", key: "subscriptionLabelCancelled" },
    { label: "Cancelled text", key: "subscriptionLabelCancelledText" },
    { label: "Active", key: "subscriptionLabelActive" },
    { label: "Active text", key: "subscriptionLabelActiveText" },
    { label: "Paused", key: "subscriptionLabelPaused" },
    { label: "Paused text", key: "subscriptionLabelPausedText" },
  ];

  const fieldsConfigOrderLabels = [
    { label: "Paid", key: "orderLabelPaid" },
    { label: "Paid text", key: "orderLabelPaidText" },
    { label: "Scheduled", key: "orderLabelScheduled" },
    { label: "Scheduled text", key: "orderLabelScheduledText" },
    { label: "Failed", key: "orderLabelFailed" },
    { label: "Failed text", key: "orderLabelFailedText" },
    { label: "Skipped", key: "orderLabelSkipped" },
    { label: "Skipped text", key: "orderLabelSkippedText" },
    { label: "Processing", key: "orderLabelProcessing" },
    { label: "Processing text", key: "orderLabelProcessingText" },
  ];

  useEffect(() => {
    if (selectedApp !== "Subscription") {
      setSelectedApp("Subscription");
    }
  }, [selectedApp]);

  const fetchDetails = async () => {
    let sessionToken = await getSessionToken(appBridge);
    try {
      const response = await axios.get(`${apiUrl}customer-portal`, {
        headers: {
          Authorization: `Bearer ${sessionToken}`,
        },
      });
      const { customer_portal } = response?.data;
      const data = JSON.parse(customer_portal?.data);
      console.log("datadatadata", data);
      setSelectedActions(data?.selectedActions || []);
      setCustomizeData(data?.customizedata);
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

  const handleChange = useCallback((value) => setSelectedActions(value), []);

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

  const ordersActions = [
    { title: "Process order", helpText: "Allow customers to process the upcoming order immediately." },
    { title: "Skip order", helpText: "Allow customers to skip the upcoming scheduled order." },
    { title: "Order attributes", helpText: "Allow customers to skip the upcoming scheduled order." },
    { title: "Order note", helpText: "Allow customers to skip the upcoming scheduled order." },
    { title: "Reschedule next order", helpText: "Allow customers to reschedule the upcoming order." },
  ];
  const subscriptionActions = [
    { title: "Apply discount", helpText: "Allow customers to apply discount codes as configured in Shopify." },
    { title: "Remove discount", helpText: "Allow customers to remove applied discount from their subscriptions." },
    { title: "Active subscription", helpText: "Allow customers to active subscription from customer portal." },
    { title: "Pause subscription", helpText: "Allow customers to pause subscription from customer portal." },
    { title: "Cancel subscription", helpText: "Allow customers to resume subscription from customer portal." },
    {
      title: "Edit line item properties",
      helpText: "Allow customers to modify the properties of individual items in their subscription.",
    },
    {
      title: "Order note",
      helpText: "Allow customers to see and edit the order notes on the subscription.",
    },
    {
      title: "Order attributes",
      helpText: "Allow customers to see and edit the order notes attributes on the subscription.",
    },
  ];
  const editRemoveProducts = [
    {
      title: "Remove subscription product",
      helpText:
        "Allow customers to remove the subscribed product(s), provided there is at least 1 product remaining in the subscription",
    },
    { title: "Edit subscription product", helpText: "Allow customers to modify the subscribed product(s) quantity." },
    { title: "Swap product", helpText: "Allow customers to modify the subscribed product(s) quantity." },
    {
      title: "Add product to subscription",
      helpText: "Allow customers to include additional products into their existing subscription.",
    },
  ];
  const paymentDetails = [
    {
      title: "Update payment method",
      helpText: "Allow customers to update their payment method from the customer portal.",
    },
  ];
  const deliveryMethodDetails = [
    {
      title: "Move address",
      helpText: "Allow customers to transfer their subscription to a different delivery address.",
    },
    {
      title: "Update delivery address",
      helpText:
        "Allow customers to update their delivery address from the customer portal. This preference will be applied for both shipping and local delivery method.",
    },
  ];

  const handleSave = async (btnLoadingKey) => {
    setBtnLoading((prev) => ({
      ...prev,
      [btnLoadingKey]: !prev[btnLoadingKey],
    }));

    try {
      let sessionToken = await getSessionToken(appBridge);

      const response = await axios.post(
        `${apiUrl}save-customer-portal`,
        {
          data: {
            selectedActions: selectedActions,
            customizedata: customizedata,
          },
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
    { name: "Customer portal", href: "#", current: false },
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
          title="Customer portal"
          subtitle={
            <BlockStack>
              <Text as={'span'} variant={'bodyMd'}>Control how customers interact with the customer portal</Text>
              {/*<BlockStack style={{justifyContent:'start'}}>*/}
              {/*  <img style={{width:'10px'}} src={'/web/frontend/assets/userGuid.svg'} /> <Link url={'https://script-and-theory.gitbook.io/all-in-one-commerce-docs/subscription/customer-portal'}   removeUnderline={true} monochrome={'6d7175'}   external={'6d7175'} target={'_blank'}>User guide</Link>*/}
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
                          Order actions
                        </Text>
                        <Text as="span" tone="subdued">
                          Choose which order actions can be taken by customers
                        </Text>
                      </BlockStack>
                      <ChoiceList
                        allowMultiple
                        choices={ordersActions?.map((item) => ({
                          label: item?.title,
                          value: item?.title,
                          helpText: item?.helpText,
                        }))}
                        selected={selectedActions}
                        onChange={handleChange}
                      />
                    </BlockStack>
                  </Box>
                  <Divider />
                  <Box padding={"400"}>
                    <BlockStack gap={"200"}>
                      <BlockStack>
                        <Text as="h2" variant="headingMd">
                          Subscription actions
                        </Text>
                        <Text as="span" tone="subdued">
                          Choose which subscription actions can be taken by customers
                        </Text>
                      </BlockStack>
                      <ChoiceList
                        allowMultiple
                        choices={subscriptionActions?.map((item) => ({
                          label: item?.title,
                          value: item?.title,
                          helpText: item?.helpText,
                        }))}
                        selected={selectedActions}
                        onChange={handleChange}
                      />
                    </BlockStack>
                  </Box>
                  <Divider />
                  <Box padding={"400"}>
                    <BlockStack gap={"200"}>
                      <BlockStack>
                        <Text as="h2" variant="headingMd">
                          Edit/ Remove products
                        </Text>
                        <Text as="span" tone="subdued">
                          Choose which product actions can be taken by customers
                        </Text>
                      </BlockStack>
                      <ChoiceList
                        allowMultiple
                        choices={editRemoveProducts?.map((item) => ({
                          label: item?.title,
                          value: item?.title,
                          helpText: item?.helpText,
                        }))}
                        selected={selectedActions}
                        onChange={handleChange}
                      />
                    </BlockStack>
                  </Box>
                  <Divider />
                  <Box padding={"400"}>
                    <BlockStack gap={"200"}>
                      <BlockStack>
                        <Text as="h2" variant="headingMd">
                          Payment details
                        </Text>
                        <Text as="span" tone="subdued">
                          Allow customers to update or change their payment methods.
                        </Text>
                      </BlockStack>
                      <ChoiceList
                        allowMultiple
                        choices={paymentDetails?.map((item) => ({
                          label: item?.title,
                          value: item?.title,
                          helpText: item?.helpText,
                        }))}
                        selected={selectedActions}
                        onChange={handleChange}
                      />
                    </BlockStack>
                  </Box>
                  <Divider />
                  <Box padding={"400"}>
                    <BlockStack gap={"200"}>
                      <BlockStack>
                        <Text as="h2" variant="headingMd">
                          Delivery method details
                        </Text>
                        <Text as="span" tone="subdued">
                          Allow customers to make changes to their subscription delivery method. When allowing customers
                          to update shipping address, make sure that the auto-update shipping prices setting is enabled.
                        </Text>
                      </BlockStack>
                      <ChoiceList
                        allowMultiple
                        choices={deliveryMethodDetails?.map((item) => ({
                          label: item?.title,
                          value: item?.title,
                          helpText: item?.helpText,
                        }))}
                        selected={selectedActions}
                        onChange={handleChange}
                      />
                    </BlockStack>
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
                        {fieldsConfig.map((field) => (
                          <Grid.Cell key={field.key} columnSpan={{ xs: 6, sm: 4, md: 4, lg: 4, xl: 4 }}>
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
                        Sidebar
                      </Text>
                      <Grid gap={{ xs: "1rem", sm: "1rem", md: "1rem", lg: "1rem", xl: "1rem" }}>
                        {fieldsConfigSidebar.map((field) => (
                          <Grid.Cell key={field.key} columnSpan={{ xs: 6, sm: 4, md: 4, lg: 4, xl: 4 }}>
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
                        Subscription labels
                      </Text>
                      <Grid gap={{ xs: "1rem", sm: "1rem", md: "1rem", lg: "1rem", xl: "1rem" }}>
                        {fieldsConfigSubscriptionLabel.map((field) => (
                          <Grid.Cell key={field.key} columnSpan={{ xs: 6, sm: 4, md: 4, lg: 4, xl: 4 }}>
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
                        Order labels
                      </Text>
                      <Grid gap={{ xs: "1rem", sm: "1rem", md: "1rem", lg: "1rem", xl: "1rem" }}>
                        {fieldsConfigOrderLabels.map((field) => (
                          <Grid.Cell key={field.key} columnSpan={{ xs: 6, sm: 4, md: 4, lg: 4, xl: 4 }}>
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
