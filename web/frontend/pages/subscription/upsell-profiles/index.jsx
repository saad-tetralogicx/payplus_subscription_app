import {
  Badge,
  Banner,
  BlockStack,
  Box,
  Button,
  ButtonGroup,
  Card,
  ChoiceList,
  Divider,
  EmptyState,
  Grid,
  Icon,
  InlineGrid,
  InlineStack,
  Layout,
  Link,
  Loading,
  Modal,
  Page,
  SkeletonBodyText,
  SkeletonDisplayText,
  SkeletonPage,
  Tabs,
  Text,
  Toast,
} from "@shopify/polaris";
import React, { useCallback, useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import BreadCrumbs from "../../../components/BreadCrumbs";
import { useAppBridge } from "@shopify/app-bridge-react";
import { AppContext } from "../../../components";
import { getSessionToken } from "@shopify/app-bridge-utils";
import axios from "axios";
import { DeleteMajor, DragHandleMinor, EditMajor } from "@shopify/polaris-icons";
import { DragDropContext, Draggable, Droppable } from "react-beautiful-dnd";

export default function Upselling() {
  const navigate = useNavigate();
  const appBridge = useAppBridge();
  const { apiUrl, appUrl, selectedApp, setSelectedApp } = useContext(AppContext);
  const [btnLoading, setBtnLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [errorToast, setErrorToast] = useState(false);
  const [successToast, setSuccessToast] = useState(false);
  const [toastMsg, setToastMsg] = useState("");
  const [toggleLoadData, setToggleLoadData] = useState(true);

  const [data, setData] = useState({
    customerPermissions: [],
    alreadyAddedItemsVisibility: ["no_variants"],
  });
  const [profiles, setProfiles] = useState([]);
  const [generalUpsellProfileData, setGeneralUpsellProfileData] = useState(null);

  const [deleteModal, setDeleteModal] = useState(false);
  const [profileId, setProfileId] = useState("");

  const [selected, setSelected] = useState(0);

  const tabs = [
    {
      id: "upsell-profiles-fitted-2",
      content: "Upsell profiles",
      panelID: "upsell-profiles-content-2",
    },
    {
      id: "preferences-fitted-2",
      content: "Preferences",
      panelID: "preferences-Ccontent-2",
    },
  ];

  const toggleDeleteModal = useCallback((id) => {
    setDeleteModal((active) => !active);
    setProfileId(id || "");
  }, []);

  const handleTabChange = useCallback((selectedTabIndex) => setSelected(selectedTabIndex), []);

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
    let sessionToken = await getSessionToken(appBridge);
    try {
      const response = await axios.get(`${apiUrl}all-subscription-upsells`, {
        headers: {
          Authorization: `Bearer ${sessionToken}`,
        },
      });
      const { general_upsell, profiles } = response?.data;
      const generalData = JSON.parse(general_upsell?.customer_permissions ?? "{}")
      const generalUpsellProfileData = JSON.parse(general_upsell?.general_upsell_profile_data ?? "{}")
      setData((prev) => ({
        ...prev,
        customerPermissions: generalData?.customer_permissions || [],
        alreadyAddedItemsVisibility: generalData?.alreadyAddedItemsVisibility || [],
      }));
      setProfiles(profiles || []);
      setGeneralUpsellProfileData(generalUpsellProfileData || null);
      setToggleLoadData(false);
      setLoading(false);
      setBtnLoading(false);
      setDeleteModal(false);
    } catch (error) {
      setToggleLoadData(false);
    } finally {
      setToggleLoadData(false);
      setLoading(false);
    }
  };

  useEffect(() => {
    if (toggleLoadData) {
      fetchData();
    }
  }, [toggleLoadData]);

  const handleChangeData = useCallback((field, value) => {
    setData((prev) => ({ ...prev, [field]: value }));
  }, []);

  // Drag and drop handling
  const handleOnDragEnd = async ({ source, destination }) => {
    if (!destination) return;
    const reorderedItems = Array.from(profiles);
    const [reorderedItem] = reorderedItems.splice(source.index, 1);
    reorderedItems.splice(destination.index, 0, reorderedItem);
    setProfiles(reorderedItems);

    if (reorderedItems?.length > 1) {
      setBtnLoading(true);

      try {
        let sessionToken = await getSessionToken(appBridge);
        const response = await axios.post(
          `${apiUrl}subscription-upsell-profile-priority-save`,
          { profile: reorderedItems },
          {
            headers: {
              Authorization: `Bearer ${sessionToken}`,
            },
          },
        );

        if (response?.data?.status === "success") {
          setSuccessToast(true);
          setToastMsg(response?.data?.message || "Priority updated successfully");
          setToggleLoadData(true);
        } else {
          setErrorToast(true);
          setToastMsg(response?.data?.message || "Failed to update priority");
        }
      } catch (error) {
        setErrorToast(true);
        setToastMsg(error?.response?.data?.message || "An error occurred while updating priority");
        console.error("Error updating priority:", error);
      } finally {
        setBtnLoading(false);
      }
    }
  };

  const pages = [
    { name: "Subscription", href: "/", current: false },
    { name: "Upselling", href: "/subscription/upsell-profiles", current: true },
  ];

  const handleSave = async (btnLoadingKey) => {
    setBtnLoading((prev) => ({
      ...prev,
      [btnLoadingKey]: !prev[btnLoadingKey],
    }));

    try {
      let sessionToken = await getSessionToken(appBridge);
      const payload = {
        customer_permissions: {
          customer_permissions: data?.customerPermissions,
          alreadyAddedItemsVisibility: data?.alreadyAddedItemsVisibility,
        },
      };

      const response = await axios.post(`${apiUrl}subscription-upsell-permission-save`, payload, {
        headers: {
          Authorization: `Bearer ${sessionToken}`,
        },
      });
      setSuccessToast(true);
      setToastMsg(response.data.message);
      setBtnLoading(false);
    } catch (error) {
      setErrorToast(true);
      setToastMsg(error?.response?.data?.message);
      console.error("Error while saving:", error);
      setBtnLoading(false);
    }
  };

  const handleDelete = async (loadingKey) => {
    setBtnLoading((prev) => ({
      ...prev,
      [loadingKey]: !prev[loadingKey],
    }));
    let sessionToken = await getSessionToken(appBridge);
    try {
      const response = await axios.get(`${apiUrl}subscription-upsell-profile-delete/${profileId}`, {
        headers: {
          Authorization: `Bearer ${sessionToken}`,
        },
      });
      if (response?.data?.status == "success") {
        setSuccessToast(true);
        setToastMsg(response?.data?.message);
      } else {
        setErrorToast(true);
        setToastMsg(response?.data?.message);
      }
    } catch (error) {
      setBtnLoading(false);
    } finally {
      setToggleLoadData(true);
    }
  };

  return (
    <>
       {/*<BreadCrumbs pages={pages} />*/}
      {btnLoading && <Loading />}
      <Modal
        title="Delete profile"
        open={deleteModal}
        onClose={toggleDeleteModal}
        primaryAction={{
          destructive: true,
          content: "Delete",
          loading: btnLoading["Delete"] || false,
          onAction: () => handleDelete("Delete"),
        }}
      >
        <Modal.Section>Are you sure you want delete?</Modal.Section>
      </Modal>

      {loading ? (
        <SkeletonPage primaryAction>
          <Layout>
            <Layout.Section>
              <BlockStack gap={"400"}>
                <Card>
                  <BlockStack gap={"300"}>
                    <SkeletonDisplayText size="small" />
                    <SkeletonBodyText />
                  </BlockStack>
                </Card>
                <Card padding={"0"}>
                  <Box padding={"400"}>
                    <BlockStack gap={"200"}>
                      <SkeletonDisplayText size="small" />
                      <SkeletonBodyText lines={1} />
                    </BlockStack>
                  </Box>
                  <Divider />
                  <Box padding={"400"}>
                    <SkeletonBodyText />
                  </Box>
                </Card>
                <Card padding={"0"}>
                  <Box padding={"400"}>
                    <BlockStack gap={"200"}>
                      <SkeletonDisplayText size="small" />
                      <SkeletonBodyText lines={1} />
                    </BlockStack>
                  </Box>
                  <Divider />
                  <Box padding={"400"}>
                    <SkeletonBodyText />
                  </Box>
                </Card>
              </BlockStack>
            </Layout.Section>
          </Layout>
        </SkeletonPage>
      ) : (
        <Page
          title="Upselling"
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
                  <Tabs tabs={tabs} selected={selected} onSelect={handleTabChange} fitted />
                </Card>
                {selected === 0 ? (
                  <>
                    {data?.customerPermissions?.length == 0 && (
                      <Banner tone="warning">
                        Recommendations are disabled currently. Please enable at least one setting to show recommended
                        products on customer portal
                      </Banner>
                    )}
                    <Card>
                      <BlockStack gap={"300"}>
                        <Text as="h2" variant="headingMd">
                          Customer permissions
                        </Text>
                        <ChoiceList
                          allowMultiple
                          choices={[
                            {
                              label: "Allow customers to add a one-time purchase to their upcoming subscription order",
                              value: "oneTimePurchase",
                            },
                            {
                              label: "Allow customers to add product(s) in their existing subscription",
                              value: "addProductsToSubscription",
                            },
                          ]}
                          selected={data?.customerPermissions}
                          onChange={(value) => handleChangeData("customerPermissions", value)}
                        />
                      </BlockStack>
                    </Card>
                    <Card padding={"0"}>
                      <Box padding={"400"}>
                        <BlockStack>
                          <Text as="h2" variant="headingMd">
                            General upsell profile
                          </Text>
                          <Text as="span" tone="subdued">
                            This will be applicable when no personalized recommendations are eligible
                          </Text>
                        </BlockStack>
                      </Box>
                      <Divider />
                      <Box padding={"400"}>
                        <BlockStack>
                          <Link
                            removeUnderline
                            onClick={() => navigate("/subscription/upsell-profiles/edit-recommendations")}
                          >
                            {generalUpsellProfileData?.eligibleItems?.includes("all")
                              ? "All items are eligible"
                              : "Only recommended items are eligible"}
                          </Link>
                          <Text as="span" tone="subdued">
                            {generalUpsellProfileData?.recommendedProducts?.length || 0} recommended item(s)
                          </Text>
                          <Text as="span" tone="subdued">
                            {generalUpsellProfileData?.excludedProducts?.length || 0} excluded item(s)
                          </Text>
                        </BlockStack>
                      </Box>
                    </Card>
                    <Card padding={"0"}>
                      <Box padding={"400"}>
                        <InlineStack align="space-between" blockAlign="center">
                          <BlockStack>
                            <Text as="h2" variant="headingMd">
                              Personalized upsell profiles
                            </Text>
                            <Text as="span" tone="subdued">
                              Boost sales by showing customers personalized upsell recommendations
                            </Text>
                          </BlockStack>
                          {profiles?.length > 0 ? (
                            <Button
                              variant="primary"
                              size="medium"
                              textAlign="center"
                              onClick={() => navigate("/subscription/upsell-profiles/personalized-profile/new")}
                            >
                              Create profile
                            </Button>
                          ) : (
                            ""
                          )}
                        </InlineStack>
                      </Box>
                      <Divider />

                      {profiles?.length > 0 ? (
                        <>
                          <InlineGrid columns={"5% 10% 45% 20% 20%"}>
                            <Box background="bg-surface-secondary" padding={"200"} paddingInlineStart={"300"}></Box>
                            <Box background="bg-surface-secondary" paddingBlock={"200"} paddingInline={"150"}>
                              <Text variant="bodySm" as="span" fontWeight="medium">
                                Priority
                              </Text>
                            </Box>
                            <Box background="bg-surface-secondary" paddingBlock={"200"} paddingInline={"150"}>
                              <Text variant="bodySm" as="span" fontWeight="medium">
                                Profiles
                              </Text>
                            </Box>
                            <Box background="bg-surface-secondary" paddingBlock={"200"} paddingInline={"150"}>
                              <Text variant="bodySm" as="span" fontWeight="medium">
                                Status
                              </Text>
                            </Box>
                            <Box
                              background="bg-surface-secondary"
                              paddingBlock={"200"}
                              paddingInline={"150"}
                              paddingInlineEnd={"300"}
                            ></Box>
                          </InlineGrid>
                          <Divider />
                          <DragDropContext onDragEnd={handleOnDragEnd}>
                            <Droppable droppableId="droppable-2" type="PROFILES">
                              {(provided) => (
                                <div {...provided.droppableProps} ref={provided.innerRef}>
                                  {profiles?.map((profile, index) => {
                                    const data = JSON.parse(profile?.data);
                                    return (
                                      <Draggable key={profile?.id} draggableId={profile?.id?.toString()} index={index}>
                                        {(provided) => {
                                          return (
                                            <Box ref={provided.innerRef} {...provided.draggableProps}>
                                              <InlineGrid columns={"5% 10% 45% 20% 20%"}>
                                                <Box
                                                  padding={"150"}
                                                  paddingInlineStart={"300"}
                                                  {...provided.dragHandleProps}
                                                >
                                                  <div className="h-full flex justify-center items-center">
                                                    <Icon source={DragHandleMinor} />
                                                  </div>
                                                </Box>
                                                <Box padding={"150"}>
                                                  <div className="h-full flex tw-justify-start items-center">
                                                    <Text variant="bodyMd" as="span">
                                                      {profile?.priority + 1}
                                                    </Text>
                                                  </div>
                                                </Box>
                                                <Box padding={"150"}>
                                                  <div className="h-full flex tw-justify-start items-center">
                                                    <Text variant="bodyMd" as="span">
                                                      {data.name}
                                                    </Text>
                                                  </div>
                                                </Box>
                                                <Box padding={"150"}>
                                                  <div className="h-full flex justify-start items-center">
                                                    <Badge tone={"success"}>Active</Badge>
                                                  </div>
                                                </Box>
                                                <Box padding={"150"}>
                                                  <div className="h-full flex justify-end items-center">
                                                    <ButtonGroup>
                                                      <Button
                                                        size="medium"
                                                        textAlign="center"
                                                        icon={EditMajor}
                                                        onClick={() =>
                                                          navigate(
                                                            `/subscription/upsell-profiles/personalized-profile/${profile?.id}`,
                                                          )
                                                        }
                                                      />
                                                      <Button
                                                        size="medium"
                                                        textAlign="center"
                                                        icon={DeleteMajor}
                                                        onClick={() => toggleDeleteModal(profile?.id)}
                                                      />
                                                    </ButtonGroup>
                                                  </div>
                                                </Box>
                                              </InlineGrid>
                                              {profiles?.length !== index - 1 && <Divider />}
                                            </Box>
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
                      ) : (
                        <EmptyState
                          heading="No personalized reccomendations found"
                          action={{
                            content: "Create profile",
                            onAction: () => navigate("/subscription/upsell-profiles/personalized-profile/new"),
                          }}
                          image="https://cdn.shopify.com/s/files/1/0262/4071/2726/files/emptystate-files.png"
                        />
                      )}
                    </Card>
                  </>
                ) : (
                  <>
                    <Card>
                      <BlockStack gap={"300"}>
                        <BlockStack>
                          <Text as="h2" variant="headingMd">
                            Already added items visiblity
                          </Text>
                          <Text as="span" tone="subdued">
                            Which recommended items to show based on what is already added in the subscription
                          </Text>
                        </BlockStack>
                        <ChoiceList
                          choices={[
                            {
                              label: "Show only those items which have no variants already added in subiscription.",
                              value: "no_variants",
                            },
                            {
                              label: "Show all items which have at least one variant not added in subscription.",
                              value: "partial_variants",
                            },
                          ]}
                          selected={data.alreadyAddedItemsVisibility}
                          onChange={(value) => handleChangeData("alreadyAddedItemsVisibility", value)}
                        />
                      </BlockStack>
                    </Card>
                  </>
                )}
              </BlockStack>
            </Layout.Section>
            <Layout.Section></Layout.Section>
          </Layout>
          {toastErrorMsg}
          {toastSuccessMsg}
        </Page>
      )}
    </>
  );
}
