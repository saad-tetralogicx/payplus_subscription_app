import { useAppBridge } from "@shopify/app-bridge-react";
import {
  Badge,
  BlockStack,
  Box,
  Button,
  Card,
  Checkbox,
  Divider,
  FormLayout,
  Icon,
  InlineStack,
  Layout,
  Modal,
  Page,
  Select,
  SkeletonBodyText,
  SkeletonDisplayText,
  SkeletonPage,
  SkeletonThumbnail,
  Text,
  TextField,
  Toast,
} from "@shopify/polaris";
import { DeleteMajor, DragHandleMinor, PlusMinor } from "@shopify/polaris-icons";
import React, { useCallback, useContext, useEffect, useMemo, useState } from "react";
import { DragDropContext, Draggable, Droppable } from "react-beautiful-dnd";
import { useNavigate } from "react-router-dom";
import { getSessionToken } from "@shopify/app-bridge-utils";
import axios from "axios";
import { AppContext } from "../../../components";
import BreadCrumbs from "../../../components/BreadCrumbs";
import { Knob } from "../../../components/Knob";

const initialFormState = {
  reason: "",
  offer: "No offer",
  suggestedFrequency: "Closest Frequencies",
  cooldownPeriod: "",
  discount: "5",
  orders: "1",
  feedbackRequest: true,
};

function LoadingSkeleton() {
  return (
    <SkeletonPage primaryAction>
      <Layout>
        <Layout.Section>
          <BlockStack gap={"200"}>
            <Card>
              <SkeletonBodyText lines={4} />
            </Card>
            <Card padding={"0"}>
              <Box padding={"400"}>
                <SkeletonBodyText lines={4} />
              </Box>
              <Divider />
              <Box padding={"400"}>
                <BlockStack gap={"200"}>
                  <InlineStack gap={"300"} wrap={false} align="start" blockAlign="start">
                    <Box paddingBlockStart={"400"}>
                      <SkeletonThumbnail size="extraSmall" />
                    </Box>
                    <div className="flex-grow flex-shrink basis-0 cursor-pointer rounded-lg transition-all duration-200">
                      <Box
                        padding={"400"}
                        borderWidth="025"
                        borderColor="border"
                        borderRadius="200"
                        borderStyle="solid"
                      >
                        <InlineStack gap={"300"} wrap={false} align="start" blockAlign="start">
                          <div className="flex-grow flex-shrink basis-0">
                            <SkeletonBodyText lines={5} />
                          </div>
                          <SkeletonThumbnail size="extraSmall" />
                        </InlineStack>
                      </Box>
                    </div>
                  </InlineStack>
                  <InlineStack gap={"300"} wrap={false} align="start" blockAlign="start">
                    <Box paddingBlockStart={"400"}>
                      <SkeletonThumbnail size="extraSmall" />
                    </Box>
                    <div className="flex-grow flex-shrink basis-0 cursor-pointer rounded-lg transition-all duration-200">
                      <Box
                        padding={"400"}
                        borderWidth="025"
                        borderColor="border"
                        borderRadius="200"
                        borderStyle="solid"
                      >
                        <InlineStack gap={"300"} wrap={false} align="start" blockAlign="start">
                          <div className="flex-grow flex-shrink basis-0">
                            <SkeletonBodyText lines={5} />
                          </div>
                          <SkeletonThumbnail size="extraSmall" />
                        </InlineStack>
                      </Box>
                    </div>
                  </InlineStack>
                  <InlineStack gap={"300"} wrap={false} align="start" blockAlign="start">
                    <Box paddingBlockStart={"400"}>
                      <SkeletonThumbnail size="extraSmall" />
                    </Box>
                    <div className="flex-grow flex-shrink basis-0 cursor-pointer rounded-lg transition-all duration-200">
                      <Box
                        padding={"400"}
                        borderWidth="025"
                        borderColor="border"
                        borderRadius="200"
                        borderStyle="solid"
                      >
                        <InlineStack gap={"300"} wrap={false} align="start" blockAlign="start">
                          <div className="flex-grow flex-shrink basis-0">
                            <SkeletonBodyText lines={5} />
                          </div>
                          <SkeletonThumbnail size="extraSmall" />
                        </InlineStack>
                      </Box>
                    </div>
                  </InlineStack>
                </BlockStack>
              </Box>
              <Divider />
              <Box padding={"400"}>
                <SkeletonDisplayText />
              </Box>
            </Card>
          </BlockStack>
        </Layout.Section>
      </Layout>
    </SkeletonPage>
  );
}

