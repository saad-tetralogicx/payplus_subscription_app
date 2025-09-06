import {
  ActionList,
  BlockStack,
  Box,
  Button,
  ButtonGroup,
  Card,
  EmptySearchResult,
  Grid,
  Icon,
  IndexTable,
  InlineStack,
  Layout,
  LegacyCard,
  LegacyStack,
  Page,
  SkeletonBodyText,
  SkeletonDisplayText,
  SkeletonPage,
  SkeletonThumbnail,
  Spinner,
  Tag,
  Text,
  TextContainer,
  TextField,
  Thumbnail,
  Toast,
  Tooltip,
  useIndexResourceState,
} from "@shopify/polaris";

import axios from "axios";
import React, { useCallback, useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getSessionToken } from "@shopify/app-bridge-utils";
import { useAppBridge } from "@shopify/app-bridge-react";
import { AppContext } from "../../components";
import {
  CartMajor,
  CashDollarMinor,
  CircleTickMajor,
  IncomingMajor,
  LocationMajor,
  PageMajor,
  SearchMinor,
  TickMinor,
  TickSmallMinor,
} from "@shopify/polaris-icons";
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
import { SkeltonPageForTable } from "../../components/global/SkeltonPage";
import BreadCrumbs from "../../components/BreadCrumbs";

