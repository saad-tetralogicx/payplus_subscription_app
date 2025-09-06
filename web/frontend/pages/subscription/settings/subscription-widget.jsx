import { useAppBridge } from "@shopify/app-bridge-react";
import {
  BlockStack,
  Box,
  Button,
  ButtonGroup,
  Card,
  Checkbox,
  Collapsible,
  ColorPicker,
  Divider,
  FullscreenBar,
  Icon,Link,
  InlineStack,
  Layout,
  Page,
  Popover,
  Scrollable,
  Select,
  SkeletonBodyText,
  SkeletonDisplayText,
  Text,
  TextField,
  Toast,
} from "@shopify/polaris";
import React, { useCallback, useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ChevronDownMinor,
  ChevronLeftMinor,
  ChevronUpMinor,
  DeleteMajor,
  DesktopMajor,
  DragHandleMinor,
  MobileChevronMajor,
  MobileMajor,
  SettingsMajor,
} from "@shopify/polaris-icons";
import { AppContext } from "../../../components";
import ReusableAutocomplete from "../../../components/global/ReusableAutocomplete";
import tinycolor from "tinycolor2";
import { DragDropContext, Draggable, Droppable } from "react-beautiful-dnd";
import { getSessionToken } from "@shopify/app-bridge-utils";
import axios from "axios";

function Benefits(props) {
  return (
    <BlockStack gap={"400"}>
      <Text tone="subdued" fontWeight="medium">
        Drag and drop to arrange benefits
      </Text>
      <DragDropContext onDragEnd={props.handleOnDragEnd}>
        <Droppable droppableId="droppable">
          {(provided) => (
            <div {...provided.droppableProps} ref={provided.innerRef}>
              <BlockStack gap={"200"}>
                {props.formDataSubscribeSave?.benefits?.map((item, index) => (
                  <Draggable key={item.id} draggableId={item?.id?.toString()} index={index}>
                    {(provided) => (
                      <div ref={provided.innerRef} {...provided.draggableProps} {...provided.dragHandleProps}>
                        <InlineStack gap={"200"} wrap={false} align="start" blockAlign="center">
                          <Box>
                            <Icon source={DragHandleMinor} />
                          </Box>
                          <div
                            style={{
                              flexGrow: 1,
                            }}
                          >
                            <TextField
                              value={item.text}
                              onChange={(value) => props.handleBenefitChange(index, value)}
                              autoComplete="off"
                            />
                          </div>
                          <Box>
                            <Button
                              icon={DeleteMajor}
                              onClick={() => props.handleDeleteBenefit(index)}
                              variant="tertiary"
                            />
                          </Box>
                        </InlineStack>
                      </div>
                    )}
                  </Draggable>
                ))}
              </BlockStack>
              {provided.placeholder}
            </div>
          )}
        </Droppable>
      </DragDropContext>

      <Button size="medium" textAlign="center" onClick={props.handleAddBenefit}>
        Add benefit
      </Button>
    </BlockStack>
  );
}

