import React, { useCallback, useContext, useEffect, useState } from "react";
import {
  FullscreenBar,
  Box,
  InlineGrid,
  InlineStack,
  SkeletonBodyText,
  Text,
  Popover,
  ActionList,
  ButtonGroup,
  Button,
  Icon,
  SkeletonDisplayText,
  BlockStack,
  Divider,
  Modal,
  TextField,
  Toast,
  Link,
  ColorPicker,
  Label,
  Select,
} from "@shopify/polaris";
import { useLocation, useNavigate } from "react-router-dom";
import { useAppBridge } from "@shopify/app-bridge-react";
import { AppContext } from "../../components";
import {
  ChevronLeftMinor,
  DeleteMajor,
  DesktopMajor,
  DragHandleMinor,
  HideMinor,
  ListMajor,
  MobileMajor,
  PagePlusMajor,
  PlusMinor,
  SectionMajor,
  SettingsMajor,
  TextBlockMajor,
  TextMajor,
  TickSmallMinor,
  ViewMajor,
} from "@shopify/polaris-icons";
import { getSessionToken } from "@shopify/app-bridge-utils";
import axios from "axios";
import { DragDropContext, Draggable, Droppable } from "react-beautiful-dnd";
import tinycolor from "tinycolor2";
import { RichTextEditor } from "../../components/RichTextEditor";

function toSlug(str) {
  return str
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-") // Replace spaces with hyphens
    .replace(/[^a-z0-9-]/g, ""); // Remove special characters
}

