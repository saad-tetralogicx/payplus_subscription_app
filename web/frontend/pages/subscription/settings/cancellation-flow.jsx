import { useAppBridge } from "@shopify/app-bridge-react";
import {
  BlockStack,
  Box,
  Button,
  Card,
  ChoiceList,
  Divider,
  FormLayout,
  Icon,
  InlineStack,
  Layout,
  Modal,Link,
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
                  {[...Array(3)]?.map((_, index) => (
                    <InlineStack key={index} gap={"300"} wrap={false} align="start" blockAlign="start">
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
                  ))}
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
  const [formData, setFormData] = useState({
    reason: "",
    cancellation_option: ["no_incentive"],
    offer: ["apply_discount"],
    discount: "",
    orders: "",
  });
  const [formErrors, setFormErrors] = useState({});
  const [askCancellationReason, setAskCancellationReason] = useState(true);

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

  const handleInputChange = (field, value) => {
    setFormData((prevState) => ({
      ...prevState,
      [field]: value,
    }));
    setFormErrors((prevState) => ({
      ...prevState,
      [`${field}Error`]: false,
    }));
  };

  // Modal management
  const handleModalOpen = useCallback((reason = null) => {
    setFormData(
      reason
        ? reason
        : { reason: "", cancellation_option: ["no_incentive"], offer: ["apply_discount"], discount: "", orders: "" },
    );
    setEditingReasonId(reason?.id || null);
    setFormErrors({});
    setIsModalOpen(true);
  }, []);

  const handleModalClose = useCallback(() => {
    setIsModalOpen(false);
    setEditingReasonId(null);
    setFormData({
      reason: "",
      cancellation_option: ["no_incentive"],
      offer: ["apply_discount"],
      discount: "",
      orders: "",
    });
    setFormErrors({});
  }, []);

  const validateFields = () => {
    let valid = true;
    let errors = {};

    if (formData?.reason.trim() === "") {
      errors.reasonError = "Reason is required.";
      valid = false;
    }
    if (formData?.offer?.includes("apply_discount") && (!formData?.discount || formData?.discount.trim() === "")) {
      errors.discountError = "Discount is required";
      valid = false;
    }

    if (
      formData?.offer?.includes("apply_discount") &&
      formData?.discount &&
      formData?.discount.trim() !== "" &&
      parseFloat(formData?.discount) > 100
    ) {
      errors.discountError = "Discount cannot be greater than 100%";
      valid = false;
    }

    if (formData?.offer?.includes("apply_discount") && (!formData?.orders || formData?.orders.trim() === "")) {
      errors.ordersError = "Orders is required";
      valid = false;
    }

    setFormErrors(errors);
    return valid;
  };

  // Saving data
  const handleSaveModal = useCallback(() => {
    if (!validateFields()) {
      return;
    }

    const updatedReasons = editingReasonId
      ? reasons?.map((reason) => (reason?.id == editingReasonId ? { ...formData, id: editingReasonId } : reason))
      : [...reasons, { ...formData, id: reasons?.length + 1 }];
    setReasons(updatedReasons);
    handleModalClose();
  }, [reasons, formData, editingReasonId, handleModalClose]);

  // Delete a reason
  const handleDelete = useCallback((id, e) => {
    e.stopPropagation();
    setReasons((prevReasons) => prevReasons?.filter((reason) => Number(reason.id) !== Number(id)));
  }, []);

  // Drag and drop handling
  const handleOnDragEnd = ({ source, destination }) => {
    if (!destination) return;
    const reorderedItems = Array?.from(reasons);
    const [reorderedItem] = reorderedItems?.splice(source?.index, 1);
    reorderedItems?.splice(destination?.index, 0, reorderedItem);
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
            askCancellationReason,
            reasons,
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
      !formData?.reason ||
      (formData?.offer?.includes("apply_discount") &&
        (!formData?.discount || !formData?.orders || parseFloat(formData?.discount) > 100)),
    [formData],
  );

  const renderChildrenApplyDiscount = useCallback(
    (isSelected) =>
      isSelected && (
        <FormLayout>
          <FormLayout.Group condensed>
            <TextField
              label="Discount"
              labelHidden
              type="number"
              value={formData?.discount}
              suffix="%"
              onChange={(value) => handleInputChange("discount", value)}
              autoComplete="off"
              placeholder="Discount Value"
              connectedRight={<Text>off next</Text>}
              error={formErrors?.discountError}
            />

            <TextField
              label="Orders"
              labelHidden
              type="number"
              value={formData?.orders}
              onChange={(value) => handleInputChange("orders", value)}
              autoComplete="off"
              placeholder="Number of orders"
              connectedRight={<Text>orders</Text>}
              error={formErrors?.ordersError}
            />
          </FormLayout.Group>
        </FormLayout>
      ),
    [formData?.discount, formErrors?.discountError, formData?.orders, formErrors?.ordersError],
  );

  const renderChildren = useCallback(
    (isSelected) =>
      isSelected && (
        <ChoiceList
          choices={[
            { label: "Apply discount", value: "apply_discount", renderChildren: renderChildrenApplyDiscount },
            { label: "Skip next charge", value: "skip_next_charge" },
            {
              label: "Delay subscription",
              value: "delay_subscription",
            },
            {
              label: "Swap product",
              value: "swap_product",
            },
          ]}
          selected={formData?.offer}
          onChange={(value) => handleInputChange("offer", value)}
        />
      ),
    [handleInputChange, formData?.offer],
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
          // disabled: isSaveDisabled,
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
              value={formData?.reason}
              onChange={(value) => handleInputChange("reason", value)}
              autoComplete="off"
              error={formErrors.reasonError}
            />
            <Text variant="bodyMd">Choose which cancellation option you'd like to display on the customer portal:</Text>
            <ChoiceList
              choices={[
                {
                  label: "No incentive - allows customer to provide a custom response in a comment field",
                  value: "no_incentive",
                },
                {
                  label: "Offer an incentive for customer to continue subscription",
                  value: "offer_an_incentive",
                  renderChildren,
                },
              ]}
              selected={formData?.cancellation_option}
              onChange={(value) => handleInputChange("cancellation_option", value)}
            />
          </BlockStack>
        </Box>
      </Modal>

      {loading ? (
        <LoadingSkeleton />
      ) : (
        <Page
          title="Cancellation Flow"
          backAction={{url: '/subscription/settings'}}
          // subtitle={
            // <BlockStack style={{justifyContent:'start'}}>
            //   <img style={{width:'10px'}} src={'/web/frontend/assets/userGuid.svg'} /> <Link url={'https://script-and-theory.gitbook.io/all-in-one-commerce-docs/subscription/settings/cancellation-flow'}   removeUnderline={true} monochrome={'6d7175'}   external={'6d7175'} target={'_blank'}>User guide</Link>
            // </BlockStack>
          // }
          primaryAction={{ content: "Save", loading: btnLoading["Save"], onAction: () => handleSave("Save") }}
        >
          <Layout>
            <Layout.Section>
              <BlockStack gap={"400"}>
                <BlockStack gap={"200"}>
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
                                                    </BlockStack>
                                                  </div>
                                                  <Button
                                                    variant="tertiary"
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