export default function SubscriptionWidget() {
  const navigate = useNavigate();
  const appBridge = useAppBridge();
  const { apiUrl, selectedApp, setSelectedApp } = useContext(AppContext);

  // State declarations
  const [loading, setLoading] = useState(true);
  const [btnLoading, setBtnLoading] = useState(false);
  const [toasts, setToasts] = useState({ error: false, success: false, msg: "" });
  const [toggleLoadData, setToggleLoadData] = useState(true);
  const [openGeneral, setOpenGeneral] = useState(false);
  const [openSubscribeSave, setOpenSubscribeSave] = useState(false);
  const [openPrepaySave, setOpenPrepaySave] = useState(false);
  const [openFontsColors, setOpenFontsColors] = useState(false);
  const [formDataGeneral, setFormDataGeneral] = useState({
    chooseLayout: "Tiles",
    defaultPurchaseSelection: "One-time Purchase",
    oneTimePurchaseOption: "One-time purchase",
    fromPrice: "From",
    tileHeight: "70",
    discountSuffix: "({{discount}} off)",
  });

  const [formDataSubscribeSave, setFormDataSubscribeSave] = useState({
    subscribeAndSaveType: "Plain text",
    showSubscriptionPolicy: false,
    subscriptionPolicy:
      "You're subscribing to receive this item multiple times, on a recurring basis (according to the frequency you select) with a discount on every recurring order. You may cancel or change your subscription at any time.",
    subscriptionBenefits: false,
    benefits: [{ id: "1", text: "No commitment, you can cancel or change online anytime." }],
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
    benefits: [{ id: "1", text: "No commitment, you can cancel or change online anytime." }],
  });

  const [formDataFontColors, setFormDataFontColors] = useState({
    font: "Arial",
    primaryTextSize: "13",
    secondaryTextSize: "13",
    originalPriceColor: "060606ff",
    discountedPriceColor: "060606ff",
    badgeBorderRadius: "40",
    primaryTextColor: "474747",
    secondaryTextColor: "0042E4",
    selectedOptionStroke: "0042E4",
    radioButtonColor: "0042E4",
    radioButtonStrokeColor: "474747",
    dropdownBackgroundColor: "FFFFFF",
    selectedOptionBorderColor: "0042E4",
    selectedOptionBackgroundColor: "0042e41a",
    unselectedOptionBackgroundColor: "FCFCFC",
    badgeBackgroundColor: "FCFCFC",
    badgeTextColor: "FCFCFC",
    detailsBoxBackgroundColor: "f1f1f1ff",
    detailsBoxTextColor: "f1f1f1ff",
    subscriptionDetailsTooltipSize: "18",
    subscriptionDetailsTooltipColor: "000",
  });

  const [popoverActivePrimaryTextColor, setPopoverActivePrimaryTextColor] = useState(false);
  const [popoverActiveSecondaryTextColor, setPopoverActiveSecondaryTextColor] = useState(false);
  const [popoverActiveOriginalPriceColor, setPopoverActiveOriginalPriceColor] = useState(false);
  const [popoverActiveDiscountedPriceColor, setPopoverActiveDiscountedPriceColor] = useState(false);
  const [popoverActiveRadioButtonColor, setPopoverActiveRadioButtonColor] = useState(false);
  const [popoverActiveRadioButtonStrokeColor, setPopoverActiveRadioButtonStrokeColor] = useState(false);
  const [popoverActiveSelectedOptionBorderColor, setPopoverActiveSelectedOptionBorderColor] = useState(false);
  const [popoverActiveSelectedOptionBackgroundColor, setPopoverActiveSelectedOptionBackgroundColor] = useState(false);
  const [popoverActiveDropdownBackgroundColor, setPopoverActiveDropdownBackgroundColor] = useState(false);
  const [popoverActiveUnselectedOptionBackgroundColor, setPopoverActiveUnselectedOptionBackgroundColor] =
    useState(false);
  const [popoverActiveBadgeBackgroundColor, setPopoverActiveBadgeBackgroundColor] = useState(false);
  const [popoverActiveBadgeTextColor, setPopoverActiveBadgeTextColor] = useState(false);
  const [popoverActiveDetailsBoxBackgroundColor, setPopoverActiveDetailsBoxBackgroundColor] = useState(false);
  const [popoverActiveDetailsBoxTextColor, setPopoverActiveDetailsBoxTextColor] = useState(false);
  const [popoverActiveSubscriptionDetailsTooltipColor, setPopoverActiveSubscriptionDetailsTooltipColor] =
    useState(false);

  // View and setting states
  const [view, setView] = useState("Desktop");
  const [setting, setSetting] = useState("Section");

  // Sidebar list and state tracking
  const sidebarList = [
    { title: "General", visible: true },
    { title: "Subscribe and save", visible: true },
    // { title: "Prepay and save", visible: true },
    { title: "Fonts & Colors", visible: true },
  ];

  // Color picker state
  const [colorPicker, setColorPicker] = useState({
    alpha: 1,
    hue: 120,
    brightness: 1,
    saturation: 1,
  });

  const [customizedata, setCustomizeData] = useState({
    themeSettingFontFamily: "SF Pro Text",
    themeSettingPrimaryTextColor: "000000",
    themeSettingPrimaryColor: "007a5c",
    themeSettingBackgroundColor: "",
  });

  const [popoverActiveThemeSettingPrimaryTextColor, setPopoverActiveThemeSettingPrimaryTextColor] = useState(false);
  const [popoverActiveThemeSettingPrimaryColor, setPopoverActiveThemeSettingPrimaryColor] = useState(false);
  const [popoverActiveThemeSettingBackgroundColor, setPopoverActiveThemeSettingBackgroundColor] = useState(false);

  useEffect(() => {
    if (selectedApp !== "Subscription") {
      setSelectedApp("Subscription");
    }
  }, [selectedApp]);

  // Data fetching
  const fetchData = async () => {
    try {
      const sessionToken = await getSessionToken(appBridge);
      const response = await axios.get(`${apiUrl}subscription-widget`, {
        headers: { Authorization: `Bearer ${sessionToken}` },
      });
      const { subscription_widget } = response?.data;
      const data = JSON.parse(subscription_widget?.data);
      setFormDataGeneral(data?.formDataGeneral);
      setFormDataSubscribeSave(data?.formDataSubscribeSave);
      setFormDataPrepaySave(data?.formDataPrepaySave);
      setFormDataFontColors(data?.formDataFontColors);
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

  // Toast handler
  const toggleToast = useCallback((type, msg = "") => {
    setToasts((prev) => ({ ...prev, [type]: !prev[type], msg }));
  }, []);

  const handleSetting = useCallback((key) => setSetting(key), []);
  const handleView = useCallback((key) => setView(key), []);

  const togglePopover = (popoverStateFunction) => () => popoverStateFunction((active) => !active);

  const colorPickerFunc = (newColor, field) => {
    setColorPicker(newColor);
    const rgbaColor = tinycolor({
      h: newColor.hue,
      s: newColor.saturation,
      v: newColor.brightness,
      a: newColor.alpha,
    }).toRgb();
    const hexColor = tinycolor(rgbaColor).toHex8();
    setFormDataFontColors((prevState) => ({
      ...prevState,
      [field]: hexColor,
    }));
  };

  const colorPickerFunctheme = (newColor, field) => {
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

  const handleInputChangeGeneral = (value, name) => {
    setFormDataGeneral((prev) => ({ ...prev, [name]: value }));
  };

  const handleChangeSubscribeSave = (value, name) => {
    setFormDataSubscribeSave((prev) => ({ ...prev, [name]: value }));
  };

  const handleChangePrepaySave = (value, name) => {
    setFormDataPrepaySave((prev) => ({ ...prev, [name]: value }));
  };

  const handleChangeFontColors = (value, name) => {
    setFormDataFontColors((prev) => ({ ...prev, [name]: value }));
  };

  // const handleChangeThemeSetting = (value, name) => {
  //   setCustomizeData((prev) => ({ ...prev, [name]: value }));
  // };

  const handleChangeThemeSetting = useCallback((value, name) => {
    const hsbColor = tinycolor(`#${value}`).toHsv();
    const formattedHSB = {
      hue: hsbColor.h,
      saturation: hsbColor.s,
      brightness: hsbColor.v,
      alpha: hsbColor.a,
    };
    setCustomizeData((prevState) => ({
      ...prevState,
      [name]: value,
    }));
    setColorPicker(formattedHSB);
  }, []);

  const [selectedPlan, setSelectedPlan] = useState("one-time");
  const [selectedFrequency, setSelectedFrequency] = useState("weekly");
  const [selectedTile, setSelectedTile] = useState("one-time");

  const frequencyOptions = [
    { value: "weekly", label: "Every week (full price)", discount: 0 },
    { value: "biweekly", label: `Every 2 weeks ${formDataGeneral?.discountSuffix}`, discount: 15 },
    { value: "triweekly", label: `Every 3 weeks ${formDataGeneral?.discountSuffix}`, discount: 5 },
    { value: "fourWeekly", label: `Every 4 weeks ${formDataGeneral?.discountSuffix}`, discount: 3.4 }, // 20% off $16.99 is approximately $3.40
  ];

  console.log("selectedPlan", selectedPlan);

  const handlePlanChange = (plan) => {
    setSelectedPlan(plan);
  };

  const handleFrequencyChange = (event) => {
    const selectedOption = frequencyOptions.find((option) => option.value === event.target.value);
    setSelectedFrequency(selectedOption.value);
  };

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty("--select-radio-label", `#${formDataFontColors?.radioButtonColor}`);
    root.style.setProperty("--select-radio-stroke", `#${formDataFontColors?.radioButtonStrokeColor}`);
    root.style.setProperty("--unselected-bg-color", `#${formDataFontColors?.unselectedOptionBackgroundColor}`);
    root.style.setProperty("--widget-details-box-bg-color", `#${formDataFontColors?.detailsBoxBackgroundColor}`);
    root.style.setProperty("--widget-details-box-text-color", `#${formDataFontColors?.detailsBoxTextColor}`);
    root.style.setProperty("--widget-secondary-text-size", `#${formDataFontColors?.secondaryTextSize}`);
    root.style.setProperty("--widget-details-tooltip-color", `#${formDataFontColors?.subscriptionDetailsTooltipColor}`);
    root.style.setProperty("--widget-details-tooltip-size", `${formDataFontColors?.subscriptionDetailsTooltipSize}px`);
  }, [formDataFontColors]);

  const handleOnDragEnd = (result) => {
    if (!result.destination) return;

    const items = Array.from(formDataSubscribeSave.benefits);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);

    setFormDataSubscribeSave((prev) => ({
      ...prev,
      benefits: items,
    }));
  };

  const handleBenefitChange = (index, value) => {
    const updatedBenefits = [...formDataSubscribeSave.benefits];
    updatedBenefits[index] = { ...updatedBenefits[index], text: value };
    setFormDataSubscribeSave((prev) => ({
      ...prev,
      benefits: updatedBenefits,
    }));
  };

  const handleDeleteBenefit = (index) => {
    const updatedBenefits = formDataSubscribeSave.benefits.filter((_, i) => i !== index);
    setFormDataSubscribeSave((prev) => ({
      ...prev,
      benefits: updatedBenefits,
    }));
  };

  const handleAddBenefit = () => {
    setFormDataSubscribeSave((prev) => ({
      ...prev,
      benefits: [...prev.benefits, { id: Date.now().toString(), text: "" }],
    }));
  };

  const handleOnDragEndPrepaySave = (result) => {
    if (!result.destination) return;

    const items = Array.from(formDataPrepaySave.benefits);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);

    setFormDataPrepaySave((prev) => ({
      ...prev,
      benefits: items,
    }));
  };

  const handleBenefitChangePrepaySave = (index, value) => {
    const updatedBenefits = [...formDataPrepaySave.benefits];
    updatedBenefits[index] = { ...updatedBenefits[index], text: value };
    setFormDataPrepaySave((prev) => ({
      ...prev,
      benefits: updatedBenefits,
    }));
  };

  const handleDeleteBenefitPrepaySave = (index) => {
    const updatedBenefits = formDataPrepaySave.benefits.filter((_, i) => i !== index);
    setFormDataPrepaySave((prev) => ({
      ...prev,
      benefits: updatedBenefits,
    }));
  };

  const handleAddBenefitPrepaySave = () => {
    setFormDataPrepaySave((prev) => ({
      ...prev,
      benefits: [...prev.benefits, { id: Date.now().toString(), text: "" }],
    }));
  };

  const handleSave = async (key) => {
    setBtnLoading((prev) => ({ ...prev, [key]: true }));
    try {
      const sessionToken = await getSessionToken(appBridge);
      await axios.post(
        `${apiUrl}save-subscription-widget`,
        {
          data: {
            formDataGeneral,
            formDataSubscribeSave,
            formDataPrepaySave,
            formDataFontColors,
          },
        },
        { headers: { Authorization: `Bearer ${sessionToken}` } },
      );
      toggleToast("success", "Successfully saved");
    } catch (error) {
      toggleToast("error", error.response?.data?.message || "Failed to save");
    } finally {
      setToggleLoadData(true);
    }
  };

  return (
    <>
      {toasts.error && <Toast content={toasts.msg} error onDismiss={() => toggleToast("error")} />}
      {toasts.success && <Toast content={toasts.msg} onDismiss={() => toggleToast("success")} />}

      <div style={{ minHeight: "80vh" }}>
        <FullscreenBar onAction={() => navigate(`/subscription/settings`)}>
          <Box
            paddingBlockStart={"300"}
            paddingBlockEnd={"300"}
            paddingInlineStart={"400"}
            paddingInlineEnd={"400"}
            width="100%"
          >
            {loading ? (
              <InlineStack align="space-between" blockAlign="center" gap={"200"}>
                <div className="min-w-[120px]">
                  <SkeletonDisplayText />
                </div>
                <div className="min-w-[120px]">
                  <SkeletonDisplayText />
                </div>
              </InlineStack>
            ) : (
              <InlineStack align="space-between" blockAlign="center" gap={"200"}>
                <div>
                  <Text as="span" variant="headingMd" fontWeight="bold">
                    Subscription Widget
                  </Text>
                  {/*<BlockStack style={{justifyContent:'start'}}>*/}
                  {/*  <img style={{width:'10px'}} src={'/web/frontend/assets/userGuid.svg'} /> <Link url={'https://script-and-theory.gitbook.io/all-in-one-commerce-docs/subscription/settings/subscription-widget'}   removeUnderline={true} monochrome={'6d7175'}   external={'6d7175'} target={'_blank'}>User guide</Link>*/}
                  {/*</BlockStack>*/}
                </div>

                <InlineStack blockAlign="center" gap={"200"}>
                  <ButtonGroup variant="segmented">
                    <Button
                      size="medium"
                      textAlign="center"
                      pressed={view === "Desktop"}
                      icon={DesktopMajor}
                      onClick={() => handleView("Desktop")}
                    />
                    <Button
                      size="medium"
                      textAlign="center"
                      pressed={view === "Mobile"}
                      icon={MobileMajor}
                      onClick={() => handleView("Mobile")}
                    />
                  </ButtonGroup>

                  <Button
                    loading={btnLoading["Publish"]}
                    variant="primary"
                    size="medium"
                    textAlign="center"
                    onClick={() => handleSave("Publish")}
                  >
                    <Text as="span" variant="bodySm" fontWeight="medium">
                      Publish
                    </Text>
                  </Button>
                </InlineStack>
              </InlineStack>
            )}
          </Box>
        </FullscreenBar>
        <div className="relative w-[100%]">
          <div className="flex flex-row justify-center mx-auto">
            <div
              className="relative bg-white border scroll_custom overflow-y-auto"
              style={{ width: "100%", maxWidth: "320px", height: "calc(-58px + 100vh)" }}
            >
              {setting == "Section" ? (
                <BlockStack>
                  <Box padding={"400"}>
                    {loading ? (
                      <SkeletonDisplayText size="small" />
                    ) : (
                      <Text as="h1" variant="headingMd">
                        Sections
                      </Text>
                    )}
                  </Box>
                  <Divider />
                  {loading ? (
                    <Box padding={"400"}>
                      <SkeletonBodyText lines={25} />
                    </Box>
                  ) : (
                    sidebarList?.map((item, index) => (
                      <React.Fragment key={index}>
                        <InlineStack blockAlign="center" wrap={false} gap={"100"}>
                          <div
                            onClick={() => handleSetting(item?.title)}
                            className="!justify-between !px-4 !py-3 !pr-3 !rounded-none Polaris-Button Polaris-Button--pressable Polaris-Button--variantTertiary Polaris-Button--textAlignLeft Polaris-Button--fullWidth"
                          >
                            <div>
                              <InlineStack blockAlign="center" wrap={false} gap={"100"}>
                                {/* {item?.title === "Status description" || item?.title === "Additional details" ? (
                                  <span className="Polaris-Icon Polaris-Icon--toneBase">
                                    <svg
                                      viewBox="0 0 20 20"
                                      className="Polaris-Icon__Svg"
                                      focusable="false"
                                      aria-hidden="true"
                                    >
                                      <path d="M7.25 6.5a.75.75 0 0 0 0 1.5h5.5a.75.75 0 0 0 0-1.5h-5.5Z"></path>
                                      <path d="M6.5 10a.75.75 0 0 1 .75-.75h5.5a.75.75 0 0 1 0 1.5h-5.5a.75.75 0 0 1-.75-.75Z"></path>
                                      <path d="M7.25 12a.75.75 0 0 0 0 1.5h3.5a.75.75 0 0 0 0-1.5h-3.5Z"></path>
                                      <path
                                        fillRule="evenodd"
                                        d="M7.25 3.5a3.75 3.75 0 0 0-3.75 3.75v5.5a3.75 3.75 0 0 0 3.75 3.75h5.5a3.75 3.75 0 0 0 3.75-3.75v-5.5a3.75 3.75 0 0 0-3.75-3.75h-5.5Zm-2.25 3.75a2.25 2.25 0 0 1 2.25-2.25h5.5a2.25 2.25 0 0 1 2.25 2.25v5.5a2.25 2.25 0 0 1-2.25 2.25h-5.5a2.25 2.25 0 0 1-2.25-2.25v-5.5Z"
                                      ></path>
                                    </svg>
                                  </span>
                                ) : item?.title === "Email Subject" ? (
                                  <Icon source={EmailMajor} />
                                ) : item?.title === "Branding" ? (
                                  <Icon source={IconsMajor} />
                                ) : item?.title === "Tracking button" ? (
                                  <Icon source={IconsMajor} />
                                ) : item?.title === "Line items" ? (
                                  <Icon source={CollectionsMajor} />
                                ) : item?.title === "Featured products" ? (
                                  <Icon source={CollectionsMajor} />
                                ) : item?.title === "Footer" ? (
                                  <Icon source={FooterMajor} />
                                ) : (
                                  ""
                                )} */}
                                <Text as="h3" variant="bodyMd">
                                  {item?.title}
                                </Text>
                              </InlineStack>
                            </div>
                          </div>
                        </InlineStack>
                        <Divider />
                      </React.Fragment>
                    ))
                  )}
                </BlockStack>
              ) : setting == "Theme setting" ? (
                <div className="h-full">
                  <Box padding={"400"}>
                    <Text as="h1" variant="headingMd">
                      Theme setting
                    </Text>
                  </Box>
                  <Divider />
                  <div
                    className="flex flex-col gap-4 p-4 pb-16 overflow-y-auto scroll_custom"
                    style={{ maxHeight: "calc(-116px + 100vh)" }}
                  >
                    <BlockStack gap={"300"}>
                      {colorField(
                        "Primary text color",
                        "themeSettingPrimaryTextColor",
                        customizedata?.themeSettingPrimaryTextColor,
                        handleChangeThemeSetting,
                        popoverActiveThemeSettingPrimaryTextColor,
                        togglePopover(setPopoverActiveThemeSettingPrimaryTextColor),
                        colorPickerFunctheme,
                        colorPicker,
                      )}
                      {colorField(
                        "Primary color",
                        "themeSettingPrimaryColor",
                        customizedata?.themeSettingPrimaryColor,
                        handleChangeThemeSetting,
                        popoverActiveThemeSettingPrimaryColor,
                        togglePopover(setPopoverActiveThemeSettingPrimaryColor),
                        colorPickerFunctheme,
                        colorPicker,
                      )}
                      {colorField(
                        "Background color",
                        "themeSettingBackgroundColor",
                        customizedata?.themeSettingBackgroundColor,
                        handleChangeThemeSetting,
                        popoverActiveThemeSettingBackgroundColor,
                        togglePopover(setPopoverActiveThemeSettingBackgroundColor),
                        colorPickerFunctheme,
                        colorPicker,
                      )}
                    </BlockStack>
                  </div>
                </div>
              ) : setting == "General" ? (
                <div className="h-full">
                  <Box padding={"400"}>
                    <InlineStack blockAlign="center" align="start" gap={"300"}>
                      <Button
                        onClick={() => handleSetting("Section")}
                        size="medium"
                        variant="tertiary"
                        textAlign="center"
                        icon={ChevronLeftMinor}
                      />
                      <Text as="h1" variant="headingMd">
                        {setting}
                      </Text>
                    </InlineStack>
                  </Box>
                  <Divider />
                  <div
                    className="flex flex-col gap-4 p-4 pb-16 overflow-y-auto scroll_custom"
                    style={{ maxHeight: "calc(-116px + 100vh)" }}
                  >
                    <BlockStack gap={"300"}>
                      <ReusableAutocomplete
                        initialOptions={[
                          { label: "Tiles", value: "Tiles" },
                          { label: "Extendable Radio Buttons", value: "Extendable Radio Buttons" },
                          { label: "Dropdown (Fixed Size)", value: "Dropdown" },
                        ]}
                        label="Choose Layout"
                        onSelectionChange={(selected) => handleInputChangeGeneral(selected[0], "chooseLayout")}
                        selectedDefaultValue={formDataGeneral?.chooseLayout ? [formDataGeneral?.chooseLayout] : []}
                      />
                      {/* <ReusableAutocomplete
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
                    /> */}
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
                      {formDataGeneral?.chooseLayout === "Tiles" && (
                        <TextField
                          label="Tile Height"
                          type="number"
                          value={formDataGeneral?.tileHeight}
                          onChange={(value) => handleInputChangeGeneral(value, "tileHeight")}
                          suffix="px"
                          autoComplete="off"
                        />
                      )}
                      <TextField
                        label="Discount Suffix"
                        value={formDataGeneral?.discountSuffix}
                        onChange={(value) => handleInputChangeGeneral(value, "discountSuffix")}
                        autoComplete="off"
                      />
                    </BlockStack>
                  </div>
                </div>
              ) : setting == "Subscribe and save" ? (
                <div className="h-full">
                  <Box padding={"400"}>
                    <InlineStack blockAlign="center" align="start" gap={"300"}>
                      <Button
                        onClick={() => handleSetting("Section")}
                        size="medium"
                        variant="tertiary"
                        textAlign="center"
                        icon={ChevronLeftMinor}
                      />
                      <Text as="h1" variant="headingMd">
                        {setting}
                      </Text>
                    </InlineStack>
                  </Box>
                  <Divider />
                  <div
                    className="flex flex-col gap-4 p-4 pb-16 overflow-y-auto scroll_custom"
                    style={{ maxHeight: "calc(-116px + 100vh)" }}
                  >
                    <BlockStack gap={"300"}>
                      <ReusableAutocomplete
                        initialOptions={[
                          { label: "Plain text", value: "Plain text" },
                          { label: "Tooltip", value: "Tooltip" },
                        ]}
                        label="Type"
                        onSelectionChange={(selected) => handleChangeSubscribeSave(selected[0], "subscribeAndSaveType")}
                        selectedDefaultValue={
                          formDataSubscribeSave?.subscribeAndSaveType
                            ? [formDataSubscribeSave?.subscribeAndSaveType]
                            : []
                        }
                      />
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
                      {formDataSubscribeSave?.subscriptionBenefits && (
                        <Benefits
                          formDataSubscribeSave={formDataSubscribeSave}
                          handleOnDragEnd={handleOnDragEnd}
                          handleBenefitChange={handleBenefitChange}
                          handleDeleteBenefit={handleDeleteBenefit}
                          handleAddBenefit={handleAddBenefit}
                        ></Benefits>
                      )}
                    </BlockStack>
                  </div>
                </div>
              ) : setting == "Prepay and save" ? (
                <div className="h-full">
                  <Box padding={"400"}>
                    <InlineStack blockAlign="center" align="start" gap={"300"}>
                      <Button
                        onClick={() => handleSetting("Section")}
                        size="medium"
                        variant="tertiary"
                        textAlign="center"
                        icon={ChevronLeftMinor}
                      />
                      <Text as="h1" variant="headingMd">
                        {setting}
                      </Text>
                    </InlineStack>
                  </Box>
                  <Divider />
                  <div
                    className="flex flex-col gap-4 p-4 pb-16 overflow-y-auto scroll_custom"
                    style={{ maxHeight: "calc(-116px + 100vh)" }}
                  >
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

                      {formDataPrepaySave?.displaySubscriptionBenefits && (
                        <BlockStack gap={"400"}>
                          <Text tone="subdued" fontWeight="medium">
                            Drag and drop to arrange benefits
                          </Text>
                          <DragDropContext onDragEnd={handleOnDragEndPrepaySave}>
                            <Droppable droppableId="droppable">
                              {(provided) => (
                                <div {...provided.droppableProps} ref={provided.innerRef}>
                                  <BlockStack gap={"200"}>
                                    {formDataPrepaySave?.benefits?.map((item, index) => (
                                      <Draggable key={item.id} draggableId={item?.id?.toString()} index={index}>
                                        {(provided) => (
                                          <div
                                            ref={provided.innerRef}
                                            {...provided.draggableProps}
                                            {...provided.dragHandleProps}
                                          >
                                            <InlineStack gap={"200"} wrap={false} align="start" blockAlign="center">
                                              <Box>
                                                <Icon source={DragHandleMinor} />
                                              </Box>
                                              <div
                                                style={{
                                                  flexGrow: 1,
                                                }}
                                              >
                                                <TextField
                                                  value={item.text}
                                                  onChange={(value) => handleBenefitChangePrepaySave(index, value)}
                                                  autoComplete="off"
                                                />
                                              </div>
                                              <Box>
                                                <Button
                                                  icon={DeleteMajor}
                                                  onClick={() => handleDeleteBenefitPrepaySave(index)}
                                                  variant="tertiary"
                                                />
                                              </Box>
                                            </InlineStack>
                                          </div>
                                        )}
                                      </Draggable>
                                    ))}
                                  </BlockStack>
                                  {provided.placeholder}
                                </div>
                              )}
                            </Droppable>
                          </DragDropContext>

                          <Button size="medium" textAlign="center" onClick={handleAddBenefitPrepaySave}>
                            Add benefit
                          </Button>
                        </BlockStack>
                      )}
                      <Divider />
                      <BlockStack gap={"800"}>
                        <BlockStack gap={"300"}>
                          <Text as="span" variant="headingMd">
                            FONTS
                          </Text>
                          <TextField
                            label="Primary text size"
                            value={formDataFontColors?.primaryTextSize}
                            min={10}
                            onChange={(value) => handleChangeFontColors(value, "primaryTextSize")}
                            type="number"
                            suffix="px"
                            autoComplete="off"
                          />
                          <TextField
                            label="Secondary text size"
                            value={formDataFontColors?.secondaryTextSize}
                            min={10}
                            onChange={(value) => handleChangeFontColors(value, "secondaryTextSize")}
                            type="number"
                            suffix="px"
                            autoComplete="off"
                          />
                        </BlockStack>
                        <BlockStack gap={"300"}>
                          <Text as="span" variant="headingMd">
                            COLORS
                          </Text>
                          {colorField(
                            "Primary Text",
                            "primaryTextColor",
                            formDataFontColors?.primaryTextColor,
                            handleChangeFontColors,
                            popoverActivePrimaryTextColor,
                            togglePopover(setPopoverActivePrimaryTextColor),
                            colorPickerFunc,
                            colorPicker,
                          )}
                          {colorField(
                            "Secondary Text",
                            "secondaryTextColor",
                            formDataFontColors?.secondaryTextColor,
                            handleChangeFontColors,
                            popoverActiveSecondaryTextColor,
                            togglePopover(setPopoverActiveSecondaryTextColor),
                            colorPickerFunc,
                            colorPicker,
                          )}
                          {colorField(
                            "Selected Option Stroke",
                            "radioButtonColor",
                            formDataFontColors?.radioButtonColor,
                            handleChangeFontColors,
                            popoverActiveRadioButtonColor,
                            togglePopover(setPopoverActiveRadioButtonColor),
                            colorPickerFunc,
                            colorPicker,
                          )}

                          {colorField(
                            "Selected Option Background",
                            "selectedOptionBackgroundColor",
                            formDataFontColors?.selectedOptionBackgroundColor,
                            handleChangeFontColors,
                            popoverActiveSelectedOptionBackgroundColor,
                            togglePopover(setPopoverActiveSelectedOptionBackgroundColor),
                            colorPickerFunc,
                            colorPicker,
                          )}
                          {colorField(
                            "Unselected Option Background",
                            "unselectedOptionBackgroundColor",
                            formDataFontColors?.unselectedOptionBackgroundColor,
                            handleChangeFontColors,
                            popoverActiveUnselectedOptionBackgroundColor,
                            togglePopover(setPopoverActiveUnselectedOptionBackgroundColor),
                            colorPickerFunc,
                            colorPicker,
                          )}
                        </BlockStack>
                      </BlockStack>
                    </BlockStack>
                  </div>
                </div>
              ) : setting == "Fonts & Colors" ? (
                <div className="h-full">
                  <Box padding={"400"}>
                    <InlineStack blockAlign="center" align="start" gap={"300"}>
                      <Button
                        onClick={() => handleSetting("Section")}
                        size="medium"
                        variant="tertiary"
                        textAlign="center"
                        icon={ChevronLeftMinor}
                      />
                      <Text as="h1" variant="headingMd">
                        {setting}
                      </Text>
                    </InlineStack>
                  </Box>
                  <Divider />
                  <div
                    className="flex flex-col gap-4 p-4 pb-16 overflow-y-auto scroll_custom"
                    style={{ maxHeight: "calc(-116px + 100vh)" }}
                  >
                    <BlockStack gap={"800"}>
                      <BlockStack gap={"300"}>
                        <Text as="span" variant="headingMd">
                          FONTS
                        </Text>
                        <TextField
                          label="Primary text size"
                          value={formDataFontColors?.primaryTextSize}
                          min={10}
                          onChange={(value) => handleChangeFontColors(value, "primaryTextSize")}
                          type="number"
                          suffix="px"
                          autoComplete="off"
                        />
                        <TextField
                          label="Secondary text size"
                          value={formDataFontColors?.secondaryTextSize}
                          min={10}
                          onChange={(value) => handleChangeFontColors(value, "secondaryTextSize")}
                          type="number"
                          suffix="px"
                          autoComplete="off"
                        />
                        <TextField
                          label="Subscription details tooltip size"
                          value={formDataFontColors?.subscriptionDetailsTooltipSize}
                          min={10}
                          onChange={(value) => handleChangeFontColors(value, "subscriptionDetailsTooltipSize")}
                          type="number"
                          suffix="px"
                          autoComplete="off"
                        />
                      </BlockStack>

                      <BlockStack gap={"300"}>
                        <Text as="span" variant="headingMd">
                          BORDER
                        </Text>
                        <TextField
                          label="Badge border radius"
                          value={formDataFontColors?.badgeBorderRadius}
                          min={0}
                          onChange={(value) => handleChangeFontColors(value, "badgeBorderRadius")}
                          type="number"
                          suffix="px"
                          autoComplete="off"
                        />
                      </BlockStack>
                      <BlockStack gap={"300"}>
                        <Text as="span" variant="headingMd">
                          COLORS
                        </Text>
                        {colorField(
                          "Primary Text",
                          "primaryTextColor",
                          formDataFontColors?.primaryTextColor,
                          handleChangeFontColors,
                          popoverActivePrimaryTextColor,
                          togglePopover(setPopoverActivePrimaryTextColor),
                          colorPickerFunc,
                          colorPicker,
                        )}
                        {colorField(
                          "Secondary Text",
                          "secondaryTextColor",
                          formDataFontColors?.secondaryTextColor,
                          handleChangeFontColors,
                          popoverActiveSecondaryTextColor,
                          togglePopover(setPopoverActiveSecondaryTextColor),
                          colorPickerFunc,
                          colorPicker,
                        )}
                        {colorField(
                          "Original price color",
                          "originalPriceColor",
                          formDataFontColors?.originalPriceColor,
                          handleChangeFontColors,
                          popoverActiveOriginalPriceColor,
                          togglePopover(setPopoverActiveOriginalPriceColor),
                          colorPickerFunc,
                          colorPicker,
                        )}
                        {colorField(
                          "Discounted price color",
                          "discountedPriceColor",
                          formDataFontColors?.discountedPriceColor,
                          handleChangeFontColors,
                          popoverActiveDiscountedPriceColor,
                          togglePopover(setPopoverActiveDiscountedPriceColor),
                          colorPickerFunc,
                          colorPicker,
                        )}
                        {colorField(
                          "Radio Button",
                          "radioButtonColor",
                          formDataFontColors?.radioButtonColor,
                          handleChangeFontColors,
                          popoverActiveRadioButtonColor,
                          togglePopover(setPopoverActiveRadioButtonColor),
                          colorPickerFunc,
                          colorPicker,
                        )}
                        {colorField(
                          "Radio Button Stroke",
                          "radioButtonStrokeColor",
                          formDataFontColors?.radioButtonStrokeColor,
                          handleChangeFontColors,
                          popoverActiveRadioButtonStrokeColor,
                          togglePopover(setPopoverActiveRadioButtonStrokeColor),
                          colorPickerFunc,
                          colorPicker,
                        )}
                        {formDataGeneral?.chooseLayout === "Dropdown" &&
                          colorField(
                            "Dropdown Background",
                            "dropdownBackgroundColor",
                            formDataFontColors?.dropdownBackgroundColor,
                            handleChangeFontColors,
                            popoverActiveDropdownBackgroundColor,
                            togglePopover(setPopoverActiveDropdownBackgroundColor),
                            colorPickerFunc,
                            colorPicker,
                          )}
                        {colorField(
                          "Selected Option Border Color",
                          "selectedOptionBorderColor",
                          formDataFontColors?.selectedOptionBorderColor,
                          handleChangeFontColors,
                          popoverActiveSelectedOptionBorderColor,
                          togglePopover(setPopoverActiveSelectedOptionBorderColor),
                          colorPickerFunc,
                          colorPicker,
                        )}
                        {colorField(
                          "Selected Option Background",
                          "selectedOptionBackgroundColor",
                          formDataFontColors?.selectedOptionBackgroundColor,
                          handleChangeFontColors,
                          popoverActiveSelectedOptionBackgroundColor,
                          togglePopover(setPopoverActiveSelectedOptionBackgroundColor),
                          colorPickerFunc,
                          colorPicker,
                        )}
                        {colorField(
                          "Unselected Option Background",
                          "unselectedOptionBackgroundColor",
                          formDataFontColors?.unselectedOptionBackgroundColor,
                          handleChangeFontColors,
                          popoverActiveUnselectedOptionBackgroundColor,
                          togglePopover(setPopoverActiveUnselectedOptionBackgroundColor),
                          colorPickerFunc,
                          colorPicker,
                        )}
                        {colorField(
                          "Badge Background Color",
                          "badgeBackgroundColor",
                          formDataFontColors?.badgeBackgroundColor,
                          handleChangeFontColors,
                          popoverActiveBadgeBackgroundColor,
                          togglePopover(setPopoverActiveBadgeBackgroundColor),
                          colorPickerFunc,
                          colorPicker,
                        )}
                        {colorField(
                          "Badge Text Color",
                          "badgeTextColor",
                          formDataFontColors?.badgeTextColor,
                          handleChangeFontColors,
                          popoverActiveBadgeTextColor,
                          togglePopover(setPopoverActiveBadgeTextColor),
                          colorPickerFunc,
                          colorPicker,
                        )}
                        {colorField(
                          "Subscription Details Tooltip Color",
                          "subscriptionDetailsTooltipColor",
                          formDataFontColors?.subscriptionDetailsTooltipColor,
                          handleChangeFontColors,
                          popoverActiveSubscriptionDetailsTooltipColor,
                          togglePopover(setPopoverActiveSubscriptionDetailsTooltipColor),
                          colorPickerFunc,
                          colorPicker,
                        )}
                        {colorField(
                          "Details Box Background Color",
                          "detailsBoxBackgroundColor",
                          formDataFontColors?.detailsBoxBackgroundColor,
                          handleChangeFontColors,
                          popoverActiveDetailsBoxBackgroundColor,
                          togglePopover(setPopoverActiveDetailsBoxBackgroundColor),
                          colorPickerFunc,
                          colorPicker,
                        )}
                        {colorField(
                          "Details Box Text Color",
                          "detailsBoxTextColor",
                          formDataFontColors?.detailsBoxTextColor,
                          handleChangeFontColors,
                          popoverActiveDetailsBoxTextColor,
                          togglePopover(setPopoverActiveDetailsBoxTextColor),
                          colorPickerFunc,
                          colorPicker,
                        )}
                      </BlockStack>
                    </BlockStack>
                  </div>
                </div>
              ) : (
                ""
              )}
            </div>
            <div
              className="bg-white overflow-y-scroll email_customizer"
              style={{
                width: "100%",
                background: "rgb(246, 246, 247)",
                height: "calc(-58px + 100vh)",
              }}
            >
              <div className="flex items-stretch justify-center widget-subscriptions-add-to-cart">
                <div
                  className="w-full overflow-hidden"
                  style={{
                    maxWidth: view === "Desktop" ? "400px" : "360px",
                  }}
                >
                  <div className="h-full py-4">
                    {loading ? (
                      <BlockStack gap={"300"}>
                        <SkeletonDisplayText maxWidth="100%" />
                        <SkeletonDisplayText maxWidth="100%" />
                        <SkeletonDisplayText maxWidth="100%" />
                        <SkeletonDisplayText maxWidth="100%" />
                        <SkeletonDisplayText maxWidth="100%" />
                      </BlockStack>
                    ) : (
                      <>
                        <div className="selling-plans-wrapper">
                          {formDataGeneral?.chooseLayout === "Tiles" && setting !== "Prepay and save" && (
                            <div
                              className="selling-plans"
                              style={{
                                display: "grid",
                                gridGap: "10px",
                                color: "#444",
                                margin: "auto",
                                maxWidth: "400px",
                                gridTemplateColumns: "1fr",
                                width: "100%",
                              }}
                            >
                              <div
                                onClick={() => setSelectedTile("one-time")}
                                style={{
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                  cursor: "pointer",
                                  backgroundColor:
                                    selectedTile === "one-time"
                                      ? `#${formDataFontColors?.selectedOptionBackgroundColor}`
                                      : `#${formDataFontColors?.unselectedOptionBackgroundColor}`,
                                  borderRadius: "8px",
                                  padding: "15px",
                                  height: `${formDataGeneral?.tileHeight}px`,
                                  border:
                                    selectedTile === "one-time"
                                      ? `2px solid #${formDataFontColors?.selectedOptionStroke}`
                                      : "1px solid #B4B8C7",
                                }}
                              >
                                <div
                                  className="radio-button-text-wrapper"
                                  style={{
                                    display: "flex",
                                    flexDirection: "column",
                                    alignItems: "baseline",
                                  }}
                                >
                                  <label
                                    onClick={() => handlePlanChange("one-time")}
                                    className="radio-label radio-label-text"
                                    htmlFor=""
                                    style={{
                                      margin: "auto",
                                    }}
                                  >
                                    <input
                                      class="radio-label-input selling-plan-radio-label checked not-selected"
                                      data-selling-plan-name="One-time purchase (full price)"
                                      type="radio"
                                      name="selling_plan"
                                      value="one-time"
                                      checked={selectedTile === "one-time"}
                                      onChange={() => handlePlanChange("one-time")}
                                      style={{
                                        appearance: "none",
                                        border: "none",
                                        background: "none",
                                        display: "none",
                                      }}
                                    />
                                    <span
                                      className="radio-label-text"
                                      style={{
                                        fontSize: `${formDataFontColors?.primaryTextSize}px`,
                                        fontStyle: "normal",
                                        fontWeight: 400,
                                        color: `#${formDataFontColors?.primaryTextColor}`,
                                        display: "table-cell",
                                        verticalAlign: "middle",
                                        textAlign: "center",
                                      }}
                                    >
                                      {formDataGeneral?.oneTimePurchaseOption}
                                    </span>
                                  </label>
                                  <div
                                    className="subscription-discount-label-container"
                                    style={{
                                      display: "flex",
                                      margin: "auto",
                                    }}
                                  >
                                    <div
                                      className="tile-option-price"
                                      style={{
                                        fontSize: `${formDataFontColors?.secondaryTextSize}px`,
                                        fontStyle: "normal",
                                        fontWeight: 400,
                                        color: `#${formDataFontColors?.secondaryTextColor}`,
                                        margin: "2px",
                                      }}
                                    >
                                      {window.SHOPCURRENCY || '$'}16.99
                                    </div>
                                    <div
                                      className="tile-option-discount"
                                      style={{
                                        fontSize: `${formDataFontColors?.secondaryTextSize}px`,
                                        fontStyle: "normal",
                                        fontWeight: 400,
                                        color: `#${formDataFontColors?.secondaryTextColor}`,
                                        margin: "2px",
                                      }}
                                    >
                                      (full price)
                                    </div>
                                    <div
                                      style={{
                                        padding: "1px 10px",
                                        display: "flex",
                                        justifyContent: "center",
                                        width: "max-content",
                                        color: `#${formDataFontColors?.badgeTextColor}`,
                                        backgroundColor: `#${formDataFontColors?.badgeBackgroundColor}`,
                                        borderRadius: `${formDataFontColors?.badgeBorderRadius}px`,
                                        fontSize: "13px",
                                        fontWeight: "normal",
                                      }}
                                    >
                                      Save up to 40%
                                    </div>
                                  </div>
                                </div>
                              </div>
                              <div
                                onClick={() => setSelectedTile("every-week")}
                                style={{
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                  cursor: "pointer",
                                  backgroundColor:
                                    selectedTile === "every-week"
                                      ? `#${formDataFontColors?.selectedOptionBackgroundColor}`
                                      : `#${formDataFontColors?.unselectedOptionBackgroundColor}`,
                                  borderRadius: "8px",
                                  padding: "10px",
                                  height: `${formDataGeneral?.tileHeight}px`,
                                  border:
                                    selectedTile === "every-week"
                                      ? `2px solid #${formDataFontColors?.selectedOptionStroke}`
                                      : "1px solid #B4B8C7",
                                }}
                              >
                                <div
                                  className="radio-button-text-wrapper"
                                  style={{
                                    display: "flex",
                                    flexDirection: "column",
                                    alignItems: "baseline",
                                  }}
                                >
                                  <label
                                    className="radio-label radio-label-text"
                                    htmlFor=""
                                    style={{
                                      margin: "auto",
                                    }}
                                  >
                                    <input
                                      class="radio-label-input selling-plan-radio-label checked not-selected"
                                      data-selling-plan-name="One-time purchase (full price)"
                                      type="radio"
                                      name="selling_plan"
                                      value="one-time"
                                      checked={selectedTile === "every-week"}
                                      onChange={() => setSelectedTile("every-week")}
                                      style={{
                                        appearance: "none",
                                        border: "none",
                                        background: "none",
                                        display: "none",
                                      }}
                                    />
                                    <span
                                      className="radio-label-text"
                                      style={{
                                        fontSize: `${formDataFontColors?.primaryTextSize}px`,
                                        fontStyle: "normal",
                                        fontWeight: 400,
                                        color: `#${formDataFontColors?.primaryTextColor}`,
                                        display: "table-cell",
                                        verticalAlign: "middle",
                                        textAlign: "center",
                                      }}
                                    >
                                      Every week
                                    </span>
                                  </label>
                                  <div
                                    className="subscription-discount-label-container"
                                    style={{
                                      display: "flex",
                                      margin: "auto",
                                    }}
                                  >
                                    <div
                                      className="tile-option-price"
                                      style={{
                                        fontSize: `${formDataFontColors?.secondaryTextSize}px`,
                                        fontStyle: "normal",
                                        fontWeight: 400,
                                        color: `#${formDataFontColors?.secondaryTextColor}`,
                                        margin: "2px",
                                      }}
                                    >
                                      {window.SHOPCURRENCY || '$'}16.99
                                    </div>
                                    <div
                                      className="tile-option-discount"
                                      style={{
                                        fontSize: `${formDataFontColors?.secondaryTextSize}px`,
                                        fontStyle: "normal",
                                        fontWeight: 400,
                                        color: `#${formDataFontColors?.secondaryTextColor}`,
                                        margin: "2px",
                                      }}
                                    >
                                      (full price)
                                    </div>
                                    <div
                                      style={{
                                        padding: "1px 10px",
                                        display: "flex",
                                        justifyContent: "center",
                                        width: "max-content",
                                        color: `#${formDataFontColors?.badgeTextColor}`,
                                        backgroundColor: `#${formDataFontColors?.badgeBackgroundColor}`,
                                        borderRadius: `${formDataFontColors?.badgeBorderRadius}px`,
                                        fontSize: "13px",
                                        fontWeight: "normal",
                                      }}
                                    >
                                      Save up to 40%
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          )}
                          {(formDataGeneral?.chooseLayout === "Extendable Radio Buttons" ||
                            formDataGeneral?.chooseLayout === "Dropdown") &&
                            setting !== "Prepay and save" && (
                              <div
                                className="selling-plans"
                                style={{
                                  textAlign: "left",
                                  display: "inline-block",
                                  minWidth: "150px",
                                  width: "100%",
                                }}
                              >
                                <div
                                  className={`radio-container ${
                                    selectedPlan === "one-time" ? "selected" : "not-selected"
                                  } radio-buy-once-container`}
                                  style={{
                                    backgroundColor:
                                      selectedPlan === "one-time"
                                        ? `#${formDataFontColors?.selectedOptionBackgroundColor}`
                                        : `#${formDataFontColors?.unselectedOptionBackgroundColor}`,
                                    borderRadius: "8px",
                                    padding: "10px 15px",
                                    margin: "5px 0",
                                    border:
                                      selectedPlan === "one-time"
                                        ? `2px solid #${formDataFontColors?.selectedOptionBorderColor}`
                                        : "none",
                                  }}
                                >
                                  <div
                                    className="radio-button-text-wrapper"
                                    style={{
                                      display: "flex",
                                      justifyContent: "space-between",
                                      alignItems: "baseline",
                                    }}
                                  >
                                    <label
                                      onClick={() => handlePlanChange("one-time")}
                                      className="radio-label radio-label-text"
                                      htmlFor=""
                                      style={{
                                        cursor: "pointer",
                                        marginBottom: 0,
                                        fontSize: `${formDataFontColors?.primaryTextSize}px`,
                                        fontStyle: "normal",
                                        fontWeight: 400,
                                        color: `#${formDataFontColors?.primaryTextColor}`,
                                      }}
                                    >
                                      <input
                                        class="radio-label-input selling-plan-radio-label checked not-selected"
                                        data-selling-plan-name="One-time purchase (full price)"
                                        type="radio"
                                        name="selling_plan"
                                        value="one-time"
                                        checked={selectedPlan === "one-time"}
                                        onChange={() => handlePlanChange("one-time")}
                                        style={{
                                          margin: "auto",
                                          minHeight: "auto",
                                          appearance: "none",
                                          WebkitAppearance: "none",
                                          border: "none",
                                          background: "none",
                                          marginRight: "15px",
                                          width: "11px",
                                          height: "11px",
                                          padding: 0,
                                          borderRadius: 0,
                                          display: "inline-block",
                                        }}
                                      />
                                      {formDataGeneral?.oneTimePurchaseOption}
                                    </label>
                                    <div
                                      className="subscription-price-label-wrapper"
                                      style={{
                                        display: "flex",
                                        gap: "10px",
                                      }}
                                    >
                                      <div
                                        className="subscription-price-label-container"
                                        style={{
                                          display: "flex",
                                          justifyContent: "left",
                                        }}
                                      >
                                        <div
                                          className="subscription-label-price"
                                          style={{
                                            fontStyle: "normal",
                                            fontSize: `${formDataFontColors?.primaryTextSize}px`,
                                            fontWeight: 400,
                                            color:
                                              selectedPlan === "one-time"
                                                ? `#${formDataFontColors?.secondaryTextColor}`
                                                : "rgba(71,71,71,1)",
                                          }}
                                        >
                                          {window.SHOPCURRENCY || '$'}16.99
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                                <div
                                  className={`radio-container ${
                                    selectedPlan === "subscribe" ? "selected" : "not-selected"
                                  } radio-buy-once-container`}
                                  style={{
                                    backgroundColor:
                                      selectedPlan === "subscribe"
                                        ? `#${formDataFontColors?.selectedOptionBackgroundColor}`
                                        : `#${formDataFontColors?.unselectedOptionBackgroundColor}`,
                                    borderRadius: "8px",
                                    padding: "10px 15px",
                                    margin: "5px 0",
                                    border:
                                      selectedPlan === "subscribe"
                                        ? `2px solid #${formDataFontColors?.selectedOptionBorderColor}`
                                        : "none",
                                  }}
                                >
                                  <div
                                    className="radio-button-text-wrapper"
                                    style={{
                                      display: "flex",
                                      justifyContent: "space-between",
                                      alignItems: "baseline",
                                    }}
                                  >
                                    <div
                                      style={{
                                        display: "flex",
                                        flexWrap: "wrap",
                                      }}
                                    >
                                      <label
                                        onClick={() => handlePlanChange("subscribe")}
                                        className="radio-label radio-label-text"
                                        htmlFor="selling_plan"
                                        style={{
                                          cursor: "pointer",
                                          marginBottom: 0,
                                          fontSize: `${formDataFontColors?.primaryTextSize}px`,
                                          fontStyle: "normal",
                                          fontWeight: 400,
                                          color: `#${formDataFontColors?.primaryTextColor}`,
                                        }}
                                      >
                                        <input
                                          id="selling_plan"
                                          class="radio-label-input selling-plan-radio-label checked not-selected"
                                          data-selling-plan-name="One-time purchase (full price)"
                                          type="radio"
                                          name="selling_plan"
                                          value="subscribe"
                                          checked={selectedPlan === "subscribe"}
                                          onChange={() => handlePlanChange("subscribe")}
                                          style={{
                                            margin: "auto",
                                            minHeight: "auto",
                                            appearance: "none",
                                            WebkitAppearance: "none",
                                            border: "none",
                                            background: "none",
                                            marginRight: "15px",
                                            width: "11px",
                                            height: "11px",
                                            padding: 0,
                                            borderRadius: 0,
                                            display: "inline-block",
                                          }}
                                        />
                                        Subscribe to Save
                                      </label>
                                      <div
                                        style={{
                                          marginLeft: "22px",
                                          padding: "1px 10px",
                                          display: "flex",
                                          justifyContent: "center",
                                          width: "max-content",
                                          color: `#${formDataFontColors?.badgeTextColor}`,
                                          backgroundColor: `#${formDataFontColors?.badgeBackgroundColor}`,
                                          borderRadius: `${formDataFontColors?.badgeBorderRadius}px`,
                                          fontSize: "13px",
                                          fontWeight: "normal",
                                        }}
                                      >
                                        Save up to 40%
                                      </div>
                                    </div>
                                    <div
                                      className="subscription-price-label-wrapper"
                                      style={{
                                        display: "flex",
                                        gap: "5px",
                                      }}
                                    >
                                      <div
                                        className="subscription-label-prefix"
                                        style={{
                                          fontStyle: "normal",
                                          fontSize: `${formDataFontColors?.primaryTextSize}px`,
                                          fontWeight: "400",
                                          color: `#${formDataFontColors?.discountedPriceColor}`,
                                        }}
                                      >
                                        {window.SHOPCURRENCY || '$'}16.99
                                      </div>
                                      <div
                                        className="subscription-label-price"
                                        style={{
                                          fontStyle: "normal",
                                          fontSize: `${formDataFontColors?.primaryTextSize}px`,
                                          fontWeight: 400,
                                          color: `#${formDataFontColors?.originalPriceColor}`,
                                          textDecoration: "line-through",
                                        }}
                                      >
                                        {window.SHOPCURRENCY || '$'}16.99
                                      </div>
                                    </div>
                                  </div>
                                  {selectedPlan === "subscribe" &&
                                    formDataGeneral?.chooseLayout === "Extendable Radio Buttons" && (
                                      <div
                                        className="selling-plan-select-container"
                                        style={{
                                          display: "block",
                                          margin: " 10px 45px 0 30px",
                                        }}
                                      >
                                        <div className="select-wrapper">
                                          <div
                                            className="frequency-options"
                                            style={{
                                              display: "grid",
                                            }}
                                          >
                                            {frequencyOptions.map((option) => (
                                              <label
                                                key={option.value}
                                                className="frequency-option frequency-label frequency-selected"
                                                htmlFor={`frequency-${option.value}`}
                                                style={{
                                                  cursor: "pointer",
                                                  marginBottom: 0,
                                                  fontSize: `${formDataFontColors?.secondaryTextSize}px`,
                                                  fontStyle: "normal",
                                                  fontWeight: 400,
                                                  color: "#474747",
                                                  // color: "rgba(71, 71, 71, 0.6)",
                                                  padding: "5px 0",
                                                  justifySelf: "baseline",
                                                }}
                                              >
                                                <input
                                                  id={`frequency-${option.value}`}
                                                  name="frequency-12345"
                                                  class="radio-label-input select-radio-label"
                                                  type="radio"
                                                  value={option.value}
                                                  checked={selectedFrequency === option.value}
                                                  onChange={handleFrequencyChange}
                                                  style={{
                                                    margin: "auto",
                                                    cursor: "pointer",
                                                    minHeight: "auto",
                                                    appearance: "none",
                                                    WebkitAppearance: "none",
                                                    border: "none",
                                                    background: "none",
                                                    marginRight: "15px",
                                                    width: "11px",
                                                    height: "11px",
                                                    padding: 0,
                                                    borderRadius: 0,
                                                    display: "inline-block",
                                                  }}
                                                />
                                                {option.label}
                                              </label>
                                            ))}
                                          </div>
                                        </div>
                                      </div>
                                    )}
                                  {formDataGeneral?.chooseLayout === "Dropdown" && (
                                    <div
                                      className="selling-plan-select-container"
                                      style={{
                                        display: "block",
                                      }}
                                    >
                                      <div
                                        className="select-wrapper"
                                        style={{
                                          paddingLeft: "28px",
                                        }}
                                      >
                                        <select
                                          style={{
                                            border: "1px solid #474747",
                                            borderRadius: "3px",
                                            background: `#${formDataFontColors?.dropdownBackgroundColor}`,
                                            margin: "20px auto",
                                            padding: "10px",
                                            width: "100%",
                                          }}
                                        >
                                          {frequencyOptions?.map((option) => (
                                            <option value={option?.value}>{option?.label}</option>
                                          ))}
                                        </select>
                                      </div>
                                    </div>
                                  )}
                                </div>
                              </div>
                            )}
                          {setting === "Prepay and save" && (
                            <div
                              className="selling-plans"
                              style={{
                                textAlign: "left",
                                display: "inline-block",
                                minWidth: "150px",
                                width: "100%",
                              }}
                            >
                              <div
                                className={`radio-container ${
                                  selectedPlan === "one-time" ? "selected" : "not-selected"
                                } radio-buy-once-container`}
                                style={{
                                  backgroundColor: `#${formDataFontColors?.selectedOptionBackgroundColor}`,
                                  borderRadius: "8px",
                                  padding: "10px 15px",
                                  margin: "5px 0",
                                  border: `2px solid #${formDataFontColors?.selectedOptionBorderColor}`,
                                }}
                              >
                                <div
                                  className="radio-button-text-wrapper"
                                  style={{
                                    display: "flex",
                                    justifyContent: "space-between",
                                    alignItems: "center",
                                    paddingBottom: "16px",
                                  }}
                                >
                                  <label
                                    className="radio-label radio-label-text"
                                    htmlFor=""
                                    style={{
                                      cursor: "pointer",
                                      marginBottom: 0,
                                      fontSize: `${formDataFontColors?.primaryTextSize}px`,
                                      fontStyle: "normal",
                                      fontWeight: 400,
                                      color: `#${formDataFontColors?.primaryTextColor}`,
                                    }}
                                  >
                                    Prepay and save
                                  </label>
                                  <div
                                    className="subscription-price-label-wrapper"
                                    style={{
                                      display: "flex",
                                      gap: "10px",
                                    }}
                                  >
                                    <div
                                      className="subscription-price-label-container"
                                      style={{
                                        display: "flex",
                                        justifyContent: "left",
                                      }}
                                    >
                                      <div
                                        className="subscription-label-price"
                                        style={{
                                          fontStyle: "normal",
                                          fontSize: `${formDataFontColors?.primaryTextSize}px`,
                                          fontWeight: 400,
                                          color: `#${formDataFontColors?.secondaryTextColor}`,
                                        }}
                                      >
                                        {window.SHOPCURRENCY || '$'}16.99
                                      </div>
                                    </div>
                                    <div
                                      className="subscription-label-suffix"
                                      style={{
                                        color: "#0042E4",
                                        fontSize: "13px",
                                        alignSelf: "center",
                                        opacity: "0.6",
                                      }}
                                    >
                                      /3mo.
                                    </div>
                                  </div>
                                </div>
                                <div className="subscription-group-messaging-container">
                                  <div
                                    className="summary-line"
                                    style={{
                                      color: "#474747",
                                      fontSize: `${formDataFontColors?.secondaryTextSize}px`,
                                      fontStyle: "normal",
                                      fontWeight: 400,
                                    }}
                                  >
                                    Delivered every 1 month for 3 months,
                                    {formDataPrepaySave?.autoRenewText}
                                  </div>
                                  {formDataPrepaySave?.displaySubscriptionBenefits && (
                                    <div className="subscription-benefits-wrapper">
                                      <div
                                        className="subscription-benefits-container admin-preview"
                                        style={{
                                          width: "100%",
                                        }}
                                      >
                                        <div
                                          className="subscription-benefits"
                                          style={{
                                            background: "transparent",
                                            borderRadius: "0",
                                            display: "grid",
                                            padding: "2px",
                                          }}
                                        >
                                          <h5>Subscription Benefits</h5>
                                          <ul
                                            className="subscription-benefits-list"
                                            style={{
                                              paddingInlineStart: "5px",
                                              paddingTop: "8px",
                                              margin: "0",
                                            }}
                                          >
                                            {formDataPrepaySave?.benefits?.length ? (
                                              formDataPrepaySave?.benefits?.map((benefit, index) => (
                                                <li
                                                  key={index}
                                                  className="subscription-benefits-list-bullet"
                                                  style={{
                                                    marginBottom: "8px",
                                                    marginLeft: "10px",
                                                    listStyle: "disc",
                                                    color: "#696F80",
                                                    fontSize: "13px",
                                                    margin: "5px",
                                                    fontStyle: "normal",
                                                    fontWeight: "400",
                                                  }}
                                                >
                                                  <span
                                                    className="subscription-benefits-list-bullet-text"
                                                    style={{
                                                      position: "relative",
                                                      left: "0",
                                                      color: "#696F80",
                                                      fontSize: "13px",
                                                      paddingBottom: "5px",
                                                    }}
                                                  >
                                                    {benefit?.text}
                                                  </span>
                                                </li>
                                              ))
                                            ) : (
                                              <li
                                                className="subscription-benefits-list-bullet"
                                                style={{
                                                  marginBottom: "8px",
                                                  marginLeft: "10px",
                                                  listStyle: "disc",
                                                  color: "#696F80",
                                                  fontSize: "13px",
                                                  margin: "5px",
                                                  fontStyle: "normal",
                                                  fontWeight: "400",
                                                }}
                                              >
                                                <span
                                                  className="subscription-benefits-list-bullet-text"
                                                  style={{
                                                    position: "relative",
                                                    left: "-5px",
                                                    color: "#696F80",
                                                    fontSize: "13px",
                                                    paddingBottom: "5px",
                                                  }}
                                                >
                                                  No commitment, you can cancel or change online anytime.
                                                </span>
                                              </li>
                                            )}
                                          </ul>
                                        </div>
                                      </div>
                                    </div>
                                  )}
                                  {formDataPrepaySave?.showSubscriptionPolicy && (
                                    <div
                                      className="subscription-policy-wrapper"
                                      style={{
                                        display: "block",
                                        margin: "10px 0 0 0",
                                      }}
                                    >
                                      <div
                                        className="subscription-policy-container admin-preview"
                                        style={{
                                          width: "100%",
                                        }}
                                      >
                                        <div
                                          class="subscription-policy"
                                          style={{
                                            background: "transparent",
                                            borderRadius: "8px",
                                            display: "grid",
                                            padding: "0px",
                                          }}
                                        >
                                          <div
                                            class="subscription-policy-text-main"
                                            style={{
                                              margin: "0px",
                                              fontStyle: "normal",
                                              fontWeight: 300,
                                              lineHeight: "20px",
                                              width: "99%",
                                              color: "#696F80",
                                            }}
                                          >
                                            {formDataPrepaySave?.subscriptionPolicy}
                                          </div>
                                        </div>
                                      </div>
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                        {formDataSubscribeSave?.subscribeAndSaveType === "Tooltip" ? (
                          <div class="subscription-container">
                            <p class="subscription-details">
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                fill="#000000"
                                width="16px"
                                height="16px"
                                viewBox="0 0 24 24"
                                id="Layer_1"
                                data-name="Layer 1"
                              >
                                <path d="M23,11a1,1,0,0,0-1,1,10.034,10.034,0,1,1-2.9-7.021A.862.862,0,0,1,19,5H16a1,1,0,0,0,0,2h3a3,3,0,0,0,3-3V1a1,1,0,0,0-2,0V3.065A11.994,11.994,0,1,0,24,12,1,1,0,0,0,23,11Z M12,6a1,1,0,0,0-1,1v5a1,1,0,0,0,.293.707l3,3a1,1,0,0,0,1.414-1.414L13,11.586V7A1,1,0,0,0,12,6Z"></path>
                              </svg>
                              Subscription details
                            </p>
                            <div class="info-box">
                              <div class="subscription-benefits">
                                <h5>Subscription Benefits</h5>
                                <ul class="subscription-benefits-list">
                                  <li class="subscription-benefits-list-bullet">
                                    <span class="subscription-benefits-list-bullet-text">
                                      No commitment, you can cancel or change online anytime.
                                    </span>
                                  </li>
                                  <li class="subscription-benefits-list-bullet">
                                    <span class="subscription-benefits-list-bullet-text">one</span>
                                  </li>
                                  <li class="subscription-benefits-list-bullet">
                                    <span class="subscription-benefits-list-bullet-text">Two</span>
                                  </li>
                                </ul>
                              </div>

                              <div class="subscription-policy">
                                <h5>Subscription Policy</h5>
                                <p>
                                  You're subscribing to receive this item multiple times, on a recurring basis
                                  (according to the frequency you select) with a discount on every recurring order. You
                                  may cancel or change your subscription at any time.
                                </p>
                              </div>
                            </div>
                          </div>
                        ) : (
                          ""
                        )}
                        {formDataSubscribeSave?.subscribeAndSaveType === "Plain text" ? (
                          <>
                            {setting !== "Prepay and save" && formDataSubscribeSave?.subscriptionBenefits && (
                              <div className="subscription-benefits-wrapper">
                                <div
                                  className="subscription-benefits-container admin-preview"
                                  style={{
                                    width: "100%",
                                    marginTop: "10px",
                                  }}
                                >
                                  <div
                                    className="subscription-benefits"
                                    style={{
                                      background: `#${formDataFontColors?.detailsBoxBackgroundColor}`,
                                      borderRadius: "5px",
                                      display: "grid",
                                      padding: "10px 15px",
                                    }}
                                  >
                                    <div
                                      class="subscription-policy-text-header"
                                      style={{
                                        margin: "5px",
                                        fontStyle: "normal",
                                        fontWeight: 400,
                                        lineHeight: "20px",
                                        width: "99%",
                                        color: `#${formDataFontColors?.detailsBoxTextColor}`,
                                        fontSize: "16px",
                                      }}
                                    >
                                      Subscription Benefits
                                    </div>
                                    <ul
                                      className="subscription-benefits-list"
                                      style={{
                                        paddingInlineStart: "15px",
                                        margin: "0px",
                                        paddingTop: "0px",
                                      }}
                                    >
                                      {formDataSubscribeSave?.benefits?.length ? (
                                        formDataSubscribeSave?.benefits?.map((benefit, index) => (
                                          <li
                                            key={index}
                                            className="subscription-benefits-list-bullet"
                                            style={{
                                              marginBottom: "8px",
                                              marginLeft: "10px",
                                              listStyle: "disc",
                                              color: `#${formDataFontColors?.detailsBoxTextColor}`,
                                              fontSize: "13px",
                                              margin: "5px",
                                              fontStyle: "normal",
                                              fontWeight: "400",
                                            }}
                                          >
                                            <span
                                              className="subscription-benefits-list-bullet-text"
                                              style={{
                                                position: "relative",
                                                left: "-5px",
                                                fontSize: "13px",
                                                paddingBottom: "5px",
                                              }}
                                            >
                                              {benefit?.text}
                                            </span>
                                          </li>
                                        ))
                                      ) : (
                                        <li
                                          className="subscription-benefits-list-bullet"
                                          style={{
                                            marginBottom: "8px",
                                            marginLeft: "10px",
                                            listStyle: "disc",
                                            color: "#696F80",
                                            fontSize: "13px",
                                            margin: "5px",
                                            fontStyle: "normal",
                                            fontWeight: "400",
                                          }}
                                        >
                                          <span
                                            className="subscription-benefits-list-bullet-text"
                                            style={{
                                              position: "relative",
                                              left: "-5px",
                                              color: "#696F80",
                                              fontSize: "13px",
                                              paddingBottom: "5px",
                                            }}
                                          >
                                            No commitment, you can cancel or change online anytime.
                                          </span>
                                        </li>
                                      )}
                                    </ul>
                                  </div>
                                </div>
                              </div>
                            )}
                            {setting !== "Prepay and save" && formDataSubscribeSave?.showSubscriptionPolicy && (
                              <div className="subscription-policy-wrapper">
                                <div
                                  className="subscription-policy-container admin-preview"
                                  style={{
                                    width: "100%",
                                    marginTop: "10px",
                                  }}
                                >
                                  <div
                                    class="subscription-policy"
                                    style={{
                                      background: `#${formDataFontColors?.detailsBoxBackgroundColor}`,
                                      borderRadius: "8px",
                                      display: "grid",
                                      padding: "10px 15px",
                                    }}
                                  >
                                    <div
                                      class="subscription-policy-text-header"
                                      style={{
                                        margin: "5px",
                                        fontStyle: "normal",
                                        fontWeight: 400,
                                        lineHeight: "20px",
                                        width: "99%",
                                        color: `#${formDataFontColors?.detailsBoxTextColor}`,
                                        fontSize: "16px",
                                      }}
                                    >
                                      Subscribe to Save
                                    </div>
                                    <div
                                      class="subscription-policy-text-main"
                                      style={{
                                        margin: "5px",
                                        fontStyle: "normal",
                                        fontWeight: 300,
                                        lineHeight: "20px",
                                        width: "99%",
                                        color: `#${formDataFontColors?.detailsBoxTextColor}`,
                                      }}
                                    >
                                      {formDataSubscribeSave?.subscriptionPolicy}
                                    </div>
                                  </div>
                                </div>
                              </div>
                            )}{" "}
                          </>
                        ) : (
                          ""
                        )}
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

const colorField = (
  label,
  key,
  value,
  handleChangeValue,
  popoverActiveTextColor,
  togglePopoverActiveTextColor,
  colorPickerFunc,
  colorPicker,
) => {
  return (
    <TextField
      label={label}
      value={value || ""}
      onChange={(value) => handleChangeValue(value, key)}
      autoComplete="off"
      prefix="#"
      connectedLeft={
        <Popover
          active={popoverActiveTextColor}
          activator={
            <button
              onClick={togglePopoverActiveTextColor}
              type="button"
              tabIndex="0"
              aria-controls=":ref:"
              aria-owns=":ref:"
              aria-expanded="false"
              data-state="closed"
              style={{
                borderRadius: "3px",
                border: "0px",
                padding: "0px",
                margin: "0px",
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
                    "repeating-conic-gradient(rgb(255, 255, 255) 0deg, rgb(255, 255, 255) 25%, rgb(246, 246, 247) 0deg, rgb(246, 246, 247) 50%) 50% center / 0.5rem 0.5rem",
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
          onClose={togglePopoverActiveTextColor}
        >
          <ColorPicker onChange={(newColor) => colorPickerFunc(newColor, key)} color={colorPicker} />
        </Popover>
      }
    />
  );
};
