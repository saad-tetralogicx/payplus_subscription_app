import { useAppBridge } from "@shopify/app-bridge-react";
import {
  BlockStack,
  Box,
  Button,
  Card,
  Checkbox,
  Collapsible,
  Icon,
  InlineStack,
  Layout,
  Scrollable,
  Select,
  Text,
  TextField,
} from "@shopify/polaris";
import React, { useCallback, useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AppContext } from "../providers";
import ReusableAutocomplete from "../global/ReusableAutocomplete";
import {
  ChevronDownMinor,
  ChevronUpMinor,
  DesktopMajor,
  MobileChevronMajor,
  MobileMajor,
} from "@shopify/polaris-icons";

export default function SubscriptionWidget({ tabs, selected, toggleLoadData, setToggleLoadData, loading, setLoading }) {
  const navigate = useNavigate();
  const appBridge = useAppBridge();
  const { apiUrl, setSelectedApp } = useContext(AppContext);

  // State declarations
  const [btnLoading, setBtnLoading] = useState({});
  const [toasts, setToasts] = useState({ error: false, success: false, msg: "" });
  const [openGeneral, setOpenGeneral] = useState(false);
  const [openSubscribeSave, setOpenSubscribeSave] = useState(false);
  const [openPrepaySave, setOpenPrepaySave] = useState(false);
  const [openFontsColors, setOpenFontsColors] = useState(false);
  const [formDataGeneral, setFormDataGeneral] = useState({
    chooseLayout: "Tiles",
    defaultPurchaseSelection: "One-time Purchase",
    oneTimePurchaseOption: "One-time purchase",
    fromPrice: "From",
    discountSuffix: "({{discount}} off)",
  });

  const [formDataSubscribeSave, setFormDataSubscribeSave] = useState({
    showSubscriptionPolicy: false,
    subscriptionPolicy: "",
    subscriptionBenefits: false,
    benefits: [],
  });

  const [formDataPrepaySave, setFormDataPrepaySave] = useState({
    showSummary: true,
    autoRenewText: "Auto renews",
    planExpires: "Expires after {{maxCycles}} charges",
    summaryText: `Delivered every {{deliveryFrequency}}
for {{billingFrequency}},
{{renewStatus}}`,
    showSubscriptionPolicy: false,
    subscriptionPolicy:
      "By choosing to prepay, you make one upfront payment that covers multiple deliveries of this item on a recurring basis (according to the frequency you select).",
    displaySubscriptionBenefits: false,
  });

  const [formDataFontColors, setFormDataFontColors] = useState({
    font: "",
    primaryTextSize: "",
    secondaryTextSize: "",
    primaryTextColor: "",
    secondaryTextColor: "",
    radioButtonColor: "",
    radioButtonStrokeColor: "",
    selectedOptionBackgroundColor: "",
    unselectedOptionBackgroundColor: "",
  });

  console.log("formDataPrepaySave", formDataPrepaySave);

  const handleInputChangeGeneral = (value, name) => {
    setFormDataGeneral((prev) => ({ ...prev, [name]: value }));
  };

  const handleChangeSubscribeSave = (value, name) => {
    setFormDataSubscribeSave((prev) => ({ ...prev, [name]: value }));
  };

  const handleChangePrepaySave = (value, name) => {
    setFormDataPrepaySave((prev) => ({ ...prev, [name]: value }));
  };

  const handleToggleGeneral = () => setOpenGeneral(!openGeneral);
  const handleToggleSubscribeSave = () => setOpenSubscribeSave(!openSubscribeSave);
  const handleTogglePrepaySave = () => setOpenPrepaySave(!openPrepaySave);
  const handleToggleFontsColors = () => setOpenFontsColors(!openFontsColors);

  return (
    <BlockStack gap={"400"}>
      <InlineStack align="space-between" blockAlign="center">
        <Text as="h2" variant="headingLg">
          Subscription Widget
        </Text>
        <Button
          variant="primary"
          size="medium"
          textAlign="center"
          //   loading={btnLoading["Save"]}
          //   onClick={() => handleSave("Save")}
        >
          Save
        </Button>
      </InlineStack>
      <Layout>
        <Layout.Section variant="oneThird">
          <Scrollable
            horizontal={false}
            style={{
              maxHeight: "600px",
            }}
          >
            <BlockStack gap={"400"}>
              <Text as="span" variant="headingMd">
                Layout & Text
              </Text>
              <BlockStack gap={"200"}>
                <Card>
                  <InlineStack align="space-between" blockAlign="center">
                    <Text as="h2" variant="headingMd">
                      General
                    </Text>
                    <Button
                      onClick={handleToggleGeneral}
                      variant="monochromePlain"
                      icon={openGeneral ? ChevronUpMinor : ChevronDownMinor}
                    ></Button>
                  </InlineStack>

                  <Collapsible
                    open={openGeneral}
                    id="basic-collapsible"
                    transition={{ duration: "500ms", timingFunction: "ease-in-out" }}
                    expandOnPrint
                  >
                    <Box paddingBlockStart={"400"}>
                      <BlockStack gap={"300"}>
                        <ReusableAutocomplete
                          initialOptions={[
                            { label: "Tiles", value: "Tiles" },
                            { label: "Extendable Radio Buttons", value: "Extendable Radio Buttons" },
                            { label: "Dropdown (Fixed Size)", value: "Dropdown (Fixed Size)" },
                          ]}
                          label="Choose Layout"
                          onSelectionChange={(selected) => handleInputChangeGeneral(selected[0], "chooseLayout")}
                          selectedDefaultValue={formDataGeneral?.chooseLayout ? [formDataGeneral?.chooseLayout] : []}
                        />
                        <ReusableAutocomplete
                          initialOptions={[
                            { label: "One-time Purchase", value: "One-time Purchase" },
                            { label: "Subscription", value: "Subscription" },
                          ]}
                          label="Default Purchase Selection"
                          onSelectionChange={(selected) =>
                            handleInputChangeGeneral(selected[0], "defaultPurchaseSelection")
                          }
                          selectedDefaultValue={
                            formDataGeneral?.defaultPurchaseSelection ? [formDataGeneral?.defaultPurchaseSelection] : []
                          }
                        />
                        <TextField
                          label="One-time Purchase Option"
                          value={formDataGeneral?.oneTimePurchaseOption}
                          onChange={(value) => handleInputChangeGeneral(value, "oneTimePurchaseOption")}
                          autoComplete="off"
                        />
                        <TextField
                          label="From (Price)"
                          value={formDataGeneral?.fromPrice}
                          onChange={(value) => handleInputChangeGeneral(value, "fromPrice")}
                          autoComplete="off"
                        />
                        <TextField
                          label="Discount Suffix"
                          value={formDataGeneral?.discountSuffix}
                          onChange={(value) => handleInputChangeGeneral(value, "discountSuffix")}
                          autoComplete="off"
                        />
                      </BlockStack>
                    </Box>
                  </Collapsible>
                </Card>
                <Card>
                  <InlineStack align="space-between" blockAlign="center">
                    <Text as="h2" variant="headingMd">
                      Subscribe and save
                    </Text>
                    <Button
                      onClick={handleToggleSubscribeSave}
                      variant="monochromePlain"
                      icon={openSubscribeSave ? ChevronUpMinor : ChevronDownMinor}
                    />
                  </InlineStack>
                  <Collapsible
                    open={openSubscribeSave}
                    id="basic-collapsible"
                    transition={{ duration: "500ms", timingFunction: "ease-in-out" }}
                    expandOnPrint
                  >
                    <Box paddingBlockStart={"400"}>
                      <BlockStack gap={"300"}>
                        <Checkbox
                          label="Show subscription policy"
                          checked={formDataSubscribeSave?.showSubscriptionPolicy}
                          onChange={(newChecked) => handleChangeSubscribeSave(newChecked, "showSubscriptionPolicy")}
                        />
                        {formDataSubscribeSave?.showSubscriptionPolicy && (
                          <TextField
                            label="Subscription policy"
                            value={formDataSubscribeSave?.subscriptionPolicy}
                            onChange={(value) => handleChangeSubscribeSave(value, "subscriptionPolicy")}
                            multiline={4}
                          />
                        )}
                        <Checkbox
                          label="Display subscription benefits"
                          checked={formDataSubscribeSave?.subscriptionBenefits}
                          onChange={(newChecked) => handleChangeSubscribeSave(newChecked, "subscriptionBenefits")}
                        />
                      </BlockStack>
                    </Box>
                  </Collapsible>
                </Card>
                <Card>
                  <InlineStack align="space-between" blockAlign="center">
                    <Text as="h2" variant="headingMd">
                      Prepay and save
                    </Text>
                    <Button
                      onClick={handleTogglePrepaySave}
                      variant="monochromePlain"
                      icon={openPrepaySave ? ChevronUpMinor : ChevronDownMinor}
                    ></Button>
                  </InlineStack>
                  <Collapsible
                    open={openPrepaySave}
                    id="basic-collapsible"
                    transition={{ duration: "500ms", timingFunction: "ease-in-out" }}
                    expandOnPrint
                  >
                    <Box paddingBlockStart={"400"}>
                      <BlockStack gap={"300"}>
                        <Checkbox
                          label="Show summary"
                          checked={formDataPrepaySave?.showSummary}
                          onChange={(newChecked) => handleChangePrepaySave(newChecked, "showSummary")}
                        />
                        {formDataPrepaySave?.showSummary && (
                          <>
                            <TextField
                              label="Auto-renew text"
                              value={formDataPrepaySave?.autoRenewText}
                              onChange={(value) => handleChangePrepaySave(value, "autoRenewText")}
                            />
                            <TextField
                              label="Plan expires"
                              value={formDataPrepaySave?.planExpires}
                              onChange={(value) => handleChangePrepaySave(value, "planExpires")}
                            />
                            <TextField
                              label="Summary text"
                              value={formDataPrepaySave?.summaryText}
                              onChange={(value) => handleChangePrepaySave(value, "summaryText")}
                              multiline={4}
                            />
                          </>
                        )}
                        <Checkbox
                          label="Show subscription policy"
                          checked={formDataPrepaySave?.showSubscriptionPolicy}
                          onChange={(newChecked) => handleChangePrepaySave(newChecked, "showSubscriptionPolicy")}
                        />
                        {formDataPrepaySave?.showSubscriptionPolicy && (
                          <TextField
                            label="Subscription policy"
                            value={formDataPrepaySave?.subscriptionPolicy}
                            onChange={(value) => handleChangePrepaySave(value, "subscriptionPolicy")}
                            multiline={4}
                          />
                        )}
                        <Checkbox
                          label="Display subscription benefits"
                          checked={formDataPrepaySave?.displaySubscriptionBenefits}
                          onChange={(newChecked) => handleChangePrepaySave(newChecked, "displaySubscriptionBenefits")}
                        />
                      </BlockStack>
                    </Box>
                  </Collapsible>
                </Card>
              </BlockStack>
              <Text as="span" variant="headingMd">
                General appearance
              </Text>
              <BlockStack gap={"200"}>
                <Card>
                  <InlineStack align="space-between" blockAlign="center">
                    <Text as="h2" variant="headingMd">
                      Fonts & Colors
                    </Text>
                    <Button
                      onClick={handleToggleFontsColors}
                      variant="monochromePlain"
                      icon={openPrepaySave ? ChevronUpMinor : ChevronDownMinor}
                    ></Button>
                  </InlineStack>
                  <Collapsible
                    open={openFontsColors}
                    id="basic-collapsible"
                    transition={{ duration: "500ms", timingFunction: "ease-in-out" }}
                    expandOnPrint
                  >
                    <Box paddingBlockStart={"400"}>
                      <BlockStack gap={"300"}>
                        <Checkbox
                          label="Show summary"
                          checked={formDataPrepaySave?.showSummary}
                          onChange={(newChecked) => handleChangePrepaySave(newChecked, "showSummary")}
                        />
                        {formDataPrepaySave?.showSummary && (
                          <>
                            <TextField
                              label="Auto-renew text"
                              value={formDataPrepaySave?.autoRenewText}
                              onChange={(value) => handleChangePrepaySave(value, "autoRenewText")}
                            />
                            <TextField
                              label="Plan expires"
                              value={formDataPrepaySave?.planExpires}
                              onChange={(value) => handleChangePrepaySave(value, "planExpires")}
                            />
                            <TextField
                              label="Summary text"
                              value={formDataPrepaySave?.summaryText}
                              onChange={(value) => handleChangePrepaySave(value, "summaryText")}
                              multiline={4}
                            />
                          </>
                        )}
                        <Checkbox
                          label="Show subscription policy"
                          checked={formDataPrepaySave?.showSubscriptionPolicy}
                          onChange={(newChecked) => handleChangePrepaySave(newChecked, "showSubscriptionPolicy")}
                        />
                        {formDataPrepaySave?.showSubscriptionPolicy && (
                          <TextField
                            label="Subscription policy"
                            value={formDataPrepaySave?.subscriptionPolicy}
                            onChange={(value) => handleChangePrepaySave(value, "subscriptionPolicy")}
                            multiline={4}
                          />
                        )}
                        <Checkbox
                          label="Display subscription benefits"
                          checked={formDataPrepaySave?.displaySubscriptionBenefits}
                          onChange={(newChecked) => handleChangePrepaySave(newChecked, "displaySubscriptionBenefits")}
                        />
                      </BlockStack>
                    </Box>
                  </Collapsible>
                </Card>
              </BlockStack>
            </BlockStack>
          </Scrollable>
        </Layout.Section>
        <Layout.Section>
          <BlockStack gap={"400"}>
            <InlineStack align="center">
              <Box>
                <InlineStack gap={"400"}>
                  <Button variant="tertiary" size="large" textAlign="center" icon={DesktopMajor} />
                  <Button variant="tertiary" size="large" textAlign="center" icon={MobileMajor} />
                </InlineStack>
              </Box>
            </InlineStack>
            {/* <Card></Card> */}
          </BlockStack>
        </Layout.Section>
      </Layout>
    </BlockStack>
  );
}