const Templates = () => {
  const navigate = useNavigate();
  const appBridge = useAppBridge();
  const { apiUrl, selectedApp, setSelectedApp } = useContext(AppContext);
  const [sessionData, setSessionData] = useState("");
  const [allWidgetData, setAllWidgetData] = useState(null);
  const [shopWidgetData, setShopWidgetData] = useState(null);
  const [appSubscription, setAppSubscription] = useState("");
  const [freePlanActive, setFreePlanActive] = useState(false);
  const [storeStatus, setStoreStatus] = useState(false);
  const [toggleLoadData, setToggleLoadData] = useState(true);
  const [errorToast, setErrorToast] = useState(false);
  const [successToast, setSuccessToast] = useState(false);
  const [toastMsg, setToastMsg] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadingState, setLoadingState] = useState(false);
  const [btnLoading, setBtnLoading] = useState(false);
  const [textFieldValue, setTextFieldValue] = useState("");
  const [category, setCategory] = useState("all");
  const [categoryStep, setCategoryStep] = useState("checkout");

  const toggleErrorMsgActive = useCallback(() => setErrorToast((errorToast) => !errorToast), []);
  const toggleSuccessMsgActive = useCallback(() => setSuccessToast((successToast) => !successToast), []);

  const toastErrorMsg = errorToast ? <Toast content={toastMsg} error onDismiss={toggleErrorMsgActive} /> : null;

  const toastSuccessMsg = successToast ? <Toast content={toastMsg} onDismiss={toggleSuccessMsgActive} /> : null;

  useEffect(() => {
    if (selectedApp !== "Checkout_Blocks") {
      setSelectedApp("Checkout_Blocks");
    }
  }, [selectedApp]);

  const fetchData = async (searchText) => {
    let sessionToken = await getSessionToken(appBridge);
    try {
      const response = await axios.get(`${apiUrl}all-widgets?search=${searchText}`, {
        headers: {
          Authorization: `Bearer ${sessionToken}`,
        },
      });
      if (response?.status == 200) {
        if (response?.data?.status == "success") {
          setSessionData(response.data?.session);
          setAllWidgetData(response.data?.all_widgets == null ? [] : response.data?.all_widgets);
          setShopWidgetData(response.data?.shop_widgets == null ? [] : response.data?.shop_widgets);
          setStoreStatus(true);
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
        } else {
          setStoreStatus(false);
          setErrorToast(true);
          setToastMsg(response?.data?.message);
        }

        setLoading(false);
        setBtnLoading(false);
      }
    } catch (error) {
      setLoading(false);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData(textFieldValue);
  }, [textFieldValue]);
  useEffect(() => {
    console.log("appSubscription.....", appSubscription);
  }, [appSubscription]);

  const handleTextFieldChange = useCallback((value) => setTextFieldValue(value), []);

  const handleClearButtonClick = useCallback(() => setTextFieldValue(""), []);

  const resourceName = {
    singular: "order",
    plural: "orders",
  };

  const IncreaseRevenueWidgets = (
    <>
      {allWidgetData?.filter((widget) => widget?.widget_category === "Increase revenue")?.length ? (
        <IndexTable.Row id="first-row">
          <IndexTable.Cell id="template-checkout_bump" as="th" colSpan={4} scope="colgroup">
            <Box paddingBlockStart={150} paddingBlockEnd={150}>
              <BlockStack>
                <Text as="p" variant="headingMd">
                  Increase revenue
                </Text>
                <Text as="p" variant="bodySm" tone="subdued">
                  Increase revenue and boost conversions with these blocks.
                </Text>
              </BlockStack>
            </Box>
          </IndexTable.Cell>
        </IndexTable.Row>
      ) : (
        ""
      )}
      {allWidgetData?.length &&
        allWidgetData?.map(
          ({ id, name, description, widget_type, widget_category }, index) =>
            widget_category === "Increase revenue" && (
              <IndexTable.Row id={id} key={name} position={index}>
                <IndexTable.Cell width="20">
                  <button type="button" class="Polaris-Link">
                    <span class="Polaris-Thumbnail Polaris-Thumbnail--sizeMedium">
                      <span class="Polaris-Icon !w-[30px] !h-[30px]">
                        {widget_type === "product recommendation" ? (
                          <img src={productRecommendation} alt="" />
                        ) : widget_type === "warranty and insurance options" ? (
                          <img src={Warranty} alt="" />
                        ) : widget_type === "custom checkout fields" ? (
                          <img src={Custom} alt="" />
                        ) : widget_type === "gift wrap and message options" ? (
                          <img src={Gift} alt="" />
                        ) : widget_type === "delivery date and time selection" ? (
                          <img src={Delivery} alt="" />
                        ) : widget_type === "address validation and autocompletion" ? (
                          <img src={Address} alt="" />
                        ) : widget_type === "custom styling and branding" ? (
                          <img src={styling} alt="" />
                        ) : widget_type === "age verification" ? (
                          <img src={Age} alt="" />
                        ) : widget_type === "dynamic content" ? (
                          <img src={Dynamic} alt="" />
                        ) : widget_type === "static content" ? (
                          <img src={staticWidget} alt="" />
                        ) : widget_type === "checkout upsell" ? (
                          <img src={CheckoutUpsell} alt="" />
                        ) : widget_type === "checkbox upsell" ? (
                          <img src={CheckboxUpsell} alt="" />
                        ) : widget_type === "line item edit & upsell" ? (
                          <img src={LineItemEditUpsell} alt="" />
                        ) : widget_type === "line item content" ? (
                          <img src={LineItemContent} alt="" />
                        ) : widget_type === "shipping & payment icons" ? (
                          <img src={ShippingPaymentIcons} alt="" />
                        ) : widget_type === "free shipping upsell" ? (
                          <img src={FreeShippingUpsell} alt="" />
                        ) : (
                          ""
                        )}
                      </span>
                    </span>
                  </button>
                </IndexTable.Cell>
                <IndexTable.Cell>
                  <BlockStack>
                    <Button size="medium" textAlign="start" variant="monochromePlain" removeUnderline>
                      <Text as="h2" variant="headingMd">
                        {name}
                      </Text>
                    </Button>
                    <div
                      style={{
                        width: "100%",
                        overflowWrap: "break-word",
                        whiteSpace: "normal",
                      }}
                    >
                      <span class="Polaris-Text--root Polaris-Text--subdued">{description}</span>
                    </div>
                  </BlockStack>
                </IndexTable.Cell>
                <IndexTable.Cell>
                  {freePlanActive == true &&
                  (widget_type == "product recommendation" ||
                    widget_type == "warranty and insurance options" ||
                    widget_type == "gift wrap and message options" ||
                    widget_type == "checkout upsell" ||
                    widget_type == "free shipping upsell" ||
                    widget_type == "checkbox upsell" ||
                    widget_type == "line item edit & upsell") ? (
                    <>
                      <Tooltip content="Upgrade your subscription.">
                        <Button
                          disabled={
                            freePlanActive == true &&
                            (widget_type == "product recommendation" ||
                              widget_type == "warranty and insurance options" ||
                              widget_type == "gift wrap and message options" ||
                              widget_type == "checkout upsell" ||
                              widget_type == "free shipping upsell" ||
                              widget_type == "checkbox upsell" ||
                              widget_type == "line item edit & upsell")
                              ? true
                              : false
                          }
                          variant="primary"
                          size="large"
                          textAlign="center"
                          fullWidth
                          onClick={() =>
                            navigate(
                              widget_type == "product recommendation"
                                ? "/product-recommendations"
                                : widget_type == "warranty and insurance options"
                                ? "/warranty-and-insurance"
                                : widget_type == "address validation and autocompletion"
                                ? "/address-validation-and-autocompletion/new"
                                : widget_type == "custom checkout fields"
                                ? "/custom-checkout-fields/new"
                                : widget_type == "gift wrap and message options"
                                ? "/gift-wrap-and-message/new"
                                : widget_type == "delivery date and time selection"
                                ? "/delivery-date-and-time-selection"
                                : widget_type == "custom styling and branding"
                                ? "/custom-styling-and-branding"
                                : widget_type == "age verification"
                                ? "/age-verification"
                                : widget_type == "dynamic content"
                                ? "/dynamic-content/new"
                                : widget_type == "static content"
                                ? "/static-content"
                                : widget_type == "checkout upsell"
                                ? "/checkout-upsell/new"
                                : widget_type == "free shipping upsell"
                                ? "/free-shipping-upsell/new"
                                : widget_type == "checkbox upsell"
                                ? "/checkbox-upsell/new"
                                : widget_type == "shipping & payment icons"
                                ? "/payment-icons"
                                : widget_type == "line item content"
                                ? "/line-item-content/new"
                                : widget_type == "line item edit & upsell"
                                ? "/line-item-edit-and-upsell/new"
                                : "",
                            )
                          }
                        >
                          <Text as="p" fontWeight="medium">
                            Select block
                          </Text>
                        </Button>
                      </Tooltip>
                    </>
                  ) : (
                    <>
                      <Button
                        disabled={
                          freePlanActive == true &&
                          (widget_type == "product recommendation" ||
                            widget_type == "warranty and insurance options" ||
                            widget_type == "gift wrap and message options" ||
                            widget_type == "checkout upsell" ||
                            widget_type == "free shipping upsell" ||
                            widget_type == "checkbox upsell" ||
                            widget_type == "line item edit & upsell")
                            ? true
                            : false
                        }
                        variant="primary"
                        size="large"
                        textAlign="center"
                        fullWidth
                        onClick={() =>
                          navigate(
                            widget_type == "product recommendation"
                              ? "/product-recommendations"
                              : widget_type == "warranty and insurance options"
                              ? "/warranty-and-insurance"
                              : widget_type == "address validation and autocompletion"
                              ? "/address-validation-and-autocompletion/new"
                              : widget_type == "custom checkout fields"
                              ? "/custom-checkout-fields/new"
                              : widget_type == "gift wrap and message options"
                              ? "/gift-wrap-and-message/new"
                              : widget_type == "delivery date and time selection"
                              ? "/delivery-date-and-time-selection"
                              : widget_type == "custom styling and branding"
                              ? "/custom-styling-and-branding"
                              : widget_type == "age verification"
                              ? "/age-verification"
                              : widget_type == "dynamic content"
                              ? "/dynamic-content/new"
                              : widget_type == "static content"
                              ? "/static-content"
                              : widget_type == "checkout upsell"
                              ? "/checkout-upsell/new"
                              : widget_type == "free shipping upsell"
                              ? "/free-shipping-upsell/new"
                              : widget_type == "checkbox upsell"
                              ? "/checkbox-upsell/new"
                              : widget_type == "shipping & payment icons"
                              ? "/payment-icons"
                              : widget_type == "line item content"
                              ? "/line-item-content/new"
                              : widget_type == "line item edit & upsell"
                              ? "/line-item-edit-and-upsell/new"
                              : "",
                          )
                        }
                      >
                        <Text as="p" fontWeight="medium">
                          Select block
                        </Text>
                      </Button>
                    </>
                  )}
                </IndexTable.Cell>
              </IndexTable.Row>
            ),
        )}
    </>
  );

  const ExtendCheckoutWidgets = (
    <>
      {allWidgetData?.filter(
        (widget) =>
          widget?.widget_category === "Extend checkout" && widget?.widget_type !== "custom styling and branding",
      )?.length ? (
        <IndexTable.Row id="first-row">
          <IndexTable.Cell id="template-checkout_bump" as="th" colSpan={4} scope="colgroup">
            <Box paddingBlockStart={150} paddingBlockEnd={150}>
              <BlockStack>
                <Text as="p" variant="headingMd">
                  Extend checkout
                </Text>
                <Text as="p" variant="bodySm" tone="subdued">
                  Display custom fields and content to customers within checkout.
                </Text>
              </BlockStack>
            </Box>
          </IndexTable.Cell>
        </IndexTable.Row>
      ) : (
        ""
      )}
      {allWidgetData?.length &&
        allWidgetData?.map(({ id, name, description, widget_type, widget_category }, index) =>
          widget_category === "Extend checkout" &&
          widget_type !== "custom styling and branding" &&
          (category == "all" || category == "extend_checkout") &&
          categoryStep == "checkout" ? (
            <IndexTable.Row id={id} key={name} position={index}>
              <IndexTable.Cell width="20">
                <button type="button" class="Polaris-Link">
                  <span class="Polaris-Thumbnail Polaris-Thumbnail--sizeMedium">
                    <span class="Polaris-Icon !w-[30px] !h-[30px]">
                      {widget_type === "product recommendation" ? (
                        <img src={productRecommendation} alt="" />
                      ) : widget_type === "warranty and insurance options" ? (
                        <img src={Warranty} alt="" />
                      ) : widget_type === "custom checkout fields" ? (
                        <img src={Custom} alt="" />
                      ) : widget_type === "gift wrap and message options" ? (
                        <img src={Gift} alt="" />
                      ) : widget_type === "delivery date and time selection" ? (
                        <img src={Delivery} alt="" />
                      ) : widget_type === "address validation and autocompletion" ? (
                        <img src={Address} alt="" />
                      ) : widget_type === "custom styling and branding" ? (
                        <img src={styling} alt="" />
                      ) : widget_type === "age verification" ? (
                        <img src={Age} alt="" />
                      ) : widget_type === "dynamic content" ? (
                        <img src={Dynamic} alt="" />
                      ) : widget_type === "static content" ? (
                        <img src={staticWidget} alt="" />
                      ) : widget_type === "checkout upsell" ? (
                        <img src={CheckoutUpsell} alt="" />
                      ) : widget_type === "checkbox upsell" ? (
                        <img src={CheckboxUpsell} alt="" />
                      ) : widget_type === "line item edit & upsell" ? (
                        <img src={LineItemEditUpsell} alt="" />
                      ) : widget_type === "line item content" ? (
                        <img src={LineItemContent} alt="" />
                      ) : widget_type === "shipping & payment icons" ? (
                        <img src={ShippingPaymentIcons} alt="" />
                      ) : widget_type === "free shipping upsell" ? (
                        <img src={FreeShippingUpsell} alt="" />
                      ) : (
                        ""
                      )}
                    </span>
                  </span>
                </button>
              </IndexTable.Cell>
              <IndexTable.Cell>
                <BlockStack>
                  <Button size="medium" textAlign="start" variant="monochromePlain" removeUnderline>
                    <Text as="h2" variant="headingMd">
                      {name}
                    </Text>
                  </Button>
                  <div
                    style={{
                      width: "100%",
                      overflowWrap: "break-word",
                      whiteSpace: "normal",
                    }}
                  >
                    <span class="Polaris-Text--root Polaris-Text--subdued">{description}</span>
                  </div>
                </BlockStack>
              </IndexTable.Cell>
              <IndexTable.Cell>
                {freePlanActive == true &&
                (widget_type == "product recommendation" ||
                  widget_type == "warranty and insurance options" ||
                  widget_type == "gift wrap and message options" ||
                  widget_type == "checkout upsell" ||
                  widget_type == "free shipping upsell" ||
                  widget_type == "checkbox upsell" ||
                  widget_type == "line item edit & upsell") ? (
                  <>
                    <Tooltip content="Upgrade your subscription.">
                      <Button
                        variant="primary"
                        disabled={
                          freePlanActive == true &&
                          (widget_type == "product recommendation" ||
                            widget_type == "warranty and insurance options" ||
                            widget_type == "gift wrap and message options" ||
                            widget_type == "checkout upsell" ||
                            widget_type == "free shipping upsell" ||
                            widget_type == "checkbox upsell" ||
                            widget_type == "line item edit & upsell")
                            ? true
                            : false
                        }
                        size="large"
                        textAlign="center"
                        fullWidth
                        onClick={() =>
                          navigate(
                            widget_type == "product recommendation"
                              ? "/product-recommendations"
                              : widget_type == "warranty and insurance options"
                              ? "/warranty-and-insurance"
                              : widget_type == "address validation and autocompletion"
                              ? "/address-validation-and-autocompletion/new"
                              : widget_type == "custom checkout fields"
                              ? "/custom-checkout-fields/new"
                              : widget_type == "gift wrap and message options"
                              ? "/gift-wrap-and-message/new"
                              : widget_type == "delivery date and time selection"
                              ? "/delivery-date-and-time-selection"
                              : widget_type == "custom styling and branding"
                              ? "/custom-styling-and-branding"
                              : widget_type == "age verification"
                              ? "/age-verification"
                              : widget_type == "dynamic content"
                              ? "/dynamic-content/new"
                              : widget_type == "static content"
                              ? "/static-content"
                              : widget_type == "checkout upsell"
                              ? "/checkout-upsell/new"
                              : widget_type == "free shipping upsell"
                              ? "/free-shipping-upsell/new"
                              : widget_type == "checkbox upsell"
                              ? "/checkbox-upsell/new"
                              : widget_type == "shipping & payment icons"
                              ? "/payment-icons"
                              : widget_type == "line item content"
                              ? "/line-item-content/new"
                              : widget_type == "line item edit & upsell"
                              ? "/line-item-edit-and-upsell/new"
                              : "",
                          )
                        }
                      >
                        <Text as="p" fontWeight="medium">
                          Select block
                        </Text>
                      </Button>
                    </Tooltip>
                  </>
                ) : (
                  <>
                    <Button
                      variant="primary"
                      disabled={
                        freePlanActive == true &&
                        (widget_type == "product recommendation" ||
                          widget_type == "warranty and insurance options" ||
                          widget_type == "gift wrap and message options" ||
                          widget_type == "checkout upsell" ||
                          widget_type == "free shipping upsell" ||
                          widget_type == "checkbox upsell" ||
                          widget_type == "line item edit & upsell")
                          ? true
                          : false
                      }
                      size="large"
                      textAlign="center"
                      fullWidth
                      onClick={() =>
                        navigate(
                          widget_type == "product recommendation"
                            ? "/product-recommendations"
                            : widget_type == "warranty and insurance options"
                            ? "/warranty-and-insurance"
                            : widget_type == "address validation and autocompletion"
                            ? "/address-validation-and-autocompletion/new"
                            : widget_type == "custom checkout fields"
                            ? "/custom-checkout-fields/new"
                            : widget_type == "gift wrap and message options"
                            ? "/gift-wrap-and-message/new"
                            : widget_type == "delivery date and time selection"
                            ? "/delivery-date-and-time-selection"
                            : widget_type == "custom styling and branding"
                            ? "/custom-styling-and-branding"
                            : widget_type == "age verification"
                            ? "/age-verification"
                            : widget_type == "dynamic content"
                            ? "/dynamic-content/new"
                            : widget_type == "static content"
                            ? "/static-content"
                            : widget_type == "checkout upsell"
                            ? "/checkout-upsell/new"
                            : widget_type == "free shipping upsell"
                            ? "/free-shipping-upsell/new"
                            : widget_type == "checkbox upsell"
                            ? "/checkbox-upsell/new"
                            : widget_type == "shipping & payment icons"
                            ? "/payment-icons"
                            : widget_type == "line item content"
                            ? "/line-item-content/new"
                            : widget_type == "line item edit & upsell"
                            ? "/line-item-edit-and-upsell/new"
                            : "",
                        )
                      }
                    >
                      <Text as="p" fontWeight="medium">
                        Select block
                      </Text>
                    </Button>
                  </>
                )}
              </IndexTable.Cell>
            </IndexTable.Row>
          ) : (
            widget_category === "Extend checkout" &&
            widget_type !== "custom styling and branding" &&
            widget_type !== "custom checkout fields" &&
            widget_type !== "gift wrap and message options" &&
            widget_type !== "delivery date and time selection" && (
              <IndexTable.Row id={id} key={name} position={index}>
                <IndexTable.Cell width="20">
                  <button type="button" class="Polaris-Link">
                    <span class="Polaris-Thumbnail Polaris-Thumbnail--sizeMedium">
                      <span class="Polaris-Icon !w-[30px] !h-[30px]">
                        {widget_type === "product recommendation" ? (
                          <img src={productRecommendation} alt="" />
                        ) : widget_type === "warranty and insurance options" ? (
                          <img src={Warranty} alt="" />
                        ) : widget_type === "custom checkout fields" ? (
                          <img src={Custom} alt="" />
                        ) : widget_type === "gift wrap and message options" ? (
                          <img src={Gift} alt="" />
                        ) : widget_type === "delivery date and time selection" ? (
                          <img src={Delivery} alt="" />
                        ) : widget_type === "address validation and autocompletion" ? (
                          <img src={Address} alt="" />
                        ) : widget_type === "custom styling and branding" ? (
                          <img src={styling} alt="" />
                        ) : widget_type === "age verification" ? (
                          <img src={Age} alt="" />
                        ) : widget_type === "dynamic content" ? (
                          <img src={Dynamic} alt="" />
                        ) : widget_type === "static content" ? (
                          <img src={staticWidget} alt="" />
                        ) : widget_type === "checkout upsell" ? (
                          <img src={CheckoutUpsell} alt="" />
                        ) : widget_type === "checkbox upsell" ? (
                          <img src={CheckboxUpsell} alt="" />
                        ) : widget_type === "line item edit & upsell" ? (
                          <img src={LineItemEditUpsell} alt="" />
                        ) : widget_type === "line item content" ? (
                          <img src={LineItemContent} alt="" />
                        ) : widget_type === "shipping & payment icons" ? (
                          <img src={ShippingPaymentIcons} alt="" />
                        ) : widget_type === "free shipping upsell" ? (
                          <img src={FreeShippingUpsell} alt="" />
                        ) : (
                          ""
                        )}
                      </span>
                    </span>
                  </button>
                </IndexTable.Cell>
                <IndexTable.Cell>
                  <BlockStack>
                    <Button size="medium" textAlign="start" variant="monochromePlain" removeUnderline>
                      <Text as="h2" variant="headingMd">
                        {name}
                      </Text>
                    </Button>
                    <div
                      style={{
                        width: "100%",
                        overflowWrap: "break-word",
                        whiteSpace: "normal",
                      }}
                    >
                      <span class="Polaris-Text--root Polaris-Text--subdued">{description}</span>
                    </div>
                  </BlockStack>
                </IndexTable.Cell>
                <IndexTable.Cell>
                  {freePlanActive == true &&
                  (widget_type == "product recommendation" ||
                    widget_type == "warranty and insurance options" ||
                    widget_type == "gift wrap and message options" ||
                    widget_type == "checkout upsell" ||
                    widget_type == "free shipping upsell" ||
                    widget_type == "checkbox upsell" ||
                    widget_type == "line item edit & upsell") ? (
                    <>
                      <Tooltip content="Upgrade your subscription.">
                        <Button
                          variant="primary"
                          disabled={
                            freePlanActive == true &&
                            (widget_type == "product recommendation" ||
                              widget_type == "warranty and insurance options" ||
                              widget_type == "gift wrap and message options" ||
                              widget_type == "checkout upsell" ||
                              widget_type == "free shipping upsell" ||
                              widget_type == "checkbox upsell" ||
                              widget_type == "line item edit & upsell")
                              ? true
                              : false
                          }
                          size="large"
                          textAlign="center"
                          fullWidth
                          onClick={() =>
                            navigate(
                              widget_type == "product recommendation"
                                ? "/product-recommendations"
                                : widget_type == "warranty and insurance options"
                                ? "/warranty-and-insurance"
                                : widget_type == "address validation and autocompletion"
                                ? "/address-validation-and-autocompletion/new"
                                : widget_type == "custom checkout fields"
                                ? "/custom-checkout-fields/new"
                                : widget_type == "gift wrap and message options"
                                ? "/gift-wrap-and-message/new"
                                : widget_type == "delivery date and time selection"
                                ? "/delivery-date-and-time-selection"
                                : widget_type == "custom styling and branding"
                                ? "/custom-styling-and-branding"
                                : widget_type == "age verification"
                                ? "/age-verification"
                                : widget_type == "dynamic content"
                                ? "/dynamic-content/new"
                                : widget_type == "static content"
                                ? "/static-content"
                                : widget_type == "checkout upsell"
                                ? "/checkout-upsell/new"
                                : widget_type == "free shipping upsell"
                                ? "/free-shipping-upsell/new"
                                : widget_type == "checkbox upsell"
                                ? "/checkbox-upsell/new"
                                : widget_type == "shipping & payment icons"
                                ? "/payment-icons"
                                : widget_type == "line item content"
                                ? "/line-item-content/new"
                                : widget_type == "line item edit & upsell"
                                ? "/line-item-edit-and-upsell/new"
                                : "",
                            )
                          }
                        >
                          <Text as="p" fontWeight="medium">
                            Select block
                          </Text>
                        </Button>
                      </Tooltip>
                    </>
                  ) : (
                    <>
                      <Button
                        variant="primary"
                        disabled={
                          freePlanActive == true &&
                          (widget_type == "product recommendation" ||
                            widget_type == "warranty and insurance options" ||
                            widget_type == "gift wrap and message options" ||
                            widget_type == "checkout upsell" ||
                            widget_type == "free shipping upsell" ||
                            widget_type == "checkbox upsell" ||
                            widget_type == "line item edit & upsell")
                            ? true
                            : false
                        }
                        size="large"
                        textAlign="center"
                        fullWidth
                        onClick={() =>
                          navigate(
                            widget_type == "product recommendation"
                              ? "/product-recommendations"
                              : widget_type == "warranty and insurance options"
                              ? "/warranty-and-insurance"
                              : widget_type == "address validation and autocompletion"
                              ? "/address-validation-and-autocompletion/new"
                              : widget_type == "custom checkout fields"
                              ? "/custom-checkout-fields/new"
                              : widget_type == "gift wrap and message options"
                              ? "/gift-wrap-and-message/new"
                              : widget_type == "delivery date and time selection"
                              ? "/delivery-date-and-time-selection"
                              : widget_type == "custom styling and branding"
                              ? "/custom-styling-and-branding"
                              : widget_type == "age verification"
                              ? "/age-verification"
                              : widget_type == "dynamic content"
                              ? "/dynamic-content/new"
                              : widget_type == "static content"
                              ? "/static-content"
                              : widget_type == "checkout upsell"
                              ? "/checkout-upsell/new"
                              : widget_type == "free shipping upsell"
                              ? "/free-shipping-upsell/new"
                              : widget_type == "checkbox upsell"
                              ? "/checkbox-upsell/new"
                              : widget_type == "shipping & payment icons"
                              ? "/payment-icons"
                              : widget_type == "line item content"
                              ? "/line-item-content/new"
                              : widget_type == "line item edit & upsell"
                              ? "/line-item-edit-and-upsell/new"
                              : "",
                          )
                        }
                      >
                        <Text as="p" fontWeight="medium">
                          Select block
                        </Text>
                      </Button>
                    </>
                  )}
                </IndexTable.Cell>
              </IndexTable.Row>
            )
          ),
        )}
    </>
  );

  const ValidationWidgets = (
    <>
      {allWidgetData?.filter((widget) => widget?.widget_category === "Validation")?.length ? (
        <IndexTable.Row id="first-row">
          <IndexTable.Cell id="template-checkout_bump" as="th" colSpan={4} scope="colgroup">
            <Box paddingBlockStart={150} paddingBlockEnd={150}>
              <BlockStack>
                <Text as="p" variant="headingMd">
                  Validation
                </Text>
                <Text as="p" variant="bodySm" tone="subdued">
                  Conditionally block checkout with these blocks.
                </Text>
              </BlockStack>
            </Box>
          </IndexTable.Cell>
        </IndexTable.Row>
      ) : (
        ""
      )}
      {allWidgetData?.length &&
        allWidgetData?.map(
          ({ id, name, description, widget_type, widget_category }, index) =>
            widget_category === "Validation" && (
              <IndexTable.Row id={id} key={name} position={index}>
                <IndexTable.Cell width="20">
                  <button type="button" class="Polaris-Link">
                    <span class="Polaris-Thumbnail Polaris-Thumbnail--sizeMedium">
                      <span class="Polaris-Icon !w-[30px] !h-[30px]">
                        {widget_type === "product recommendation" ? (
                          <img src={productRecommendation} alt="" />
                        ) : widget_type === "warranty and insurance options" ? (
                          <img src={Warranty} alt="" />
                        ) : widget_type === "custom checkout fields" ? (
                          <img src={Custom} alt="" />
                        ) : widget_type === "gift wrap and message options" ? (
                          <img src={Gift} alt="" />
                        ) : widget_type === "delivery date and time selection" ? (
                          <img src={Delivery} alt="" />
                        ) : widget_type === "address validation and autocompletion" ? (
                          <img src={Address} alt="" />
                        ) : widget_type === "custom styling and branding" ? (
                          <img src={styling} alt="" />
                        ) : widget_type === "age verification" ? (
                          <img src={Age} alt="" />
                        ) : widget_type === "dynamic content" ? (
                          <img src={Dynamic} alt="" />
                        ) : widget_type === "static content" ? (
                          <img src={staticWidget} alt="" />
                        ) : widget_type === "checkout upsell" ? (
                          <img src={CheckoutUpsell} alt="" />
                        ) : widget_type === "checkbox upsell" ? (
                          <img src={CheckboxUpsell} alt="" />
                        ) : widget_type === "line item edit & upsell" ? (
                          <img src={LineItemEditUpsell} alt="" />
                        ) : widget_type === "line item content" ? (
                          <img src={LineItemContent} alt="" />
                        ) : widget_type === "shipping & payment icons" ? (
                          <img src={ShippingPaymentIcons} alt="" />
                        ) : widget_type === "free shipping upsell" ? (
                          <img src={FreeShippingUpsell} alt="" />
                        ) : (
                          ""
                        )}
                      </span>
                    </span>
                  </button>
                </IndexTable.Cell>
                <IndexTable.Cell>
                  <BlockStack>
                    <Button size="medium" textAlign="start" variant="monochromePlain" removeUnderline>
                      <Text as="h2" variant="headingMd">
                        {name}
                      </Text>
                    </Button>
                    <div
                      style={{
                        width: "100%",
                        overflowWrap: "break-word",
                        whiteSpace: "normal",
                      }}
                    >
                      <span class="Polaris-Text--root Polaris-Text--subdued">{description}</span>
                    </div>
                  </BlockStack>
                </IndexTable.Cell>
                <IndexTable.Cell>
                  {freePlanActive == true &&
                  (widget_type == "product recommendation" ||
                    widget_type == "warranty and insurance options" ||
                    widget_type == "gift wrap and message options" ||
                    widget_type == "checkout upsell" ||
                    widget_type == "free shipping upsell" ||
                    widget_type == "checkbox upsell" ||
                    widget_type == "line item edit & upsell") ? (
                    <>
                      <Tooltip content="Upgrade your subscription.">
                        <Button
                          variant="primary"
                          disabled={
                            freePlanActive == true &&
                            (widget_type == "product recommendation" ||
                              widget_type == "warranty and insurance options" ||
                              widget_type == "gift wrap and message options" ||
                              widget_type == "checkout upsell" ||
                              widget_type == "free shipping upsell" ||
                              widget_type == "checkbox upsell" ||
                              widget_type == "line item edit & upsell")
                              ? true
                              : false
                          }
                          size="large"
                          textAlign="center"
                          fullWidth
                          onClick={() =>
                            navigate(
                              widget_type == "product recommendation"
                                ? "/product-recommendations"
                                : widget_type == "warranty and insurance options"
                                ? "/warranty-and-insurance"
                                : widget_type == "address validation and autocompletion"
                                ? "/address-validation-and-autocompletion/new"
                                : widget_type == "custom checkout fields"
                                ? "/custom-checkout-fields/new"
                                : widget_type == "gift wrap and message options"
                                ? "/gift-wrap-and-message/new"
                                : widget_type == "delivery date and time selection"
                                ? "/delivery-date-and-time-selection"
                                : widget_type == "custom styling and branding"
                                ? "/custom-styling-and-branding"
                                : widget_type == "age verification"
                                ? "/age-verification"
                                : widget_type == "dynamic content"
                                ? "/dynamic-content/new"
                                : widget_type == "static content"
                                ? "/static-content"
                                : widget_type == "checkout upsell"
                                ? "/checkout-upsell/new"
                                : widget_type == "free shipping upsell"
                                ? "/free-shipping-upsell/new"
                                : widget_type == "checkbox upsell"
                                ? "/checkbox-upsell/new"
                                : widget_type == "shipping & payment icons"
                                ? "/payment-icons"
                                : widget_type == "line item content"
                                ? "/line-item-content/new"
                                : widget_type == "line item edit & upsell"
                                ? "/line-item-edit-and-upsell/new"
                                : "",
                            )
                          }
                        >
                          <Text as="p" fontWeight="medium">
                            Select block
                          </Text>
                        </Button>
                      </Tooltip>
                    </>
                  ) : (
                    <>
                      <Button
                        variant="primary"
                        disabled={
                          freePlanActive == true &&
                          (widget_type == "product recommendation" ||
                            widget_type == "warranty and insurance options" ||
                            widget_type == "gift wrap and message options" ||
                            widget_type == "checkout upsell" ||
                            widget_type == "free shipping upsell" ||
                            widget_type == "checkbox upsell" ||
                            widget_type == "line item edit & upsell")
                            ? true
                            : false
                        }
                        size="large"
                        textAlign="center"
                        fullWidth
                        onClick={() =>
                          navigate(
                            widget_type == "product recommendation"
                              ? "/product-recommendations"
                              : widget_type == "warranty and insurance options"
                              ? "/warranty-and-insurance"
                              : widget_type == "address validation and autocompletion"
                              ? "/address-validation-and-autocompletion/new"
                              : widget_type == "custom checkout fields"
                              ? "/custom-checkout-fields/new"
                              : widget_type == "gift wrap and message options"
                              ? "/gift-wrap-and-message/new"
                              : widget_type == "delivery date and time selection"
                              ? "/delivery-date-and-time-selection"
                              : widget_type == "custom styling and branding"
                              ? "/custom-styling-and-branding"
                              : widget_type == "age verification"
                              ? "/age-verification"
                              : widget_type == "dynamic content"
                              ? "/dynamic-content/new"
                              : widget_type == "static content"
                              ? "/static-content"
                              : widget_type == "checkout upsell"
                              ? "/checkout-upsell/new"
                              : widget_type == "free shipping upsell"
                              ? "/free-shipping-upsell/new"
                              : widget_type == "checkbox upsell"
                              ? "/checkbox-upsell/new"
                              : widget_type == "shipping & payment icons"
                              ? "/payment-icons"
                              : widget_type == "line item content"
                              ? "/line-item-content/new"
                              : widget_type == "line item edit & upsell"
                              ? "/line-item-edit-and-upsell/new"
                              : "",
                          )
                        }
                      >
                        <Text as="p" fontWeight="medium">
                          Select block
                        </Text>
                      </Button>
                    </>
                  )}
                </IndexTable.Cell>
              </IndexTable.Row>
            ),
        )}
    </>
  );

  const ReadyMadeWidgets = (
    <>
      <IndexTable.Row id="first-row">
        <IndexTable.Cell id="template-checkout_bump" as="th" colSpan={4} scope="colgroup">
          <Box paddingBlockStart={150} paddingBlockEnd={150}>
            <BlockStack>
              <Text as="p" variant="headingMd">
                Ready Made Widgets
              </Text>
              {/* <Text as="p" variant="bodySm" tone="subdued">
                                These are
                            </Text> */}
            </BlockStack>
          </Box>
        </IndexTable.Cell>
      </IndexTable.Row>
      {allWidgetData?.length &&
        allWidgetData?.map(
          ({ id, name, description, widget_type, widget_category }, index) =>
            widget_type !== "dynamic content" &&
            widget_type !== "static content" &&
            widget_type !== "checkout upsell" &&
            widget_type !== "checkbox upsell" &&
            widget_type !== "line item edit & upsell" &&
            widget_type !== "line item content" &&
            widget_type !== "free shipping upsell" &&
            widget_type !== "shipping & payment icons" && (
              <IndexTable.Row id={id} key={name} position={index}>
                <IndexTable.Cell width="20">
                  <button type="button" class="Polaris-Link">
                    <span class="Polaris-Thumbnail Polaris-Thumbnail--sizeMedium">
                      <span class="Polaris-Icon !w-[30px] !h-[30px]">
                        {widget_type === "product recommendation" ? (
                          <img src={productRecommendation} alt="" />
                        ) : widget_type === "warranty and insurance options" ? (
                          <img src={Warranty} alt="" />
                        ) : widget_type === "custom checkout fields" ? (
                          <img src={Custom} alt="" />
                        ) : widget_type === "gift wrap and message options" ? (
                          <img src={Gift} alt="" />
                        ) : widget_type === "delivery date and time selection" ? (
                          <img src={Delivery} alt="" />
                        ) : widget_type === "address validation and autocompletion" ? (
                          <img src={Address} alt="" />
                        ) : widget_type === "custom styling and branding" ? (
                          <img src={styling} alt="" />
                        ) : widget_type === "age verification" ? (
                          <img src={Age} alt="" />
                        ) : widget_type === "dynamic content" ? (
                          <img src={Dynamic} alt="" />
                        ) : widget_type === "static content" ? (
                          <img src={staticWidget} alt="" />
                        ) : widget_type === "checkout upsell" ? (
                          <img src={CheckoutUpsell} alt="" />
                        ) : widget_type === "checkbox upsell" ? (
                          <img src={CheckboxUpsell} alt="" />
                        ) : widget_type === "line item edit & upsell" ? (
                          <img src={LineItemEditUpsell} alt="" />
                        ) : widget_type === "line item content" ? (
                          <img src={LineItemContent} alt="" />
                        ) : widget_type === "shipping & payment icons" ? (
                          <img src={ShippingPaymentIcons} alt="" />
                        ) : widget_type === "free shipping upsell" ? (
                          <img src={FreeShippingUpsell} alt="" />
                        ) : (
                          ""
                        )}
                      </span>
                    </span>
                  </button>
                </IndexTable.Cell>
                <IndexTable.Cell>
                  <BlockStack>
                    <Button size="medium" textAlign="start" variant="monochromePlain" removeUnderline>
                      <Text as="h2" variant="headingMd">
                        {name}
                      </Text>
                    </Button>
                    <div
                      style={{
                        width: "100%",
                        overflowWrap: "break-word",
                        whiteSpace: "normal",
                      }}
                    >
                      <span class="Polaris-Text--root Polaris-Text--subdued">{description}</span>
                    </div>
                  </BlockStack>
                </IndexTable.Cell>
                <IndexTable.Cell>
                  {freePlanActive == true &&
                  (widget_type == "product recommendation" ||
                    widget_type == "warranty and insurance options" ||
                    widget_type == "gift wrap and message options" ||
                    widget_type == "checkout upsell" ||
                    widget_type == "free shipping upsell" ||
                    widget_type == "checkbox upsell" ||
                    widget_type == "line item edit & upsell") ? (
                    <>
                      <Tooltip content="Upgrade your subscription.">
                        <Button
                          disabled={
                            freePlanActive == true &&
                            (widget_type == "product recommendation" ||
                              widget_type == "warranty and insurance options" ||
                              widget_type == "gift wrap and message options" ||
                              widget_type == "checkout upsell" ||
                              widget_type == "free shipping upsell" ||
                              widget_type == "checkbox upsell" ||
                              widget_type == "line item edit & upsell")
                              ? true
                              : false
                          }
                          variant="primary"
                          size="large"
                          textAlign="center"
                          fullWidth
                          onClick={() =>
                            navigate(
                              widget_type == "product recommendation"
                                ? "/product-recommendations"
                                : widget_type == "warranty and insurance options"
                                ? "/warranty-and-insurance"
                                : widget_type == "address validation and autocompletion"
                                ? "/address-validation-and-autocompletion/new"
                                : widget_type == "custom checkout fields"
                                ? "/custom-checkout-fields/new"
                                : widget_type == "gift wrap and message options"
                                ? "/gift-wrap-and-message/new"
                                : widget_type == "delivery date and time selection"
                                ? "/delivery-date-and-time-selection"
                                : widget_type == "custom styling and branding"
                                ? "/custom-styling-and-branding"
                                : widget_type == "age verification"
                                ? "/age-verification"
                                : widget_type == "dynamic content"
                                ? "/dynamic-content/new"
                                : widget_type == "static content"
                                ? "/static-content"
                                : widget_type == "checkout upsell"
                                ? "/checkout-upsell/new"
                                : widget_type == "free shipping upsell"
                                ? "/free-shipping-upsell/new"
                                : widget_type == "checkbox upsell"
                                ? "/checkbox-upsell/new"
                                : widget_type == "shipping & payment icons"
                                ? "/payment-icons"
                                : widget_type == "line item content"
                                ? "/line-item-content/new"
                                : widget_type == "line item edit & upsell"
                                ? "/line-item-edit-and-upsell/new"
                                : "",
                            )
                          }
                        >
                          <Text as="p" fontWeight="medium">
                            Select block
                          </Text>
                        </Button>
                      </Tooltip>
                    </>
                  ) : (
                    <>
                      <Button
                        variant="primary"
                        size="large"
                        disabled={
                          freePlanActive == true &&
                          (widget_type == "product recommendation" ||
                            widget_type == "warranty and insurance options" ||
                            widget_type == "gift wrap and message options" ||
                            widget_type == "checkout upsell" ||
                            widget_type == "free shipping upsell" ||
                            widget_type == "checkbox upsell" ||
                            widget_type == "line item edit & upsell")
                            ? true
                            : false
                        }
                        textAlign="center"
                        fullWidth
                        onClick={() =>
                          navigate(
                            widget_type == "product recommendation"
                              ? "/product-recommendations"
                              : widget_type == "warranty and insurance options"
                              ? "/warranty-and-insurance"
                              : widget_type == "address validation and autocompletion"
                              ? "/address-validation-and-autocompletion/new"
                              : widget_type == "custom checkout fields"
                              ? "/custom-checkout-fields/new"
                              : widget_type == "gift wrap and message options"
                              ? "/gift-wrap-and-message/new"
                              : widget_type == "delivery date and time selection"
                              ? "/delivery-date-and-time-selection"
                              : widget_type == "custom styling and branding"
                              ? "/custom-styling-and-branding"
                              : widget_type == "age verification"
                              ? "/age-verification"
                              : widget_type == "dynamic content"
                              ? "/dynamic-content/new"
                              : widget_type == "static content"
                              ? "/static-content"
                              : widget_type == "checkout upsell"
                              ? "/checkout-upsell/new"
                              : widget_type == "free shipping upsell"
                              ? "/free-shipping-upsell/new"
                              : widget_type == "checkbox upsell"
                              ? "/checkbox-upsell/new"
                              : widget_type == "shipping & payment icons"
                              ? "/payment-icons"
                              : widget_type == "line item content"
                              ? "/line-item-content/new"
                              : widget_type == "line item edit & upsell"
                              ? "/line-item-edit-and-upsell/new"
                              : "",
                          )
                        }
                      >
                        <Text as="p" fontWeight="medium">
                          Select block
                        </Text>
                      </Button>
                    </>
                  )}
                </IndexTable.Cell>
              </IndexTable.Row>
            ),
        )}
    </>
  );

  const pages = [
    { name: "Checkout Blocks", href: "/checkout-blocks", current: false },
    { name: "All blocks", href: "/blocks", current: false },
    { name: "Select a block type", href: "#", current: false },
  ];

  return (
    <>
       {/*<BreadCrumbs pages={pages} />*/}
      {loading ? (
        <SkeletonPage>
          <Layout>
            <Layout.Section variant="oneThird">
              <BlockStack gap={400}>
                <Card padding={0}>
                  <Box paddingBlockStart={300} paddingBlockEnd={100} paddingInlineStart={300} paddingInlineEnd={300}>
                    <SkeletonDisplayText size="small" />
                  </Box>
                  <Box paddingBlockEnd={100} paddingInlineStart={100} paddingInlineEnd={100}>
                    <Box>
                      <Box padding={150} tabIndex={-1}>
                        <SkeletonBodyText lines={5} />
                      </Box>
                    </Box>
                  </Box>
                </Card>
                <Card padding={0}>
                  <Box paddingBlockStart={300} paddingBlockEnd={100} paddingInlineStart={300} paddingInlineEnd={300}>
                    <Text as="p" variant="headingSm">
                      <SkeletonDisplayText size="small" />
                    </Text>
                  </Box>
                  <Box paddingBlockEnd={100} paddingInlineStart={100} paddingInlineEnd={100}>
                    <Box>
                      <Box padding={150} tabIndex={-1}>
                        <SkeletonBodyText lines={2} />
                      </Box>
                    </Box>
                  </Box>
                </Card>
              </BlockStack>
            </Layout.Section>
            <Layout.Section>
              <Card>
                <BlockStack gap={400}>
                  <SkeletonDisplayText size="extraLarge" />
                  <SkeletonBodyText />
                  <SkeletonBodyText />
                  <SkeletonBodyText />
                  <SkeletonBodyText />
                </BlockStack>
              </Card>
            </Layout.Section>
          </Layout>
        </SkeletonPage>
      ) : (
        <Page title="Select a block type">
          <Layout>
            <Layout.Section variant="oneThird">
              <BlockStack gap={400}>
                <Card padding={0}>
                  <Box paddingBlockStart={300} paddingBlockEnd={100} paddingInlineStart={300} paddingInlineEnd={300}>
                    <Text as="p" variant="headingSm">
                      Category
                    </Text>
                  </Box>
                  <Box paddingBlockEnd={100} paddingInlineStart={100} paddingInlineEnd={100}>
                    <Box>
                      <Box padding={150} tabIndex={-1}>
                        <ActionList
                          actionRole="menuitem"
                          items={[
                            {
                              active: category == "all" ? true : "",
                              content: "All",
                              icon: PageMajor,
                              suffix: <Tag size="large">{allWidgetData?.length}</Tag>,
                              onAction: () => setCategory("all"),
                            },
                            {
                              active: category == "increase_revenue" ? true : "",
                              content: "Increase revenue",
                              icon: CashDollarMinor,
                              suffix: (
                                <Tag size="large">
                                  {
                                    allWidgetData?.filter((widget) => widget?.widget_category === "Increase revenue")
                                      ?.length
                                  }
                                </Tag>
                              ),
                              onAction: () => setCategory("increase_revenue"),
                            },
                            {
                              active: category == "extend_checkout" ? true : "",
                              content: "Extend checkout",
                              prefix: (
                                <span class="Polaris-Icon Polaris-Icon--toneBase">
                                  <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    fill="none"
                                    viewBox="0 0 16 16"
                                    height="20"
                                    width="20"
                                  >
                                    <path
                                      fill="currentColor"
                                      d="M8 12.6667V13.3334C8.36819 13.3334 8.66667 13.0349 8.66667 12.6667H8ZM13.3333 6.66671C13.3333 7.0349 13.6318 7.33337 14 7.33337C14.3682 7.33337 14.6667 7.0349 14.6667 6.66671H13.3333ZM13.3333 9.33337C13.3333 8.96518 13.0349 8.66671 12.6667 8.66671C12.2985 8.66671 12 8.96518 12 9.33337H13.3333ZM12 13.3334C12 13.7016 12.2985 14 12.6667 14C13.0349 14 13.3333 13.7016 13.3333 13.3334H12ZM10.6667 10.6667C10.2985 10.6667 10 10.9652 10 11.3334C10 11.7016 10.2985 12 10.6667 12V10.6667ZM14.6667 12C15.0349 12 15.3333 11.7016 15.3333 11.3334C15.3333 10.9652 15.0349 10.6667 14.6667 10.6667V12ZM2.66667 10.6667V5.33337H1.33333V10.6667H2.66667ZM8 12H4V13.3334H8V12ZM13.3333 5.33337V6.66671H14.6667V5.33337H13.3333ZM4 4.00004H8V2.66671H4V4.00004ZM8 4.00004H12V2.66671H8V4.00004ZM8.66667 12.6667V3.33337H7.33333V12.6667H8.66667ZM12 9.33337V11.3334H13.3333V9.33337H12ZM12 11.3334V13.3334H13.3333V11.3334H12ZM10.6667 12H12.6667V10.6667H10.6667V12ZM12.6667 12H14.6667V10.6667H12.6667V12ZM14.6667 5.33337C14.6667 3.86061 13.4728 2.66671 12 2.66671V4.00004C12.7364 4.00004 13.3333 4.59699 13.3333 5.33337H14.6667ZM2.66667 5.33337C2.66667 4.59699 3.26362 4.00004 4 4.00004V2.66671C2.52724 2.66671 1.33333 3.86061 1.33333 5.33337H2.66667ZM1.33333 10.6667C1.33333 12.1395 2.52724 13.3334 4 13.3334V12C3.26362 12 2.66667 11.4031 2.66667 10.6667H1.33333Z"
                                    ></path>
                                  </svg>
                                </span>
                              ),
                              suffix: (
                                <Tag size="large">
                                  {
                                    allWidgetData?.filter(
                                      (widget) =>
                                        widget?.widget_category === "Extend checkout" &&
                                        widget?.widget_type !== "custom styling and branding",
                                    )?.length
                                  }
                                </Tag>
                              ),
                              onAction: () => setCategory("extend_checkout"),
                            },
                            {
                              active: category == "validation" ? true : "",
                              content: "Validation",
                              prefix: (
                                <span class="Polaris-Icon Polaris-Icon--toneBase">
                                  <svg
                                    viewBox="0 0 20 20"
                                    class="Polaris-Icon__Svg"
                                    focusable="false"
                                    aria-hidden="true"
                                  >
                                    <path d="M6 8.227c0-2.331 1.65-3.977 4-3.977.969 0 1.818.28 2.482.771l.987-.986a.762.762 0 0 1 .09-.077c-.941-.764-2.17-1.208-3.559-1.208-3.172 0-5.5 2.31-5.5 5.477 0 1.36.433 2.632 1.032 3.745l1.115-1.116c-.394-.832-.647-1.722-.647-2.63Z"></path>
                                    <path
                                      fillRule="evenodd"
                                      d="m7.426 12.2-1.456 1.455a.75.75 0 0 0 1.06 1.061l.259-.258a17.59 17.59 0 0 0 2.035 1.964 10.9 10.9 0 0 0 .208.165l.013.01.004.002.001.001s.001.001.45-.6l-.449.601a.75.75 0 0 0 .898 0l-.449-.601.449.601.002-.002.004-.003.013-.01a4.83 4.83 0 0 0 .208-.164 17.427 17.427 0 0 0 2.273-2.242c1.225-1.458 2.551-3.573 2.551-5.953 0-.612-.087-1.193-.25-1.73l.34-.34a.75.75 0 0 0-1.022-1.097.833.833 0 0 1-.002-.003.805.805 0 0 1-.037.039m-.55 2.672-5.627 5.627a16.033 16.033 0 0 0 1.648 1.638 15.92 15.92 0 0 0 1.8-1.817c1.151-1.371 2.2-3.143 2.2-4.99a4.75 4.75 0 0 0-.022-.458Z"
                                    ></path>
                                    <path d="m14.53 5.096-7.104 7.103Z"></path>
                                    <path d="M10.76 6.118c.153.049.3.112.438.187l-3.393 3.393a2.486 2.486 0 0 1-.305-1.198 2.5 2.5 0 0 1 3.26-2.382Z"></path>
                                  </svg>
                                </span>
                              ),
                              suffix: (
                                <Tag size="large">
                                  {allWidgetData?.filter((widget) => widget?.widget_category === "Validation")?.length}
                                </Tag>
                              ),
                              onAction: () => setCategory("validation"),
                            },
                            {
                              active: category == "ready_made_widgets" ? true : "",
                              content: "Ready Made Widgets",
                              icon: IncomingMajor,
                              suffix: (
                                <Tag size="large">
                                  {
                                    allWidgetData?.filter(
                                      (widget) =>
                                        widget?.widget_type !== "dynamic content" &&
                                        widget?.widget_type !== "static content" &&
                                        widget?.widget_type !== "checkout upsell" &&
                                        widget?.widget_type !== "checkbox upsell" &&
                                        widget?.widget_type !== "line item edit & upsell" &&
                                        widget?.widget_type !== "line item content" &&
                                        widget?.widget_type !== "free shipping upsell" &&
                                        widget?.widget_type !== "shipping & payment icons",
                                    )?.length
                                  }
                                </Tag>
                              ),
                              onAction: () => setCategory("ready_made_widgets"),
                            },
                          ]}
                        />
                      </Box>
                    </Box>
                  </Box>
                </Card>
                <Card padding={0}>
                  <Box paddingBlockStart={300} paddingBlockEnd={100} paddingInlineStart={300} paddingInlineEnd={300}>
                    <Text as="p" variant="headingSm">
                      Checkout step
                    </Text>
                  </Box>
                  <Box paddingBlockEnd={100} paddingInlineStart={100} paddingInlineEnd={100}>
                    <Box>
                      <Box padding={150} tabIndex={-1}>
                        <ActionList
                          actionRole="menuitem"
                          items={[
                            {
                              active: categoryStep == "checkout" ? true : "",
                              content: "Checkout",
                              icon: CartMajor,
                              suffix: categoryStep == "checkout" ? <Icon source={TickMinor} /> : "",
                              onAction: () => setCategoryStep("checkout"),
                            },
                            // {
                            //     active:
                            //         categoryStep ==
                            //         "thank_you_and_order_status"
                            //             ? true
                            //             : "",
                            //     content:
                            //         "Thank you & Order status",
                            //     icon: CircleTickMajor,
                            //     suffix: categoryStep ==
                            //         "thank_you_and_order_status" && (
                            //         <Icon
                            //             source={
                            //                 TickMinor
                            //             }
                            //         />
                            //     ),
                            //     onAction: () =>
                            //         setCategoryStep(
                            //             "thank_you_and_order_status"
                            //         ),
                            // },
                          ]}
                        />
                      </Box>
                    </Box>
                  </Box>
                </Card>
              </BlockStack>
            </Layout.Section>
            <Layout.Section>
              <BlockStack gap={400}>
                <Card padding={0}>
                  <Box padding={300}>
                    <BlockStack>
                      <TextField
                        label="Store name"
                        labelHidden
                        value={textFieldValue}
                        onChange={handleTextFieldChange}
                        clearButton
                        prefix={<Icon source={SearchMinor} tone="base" />}
                        onClearButtonClick={handleClearButtonClick}
                        autoComplete="off"
                        placeholder="Search"
                      />
                    </BlockStack>
                  </Box>
                  <IndexTable
                    resourceName={resourceName}
                    itemCount={allWidgetData?.length || 0}
                    selectable={false}
                    lastColumnSticky
                    headings={[
                      {
                        title: (
                          <Text as="span" visuallyHidden>
                            Icon
                          </Text>
                        ),
                      },
                      {
                        title: (
                          <Text as="span" visuallyHidden>
                            Name
                          </Text>
                        ),
                      },
                      {
                        title: (
                          <Text as="span" visuallyHidden>
                            Action
                          </Text>
                        ),
                      },
                    ]}
                  >
                    {category === "all" && categoryStep == "checkout" ? (
                      <>
                        {IncreaseRevenueWidgets}
                        {ExtendCheckoutWidgets}
                        {ValidationWidgets}
                      </>
                    ) : category === "all" && categoryStep == "thank_you_and_order_status" ? (
                      ExtendCheckoutWidgets
                    ) : category === "increase_revenue" && categoryStep == "checkout" ? (
                      IncreaseRevenueWidgets
                    ) : category === "extend_checkout" ? (
                      ExtendCheckoutWidgets
                    ) : category === "validation" && categoryStep == "checkout" ? (
                      ValidationWidgets
                    ) : category === "ready_made_widgets" ? (
                      ReadyMadeWidgets
                    ) : (
                      <Box padding={400}>
                        <EmptySearchResult
                          title={"No blocks found"}
                          description={"Try changing the filters or search term"}
                          withIllustration
                        />
                      </Box>
                    )}
                  </IndexTable>
                </Card>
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
};

export default Templates;
