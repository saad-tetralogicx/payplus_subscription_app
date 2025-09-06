import React, { useCallback, useContext, useEffect, useState } from "react";
import {
  Page,
  LegacyCard,
  Layout,
  IndexTable,
  useIndexResourceState,
  Text,
  Card,
  EmptySearchResult,
  Box,
  BlockStack,
  InlineStack,
  Button,
  Thumbnail,
  Icon,
  Link,
  Badge,
  Popover,
  ActionList,
  Toast,
  ButtonGroup,
  Tooltip,
} from "@shopify/polaris";
import { useNavigate } from "react-router-dom";
import checkoutExtensionsEmpty from "../../assets/checkout-extensions-empty.svg";
import { ClipboardMinor, SortMinor, ThemesMajor } from "@shopify/polaris-icons";
import { useAppBridge } from "@shopify/app-bridge-react";
import { AppContext } from "../../components";
import { getSessionToken } from "@shopify/app-bridge-utils";
import axios from "axios";
import { SkeltonPageForTable } from "../../components/global/SkeltonPage";
import productRecommendation from "../../assets/WidgetsIcons/Product Recommendation.svg";
import Warranty from "../../assets/WidgetsIcons/Warranty.svg";
import Custom from "../../assets/WidgetsIcons/Custom.svg";
import Gift from "../../assets/WidgetsIcons/Gift.svg";
import Delivery from "../../assets/WidgetsIcons/Delivery.svg";
import Address from "../../assets/WidgetsIcons/Address.svg";
import styling from "../../assets/WidgetsIcons/stylking.svg";
import Age from "../../assets/WidgetsIcons/Age.svg";
import Dynamic from "../../assets/WidgetsIcons/Dynamic.svg";
import staticWidget from "../../assets/WidgetsIcons/static.svg";
import CheckoutUpsell from "../../assets/WidgetsIcons/CheckoutUpsell.svg";
import CheckboxUpsell from "../../assets/WidgetsIcons/CheckboxUpsell.svg";
import FreeShippingUpsell from "../../assets/WidgetsIcons/FreeShippingUpsell.svg";
import LineItemContent from "../../assets/WidgetsIcons/LineItemContent.svg";
import LineItemEditUpsell from "../../assets/WidgetsIcons/LineItemEditUpsell.svg";
import ShippingPaymentIcons from "../../assets/WidgetsIcons/ShippingPaymentIcons.svg";
import BreadCrumbs from "../../components/BreadCrumbs";