export default function AdvanceCustomerPortal() {
  const navigate = useNavigate();
  const appBridge = useAppBridge();
  const location = useLocation();
  const templateId = location?.pathname?.split("/").pop();
  const { apiUrl, appUrl, selectedApp, setSelectedApp } = useContext(AppContext);

  const [loading, setLoading] = useState(true);
  const [btnLoading, setBtnLoading] = useState(false);
  const [toggleLoadData, setToggleLoadData] = useState(true);

  // Toast notifications
  const [errorToast, setErrorToast] = useState(false);
  const [successToast, setSuccessToast] = useState(false);
  const [toastMsg, setToastMsg] = useState("");

  const [isTemplateModalOpen, setIsTemplateModalOpen] = useState(false);
  const [templateName, setTemplateName] = useState("");
  const [templateNameError, setTemplateNameError] = useState("");

  const [templateData, setTemplateData] = useState(null);
  const [portalTemplates, setPortalTemplates] = useState([]);

  const [selectedSection, setSelectedSection] = useState(null);

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [templateToDelete, setTemplateToDelete] = useState(null);

  console.log("templateData", templateData);

  const [view, setView] = useState("Desktop");
  const [setting, setSetting] = useState("Section");
  const [popoverActive, setPopoverActive] = useState(false);

  const customizedataInitialList = {
    fontFamily: "SF Pro Text",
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
  const [popoverStateSection, setPopoverStateSection] = useState({});

  useEffect(() => {
    if (selectedApp !== "") {
      setSelectedApp("");
    }
  }, [selectedApp]);

  const fetchData = async () => {
    try {
      const sessionToken = await getSessionToken(appBridge);
      const response = await axios.get(`${apiUrl}get-portal-template/${templateId}`, {
        headers: { Authorization: `Bearer ${sessionToken}` },
      });

      const { portal_template, advanced_customer_portal, customer_portal } = response?.data;

      const customerPortalGeneralData = JSON.parse(customer_portal?.general_data || "{}");

      setTemplateData(portal_template || null);
      setCustomizeData(customerPortalGeneralData);
      await fetchPortalTemplates(sessionToken);
    } catch (error) {
      setErrorToast(true);
      setToastMsg(error?.response.data.message);
    }
  };

  const fetchPortalTemplates = async (sessionToken) => {
    try {
      const response = await axios.get(`${apiUrl}get-portal-templates`, {
        headers: { Authorization: `Bearer ${sessionToken || (await getSessionToken(appBridge))}` },
      });

      const { portal_templates, advanced_customer_portal } = response?.data;

      setPortalTemplates(portal_templates || []);
    } catch (error) {
      setBtnLoading(false);
      setErrorToast(true);
      setToastMsg(error?.response.data.message);
    } finally {
      setLoading(false);
      setToggleLoadData(false);
      setBtnLoading(false);
      setIsTemplateModalOpen(false);
      setTemplateName("");
      setIsDeleteModalOpen(false);
    }
  };

  useEffect(() => {
    if (toggleLoadData) fetchData();
  }, [toggleLoadData, templateId]);

  const toggleErrorMsgActive = useCallback(() => setErrorToast((errorToast) => !errorToast), []);
  const toggleSuccessMsgActive = useCallback(() => setSuccessToast((successToast) => !successToast), []);

  const toastErrorMsg = errorToast ? <Toast content={toastMsg} error onDismiss={toggleErrorMsgActive} /> : null;
  const toastSuccessMsg = successToast ? <Toast content={toastMsg} onDismiss={toggleSuccessMsgActive} /> : null;
  const togglePopoverActive = useCallback(() => setPopoverActive((popoverActive) => !popoverActive), []);

  const handleSetting = useCallback((key) => setSetting(key), []);
  const handleView = useCallback((key) => setView(key), []);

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
    const currentColor = tinycolor(`#${customizedata[field]}`).toHsv();
    setColorPicker({
      hue: currentColor.h,
      saturation: currentColor.s,
      brightness: currentColor.v,
      alpha: currentColor.a,
    });
    setPopoverState((prevState) => ({
      ...prevState,
      [field]: !prevState[field],
    }));
  };

  const togglePopoverActiveSection = (position) => {
    setPopoverStateSection((prev) => ({
      ...prev,
      [position]: !prev[position],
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

  const handleAddTemplate = async (btnLoading) => {
    if (templateName?.trim() === "") {
      setTemplateNameError("Template name can't be blank.");
      return;
    }

    setBtnLoading((prev) => ({ [btnLoading]: !prev[btnLoading] }));

    try {
      const sessionToken = await getSessionToken(appBridge);

      const generateSection = (name, index) => ({
        section_id: `${Date.now()}-${index}`,
        section_name: name,
        section_type: toSlug(name),
        is_custom_section: 1,
        is_hide_section: 0,
      });

      const defaultSections = ["Rich text"].map(generateSection);

      const payload = {
        template_name: templateName,
        template_type: "listing",
        is_custom_template: 1,
        is_hide_template: 0,
        data: defaultSections,
        default_sections: defaultSections,
      };

      const response = await axios.post(`${apiUrl}save-portal-template`, payload, {
        headers: { Authorization: `Bearer ${sessionToken}` },
      });

      const { status, portal_template, message } = response?.data;

      if (status === "success") {
        setSuccessToast(true);
        setToastMsg(message);
        navigate(`/advance-customer-portal/${portal_template?.id}`);
        setToggleLoadData(true);
      } else {
        setErrorToast(true);
        setToastMsg(message);
      }
    } catch (error) {
      setBtnLoading(false);
      setErrorToast(true);
      setToastMsg(error?.response?.data?.message || "An error occurred");
    }
  };

  const handleDeleteTemplate = async (btnLoading) => {
    setBtnLoading((prev) => ({ [btnLoading]: !prev[btnLoading] }));
    try {
      const sessionToken = await getSessionToken(appBridge);
      const response = await axios.delete(`${apiUrl}delete-portal-template/${templateToDelete.id}`, {
        headers: { Authorization: `Bearer ${sessionToken}` },
      });

      if (response.data?.status === "success") {
        setSuccessToast(true);
        setToastMsg(response.data.message);
        setTimeout(() => {
          navigate("/");
        }, 1000);
      } else {
        setErrorToast(true);
        setToastMsg(response.data.message);
      }
    } catch (error) {
      setErrorToast(true);
      setToastMsg(error?.response?.data?.message || "An error occurred");
    }
  };

  const handleOnDragEnd = async (result) => {
    if (!result.destination) return; // If dropped outside, do nothing

    const reorderedSections = [...JSON.parse(templateData?.data ?? "[]")];
    const [movedSection] = reorderedSections.splice(result.source.index, 1);
    reorderedSections.splice(result.destination.index, 0, movedSection);

    setTemplateData((prev) => ({
      ...prev,
      data: JSON.stringify(reorderedSections),
    }));

    await handleSave("DragSave");
  };

  const handleTemplateVisibility = () => {
    setTemplateData((prev) => ({
      ...prev,
      is_hide_template: prev.is_hide_template === 1 ? 0 : 1,
    }));
  };

  const handleSectionVisibility = (sectionId) => {
    setTemplateData((prev) => {
      const updatedSections = JSON.parse(prev.data ?? "[]").map((section) =>
        section.section_id === sectionId
          ? { ...section, is_hide_section: section.is_hide_section === 1 ? 0 : 1 }
          : section,
      );

      console.log("updatedSections", updatedSections);

      return {
        ...prev,
        data: JSON.stringify(updatedSections),
      };
    });
  };

  const handleAddSection = (sectionType, position) => {
    setPopoverStateSection((prev) => ({
      ...prev,
      [position]: false,
    }));

    const newSection = {
      section_id: `${Date.now()}`,
      section_name: sectionType,
      section_type: toSlug(sectionType),
      is_custom_section: 1,
      is_hide_section: 0,
      ...(sectionType === "Rich text" && { text: "" }),
    };

    setTemplateData((prev) => {
      const sections = JSON.parse(prev.data ?? "[]");
      const updatedSections = [...sections];

      if (position === "top") {
        updatedSections.unshift(newSection);
      } else if (position === "bottom") {
        updatedSections.push(newSection);
      } else {
        // Insert at a specific index
        updatedSections.splice(position, 0, newSection);
      }

      return { ...prev, data: JSON.stringify(updatedSections) };
    });
  };

  const handleDeleteSection = (sectionId) => {
    setTemplateData((prev) => {
      const sections = JSON.parse(prev.data ?? "[]");

      // Filter out only custom sections
      const updatedSections = sections.filter(
        (section) => !(section.section_id === sectionId && section.is_custom_section === 1),
      );

      return { ...prev, data: JSON.stringify(updatedSections) };
    });
  };

  const handleSave = async (buttonKey) => {
    setBtnLoading((prev) => ({ ...prev, [buttonKey]: true }));
    try {
      const sessionToken = await getSessionToken(appBridge);

      // Parse the data to ensure it's in the correct format for the API
      const payload = {
        template_name: templateData?.template_name,
        template_type: templateData?.template_type,
        is_custom_template: templateData?.is_custom_template,
        is_hide_template: templateData?.is_hide_template,
        data: JSON.parse(templateData?.data),
        default_sections: JSON.parse(templateData?.default_sections),
        general_data: customizedata,
      };

      const response = await axios.post(`${apiUrl}save-edit-portal-template/${templateId}`, payload, {
        headers: { Authorization: `Bearer ${sessionToken}` },
      });

      if (response.data?.status === "success") {
        setSuccessToast(true);
        setToastMsg("Template saved successfully");
      } else {
        setErrorToast(true);
        setToastMsg(response.data.message || "Failed to save template");
      }
    } catch (error) {
      setErrorToast(true);
      setToastMsg(error?.response?.data?.message || "An error occurred while saving template");
    } finally {
      setBtnLoading((prev) => ({ ...prev, [buttonKey]: false }));
    }
  };

  const previousOrderColumns = [
    { id: "ColumnOrder", label: "Order" },
    { id: "ColumnDate", label: "Date" },
    { id: "ColumnTotal", label: "Total" },
    { id: "ColumnPayment", label: "Payment" },
    { id: "ColumnFulfillment", label: "Fulfillment" },
    { id: "ColumnItem", label: "Items" },
  ];

  const orderDetailsHeaders = ["Product", "SKU", "Price", "Quantity", "Total"];

  const tableHeaders = ["Column 1", "Column 2", "Column 3", "Column 4", "Column 5", "Column 6"];

  const tableData = [
    {
      col1: "Data 1",
      col2: "Data 2",
      col3: "Data 3",
      col4: "Data 4",
      col5: "Data 5",
      col6: "Data 6",
    },
    {
      col1: "Data 1",
      col2: "Data 2",
      col3: "Data 3",
      col4: "Data 4",
      col5: "Data 5",
      col6: "Data 6",
    },
    {
      col1: "Data 1",
      col2: "Data 2",
      col3: "Data 3",
      col4: "Data 4",
      col5: "Data 5",
      col6: "Data 6",
    },
  ];

  const previousOrdersData = [
    { id: 1585, date: "Feb 19, 2025", total: "$100", items: 10 },
    { id: 1584, date: "Feb 18, 2025", total: "$1052", items: 14 },
    { id: 1583, date: "Feb 17, 2025", total: "$200", items: 5 },
  ];

  const orderDetailsData = [
    { id: 1, product: "Product 1", sku: "SKU-001", price: "$50", quantity: 2, total: "$100" },
    { id: 2, product: "Product 2", sku: "SKU-002", price: "$30", quantity: 3, total: "$90" },
    { id: 3, product: "Product 3", sku: "SKU-003", price: "$20", quantity: 5, total: "$100" },
  ];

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

  return (
    <>
      <Modal
        open={isTemplateModalOpen}
        onClose={() => setIsTemplateModalOpen(false)}
        title="Add New Template"
        primaryAction={{
          content: "Add",
          loading: btnLoading["AddTemplate"],
          onAction: () => handleAddTemplate("AddTemplate"),
        }}
        secondaryActions={[
          {
            content: "Cancel",
            onAction: () => setIsTemplateModalOpen(false),
          },
        ]}
      >
        <Box padding={"500"}>
          <TextField
            focused
            label="Template Name"
            value={templateName}
            onChange={(value) => {
              setTemplateNameError(false);
              setTemplateName(value);
            }}
            error={templateNameError}
          />
        </Box>
      </Modal>

      <Modal
        open={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Delete Template"
        primaryAction={{
          content: "Delete",
          destructive: true,
          loading: btnLoading["deleteTemplate"],
          onAction: () => handleDeleteTemplate("deleteTemplate"),
        }}
        secondaryActions={[
          {
            content: "Cancel",
            onAction: () => setIsDeleteModalOpen(false),
          },
        ]}
      >
        <Box padding={"500"}>
          <Text>Are you sure you want to delete this template?</Text>
        </Box>
      </Modal>

      {toastErrorMsg}
      {toastSuccessMsg}

      <div style={{ minHeight: "80vh" }}>
        <FullscreenBar onAction={() => navigate(`/`)}>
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
                  <InlineStack blockAlign="center" wrap={false} gap={"400"}></InlineStack>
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
                            {!portalTemplates?.length && !templateData?.template_name
                              ? "Add Template"
                              : templateData?.template_name}
                          </Text>
                        </Button>
                      }
                      autofocusTarget="first-node"
                      onClose={togglePopoverActive}
                    >
                      <ActionList
                        actionRole="menuitem"
                        sections={[
                          {
                            items: [
                              {
                                content: "Add Template",
                                icon: PagePlusMajor,
                                onAction: () => setIsTemplateModalOpen(true),
                              },
                            ],
                          },
                          {
                            title: "Templates",
                            items:
                              portalTemplates?.map((item) => ({
                                active: item?.id === templateData?.id,
                                content: item?.template_name,
                                suffix: item?.id === templateData?.id && <Icon source={TickSmallMinor} />,
                                onAction: () => {
                                  setLoading(true);
                                  setToggleLoadData(true);
                                  navigate(`/advance-customer-portal/${item?.id}`);
                                  setPopoverActive((popoverActive) => !popoverActive);
                                },
                              })) || [],
                          },
                        ]}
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
                    <Box>
                      <Button
                        variant="tertiary"
                        size="medium"
                        textAlign="center"
                        pressed={setting === "Section"}
                        onClick={() => handleSetting("Section")}
                      >
                        <Icon tone="base" source={SectionMajor} />
                      </Button>
                    </Box>
                    <Box>
                      <Button
                        variant="tertiary"
                        size="medium"
                        textAlign="center"
                        pressed={setting === "General setting"}
                        onClick={() => handleSetting("General setting")}
                      >
                        <Icon tone="base" source={SettingsMajor} />
                      </Button>
                    </Box>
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
                  {loading ? (
                    <Box padding={"300"} paddingInlineStart={"400"}>
                      <SkeletonDisplayText size="small" />
                    </Box>
                  ) : (
                    <Box padding={"400"}>
                      <InlineStack align="space-between" blockAlign="center">
                        <Text as="h1" variant="headingMd">
                          {!portalTemplates?.length && !templateData?.template_name
                            ? "Template name"
                            : templateData?.template_name}
                        </Text>
                        <div className="flex gap-2 items-center">
                          {templateData && templateData?.is_custom_template === 1 && (
                            <Button
                              variant="tertiary"
                              size="medium"
                              textAlign="center"
                              icon={DeleteMajor}
                              onClick={() => {
                                setTemplateToDelete(templateData);
                                setIsDeleteModalOpen(true);
                              }}
                            />
                          )}
                          {templateData && (
                            <Button
                              variant="tertiary"
                              size="medium"
                              textAlign="center"
                              icon={templateData?.is_hide_template === 1 ? HideMinor : ViewMajor}
                              onClick={handleTemplateVisibility}
                            />
                          )}
                        </div>
                      </InlineStack>
                    </Box>
                  )}
                  <Divider />
                  {loading ? (
                    <Box padding={"200"} paddingInlineStart={"400"}>
                      <SkeletonDisplayText size="small" />
                    </Box>
                  ) : (
                    <Box padding="150">
                      <Popover
                        fullWidth
                        active={popoverStateSection["top"]}
                        activator={
                          <Button
                            fullWidth
                            textAlign="left"
                            icon={PlusMinor}
                            variant="tertiary"
                            onClick={() => togglePopoverActiveSection("top")}
                          >
                            Add Section
                          </Button>
                        }
                        onClose={() => togglePopoverActiveSection("top")}
                      >
                        <ActionList
                          actionRole="menuitem"
                          items={[
                            {
                              content: "Rich text",
                              icon: TextBlockMajor,
                              onAction: () => handleAddSection("Rich text", "top"),
                            },
                          ]}
                        />
                      </Popover>
                    </Box>
                  )}
                  <Divider />
                  {loading ? (
                    <Box padding={"400"}>
                      <SkeletonBodyText lines={18} />
                    </Box>
                  ) : (
                    <>
                      <DragDropContext onDragEnd={handleOnDragEnd}>
                        <Droppable droppableId="template-data" key={"Sections"}>
                          {(provided) => (
                            <div {...provided.droppableProps} ref={provided.innerRef}>
                              {JSON.parse(templateData?.data ?? "[]")?.map((section, index) => {
                                return (
                                  <Draggable
                                    key={`${section?.section_id}-${index}`}
                                    draggableId={`${section?.section_id}-${index}`}
                                    index={index}
                                  >
                                    {(provided) => {
                                      return (
                                        <div ref={provided.innerRef} {...provided.draggableProps}>
                                          <InlineStack blockAlign="center" wrap={false} gap={"100"}>
                                            <div
                                              onClick={() => {
                                                if (section?.section_name === "Rich text") {
                                                  handleSetting(section?.section_name);
                                                  setSelectedSection(section);
                                                }
                                              }}
                                              className="!justify-between !px-4 !py-3 !pl-3 !rounded-none Polaris-Button Polaris-Button--pressable Polaris-Button--variantTertiary Polaris-Button--textAlignLeft Polaris-Button--fullWidth"
                                            >
                                              <div>
                                                <InlineStack blockAlign="center" wrap={false} gap={"100"}>
                                                  <Box {...provided.dragHandleProps}>
                                                    <Icon source={DragHandleMinor} />
                                                  </Box>
                                                  <Text as="h3" variant="bodyMd">
                                                    {section?.section_name}
                                                  </Text>
                                                </InlineStack>
                                              </div>
                                              <div className="flex gap-2 items-center">
                                                {section?.is_custom_section === 1 && (
                                                  <Button
                                                    variant="tertiary"
                                                    size="medium"
                                                    textAlign="center"
                                                    icon={DeleteMajor}
                                                    onClick={(e) => {
                                                      e.stopPropagation();
                                                      handleDeleteSection(section.section_id);
                                                    }}
                                                  />
                                                )}
                                                <Button
                                                  variant="tertiary"
                                                  size="medium"
                                                  textAlign="center"
                                                  icon={section?.is_hide_section === 1 ? HideMinor : ViewMajor}
                                                  onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleSectionVisibility(section.section_id);
                                                  }}
                                                />
                                              </div>
                                            </div>
                                          </InlineStack>
                                          <Divider />
                                        </div>
                                      );
                                    }}
                                  </Draggable>
                                );
                              })}
                              {provided.placeholder}
                            </div>
                          )}
                        </Droppable>
                      </DragDropContext>
                    </>
                  )}
                  {loading ? (
                    <Box padding={"200"} paddingInlineStart={"400"}>
                      <SkeletonDisplayText size="small" />
                    </Box>
                  ) : (
                    JSON.parse(templateData?.data ?? "[]")?.length > 0 && (
                      <Box padding="150">
                        <Popover
                          fullWidth
                          active={popoverStateSection["bottom"]}
                          activator={
                            <Button
                              fullWidth
                              textAlign="left"
                              icon={PlusMinor}
                              variant="tertiary"
                              onClick={() => togglePopoverActiveSection("bottom")}
                            >
                              Add Section
                            </Button>
                          }
                          onClose={() => togglePopoverActiveSection("bottom")}
                        >
                          <ActionList
                            actionRole="menuitem"
                            items={[
                              {
                                content: "Rich text",
                                icon: TextBlockMajor,
                                onAction: () => handleAddSection("Rich text", "bottom"),
                              },
                            ]}
                          />
                        </Popover>
                      </Box>
                    )
                  )}
                </BlockStack>
              ) : setting == "General setting" ? (
                <div className="h-full">
                  <Box padding={"400"}>
                    <Text as="h1" variant="headingMd">
                      General setting
                    </Text>
                  </Box>
                  <Divider />
                  <Box padding={"400"}>
                    <BlockStack gap={"200"}>
                      <Text as="h2" variant="headingMd">
                        Font
                      </Text>
                      <Select
                        label="Font Family"
                        value={customizedata?.fontFamily}
                        onChange={(value) => {
                          setCustomizeData((prevState) => ({
                            ...prevState,
                            fontFamily : value,
                          }));
                        }}
                        options={[
                          { label: "Inherit", value: "inherit" },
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
                    </BlockStack>
                  </Box>
                  <Divider />
                  <Box padding={"400"}>
                    <BlockStack gap={"200"}>
                      <Text as="h2" variant="headingMd">
                        General
                      </Text>
                      {fieldsConfig.map((field) => (
                        <ColorField
                          field={field}
                          value={customizedata[field.key]}
                          handleChangeValue={(key, value) => handleChangeValue(key, value)}
                          popoverActive={popoverState[field.key]}
                          togglePopover={togglePopover(field.key)}
                          colorPickerFunc={colorPickerFunc}
                          colorPicker={colorPicker}
                        />
                      ))}
                    </BlockStack>
                  </Box>
                  <Divider />
                  <Box padding={"400"}>
                    <BlockStack gap={"200"}>
                      <Text as="h2" variant="headingMd">
                        Sidebar
                      </Text>
                      {fieldsConfigSidebar.map((field) => (
                        <ColorField
                          field={field}
                          value={customizedata[field.key]}
                          handleChangeValue={(key, value) => handleChangeValue(key, value)}
                          popoverActive={popoverState[field.key]}
                          togglePopover={togglePopover(field.key)}
                          colorPickerFunc={colorPickerFunc}
                          colorPicker={colorPicker}
                        />
                      ))}
                    </BlockStack>
                  </Box>
                  <Divider />
                  <Box padding={"400"}>
                    <BlockStack gap={"200"}>
                      <Text as="h2" variant="headingMd">
                        Subscription labels
                      </Text>
                      {fieldsConfigSubscriptionLabel.map((field) => (
                        <ColorField
                          field={field}
                          value={customizedata[field.key]}
                          handleChangeValue={(key, value) => handleChangeValue(key, value)}
                          popoverActive={popoverState[field.key]}
                          togglePopover={togglePopover(field.key)}
                          colorPickerFunc={colorPickerFunc}
                          colorPicker={colorPicker}
                        />
                      ))}
                    </BlockStack>
                  </Box>
                  <Divider />
                  <Box padding={"400"}>
                    <BlockStack gap={"200"}>
                      <Text as="h2" variant="headingMd">
                        Order labels
                      </Text>
                      {fieldsConfigOrderLabels.map((field) => (
                        <ColorField
                          field={field}
                          value={customizedata[field.key]}
                          handleChangeValue={(key, value) => handleChangeValue(key, value)}
                          popoverActive={popoverState[field.key]}
                          togglePopover={togglePopover(field.key)}
                          colorPickerFunc={colorPickerFunc}
                          colorPicker={colorPicker}
                        />
                      ))}
                    </BlockStack>
                  </Box>
                  <div
                    className="flex flex-col gap-4 p-4 pb-16 overflow-y-auto scroll_custom"
                    style={{ maxHeight: "calc(-116px + 100vh)" }}
                  ></div>
                </div>
              ) : setting == "Rich text" ? (
                <div className="h-full">
                  <Box padding={"400"}>
                    <InlineStack blockAlign="center" align="start" gap={"300"}>
                      <Button
                        onClick={() => {
                          setSetting("Section");
                          setSelectedSection(null);
                        }}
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
                    <RichTextEditor
                      label="Text"
                      placeholder="Enter text..."
                      onChange={(value) => {
                        setTemplateData((prev) => {
                          const sections = JSON.parse(prev.data ?? "[]");
                          const updatedSections = sections.map((sec) =>
                            sec.section_id === selectedSection?.section_id ? { ...sec, text: value } : sec,
                          );
                          // Find the updated section to sync selectedSection
                          const updatedSection = updatedSections.find(
                            (sec) => sec.section_id === selectedSection?.section_id,
                          );
                          setSelectedSection(updatedSection); // Sync selectedSection
                          return { ...prev, data: JSON.stringify(updatedSections) };
                        });
                      }}
                      value={selectedSection?.text || ""}
                      modules={{
                        toolbar: [
                          [{ header: [1, 2, 3, 4, false] }],
                          ["bold", "italic", "underline", "blockquote"],
                          [{ list: "ordered" }, { list: "bullet" }, { indent: "-1" }, { indent: "+1" }],
                          [{ align: [] }],
                          ["link"],
                        ],
                      }}
                    />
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
              <div className="flex items-stretch justify-center !p-4">
                <div
                  className="w-full overflow-hidden"
                  style={{
                    maxWidth: view === "Desktop" ? "100%" : "360px",
                  }}
                >
                  <div className="h-full py-4">
                    <div className="h-full shadow-border scroll_custom">
                      {loading ? (
                        <Box padding={"400"}>
                          <BlockStack gap={"400"}>
                            <SkeletonBodyText lines={24} />
                          </BlockStack>
                        </Box>
                      ) : (
                        <BlockStack gap={"400"}>
                          {JSON.parse(templateData?.data ?? "[]")?.map((section, index) => {
                            return (
                              <React.Fragment key={index}>
                                {section?.section_type === "title" && section?.is_hide_section === 0 ? (
                                  <Box
                                    padding={"400"}
                                    borderStyle="dashed"
                                    borderWidth="025"
                                    borderColor="input-border"
                                  >
                                    <Text as="span" variant="headingLg">
                                      Title
                                      {/* {templateData?.template_type === "orders-listing-page"
                                        ? "Orders"
                                        : templateData?.template_type === "subscription-listing-page"
                                        ? "Subscription"
                                        : ""} */}
                                    </Text>
                                  </Box>
                                ) : section?.section_type === "tabs" && section?.is_hide_section === 0 ? (
                                  <Box
                                    padding={"400"}
                                    borderStyle="dashed"
                                    borderWidth="025"
                                    borderColor="input-border"
                                  >
                                    <nav className="mb-px flex gap-3" aria-label="Tabs">
                                      <span className="whitespace-nowrap border-b-2 px-[4px] pt-0 py-[12px] text-[14px] font-medium cursor-pointer border-black text-black">
                                        Tab 1
                                      </span>
                                      <span className="whitespace-nowrap px-[4px] pt-0 py-[12px] text-[14px] font-medium cursor-pointer !border-b-2 text-gray-500 border-gray-300 hover:border-gray-300 hover:text-gray-700">
                                        Tab 2
                                      </span>
                                    </nav>
                                    {/* {templateData?.template_type === "orders-listing-page" ? (
                                      <nav className="mb-px flex gap-3" aria-label="Tabs">
                                        <span className="whitespace-nowrap border-b-2 px-[4px] pt-0 py-[12px] text-[14px] font-medium cursor-pointer border-black text-black">
                                          Previous Orders
                                        </span>
                                        <span className="whitespace-nowrap px-[4px] pt-0 py-[12px] text-[14px] font-medium cursor-pointer !border-b-2 text-gray-500 border-gray-300 hover:border-gray-300 hover:text-gray-700">
                                          Upcoming Orders
                                        </span>
                                      </nav>
                                    ) : templateData?.template_type === "subscription-listing-page" ? (
                                      <nav className="mb-px flex gap-3" aria-label="Tabs">
                                        <span className="whitespace-nowrap border-b-2 px-[4px] pt-0 py-[12px] text-[14px] font-medium cursor-pointer border-black text-black">
                                          Active
                                        </span>
                                        <span className="whitespace-nowrap  px-[4px] pt-0 py-[12px] text-[14px] font-medium cursor-pointer !border-b-2 text-gray-500 border-gray-300 hover:border-gray-300 hover:text-gray-700">
                                          Inactive
                                        </span>
                                      </nav>
                                    ) : (
                                      ""
                                    )} */}
                                  </Box>
                                ) : section?.section_type === "table" && section?.is_hide_section === 0 ? (
                                  <Box
                                    padding={"400"}
                                    paddingBlockEnd={section?.section_type === "table" ? "100" : "400"}
                                    borderStyle="dashed"
                                    borderWidth="025"
                                    borderColor="input-border"
                                  >
                                    <table
                                      role="table"
                                      className="!w-full !text-[14px] !text-left rtl:!text-right !text-gray-500 "
                                    >
                                      <thead
                                        role="rowgroup"
                                        className="!text-[12px] !text-gray-700 !uppercase !rounded-t-[6px] !border-b border-gray-300"
                                      >
                                        <tr role="row">
                                          {tableHeaders.map((header, index) => (
                                            <th
                                              key={index}
                                              scope="col"
                                              role="columnheader"
                                              className="py-[12px] pt-0 !font-bold !leading-[16px]"
                                            >
                                              {header}
                                            </th>
                                          ))}
                                          {/* {templateData?.template_type === "order-details-page"
                                            ? orderDetailsHeaders.map((header, index) => (
                                                <th
                                                  key={index}
                                                  scope="col"
                                                  role="columnheader"
                                                  className="py-[12px] pt-0 !font-bold !leading-[16px]"
                                                >
                                                  {header}
                                                </th>
                                              ))
                                            : templateData?.template_type === "orders-listing-page"
                                            ? previousOrderColumns.map((column) => (
                                                <th
                                                  key={column.id}
                                                  id={column.id}
                                                  scope="col"
                                                  role="columnheader"
                                                  className="py-[12px] pt-0 !font-bold !leading-[16px]"
                                                >
                                                  {column.label}
                                                </th>
                                              ))
                                            : templateData?.template_type === "subscription-listing-page"
                                            ? previousOrderColumns.map((column) => (
                                                <th
                                                  key={column.id}
                                                  id={column.id}
                                                  scope="col"
                                                  role="columnheader"
                                                  className="py-[12px] pt-0 !font-bold !leading-[16px]"
                                                >
                                                  {column.label}
                                                </th>
                                              ))
                                            :""} */}
                                        </tr>
                                      </thead>
                                      <tbody role="rowgroup" className="!divide-y !divide-gray-300">
                                        {tableData?.map((order) => (
                                          <tr key={order.id} role="row" className="!text-[12px] hover:!bg-gray-50">
                                            <td role="cell" className="!py-[12px] !align-middle">
                                              {order.col1}
                                            </td>
                                            <td role="cell" className="!py-[12px] !align-middle">
                                              {order.col2}
                                            </td>
                                            <td role="cell" className="!py-[12px] !align-middle">
                                              {order.col3}
                                            </td>
                                            <td role="cell" className="!py-[12px] !align-middle">
                                              {order.col4}
                                            </td>
                                            <td role="cell" className="!py-[12px] !align-middle">
                                              {order.col5}
                                            </td>
                                            <td role="cell" className="!py-[12px] !align-middle">
                                              {order.col6}
                                            </td>
                                          </tr>
                                        ))}
                                        {/* {templateData?.template_type === "order-details-page"
                                          ? orderDetailsData.map((order) => (
                                              <tr key={order.id} role="row" className="!text-[12px] hover:!bg-gray-50">
                                                <td role="cell" className="!py-[12px] !align-middle">
                                                  {order.product}
                                                </td>
                                                <td role="cell" className="!py-[12px] !align-middle">
                                                  {order.sku}
                                                </td>
                                                <td role="cell" className="!py-[12px] !align-middle">
                                                  {order.price}
                                                </td>
                                                <td role="cell" className="!py-[12px] !align-middle">
                                                  {order.quantity}
                                                </td>
                                                <td role="cell" className="!py-[12px] !align-middle">
                                                  {order.total}
                                                </td>
                                              </tr>
                                            ))
                                          : previousOrdersData.map((order) => (
                                              <tr key={order.id} role="row" className="!text-[12px] hover:!bg-gray-50">
                                                <th
                                                  role="cell"
                                                  data-label="Order number"
                                                  className="!py-[12px] !font-bold !text-black !whitespace-nowrap !rounded-bl-[6px] !align-middle"
                                                >
                                                  <div className="cursor-pointer hover:underline">#{order.id}</div>
                                                </th>
                                                <td role="cell" data-label="Date" className="!py-[12px] !align-middle">
                                                  {order.date}
                                                </td>
                                                <td role="cell" data-label="Total" className="!py-[12px] !align-middle">
                                                  {order.total}
                                                </td>
                                                <td
                                                  role="cell"
                                                  data-label="Payment status"
                                                  className="!py-[12px] !align-middle"
                                                >
                                                  <span className="!inline-flex !items-center uppercase !rounded-[6px] !px-[8px] !py-[4px] !text-[12px] !font-medium !leading-[16px]">
                                                    PAID
                                                  </span>
                                                </td>
                                                <td
                                                  role="cell"
                                                  data-label="Fulfillment status"
                                                  className="!py-[12px] !align-middle"
                                                >
                                                  <span className="!inline-flex !items-center uppercase !rounded-[6px] !px-[8px] !py-[4px] !text-[12px] !font-medium !leading-[16px]">
                                                    UNFULFILLED
                                                  </span>
                                                </td>
                                                <td role="cell" data-label="Items" className="!py-[12px] !align-middle">
                                                  {order.items}
                                                </td>
                                              </tr>
                                            ))} */}
                                      </tbody>
                                    </table>
                                  </Box>
                                ) : section?.section_type === "back-button" && section?.is_hide_section === 0 ? (
                                  <Box
                                    padding={"400"}
                                    borderStyle="dashed"
                                    borderWidth="025"
                                    borderColor="input-border"
                                  >
                                    <button
                                      id="back-button"
                                      className="!min-h-fit flex !m-0 !p-0 !items-center !gap-2 !text-gray-600 hover:!text-gray-800"
                                    >
                                      <svg className="!w-5 !h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path
                                          strokeLinecap="round"
                                          strokeLinejoin="round"
                                          strokeWidth="2"
                                          d="M10 19l-7-7m0 0l7-7m-7 7h18"
                                        />
                                      </svg>
                                      Back
                                    </button>
                                  </Box>
                                ) : section?.section_type === "order-overview" && section?.is_hide_section === 0 ? (
                                  <Box
                                    padding={"400"}
                                    borderStyle="dashed"
                                    borderWidth="025"
                                    borderColor="input-border"
                                  >
                                    <header className="!flex !flex-col !gap-[8px]">
                                      <div className="!flex !justify-left !items-center !gap-[12px]">
                                        <Text as="h2" variant="headingXl">
                                          #1234
                                        </Text>
                                        <div className="!flex !items-center !gap-[8px]">
                                          <span className="!inline-flex !items-center !rounded-[6px] !px-[8px] !py-[4px] !text-[12px] !font-medium !leading-[16px] !bg-green-100 !text-green-700">
                                            PAID
                                          </span>
                                          <span className="!inline-flex !items-center !rounded-[6px] !px-[8px] !py-[4px] !text-[12px] !font-medium !leading-[16px] !bg-yellow-100 !text-yellow-800">
                                            UNFULFILLED
                                          </span>
                                        </div>
                                      </div>
                                      <Text as="span" variant="bodyMd" tone="subdued">
                                        Placed on yesterday
                                      </Text>
                                    </header>
                                  </Box>
                                ) : section?.section_type === "billing-and-shipping-address" &&
                                  section?.is_hide_section === 0 ? (
                                  <Box
                                    padding={"400"}
                                    borderStyle="dashed"
                                    borderWidth="025"
                                    borderColor="input-border"
                                  >
                                    <div
                                      className={`!flex !gap-[12px] ${view === "Desktop" ? "flex-row" : "flex-col"}`}
                                    >
                                      <div
                                        className={`p-[16px] !rounded-[6px] !border !border-solid border-gray-300 ${
                                          view === "Desktop" ? "w-[50%]" : "w-full"
                                        }`}
                                      >
                                        <div className="!flex flex-col !gap-[8px]">
                                          <h3 className="!text-[13px] !font-bold">Billing address</h3>
                                          <p className="!text-[13px] !m-0">
                                            <strong>Payment status:</strong> Paid
                                          </p>
                                          <span className="!text-[13px]">
                                            Full Name
                                            <br />
                                            Address
                                            <br />
                                            City, State, Zip
                                            <br />
                                            Country
                                          </span>
                                        </div>
                                      </div>
                                      <div
                                        className={`p-[16px] !rounded-[6px] !border !border-solid border-gray-300 ${
                                          view === "Desktop" ? "w-[50%]" : "w-full"
                                        }`}
                                      >
                                        <div className="!flex flex-col !gap-[8px]">
                                          <h3 className="!text-[13px] !font-bold">Shipping address</h3>
                                          <p className="!text-[13px] !m-0">
                                            <strong>Fulfillment status:</strong> Unfulfilled
                                          </p>
                                          <span className="!text-[13px]">
                                            Full Name
                                            <br />
                                            Address
                                            <br />
                                            City, State, Zip
                                            <br />
                                            Country
                                          </span>
                                        </div>
                                      </div>
                                    </div>
                                  </Box>
                                ) : section?.section_type === "subscription-overview" &&
                                  section?.is_hide_section === 0 ? (
                                  <Box
                                    padding={"400"}
                                    borderStyle="dashed"
                                    borderWidth="025"
                                    borderColor="input-border"
                                  >
                                    <header className="!flex !flex-col !gap-[8px]">
                                      <div className="!flex !justify-left !items-center !gap-[12px]">
                                        <Text as="h2" variant="headingXl">
                                          #1234567890
                                        </Text>
                                        <div className="!flex !items-center !gap-[8px]">
                                          <span className="!inline-flex !items-center !rounded-[6px] !px-[8px] !py-[4px] !text-[12px] !font-medium !leading-[16px] !bg-green-100 !text-green-700">
                                            Active
                                          </span>
                                        </div>
                                      </div>
                                      <Text as="span" variant="bodyMd" tone="subdued">
                                        Next billing: Deliver every 1 week
                                      </Text>
                                    </header>
                                  </Box>
                                ) : section?.section_type === "shipping-and-payment" &&
                                  section?.is_hide_section === 0 ? (
                                  <Box
                                    padding={"400"}
                                    borderStyle="dashed"
                                    borderWidth="025"
                                    borderColor="input-border"
                                  >
                                    <div
                                      className={`!flex !gap-[12px] ${view === "Desktop" ? "flex-row" : "flex-col"}`}
                                    >
                                      <div
                                        className={`p-[16px] !rounded-[6px] !border !border-solid border-gray-300 ${
                                          view === "Desktop" ? "w-[50%]" : "w-full"
                                        }`}
                                      >
                                        <div className="!flex flex-col !gap-[8px] h-full">
                                          <h3 className="!text-[13px] !font-bold">Shipping Details</h3>
                                          <span className="!text-[13px] flex-1">
                                            Full name
                                            <br />
                                            Address
                                            <br />
                                            City, State, Zip
                                            <br />
                                            Country
                                          </span>
                                          <div className="flex items-end flex-1 gap-[12px]">
                                            <button
                                              type="button"
                                              className="mt-[12px] inline-flex w-full justify-center rounded-[6px] bg-white px-[12px] py-[8px] text-[14px] font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50 sm:mt-0 sm:w-auto"
                                            >
                                              Move address
                                            </button>
                                            <button
                                              type="button"
                                              className="mt-[12px] inline-flex w-full justify-center rounded-[6px] bg-white px-[12px] py-[8px] text-[14px] font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50 sm:mt-0 sm:w-auto"
                                            >
                                              Edit address
                                            </button>
                                          </div>
                                        </div>
                                      </div>
                                      <div
                                        className={`p-[16px] !rounded-[6px] !border !border-solid border-gray-300 ${
                                          view === "Desktop" ? "w-[50%]" : "w-full"
                                        }`}
                                      >
                                        <div className="!flex flex-col !gap-[8px] h-full">
                                          <h3 className="!text-[13px] !font-bold">Payment Method</h3>
                                          <span className="!text-[13px] flex-1">
                                            Payment method
                                            <br />
                                            Card number
                                            <br />
                                            Expiry date
                                          </span>
                                          <div className="flex items-end flex-1 gap-[12px]">
                                            <button
                                              type="button"
                                              className="mt-[12px] inline-flex w-full justify-center rounded-[6px] bg-white px-[12px] py-[8px] text-[14px] font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50 sm:mt-0 sm:w-auto"
                                            >
                                              Update payment method
                                            </button>
                                          </div>
                                        </div>
                                      </div>
                                    </div>
                                  </Box>
                                ) : section?.section_type === "upsell" && section?.is_hide_section === 0 ? (
                                  <Box
                                    padding={"400"}
                                    borderStyle="dashed"
                                    borderWidth="025"
                                    borderColor="input-border"
                                  >
                                    <div className="flex flex-col gap-[16px] bg-transparent !border !border-solid border-gray-300 p-[16px] rounded-[6px]">
                                      <Text as="span" variant="bodyMd">
                                        Goes well with your next order....
                                      </Text>
                                      <div
                                        class={`grid gap-[16px] ${view === "Desktop" ? "grid-cols-4" : "grid-cols-2"}`}
                                      >
                                        <div className="w-full bg-white !border !border-solid rounded-[12px] p-[24px] flex items-center justify-center border-gray-300">
                                          <Text as="span" variant="bodyLg">
                                            Product 1
                                          </Text>
                                        </div>
                                        <div className="w-full bg-white !border !border-solid rounded-[12px] p-[24px] flex items-center justify-center border-gray-300">
                                          <Text as="span" variant="bodyLg">
                                            Product 2
                                          </Text>
                                        </div>
                                      </div>
                                      <Link monochrome>See more products</Link>
                                    </div>
                                  </Box>
                                ) : section?.section_type === "rich-text" && section?.is_hide_section === 0 ? (
                                  <Box
                                    padding={"400"}
                                    borderStyle="dashed"
                                    borderWidth="025"
                                    borderColor="input-border"
                                  >
                                    <div class="ql-snow">
                                      <div
                                        className="ql-editor"
                                        dangerouslySetInnerHTML={{ __html: section.text || "<p>No content yet</p>" }}
                                      />
                                    </div>
                                  </Box>
                                ) : (
                                  ""
                                )}
                              </React.Fragment>
                            );
                          })}
                        </BlockStack>
                      )}
                    </div>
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
