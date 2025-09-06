import { useAppBridge } from "@shopify/app-bridge-react";
import React, { useCallback, useContext, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { AppContext } from "../../../../components";
import {
  ActionList,
  BlockStack,
  Box,
  Button,
  ButtonGroup,
  ColorPicker,
  Divider,
  FullscreenBar,
  Icon,Link,
  InlineGrid,
  InlineStack,
  Label,
  Popover,
  Select,
  SkeletonBodyText,
  SkeletonDisplayText,
  Text,
  TextField,
  Toast,
} from "@shopify/polaris";
import {
  ChevronLeftMinor,
  CollectionsMajor,
  DesktopMajor,
  EmailMajor,
  FooterMajor,
  HideMinor,
  IconsMajor,
  MobileMajor,
  SettingsMajor,
  TextAlignmentCenterMajor,
  TextAlignmentLeftMajor,
  TextAlignmentRightMajor,
  ViewMajor,
} from "@shopify/polaris-icons";
import BrandingCustomizer from "../../../../components/emailCustomizer/BrandingCustomizer";
import TrackingButton from "../../../../components/emailCustomizer/TrackingButton";
import LineItemsCustomizer from "../../../../components/emailCustomizer/LineItemsCustomizer";
import FooterCustomizer from "../../../../components/emailCustomizer/FooterCustomizer";
import { CKEditor } from "@ckeditor/ckeditor5-react";
import ClassicEditor from "@ckeditor/ckeditor5-build-classic";

import "@ckeditor/ckeditor5-basic-styles/theme/code.css";
import "@ckeditor/ckeditor5-editor-classic/theme/classiceditor.css";

import { getSessionToken } from "@shopify/app-bridge-utils";
import axios from "axios";
import tinycolor from "tinycolor2";

export default function EmailTemplate() {
  const navigate = useNavigate();
  const appBridge = useAppBridge();
  const location = useLocation();
  const notificationId = location?.pathname?.split("/").pop();
  const emailSubjectDivRef = useRef(null);
  const { apiUrl, appUrl, selectedApp, setSelectedApp } = useContext(AppContext);
  // Loading states
  const [loading, setLoading] = useState(true);
  const [btnLoading, setBtnLoading] = useState(false);

  // Toast notifications
  const [errorToast, setErrorToast] = useState(false);
  const [successToast, setSuccessToast] = useState(false);
  const [toastMsg, setToastMsg] = useState("");

  // Sidebar list and state tracking
  const initialList = [
    { title: "Email Subject", visible: true },
    { title: "Branding", visible: true },
    { title: "Text", visible: true },
    { title: "Action button", visible: true },
    { title: "Line items", visible: true },
    { title: "Footer", visible: true },
  ];
  const [sidebarList, setSidebarList] = useState(initialList);

  // Email and notification states
  const [emailData, setEmailData] = useState("");
  const [notificationList, setNotificationList] = useState([]);
  const [activeStatus, setActiveStatus] = useState("");

  // View and setting states
  const [view, setView] = useState("Desktop");
  const [setting, setSetting] = useState("Section");

  // Popover states
  const [popoverActive, setPopoverActive] = useState(false);
  const [popoverActiveVariable, setPopoverActiveVariable] = useState(false);
  const [popoverActiveStatusDescriptionBackgroundColor, setPopoverActiveStatusDescriptionBackgroundColor] =
    useState(false);
  const [popoverActiveStatusDescriptionTextColor, setPopoverActiveStatusDescriptionTextColor] = useState(false);
  const [popoverActiveThemeSettingPrimaryTextColor, setPopoverActiveThemeSettingPrimaryTextColor] = useState(false);
  const [popoverActiveThemeSettingPrimaryColor, setPopoverActiveThemeSettingPrimaryColor] = useState(false);
  const [popoverActiveThemeSettingBackgroundColor, setPopoverActiveThemeSettingBackgroundColor] = useState(false);

  const customizedataInitialList = {
    emailSubject: "",
    brandingType: ["Store name"],
    textColor: "f7f7f7",
    imageWidth: "100",
    brandingBackgroundColor: "000000",
    paddingTop: "20",
    paddingBottom: "20",
    textDescriptionDetails: "",
    textDescriptionAlignment: "Left",
    textDescriptionBackgroundColor: "",
    textDescriptionTextColor: "000000",
    trackingButtonButtonText: "Track order status",
    trackingButtonLink: ["Tracking Link"],
    trackingButtonCustomizeLink: "",
    trackingButtonButtonWidth: "56",
    trackingButtonFontSize: "14",
    trackingButtonButtonColor: "000000",
    trackingButtonTextColor: "ffffff",
    trackingButtonAlignment: "Center",
    trackingButtonBackgroundColor: "",
    lineItemTitleFontSize: "16",
    lineItemMainTitle: "",
    lineItemAmount: "",
    lineItemSubtitle: "",
    lineItemProductAmountHide: "0",
    lineItemCurrency: "",
    lineItemProductFontSize: "14",
    lineItemCurrencyAlignment: "Left",
    lineItemTitleColor: "",
    lineItemItemTextColor: "000000",
    lineItemBackgroundColor: "",
    footerUnsubscribeButton: "1",
    footerUnsubscribe: "Unsubscribe",
    footerUnsubscribeButtonColor: "005BD3",
    footerTextColor: "616161",
    footerBackgroundColor: "ffffff",
    footerDetails: "",
    footerDetailsAlignment: "Left",
    themeSettingFontFamily: "SF Pro Text",
    themeSettingPrimaryTextColor: "000000",
    themeSettingPrimaryColor: "007a5c",
    themeSettingBackgroundColor: "",
  };

  // Customize data state
  const [customizedata, setCustomizeData] = useState(customizedataInitialList);
  const [file, setFile] = useState("");

  // Color picker state
  const [colorPicker, setColorPicker] = useState({
    alpha: 1,
    hue: 120,
    brightness: 1,
    saturation: 1,
  });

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
    try {
      const sessionToken = await getSessionToken(appBridge);
      const response = await axios.get(`${apiUrl}subscription-notification-detail/${notificationId}`, {
        headers: {
          Authorization: `Bearer ${sessionToken}`,
        },
      });
      const { subscription_notification_data } = response?.data;
      const data = JSON.parse(subscription_notification_data?.data) || "";

      setEmailData(subscription_notification_data || "");
      setFile(subscription_notification_data?.logo ? `${appUrl}${subscription_notification_data?.logo}` : "");
      setCustomizeData(data?.customizedata || customizedataInitialList);
      setActiveStatus(subscription_notification_data?.active_status);

      setSidebarList(data?.sidebarList || initialList);

      fetchNotificationsList();
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };

  useEffect(() => {
    fetchData();
  }, [notificationId]);

  const fetchNotificationsList = async (id) => {
    try {
      const sessionToken = await getSessionToken(appBridge);
      const response = await axios.get(`${apiUrl}subscription-notifications`, {
        headers: {
          Authorization: `Bearer ${sessionToken}`,
        },
      });
      const { subscription_notifications } = response?.data;
      setNotificationList(subscription_notifications || []);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSetting = useCallback((key) => setSetting(key), []);
  const handleView = useCallback((key) => setView(key), []);

  const handleToggleVisibility = (index) => {
    setSidebarList((prevList) =>
      prevList.map((item, idx) => (idx === index ? { ...item, visible: !item.visible } : item)),
    );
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

  const insertVariable = (variable) => {
    const textField = emailSubjectDivRef.current.querySelector("textarea");
    if (!textField) return;

    const { selectionStart, selectionEnd, value } = textField;
    const newValue = `${value.substring(0, selectionStart)}${variable}${value.substring(selectionEnd)}`;
    handleChangeValue("emailSubject", newValue);
  };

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

  const handleDropZoneDrop = useCallback((_dropFiles, acceptedFiles, _rejectedFiles) => setFile(acceptedFiles[0]), []);

  const handleRemoveLogo = useCallback(() => {
    setFile("");
  }, []);

  const togglePopover = (popoverStateFunction) => () => popoverStateFunction((active) => !active);

  const togglePopoverActive = useCallback(() => setPopoverActive((popoverActive) => !popoverActive), []);

  const togglePopoverActiveVariable = useCallback(
    () => setPopoverActiveVariable((popoverActiveVariable) => !popoverActiveVariable),
    [],
  );

  const handleCheckboxChangeIsActive = (currentStatus) => {
    setActiveStatus(currentStatus == 0 ? 1 : 0);
  };

  const handleSave = async (btnLoading) => {
    setBtnLoading((prev) => {
      let toggleId;
      if (prev[btnLoading]) {
        toggleId = { [btnLoading]: false };
      } else {
        toggleId = { [btnLoading]: true };
      }
      return { ...toggleId };
    });
    try {
      let sessionToken = await getSessionToken(appBridge);
      const payload = {
        data: {
          customizedata: customizedata,
          sidebarList: sidebarList,
        },
        active_status: activeStatus,
        logo: file,
      };

      const response = await axios.post(`${apiUrl}subscription-notification-save/${notificationId}`, payload, {
        headers: {
          Authorization: `Bearer ${sessionToken}`,
          "Content-Type": "multipart/form-data",
        },
      });
      setBtnLoading(false);
      setSuccessToast(true);
      setToastMsg(response?.data?.message);
    } catch (error) {
      setBtnLoading(false);
    }
  };

  return (
    <>
      <div style={{ minHeight: "80vh" }}>
        <FullscreenBar onAction={() => navigate(`/subscription/settings/notification`)}>
          <Box
            paddingBlockStart={"300"}
            paddingBlockEnd={"300"}
            paddingInlineStart={"400"}
            paddingInlineEnd={"400"}
            width="100%"
          >
            <InlineGrid columns="1fr 1fr auto">
              {loading ? (
                <>
                  <InlineStack blockAlign="center" wrap={false} gap={"400"}>
                    <SkeletonBodyText lines={1} />
                  </InlineStack>
                  <InlineStack></InlineStack>
                </>
              ) : (
                <>
                  <InlineStack blockAlign="center" wrap={false} gap={"400"}>
                    <div>
                      <Text variant="headingMd">{emailData?.title}</Text>
                      <BlockStack style={{justifyContent:'start'}}>
                        <img style={{width:'10px'}} src={'/web/frontend/assets/userGuid.svg'} /> <Link url={'https://script-and-theory.gitbook.io/all-in-one-commerce-docs/subscription/settings/notifications'}   removeUnderline={true} monochrome={'6d7175'}   external={'6d7175'} target={'_blank'}>User guide</Link>
                      </BlockStack>
                    </div>

                  </InlineStack>
                  <InlineStack blockAlign="center" wrap={false} gap={"400"}>
                    <Popover
                      active={popoverActive}
                      activator={
                        <Button
                          onClick={togglePopoverActive}
                          variant="tertiary"
                          size="medium"
                          textAlign="center"
                          disclosure
                        >
                          <Text as="span" variant="bodySm" fontWeight="medium">
                            {emailData?.title}
                          </Text>
                        </Button>
                      }
                      autofocusTarget="first-node"
                      onClose={togglePopoverActive}
                    >
                      <ActionList
                        actionRole="menuitem"
                        items={notificationList?.map((item) => ({
                          content: item?.title,
                          onAction: () => {
                            setLoading(true);
                            navigate(`/subscription/settings/notification/${item?.id}`);
                            setPopoverActive((popoverActive) => !popoverActive);
                          },
                        }))}
                      />
                    </Popover>
                  </InlineStack>
                </>
              )}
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
                <span>
                  <input
                    id={`toggle-${activeStatus}`}
                    type="checkbox"
                    name="status"
                    className="tgl tgl-light"
                    checked={!!activeStatus}
                    onChange={() => handleCheckboxChangeIsActive(activeStatus)}
                  />
                  <label htmlFor={`toggle-${activeStatus}`} className="tgl-btn"></label>
                </span>

                <Button
                  loading={btnLoading["Save"]}
                  variant="primary"
                  size="medium"
                  textAlign="center"
                  onClick={() => handleSave("Save")}
                >
                  Save
                </Button>
              </InlineStack>
            </InlineGrid>
          </Box>
        </FullscreenBar>
        <div className="relative w-[100%]">
          <div className="flex flex-row justify-center mx-auto">
            {loading ? (
              <div className="border bg-white w-full max-w-[56px] shadow-inner flex flex-col p-3 gap-4">
                <SkeletonDisplayText size="small" />
                <SkeletonDisplayText size="small" />
              </div>
            ) : (
              <div className="border bg-white w-full max-w-[56px] shadow-inner justify-start items-start gap-2 inline-flex">
                <div className="inline-flex flex-col items-center self-stretch justify-start py-4 bg-white bg-opacity-0 grow shrink basis-0 customize-tab">
                  <BlockStack gap={"100"}>
                    <button
                      onClick={() => handleSetting("Section")}
                      className={`Polaris-Button Polaris-Button--pressable Polaris-Button--variantTertiary Polaris-Button--sizeMedium Polaris-Button--textAlignCenter ${
                        setting === "Section" && "active"
                      }`}
                      type="button"
                      aria-checked="true"
                    >
                      <Text as="span" variant="bodySm" fontWeight="medium">
                        <span className="Polaris-Icon Polaris-Icon--toneBase">
                          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                            <path d="M3.5 6.25c0-1.519 1.231-2.75 2.75-2.75.414 0 .75.336.75.75s-.336.75-.75.75c-.69 0-1.25.56-1.25 1.25 0 .414-.336.75-.75.75s-.75-.336-.75-.75Z" />
                            <path
                              fillRule="evenodd"
                              d="M3.5 9.25c0-.966.784-1.75 1.75-1.75h9.5c.966 0 1.75.784 1.75 1.75v1.5c0 .966-.784 1.75-1.75 1.75h-9.5c-.966 0-1.75-.784-1.75-1.75v-1.5Zm1.75-.25c-.138 0-.25.112-.25.25v1.5c0 .138.112.25.25.25h9.5c.138 0 .25-.112.25-.25v-1.5c0-.138-.112-.25-.25-.25h-9.5Z"
                            />
                            <path d="M3.5 13.75c0 1.519 1.231 2.75 2.75 2.75.414 0 .75-.336.75-.75s-.336-.75-.75-.75c-.69 0-1.25-.56-1.25-1.25 0-.414-.336-.75-.75-.75s-.75.336-.75.75Z" />
                            <path d="M13.75 3.5c1.519 0 2.75 1.231 2.75 2.75 0 .414-.336.75-.75.75s-.75-.336-.75-.75c0-.69-.56-1.25-1.25-1.25-.414 0-.75-.336-.75-.75s.336-.75.75-.75Z" />
                            <path d="M13.75 16.5c1.519 0 2.75-1.231 2.75-2.75 0-.414-.336-.75-.75-.75s-.75.336-.75.75c0 .69-.56 1.25-1.25 1.25-.414 0-.75.336-.75.75s.336.75.75.75Z" />
                            <path d="M11.75 4.25c0 .414-.336.75-.75.75h-2c-.414 0-.75-.336-.75-.75s.336-.75.75-.75h2c.414 0 .75.336.75.75Z" />
                            <path d="M11 16.5c.414 0 .75-.336.75-.75s-.336-.75-.75-.75h-2c-.414 0-.75.336-.75.75s.336.75.75.75h2Z" />
                          </svg>
                        </span>
                      </Text>
                    </button>
                    <button
                      onClick={() => handleSetting("Theme setting")}
                      className={`Polaris-Button Polaris-Button--pressable Polaris-Button--variantTertiary Polaris-Button--sizeMedium Polaris-Button--textAlignCenter ${
                        setting === "Theme setting" && "active"
                      }`}
                      type="button"
                      aria-checked="true"
                    >
                      <Text as="span" variant="bodySm" fontWeight="medium">
                        <Icon tone="base" source={SettingsMajor} />
                      </Text>
                    </button>
                  </BlockStack>
                </div>
              </div>
            )}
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
                                {item?.title === "Text" ? (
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
                                ) : item?.title === "Action button" ? (
                                  <Icon source={IconsMajor} />
                                ) : item?.title === "Line items" ? (
                                  <Icon source={CollectionsMajor} />
                                ) : item?.title === "Footer" ? (
                                  <Icon source={FooterMajor} />
                                ) : (
                                  ""
                                )}
                                <Text as="h3" variant="bodyMd">
                                  {item?.title}
                                </Text>
                              </InlineStack>
                            </div>
                            {item?.title !== "Email Subject" && (
                              <div className="flex items-center">
                                <Button
                                  variant="tertiary"
                                  size="medium"
                                  textAlign="center"
                                  icon={item.visible ? ViewMajor : HideMinor}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleToggleVisibility(index);
                                  }}
                                ></Button>
                              </div>
                            )}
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
                    <Text fontWeight="medium">Global setting</Text>
                    <BlockStack gap={"300"}>
                      <Select
                        label="Font Family"
                        value={customizedata?.themeSettingFontFamily}
                        onChange={(value) => handleChangeValue("themeSettingFontFamily", value)}
                        options={[
                          { label: "SF Pro Text", value: "SF Pro Text" },
                          { label: "Arial", value: "Arial, Helvetica, sans-serif" },
                          { label: "Courier New", value: "'Courier New', Courier, monospace" },
                          { label: "Georgia", value: "Georgia, serif" },
                          {
                            label: "Lucida Sans Unicode",
                            value: "'Lucida Sans Unicode', 'Lucida Grande', sans-serif",
                          },
                          { label: "Tahoma", value: "Tahoma, Geneva, sans-serif" },
                          { label: "Times New Roman", value: "'Times New Roman', Times, serif" },
                          { label: "Trebuchet MS", value: "'Trebuchet MS', Helvetica, sans-serif" },
                          { label: "Verdana", value: "Verdana, Geneva, sans-serif" },
                        ]}
                      />
                      {/*{colorField(*/}
                      {/*  "Primary text color",*/}
                      {/*  "themeSettingPrimaryTextColor",*/}
                      {/*  customizedata?.themeSettingPrimaryTextColor,*/}
                      {/*  handleChangeValue,*/}
                      {/*  popoverActiveThemeSettingPrimaryTextColor,*/}
                      {/*  togglePopover(setPopoverActiveThemeSettingPrimaryTextColor),*/}
                      {/*  colorPickerFunc,*/}
                      {/*  colorPicker,*/}
                      {/*)}*/}
                      {/*{colorField(*/}
                      {/*  "Primary color",*/}
                      {/*  "themeSettingPrimaryColor",*/}
                      {/*  customizedata?.themeSettingPrimaryColor,*/}
                      {/*  handleChangeValue,*/}
                      {/*  popoverActiveThemeSettingPrimaryColor,*/}
                      {/*  togglePopover(setPopoverActiveThemeSettingPrimaryColor),*/}
                      {/*  colorPickerFunc,*/}
                      {/*  colorPicker,*/}
                      {/*)}*/}
                      {/*{colorField(*/}
                      {/*  "Background color",*/}
                      {/*  "themeSettingBackgroundColor",*/}
                      {/*  customizedata?.themeSettingBackgroundColor,*/}
                      {/*  handleChangeValue,*/}
                      {/*  popoverActiveThemeSettingBackgroundColor,*/}
                      {/*  togglePopover(setPopoverActiveThemeSettingBackgroundColor),*/}
                      {/*  colorPickerFunc,*/}
                      {/*  colorPicker,*/}
                      {/*)}*/}
                    </BlockStack>
                  </div>
                </div>
              ) : setting == "Email Subject" ? (
                <div className="h-full">
                  <Box padding={"400"}>
                    <InlineStack blockAlign="center" align="start" gap={"300"}>
                      <Button
                        onClick={() => setSetting("Section")}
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
                    <div ref={emailSubjectDivRef}>
                      <TextField
                        label="Email Subject"
                        labelAction={{
                          content: (
                            <Popover
                              active={popoverActiveVariable}
                              activator={
                                <Button
                                  onClick={togglePopoverActiveVariable}
                                  variant="plain"
                                  size="medium"
                                  textAlign="center"
                                  disclosure
                                >
                                  Insert variables
                                </Button>
                              }
                              autofocusTarget="first-node"
                              onClose={togglePopoverActiveVariable}
                            >
                              <Popover.Pane>
                                <ActionList
                                  actionRole="menuitem"
                                  items={[
                                    { content: "Shop name", onAction: () => insertVariable("{shop_name}") },
                                    { content: "Shop email", onAction: () => insertVariable("{shop_email}") },
                                    {
                                      content: "Customer email",
                                      onAction: () => insertVariable("{customer_email}"),
                                    },
                                    {
                                      content: "Customer phone",
                                      onAction: () => insertVariable("{customer_phone}"),
                                    },
                                    { content: "First name", onAction: () => insertVariable("{first_name}") },
                                    { content: "Last name", onAction: () => insertVariable("{last_name}") },
                                  ]}
                                />
                              </Popover.Pane>
                            </Popover>
                          ),
                        }}
                        value={customizedata?.emailSubject || ""}
                        onChange={(value) => handleChangeValue("emailSubject", value)}
                        multiline={4}
                        maxLength={200}
                        showCharacterCount
                        autoComplete="off"
                      />
                    </div>
                  </div>
                </div>
              ) : setting == "Branding" ? (
                <BrandingCustomizer
                  setting={setting}
                  handleSetting={handleSetting}
                  customizedata={customizedata}
                  file={file}
                  handleChangeValue={handleChangeValue}
                  colorPicker={colorPicker}
                  colorPickerFunc={colorPickerFunc}
                  handleDropZoneDrop={handleDropZoneDrop}
                  handleRemoveLogo={handleRemoveLogo}
                />
              ) : setting == "Text" ? (
                <div className="h-full Status_description">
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
                      <BlockStack gap={"100"}>
                        <Label>Content</Label>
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
                          }}
                          data={customizedata?.textDescriptionDetails}
                          onChange={(event, editor) => {
                            const data = editor.getData();
                            setCustomizeData((prevState) => ({
                              ...prevState,
                              textDescriptionDetails: data,
                            }));
                          }}
                        />
                      </BlockStack>
                      <InlineStack blockAlign="center" align="space-between">
                        <Label>Text Alignment</Label>
                        <ButtonGroup variant="segmented">
                          <Button
                            size="medium"
                            textAlign="center"
                            onClick={() => handleChangeValue("textDescriptionAlignment", "Left")}
                            pressed={customizedata?.textDescriptionAlignment === "Left" ? true : false}
                            icon={TextAlignmentLeftMajor}
                          />
                          <Button
                            size="medium"
                            textAlign="center"
                            onClick={() => handleChangeValue("textDescriptionAlignment", "Center")}
                            pressed={customizedata?.textDescriptionAlignment === "Center"}
                            icon={TextAlignmentCenterMajor}
                          />
                          <Button
                            size="medium"
                            textAlign="center"
                            onClick={() => handleChangeValue("textDescriptionAlignment", "Right")}
                            pressed={customizedata?.textDescriptionAlignment === "Right"}
                            icon={TextAlignmentRightMajor}
                          />
                        </ButtonGroup>
                      </InlineStack>
                      {colorField(
                        "Background Color",
                        "textDescriptionBackgroundColor",
                        customizedata?.textDescriptionBackgroundColor,
                        handleChangeValue,
                        popoverActiveStatusDescriptionBackgroundColor,
                        togglePopover(setPopoverActiveStatusDescriptionBackgroundColor),
                        colorPickerFunc,
                        colorPicker,
                      )}
                      {colorField(
                        "Item Text Color",
                        "textDescriptionTextColor",
                        customizedata?.textDescriptionTextColor,
                        handleChangeValue,
                        popoverActiveStatusDescriptionTextColor,
                        togglePopover(setPopoverActiveStatusDescriptionTextColor),
                        colorPickerFunc,
                        colorPicker,
                      )}
                    </BlockStack>
                  </div>
                </div>
              ) : setting == "Action button" ? (
                <TrackingButton
                  setting={setting}
                  handleSetting={handleSetting}
                  customizedata={customizedata}
                  handleChangeValue={handleChangeValue}
                  colorPicker={colorPicker}
                  colorPickerFunc={colorPickerFunc}
                />
              ) : setting == "Line items" ? (
                <LineItemsCustomizer
                  setting={setting}
                  handleSetting={handleSetting}
                  customizedata={customizedata}
                  handleChangeValue={handleChangeValue}
                  colorPicker={colorPicker}
                  colorPickerFunc={colorPickerFunc}
                />
              ) : setting == "Footer" ? (
                <FooterCustomizer
                  setting={setting}
                  handleSetting={handleSetting}
                  customizedata={customizedata}
                  handleChangeValue={handleChangeValue}
                  colorPicker={colorPicker}
                  colorPickerFunc={colorPickerFunc}
                />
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
              <div className="flex items-stretch justify-center">
                <div
                  className="w-full overflow-hidden"
                  style={{
                    maxWidth: view === "Desktop" ? "650px" : "360px",
                  }}
                >
                  <div className="h-full py-4">
                    <div className="h-full shadow-border scroll_custom">
                      <div
                        style={{
                          backgroundColor:
                            customizedata?.themeSettingBackgroundColor !== ""
                              ? `#${customizedata?.themeSettingBackgroundColor}`
                              : "white",
                          color: `#${customizedata?.themeSettingPrimaryTextColor}`,
                          textDecoration: "none",
                          fontFamily: customizedata?.themeSettingFontFamily,
                        }}
                      >
                        {loading ? (
                          <Box padding={"400"}>
                            <BlockStack gap={"400"}>
                              <SkeletonBodyText />
                              <SkeletonBodyText />
                              <SkeletonBodyText />
                              <SkeletonBodyText />
                              <SkeletonBodyText />
                              <SkeletonBodyText />
                              <SkeletonBodyText />
                              <SkeletonBodyText />
                              <SkeletonBodyText lines={2} />
                            </BlockStack>
                          </Box>
                        ) : (
                          <>
                            {sidebarList?.find((item) => item?.title === "Branding")?.visible && (
                              <div
                                onClick={() => handleSetting("Branding")}
                                className="relative cursor-pointer"
                                style={{
                                  color: `#${customizedata?.themeSettingPrimaryTextColor}`,
                                }}
                              >
                                <div className="section-content section-border">
                                  <div style={{ minHeight: "20px", display: "block" }}>
                                    <div
                                      style={{
                                        paddingTop: `${customizedata?.paddingTop}px`,
                                        paddingBottom: `${customizedata?.paddingBottom}px`,
                                        fontFamily: customizedata?.themeSettingFontFamily,
                                        backgroundColor: `#${customizedata?.brandingBackgroundColor}`,
                                        color: `#${customizedata?.textColor}`,
                                        display: customizedata?.brandingType?.includes("Store name") ? "block" : "none",
                                      }}
                                    >
                                      <h2 style={{ textAlign: "center", fontSize: "1.5em" }}>
                                        <strong>{`{store_name}`}</strong>
                                      </h2>
                                    </div>
                                    <div
                                      style={{
                                        paddingTop: `${customizedata?.paddingTop}px`,
                                        paddingBottom: `${customizedata?.paddingBottom}px`,
                                        backgroundColor: `#${customizedata?.brandingBackgroundColor}`,
                                        display: customizedata?.brandingType?.includes("Store name") ? "none" : "block",
                                      }}
                                    >
                                      {file && typeof file === "string" && file?.startsWith("https") ? (
                                        <img
                                          src={file}
                                          alt="brand"
                                          style={{
                                            width: `${customizedata?.imageWidth || 100}%`,
                                            margin: "0px auto",
                                          }}
                                        />
                                      ) : (
                                        <img
                                          src={file instanceof Blob ? window.URL.createObjectURL(file) : ""}
                                          alt="brand"
                                          style={{
                                            width: `${customizedata?.imageWidth || 100}%`,
                                            margin: "0px auto",
                                          }}
                                        />
                                      )}
                                    </div>
                                  </div>
                                </div>
                              </div>
                            )}
                            {sidebarList?.find((item) => item?.title === "Text")?.visible && (
                              <div
                                onClick={() => handleSetting("Text")}
                                className="relative cursor-pointer"
                                style={{
                                  color: `#${customizedata?.themeSettingPrimaryTextColor}`,
                                }}
                              >
                                <div className="section-content section-border">
                                  <div className="block">
                                    <div
                                      style={{
                                        color: `#${customizedata?.textDescriptionTextColor}`,
                                        fontFamily: customizedata?.themeSettingFontFamily,
                                        backgroundColor: `#${customizedata?.textDescriptionBackgroundColor}`,
                                      }}
                                    >
                                      <div
                                        className="py-[11.7px] px-[7.8px]"
                                        style={{
                                          textAlign: customizedata?.textDescriptionAlignment?.toLowerCase(),
                                        }}
                                        dangerouslySetInnerHTML={{ __html: customizedata?.textDescriptionDetails }}
                                      />
                                    </div>
                                  </div>
                                </div>
                              </div>
                            )}
                            {sidebarList?.find((item) => item?.title === "Action button")?.visible && (
                              <div
                                onClick={() => handleSetting("Action button")}
                                className="relative cursor-pointer"
                                style={{
                                  color: `#${customizedata?.themeSettingPrimaryTextColor}`,
                                }}
                              >
                                <div className="section-content">
                                  <div
                                    className="px-8 py-4"
                                    style={{
                                      textAlign: customizedata?.trackingButtonAlignment,
                                      display: "block",
                                      backgroundColor: `#${customizedata?.trackingButtonBackgroundColor}`,
                                    }}
                                  >
                                    <button
                                      className="px-10 py-4 rounded-md"
                                      style={{
                                        backgroundColor: `#${customizedata?.trackingButtonButtonColor}`,
                                        color: `#${customizedata?.trackingButtonTextColor}`,
                                        fontFamily: customizedata?.themeSettingFontFamily,
                                        fontSize: `${customizedata?.trackingButtonFontSize}px`,
                                        width: `${customizedata?.trackingButtonButtonWidth}%`,
                                      }}
                                    >
                                      {customizedata?.trackingButtonButtonText}
                                    </button>
                                  </div>
                                </div>
                              </div>
                            )}

                            {sidebarList?.find((item) => item?.title === "Line items")?.visible && (
                              <div
                                onClick={() => handleSetting("Line items")}
                                className="relative cursor-pointer"
                                style={{
                                  color: `#${customizedata?.themeSettingPrimaryTextColor}`,
                                }}
                              >
                                <div className="section-content section-border">
                                  <div
                                    className="relative"
                                    style={{
                                      fontFamily: customizedata?.themeSettingFontFamily,
                                      backgroundColor: `#${customizedata?.lineItemBackgroundColor}`,
                                    }}
                                  >
                                    <Divider />
                                    <div className="px-5 py-2.5">
                                      <div
                                        className="flex flex-row justify-between"
                                        style={{
                                          color: `#${customizedata?.lineItemTitleColor}`,
                                          fontSize: `${customizedata?.lineItemTitleFontSize}px`,
                                        }}
                                      >
                                        <div className="font-bold">
                                          {customizedata?.lineItemMainTitle || "What's inside"}
                                        </div>
                                        {customizedata?.lineItemCurrencyAlignment === "Right" ? (
                                          <div className="font-bold">
                                            {customizedata?.lineItemProductAmountHide == 0
                                              ? `${customizedata?.lineItemAmount || "Amount"}(77.8 ${
                                                  customizedata?.lineItemCurrency || "PKR"
                                                }) . ${customizedata?.lineItemSubtitle || "Items"}(2)`
                                              : `${customizedata?.lineItemSubtitle || "Items"}(2)`}
                                          </div>
                                        ) : (
                                          <div className="font-bold">
                                            {customizedata?.lineItemProductAmountHide == 0
                                              ? `${customizedata?.lineItemAmount || "Amount"}(${
                                                  customizedata?.lineItemCurrency || "PKR"
                                                } 77.8) . ${customizedata?.lineItemSubtitle || "Items"}(2)`
                                              : `${customizedata?.lineItemSubtitle || "Items"}(2)`}
                                          </div>
                                        )}
                                      </div>
                                      <div
                                        className="grid grid-cols-1 pt-5 pb-2.5"
                                        style={{
                                          fontSize: `${customizedata?.lineItemProductFontSize}px`,
                                        }}
                                      >
                                        <div className="flex flex-row pb-4">
                                          <img
                                            src="https://fe.trackingmore.net/images/bag.png"
                                            alt=""
                                            width="60"
                                            height="60"
                                          />
                                          <div className="flex flex-col pl-4 text-left">
                                            <div
                                              style={{
                                                color: `#${customizedata?.lineItemItemTextColor}`,
                                              }}
                                            >
                                              Product title
                                            </div>
                                            {customizedata?.lineItemProductAmountHide == "0" ? (
                                              <div
                                                style={{
                                                  color: `#${customizedata?.lineItemItemTextColor}`,
                                                }}
                                              >
                                                {customizedata?.lineItemCurrencyAlignment === "Right"
                                                  ? `38.9 ${customizedata?.lineItemCurrency || "PKR"}`
                                                  : `${customizedata?.lineItemCurrency || "PKR"} 77.8`}
                                              </div>
                                            ) : (
                                              <div
                                                style={{
                                                  color: `#${customizedata?.lineItemItemTextColor}`,
                                                }}
                                              >
                                                SKU
                                              </div>
                                            )}
                                            {customizedata?.lineItemProductAmountHide == "0" ? (
                                              <div
                                                style={{
                                                  color: `#${customizedata?.lineItemItemTextColor}`,
                                                }}
                                              >
                                                {customizedata?.lineItemCurrencyAlignment === "Right"
                                                  ? `-5.00 ${customizedata?.lineItemCurrency || "PKR"}`
                                                  : `-${customizedata?.lineItemCurrency || "PKR"} 77.8`}
                                              </div>
                                            ) : (
                                              <div
                                                style={{
                                                  color: `#${customizedata?.lineItemItemTextColor}`,
                                                }}
                                              >
                                                x 1
                                              </div>
                                            )}
                                          </div>
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            )}
                            {sidebarList?.find((item) => item?.title === "Footer")?.visible && (
                              <div
                                onClick={() => handleSetting("Footer")}
                                className="relative cursor-pointer"
                                style={{
                                  color: `#${customizedata?.themeSettingPrimaryTextColor}`,
                                }}
                              >
                                <div className="section-content">
                                  <Divider />
                                  <div
                                    className="flex-col items-center p-5"
                                    style={{
                                      color: `#${customizedata?.footerTextColor}`,
                                      backgroundColor: `#${customizedata?.footerBackgroundColor}`,
                                      fontFamily: customizedata?.themeSettingFontFamily,
                                      display: "flex",
                                      lineHeight: "20px",
                                    }}
                                  >
                                    <div className="w-full">
                                      <div
                                        className="py-[11.7px] px-[7.8px]"
                                        style={{
                                          textAlign: customizedata?.footerDetailsAlignment?.toLowerCase(),
                                        }}
                                        dangerouslySetInnerHTML={{ __html: customizedata?.footerDetails }}
                                      />
                                    </div>
                                    {customizedata?.footerUnsubscribeButton == "0" && (
                                      <button className="Polaris-Button Polaris-Button--variantPlain" style={{}}>
                                        {customizedata?.footerUnsubscribe}
                                      </button>
                                    )}
                                  </div>
                                </div>
                              </div>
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
        </div>
      </div>

      {toastErrorMsg}
      {toastSuccessMsg}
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
      onChange={(value) => handleChangeValue(key, value)}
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