export default function Blocks() {
  const navigate = useNavigate();
  const appBridge = useAppBridge();
  const { apiUrl, selectedApp, setSelectedApp } = useContext(AppContext);
  const [toggleLoadData, setToggleLoadData] = useState(true);
  const [loading, setLoading] = useState(true);
  const [errorToast, setErrorToast] = useState(false);
  const [successToast, setSuccessToast] = useState(false);
  const [toastMsg, setToastMsg] = useState("");
  const [hasNextPage, setHasNextPage] = useState(true);
  const [hasPreviousPage, setHasPreviousPage] = useState(true);
  const [paginationValue, setPaginationValue] = useState(1);
  const [allBlocksData, setAllBlocksData] = useState("");
  const [allBlocks, setAllBlocks] = useState([]);
  const [appBlockPopoverActive, setAppBlockPopoverActive] = useState(false);
  const [marketsPopoverActive, setMarketsPopoverActive] = useState(false);

  const handlePagination = (value) => {
    if (value == "next") {
      setPaginationValue(paginationValue + 1);
    } else {
      setPaginationValue(paginationValue - 1);
    }
    setLoading(true);
    setToggleLoadData(true);
  };

  const toggleErrorMsgActive = useCallback(() => setErrorToast((errorToast) => !errorToast), []);
  const toggleSuccessMsgActive = useCallback(() => setSuccessToast((successToast) => !successToast), []);

  const toastErrorMsg = errorToast ? <Toast content={toastMsg} error onDismiss={toggleErrorMsgActive} /> : null;

  const toastSuccessMsg = successToast ? <Toast content={toastMsg} onDismiss={toggleSuccessMsgActive} /> : null;

  const toggleAppBlockPopoverActive = useCallback(() => setAppBlockPopoverActive((active) => !active), []);
  const toggleMarketsPopoverActive = useCallback(() => setMarketsPopoverActive((active) => !active), []);
  const [freePlanActive, setFreePlanActive] = useState(false);
  const [appSubscription, setAppSubscription] = useState("");

  useEffect(() => {
    if (selectedApp !== "Checkout_Blocks") {
      setSelectedApp("Checkout_Blocks");
    }
  }, [selectedApp]);

  const fetchData = async () => {
    let sessionToken = await getSessionToken(appBridge);
    try {
      const response = await axios.get(`${apiUrl}all-blocks`, {
        headers: {
          Authorization: `Bearer ${sessionToken}`,
        },
      });
      if (response?.status == 200) {
        setAllBlocksData(response?.data?.all_blocks);
        setAllBlocks(response?.data?.all_blocks?.data);
        setHasNextPage(response?.data?.all_blocks?.last_page > paginationValue);
        setHasPreviousPage(paginationValue > 1);
        setToggleLoadData(false);
        setLoading(false);
      }

      let app_subscription = response.data?.app_subscription ? response.data?.app_subscription : "";
      if (app_subscription != "") {
        app_subscription = JSON.parse(app_subscription?.subscription);
        if (app_subscription?.total == 0) {
          setFreePlanActive(true);
        }
        console.log("app_subscription11____", app_subscription?.total);
      }

      // setFreePlanActive(response.data?.app_subscription)
      setAppSubscription(response.data?.app_subscription);
    } catch (error) {
      setLoading(false);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (toggleLoadData) {
      fetchData();
    }
  }, [toggleLoadData]);

  const resourceName = {
    singular: "block",
    plural: "blocks",
  };

  const { selectedResources, allResourcesSelected, handleSelectionChange } = useIndexResourceState(allBlocks);

  const emptyStateMarkup = (
    <Box paddingBlockStart={500} paddingBlockEnd={1600}>
      <BlockStack inlineAlign="center">
        <Box maxWidth="400px">
          <BlockStack inlineAlign="center">
            <Box paddingBlockEnd={400}>
              <Text as="span" variant="bodySm" alignment="center">
                <Box paddingBlockStart={1000}>
                  <BlockStack inlineAlign="center" gap={600}>
                    <InlineStack>
                      <img src={checkoutExtensionsEmpty} alt="checkoutExtensionsEmpty" />
                    </InlineStack>
                    <BlockStack gap={100}>
                      <Text as="p" variant="headingLg">
                        Create a block to get started
                      </Text>
                      <Text as="p">Increase your revenue and conversion rate.</Text>
                    </BlockStack>
                    <Button size="large" variant="primary" onClick={() => navigate("/blocks/templates")}>
                      Create a block
                    </Button>
                  </BlockStack>
                </Box>
              </Text>
            </Box>
          </BlockStack>
        </Box>
      </BlockStack>
    </Box>
  );

  function copyToClipboard(code) {
    navigator.clipboard
      .writeText(code)
      .then(() => {
        setSuccessToast(true);
        setToastMsg("Copied to clipboard!");
      })
      .catch((error) => {
        console.error("Error copying to clipboard:", error);
        // Handle the error or show an error toast/message if needed
      });
  }

  const rowMarkup = allBlocks?.map(
    ({ id, name, block_type, block_widget_id, status, widget_code, has_rule }, index) => {
      function handleRowClick(id, block_type, block_widget_id) {
        const target = event.target;
        const isCheckbox = target.tagName === "INPUT" && target.type === "checkbox";
        const isButton = target.tagName === "BUTTON";
        if (!isCheckbox && !isButton) {
          navigate(
            block_type == "Product Recommendations"
              ? "/product-recommendations"
              : block_type == "Warranty and Insurance"
              ? "/warranty-and-insurance"
              : block_type == "Address Validation"
              ? `/address-validation-and-autocompletion/${block_widget_id}`
              : block_type == "Custom Checkout Fields"
              ? `/custom-checkout-fields/${block_widget_id}`
              : block_type == "Gift Wrap and Message Options"
              ? `/gift-wrap-and-message/${block_widget_id}`
              : block_type == "Delivery Date and Time Selection"
              ? "/delivery-date-and-time-selection"
              : block_type == "Custom Styling and Branding"
              ? "/custom-styling-and-branding"
              : block_type == "Age Verification"
              ? "/age-verification"
              : block_type == "Dynamic Content"
              ? `/dynamic-content/${block_widget_id}`
              : block_type == "Static Content"
              ? "/static-content"
              : block_type == "Free Shipping Upsell"
              ? `/free-shipping-upsell/${block_widget_id}`
              : block_type == "Checkout Upsell"
              ? `/checkout-upsell/${block_widget_id}`
              : block_type == "Checkbox Upsell"
              ? `/checkbox-upsell/${block_widget_id}`
              : block_type == "Line item content"
              ? `/line-item-content/${block_widget_id}`
              : block_type == "Line item edit & upsell"
              ? `/line-item-edit-and-upsell/${block_widget_id}`
              : "",
          );

          event.stopPropagation(); // Prevent row from being selected
        } else if (!isButton) {
          event.stopPropagation(); // Prevent row from being selected
        } else {
          // Toggle selection state of row
          const index = selectedResources.indexOf(id);
          if (index === -1) {
            handleSelectionChange([...selectedResources, id]);
          } else {
            handleSelectionChange(selectedResources?.filter((item) => item !== id));
          }
        }
      }

      return (
        <IndexTable.Row id={id} key={id} selected={selectedResources.includes(id)} position={index}>
          <IndexTable.Cell className="ThumbnailCell">
            <InlineStack>
              <Box
                background="bg-fill"
                borderRadius="150"
                borderStyle="solid"
                borderWidth="025"
                borderColor="border"
                padding={150}
              >
                <span class="Polaris-Icon !w-[20px] !h-[20px]">
                  {block_type === "Product Recommendations" ? (
                    <img src={productRecommendation} alt="productRecommendation" />
                  ) : block_type === "Warranty and Insurance" ? (
                    <img src={Warranty} alt="Warranty" />
                  ) : block_type === "Custom Checkout Fields" ? (
                    <img src={Custom} alt="Custom" />
                  ) : block_type === "Gift Wrap and Message Options" ? (
                    <img src={Gift} alt="Gift" />
                  ) : block_type === "Delivery Date and Time Selection" ? (
                    <img src={Delivery} alt="Delivery" />
                  ) : block_type === "Address Validation" ? (
                    <img src={Address} alt="Address" />
                  ) : block_type === "Custom Styling and Branding" ? (
                    <img src={styling} alt="styling" />
                  ) : block_type === "Age Verification" ? (
                    <img src={Age} alt="Age" />
                  ) : block_type === "Dynamic Content" ? (
                    <img src={Dynamic} alt="Dynamic" />
                  ) : block_type === "Static Content" ? (
                    <img src={staticWidget} alt="staticWidget" />
                  ) : block_type === "Checkbox Upsell" ? (
                    <img src={CheckboxUpsell} alt="Warranty" />
                  ) : block_type === "Line item content" ? (
                    <img src={LineItemContent} alt="LineItemContent" />
                  ) : block_type === "Line item edit & upsell" ? (
                    <img src={LineItemEditUpsell} alt="LineItemEditUpsell" />
                  ) : block_type === "Checkout Upsell" ? (
                    <img src={CheckoutUpsell} alt="styling" />
                  ) : block_type === "Free Shipping Upsell" ? (
                    <img src={FreeShippingUpsell} alt="Delivery" />
                  ) : (
                    ""
                  )}
                </span>
              </Box>
            </InlineStack>
          </IndexTable.Cell>
          <IndexTable.Cell>
            <InlineStack blockAlign="center" gap={200}>
              {freePlanActive == true &&
              (block_type == "Product Recommendations" ||
                block_type == "Warranty and Insurance" ||
                block_type == "Gift Wrap and Message Options" ||
                block_type == "Checkout Upsell" ||
                block_type == "Free Shipping Upsell" ||
                block_type == "Checkbox Upsell" ||
                block_type == "Line item edit & upsell") ? (
                <>
                  <div className={"allBlockLinkDiv"}>
                    <Tooltip content="Upgrade your subscription.">
                      <BlockStack>
                        <Text as="p" alignment="start" variant="headingSm">
                          {name}
                        </Text>
                        <Text as="p" alignment="start" variant="bodySm" tone="subdued">
                          {block_type}
                        </Text>
                      </BlockStack>
                    </Tooltip>
                  </div>
                </>
              ) : (
                <>
                  <Link
                    monochrome
                    removeUnderline
                    onClick={() =>
                      navigate(
                        block_type == "Product Recommendations"
                          ? "/product-recommendations"
                          : block_type == "Warranty and Insurance"
                          ? "/warranty-and-insurance"
                          : block_type == "Address Validation"
                          ? `/address-validation-and-autocompletion/${block_widget_id}`
                          : block_type == "Custom Checkout Fields"
                          ? `/custom-checkout-fields/${block_widget_id}`
                          : block_type == "Gift Wrap and Message Options"
                          ? `/gift-wrap-and-message/${block_widget_id}`
                          : block_type == "Delivery Date and Time Selection"
                          ? "/delivery-date-and-time-selection"
                          : block_type == "Custom Styling and Branding"
                          ? "/custom-styling-and-branding"
                          : block_type == "Age Verification"
                          ? "/age-verification"
                          : block_type == "Dynamic Content"
                          ? `/dynamic-content/${block_widget_id}`
                          : block_type == "Static Content"
                          ? "/static-content"
                          : block_type == "Free Shipping Upsell"
                          ? `/free-shipping-upsell/${block_widget_id}`
                          : block_type == "Checkout Upsell"
                          ? `/checkout-upsell/${block_widget_id}`
                          : block_type == "Checkbox Upsell"
                          ? `/checkbox-upsell/${block_widget_id}`
                          : block_type == "Line item content"
                          ? `/line-item-content/${block_widget_id}`
                          : block_type == "Line item edit & upsell"
                          ? `/line-item-edit-and-upsell/${block_widget_id}`
                          : "",
                      )
                    }
                  >
                    <BlockStack>
                      <Text as="p" alignment="start" variant="headingSm">
                        {name}
                      </Text>
                      <Text as="p" alignment="start" variant="bodySm" tone="subdued">
                        {block_type}
                      </Text>
                    </BlockStack>
                  </Link>
                </>
              )}
            </InlineStack>
          </IndexTable.Cell>
          <IndexTable.Cell>
            <Badge tone={status == 1 ? "success" : "warning"}>
              <Text as="span" variant="bodySm">
                {status == 1 ? "Active" : "Draft"}
              </Text>
            </Badge>
          </IndexTable.Cell>
          <IndexTable.Cell flush>
            {widget_code !== null &&
            block_type !== "Delivery Date and Time Selection" &&
            block_type !== "Age Verification" ? (
              <Text variant="bodyMd" fontWeight="bold" as="span">
                {freePlanActive == true &&
                (block_type == "Product Recommendations" ||
                  block_type == "Warranty and Insurance" ||
                  block_type == "Gift Wrap and Message Options" ||
                  block_type == "Checkout Upsell" ||
                  block_type == "Free Shipping Upsell" ||
                  block_type == "Checkbox Upsell" ||
                  block_type == "Line item edit & upsell") ? (
                  <>
                    <div className={"allBlockLinkDiv"}>
                      <Tooltip content="Upgrade your subscription.">
                        {/*<ButtonGroup gap="tight">*/}
                        {/*    <Button disabled={true}*/}
                        {/*        onClick={(event) => {*/}
                        {/*            event.stopPropagation(); // Prevent row click*/}
                        {/*            copyToClipboard(widget_code);*/}
                        {/*        }}*/}
                        {/*        icon={ClipboardMinor}*/}
                        {/*    ></Button>*/}
                        {/*    <Button disabled={true} variant="monochromePlain">{widget_code}</Button>*/}
                        {/*</ButtonGroup>*/}—
                      </Tooltip>
                    </div>
                  </>
                ) : (
                  <>
                    <ButtonGroup gap="tight">
                      <Tooltip content="Click here to Copy">
                        <Button
                          onClick={(event) => {
                            event.stopPropagation(); // Prevent row click
                            copyToClipboard(widget_code);
                          }}
                          icon={ClipboardMinor}
                        ></Button>
                      </Tooltip>
                      <Button variant="monochromePlain">{widget_code}</Button>
                    </ButtonGroup>
                  </>
                )}
              </Text>
            ) : (
              "—"
            )}
            {/* <Popover
                            fullWidth
                            preferredPosition="above"
                            active={appBlockPopoverActive}
                            activator={
                                <Button
                                    variant="tertiary"
                                    size="large"
                                    textAlign="left"
                                    fullWidth
                                    onClick={(event) => {
                                        event.stopPropagation(); // Prevent row click
                                        toggleAppBlockPopoverActive();
                                    }}
                                >
                                    <Box
                                        paddingBlockStart={200}
                                        paddingBlockEnd={200}
                                    >
                                        {widget_code}
                                    </Box>
                                </Button>
                            }
                            autofocusTarget="first-node"
                            onClose={toggleAppBlockPopoverActive}
                        >
                            <ActionList
                                actionRole="menuitem"
                                items={[
                                    { content: "Import" },
                                    { content: "Export" },
                                ]}
                            />
                        </Popover> */}
          </IndexTable.Cell>
          <IndexTable.Cell>{has_rule == null || has_rule == "0" ? "—" : "Has rules"}</IndexTable.Cell>
        </IndexTable.Row>
      );
    },
  );

  const pages = [
    { name: "Checkout Blocks", href: "/checkout-blocks", current: false },
    { name: "All blocks", href: "#", current: false },
  ];
  return (
    <>
       {/*<BreadCrumbs pages={pages} />*/}

      {loading ? (
        <SkeltonPageForTable />
      ) : (
        <Page
          title="All blocks"
          // subtitle={
            // <BlockStack style={{justifyContent:'start'}}>
            // <img style={{width:'10px'}} src={'/web/frontend/assets/userGuid.svg'} /> <Link url={'https://script-and-theory.gitbook.io/all-in-one-commerce-docs/checkout-blocks/blocks'} removeUnderline={true} monochrome={'6d7175'} external={'6d7175'} target={'_blank'}>User guide</Link>
            // </BlockStack>
          // }
          primaryAction={
            <Button variant="primary" onClick={() => navigate("/blocks/templates")}>
              Create block
            </Button>
          }
        >
          <Layout>
            <Layout.Section variant="fullWidth">
              <Card padding="0">
                <IndexTable
                  resourceName={resourceName}
                  itemCount={allBlocks.length}
                  selectedItemsCount={allResourcesSelected ? "All" : selectedResources.length}
                  onSelectionChange={handleSelectionChange}
                  selectable={false}
                  emptyState={emptyStateMarkup}
                  headings={[
                    { title: "" },
                    { title: "Name" },
                    { title: "Status" },
                    { title: "App block ID" },
                    { title: "Rules" },
                  ]}
                >
                  {rowMarkup}
                </IndexTable>
              </Card>
            </Layout.Section>
            <Layout.Section></Layout.Section>
            <Layout.Section></Layout.Section>
          </Layout>
          {toastErrorMsg}
          {toastSuccessMsg}
        </Page>
      )}
    </>
  );
}