export default function CancellationFlow() {
  const navigate = useNavigate();
  const appBridge = useAppBridge();
  const { apiUrl, selectedApp, setSelectedApp } = useContext(AppContext);

  // State declarations
  const [btnLoading, setBtnLoading] = useState({});
  const [toasts, setToasts] = useState({ error: false, success: false, msg: "" });
  const [toggleLoadData, setToggleLoadData] = useState(true);
  const [loading, setLoading] = useState(true);
  const [reasons, setReasons] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingReasonId, setEditingReasonId] = useState(null);
  const [formData, setFormData] = useState(initialFormState);
  const [formErrors, setFormErrors] = useState({});
  const [skipNextOrder, setSkipNextOrder] = useState(true);
  const [askCancellationReason, setAskCancellationReason] = useState(true);

  // Constants
  const frequencyOptions = [
    { label: "Closest Frequencies", value: "Closest Frequencies" },
    { label: "Decreased Frequencies", value: "Decreased Frequencies" },
    { label: "Increased Frequencies", value: "Increased Frequencies" },
  ];

  const offerOptions = [
    { label: "No offer", value: "No offer" },
    { label: "Discount", value: "Discount" },
    { label: "Swap product", value: "Swap product" },
    { label: "Update frequency", value: "Update frequency" },
    { label: "Reschedule order", value: "Reschedule order" },
  ];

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
      const response = await axios.get(`${apiUrl}cancellation-flow`, {
        headers: { Authorization: `Bearer ${sessionToken}` },
      });
      const { cancellation_flow } = response?.data;
      const data = JSON.parse(cancellation_flow?.data);
      setSkipNextOrder(data?.skipNextOrder);
      setAskCancellationReason(data?.askCancellationReason);
      setReasons(data?.reasons || []);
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

  // Form validation
  const validateForm = () => {
    const errors = {};
    if (!formData.reason) errors.reason = "Reason is required";
    if (formData.offer === "Discount") {
      if (!formData.discount) errors.discount = "Discount is required.";
      else if (parseFloat(formData.discount) > 100) errors.discount = "Discount cannot be greater than 100%";
      if (!formData.orders) errors.orders = "Orders is required.";
      if (!formData.cooldownPeriod) {
        errors.cooldownPeriod = "Cooldown period is required.";
      }
    }

    setFormErrors(errors);
    return !Object.keys(errors).length;
  };

  // Handle input changes
  const handleInputChange = (value, name) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
    setFormErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  // Modal management
  const handleModalOpen = useCallback((reason = null) => {
    setFormData(reason ? reason : initialFormState);
    setEditingReasonId(reason?.id || null);
    setFormErrors({});
    setIsModalOpen(true);
  }, []);

  const handleModalClose = useCallback(() => {
    setIsModalOpen(false);
    setEditingReasonId(null);
    setFormData(initialFormState);
    setFormErrors({});
  }, []);

  // Saving data
  const handleSaveModal = useCallback(() => {
    if (!validateForm()) return;
    const updatedReasons = editingReasonId
      ? reasons?.map((reason) => (reason.id === editingReasonId ? { ...formData, id: editingReasonId } : reason))
      : [...reasons, { ...formData, id: reasons?.length + 1 }];
    setReasons(updatedReasons);
    handleModalClose();
  }, [reasons, formData, editingReasonId, handleModalClose]);

  // Delete a reason
  const handleDelete = useCallback((id, e) => {
    e.stopPropagation();
    setReasons((prevReasons) => prevReasons.filter((reason) => Number(reason.id) !== Number(id)));
  }, []);

  // Drag and drop handling
  const handleOnDragEnd = ({ source, destination }) => {
    if (!destination) return;
    const reorderedItems = Array.from(reasons);
    const [reorderedItem] = reorderedItems.splice(source.index, 1);
    reorderedItems.splice(destination.index, 0, reorderedItem);
    setReasons(reorderedItems);
  };

  const handleSave = async (key) => {
    setBtnLoading((prev) => ({ ...prev, [key]: true }));
    try {
      const sessionToken = await getSessionToken(appBridge);
      await axios.post(
        `${apiUrl}save-cancellation-flow`,
        {
          data: {
            askCancellationReason: askCancellationReason,
            reasons: reasons,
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

  const isSaveDisabled = useMemo(
    () =>
      !formData.reason ||
      (formData.offer === "Discount" &&
        (!formData.discount || !formData.orders || parseFloat(formData.discount) > 100)),
    [formData],
  );

  const pages = [
    { name: "Subscription", href: "/", current: false },
    { name: "Settings", href: "/subscription/settings", current: false },
    { name: "Cancellation Flow", href: "#", current: false },
  ];

  return (
    <>
       {/*<BreadCrumbs pages={pages} />*/}
      {toasts.error && <Toast content={toasts.msg} error onDismiss={() => toggleToast("error")} />}
      {toasts.success && <Toast content={toasts.msg} onDismiss={() => toggleToast("success")} />}

      <Modal
        open={isModalOpen}
        onClose={handleModalClose}
        title={editingReasonId ? "Edit cancellation reason " : "Add cancellation reason "} /*& offer*/
        primaryAction={{
          content: "Save",
          disabled: isSaveDisabled,
          onAction: handleSaveModal,
        }}
        secondaryActions={[
          {
            content: "Cancel",
            onAction: handleModalClose,
          },
        ]}
      >
        <Box padding={"400"}>
          <BlockStack gap={"400"}>
            <TextField
              label="Reason"
              placeholder="Enter reason"
              value={formData.reason}
              onChange={(value) => handleInputChange(value, "reason")}
              autoComplete="off"
              error={formErrors.reason}
            />
            {/* <Select
              label="Offer"
              options={offerOptions}
              value={formData.offer}
              onChange={(value) => handleInputChange(value, "offer")}
            />
            {formData.offer === "Update frequency" && (
              <Select
                label="Suggested frequencies"
                options={frequencyOptions}
                value={formData.suggestedFrequency}
                onChange={(value) => handleInputChange(value, "suggestedFrequency")}
                helpText="Select which frequencies to suggest as alternatives. Two options will be shown to customers."
              />
            )}
            {formData.offer === "Discount" && (
              <>
                <FormLayout>
                  <FormLayout.Group condensed>
                    <TextField
                      label="Discount"
                      labelHidden
                      value={formData.discount}
                      suffix="%"
                      onChange={(value) => handleInputChange(value, "discount")}
                      autoComplete="off"
                      placeholder="Discount Value"
                      connectedRight={<Text>off next</Text>}
                      error={formErrors.discount}
                    />

                    <TextField
                      label="Orders"
                      labelHidden
                      value={formData.orders}
                      onChange={(value) => handleInputChange(value, "orders")}
                      autoComplete="off"
                      placeholder="Number of orders"
                      connectedRight={<Text>orders</Text>}
                      error={formErrors.orders}
                    />
                  </FormLayout.Group>
                </FormLayout>
                <TextField
                  label="Cooldown period (in days)"
                  value={formData.cooldownPeriod}
                  onChange={(value) => handleInputChange(value, "cooldownPeriod")}
                  autoComplete="off"
                  helpText="Number of days before a customer can claim another cancellation discount"
                  error={formErrors.cooldownPeriod}
                />
              </>
            )} */}
          </BlockStack>
        </Box>
        {/* <Divider />
        <Box padding={"400"}>
          <Checkbox
            label="Feedback Request"
            checked={formData.feedbackRequest}
            onChange={(value) => handleInputChange(value, "feedbackRequest")}
            helpText="Give customers the option to write more about why they’re cancelling."
          />
        </Box> */}
      </Modal>
      {loading ? (
        <LoadingSkeleton />
      ) : (
        <Page
          title="Cancellation Flow"
          primaryAction={{ content: "Save", loading: btnLoading["Save"], onAction: () => handleSave("Save") }}
        >
          <Layout>
            <Layout.Section>
              <BlockStack gap={"400"}>
                <BlockStack gap={"200"}>
                  {/* <Card>
                    <InlineStack align="space-between" gap={"400"} blockAlign="center" wrap={false}>
                      <BlockStack>
                        <Text as="span" variant="headingMd">
                          Offer customers to skip their next order
                        </Text>
                        <Text tone="subdued">
                          Offer customers to skip instead of cancel. More than 50% of shoppers will skip instead of
                          cancel this way.
                        </Text>
                      </BlockStack>
                      <Knob
                        selected={skipNextOrder}
                        ariaLabel="Status"
                        onClick={() => {
                          setSkipNextOrder(!skipNextOrder);
                        }}
                      />
                    </InlineStack>
                  </Card> */}
                  <Card padding={"0"}>
                    <Box padding={"400"}>
                      <InlineStack align="space-between" gap={"400"} blockAlign="center" wrap={false}>
                        <BlockStack>
                          <Text as="span" variant="headingMd">
                            Ask for cancellation reasons
                          </Text>
                          <Text tone="subdued">
                            Get feedback from customers to help you optimize your offerings and increase retention.
                          </Text>
                        </BlockStack>
                        <Knob
                          selected={askCancellationReason}
                          ariaLabel="Status"
                          onClick={() => {
                            setAskCancellationReason(!askCancellationReason);
                          }}
                        />
                      </InlineStack>
                    </Box>
                    <Divider />
                    <div className={`${askCancellationReason ? "opacity-[1]" : "opacity-50 pointer-events-none"}`}>
                      <Box padding={"400"}>
                        <DragDropContext onDragEnd={handleOnDragEnd}>
                          <Droppable droppableId="droppable">
                            {(provided) => (
                              <div {...provided.droppableProps} ref={provided.innerRef}>
                                <BlockStack gap={"200"}>
                                  {reasons?.map((item, index) => (
                                    <Draggable key={item.id} draggableId={item?.id?.toString()} index={index}>
                                      {(provided) => (
                                        <div
                                          ref={provided.innerRef}
                                          {...provided.draggableProps}
                                          {...provided.dragHandleProps}
                                        >
                                          <InlineStack gap={"300"} wrap={false} align="start" blockAlign="start">
                                            <Box paddingBlockStart={"400"}>
                                              <Icon source={DragHandleMinor} />
                                            </Box>
                                            <div
                                              className="flex-grow flex-shrink basis-0 cursor-pointer rounded-lg transition-all duration-200"
                                              onClick={() => handleModalOpen(item)}
                                            >
                                              <Box
                                                padding={"400"}
                                                borderWidth="025"
                                                borderColor="border"
                                                borderRadius="200"
                                                borderStyle="solid"
                                              >
                                                <InlineStack gap={"300"} wrap={false} align="start" blockAlign="start">
                                                  <div className="flex-grow flex-shrink basis-0">
                                                    <BlockStack gap={"400"}>
                                                      <BlockStack>
                                                        <Text as="span" variant="bodyMd" tone="subdued">
                                                          Reason
                                                        </Text>
                                                        <Text as="span" variant="headingMd">
                                                          {item?.reason}
                                                        </Text>
                                                      </BlockStack>
                                                      {/* <InlineStack blockAlign="center" align="start" gap={"400"}>
                                                        <BlockStack>
                                                          <Text as="span" variant="bodyMd" tone="subdued">
                                                            Offer
                                                          </Text>
                                                          <Box>
                                                            <Badge size="large">{item?.offer}</Badge>
                                                          </Box>
                                                        </BlockStack>
                                                        {item?.offer === "Update frequency" && (
                                                          <BlockStack>
                                                            <Text as="span" variant="bodyMd" tone="subdued">
                                                              Sub-setting
                                                            </Text>
                                                            <Box>
                                                              <Badge size="large">{item?.suggestedFrequency}</Badge>
                                                            </Box>
                                                          </BlockStack>
                                                        )}
                                                        {item?.offer === "Discount" && (
                                                          <>
                                                            <BlockStack>
                                                              <Text as="span" variant="bodyMd" tone="subdued">
                                                                Cooldown
                                                              </Text>
                                                              <Box>
                                                                <Badge size="large">{item?.cooldownPeriod} days</Badge>
                                                              </Box>
                                                            </BlockStack>
                                                            <BlockStack>
                                                              <Text as="span" variant="bodyMd" tone="subdued">
                                                                Discount value
                                                              </Text>
                                                              <Box>
                                                                <Badge size="large">{item?.discount}%</Badge>
                                                              </Box>
                                                            </BlockStack>
                                                          </>
                                                        )}
                                                      </InlineStack> */}
                                                    </BlockStack>
                                                  </div>
                                                  <Button
                                                    variant="tertiary"
                                                    // disabled={reasons?.length === 1}
                                                    size="medium"
                                                    textAlign="center"
                                                    icon={DeleteMajor}
                                                    onClick={(e) => {
                                                      if (reasons?.length > 1) {
                                                        handleDelete(item.id, e);
                                                      } else {
                                                        e.stopPropagation();
                                                        toggleToast(
                                                          "error",
                                                          "You cannot delete the last remaining reason.",
                                                        );
                                                      }
                                                    }}
                                                  />
                                                </InlineStack>
                                              </Box>
                                            </div>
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
                      </Box>
                    </div>
                    <Divider />
                    <Box padding={"400"}>
                      <Button
                        disabled={!askCancellationReason}
                        size="medium"
                        textAlign="center"
                        icon={PlusMinor}
                        onClick={() => handleModalOpen()}
                      >
                        Add reason
                      </Button>
                    </Box>
                  </Card>
                </BlockStack>
              </BlockStack>
            </Layout.Section>
            <Layout.Section></Layout.Section>
          </Layout>
        </Page>
      )}
    </>
  );
}
