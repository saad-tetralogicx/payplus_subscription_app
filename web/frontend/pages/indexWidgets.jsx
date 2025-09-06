import {
    Button,
    ButtonGroup,
    Grid,
    Icon,
    Layout,
    LegacyCard,
    LegacyStack,
    Page,
    SkeletonBodyText,
    SkeletonDisplayText,
    SkeletonPage,
    Spinner,
    Text,
    TextContainer,
    Toast,
} from "@shopify/polaris";
import { EditMajor } from "@shopify/polaris-icons";
import axios from "axios";
import React, { useCallback, useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getSessionToken } from "@shopify/app-bridge-utils";
import { useAppBridge } from "@shopify/app-bridge-react";
import { AppContext, AlertBanner } from "../components";

export default function AddWidget() {
    const navigate = useNavigate();
    const appBridge = useAppBridge();
    const { apiUrl } = useContext(AppContext);
    const [sessionData, setSessionData] = useState("");
    const [allWidgetData, setAllWidgetData] = useState(null);
    const [shopWidgetData, setShopWidgetData] = useState(null);
    const [storeStatus, setStoreStatus] = useState(false);
    const [toggleLoadData, setToggleLoadData] = useState(true);
    const [errorToast, setErrorToast] = useState(false);
    const [successToast, setSuccessToast] = useState(false);
    const [toastMsg, setToastMsg] = useState("");
    const [loading, setLoading] = useState(true);
    const [loadingState, setLoadingState] = useState(false);
    const [btnLoading, setBtnLoading] = useState(false);

    const toggleErrorMsgActive = useCallback(
        () => setErrorToast((errorToast) => !errorToast),
        []
    );
    const toggleSuccessMsgActive = useCallback(
        () => setSuccessToast((successToast) => !successToast),
        []
    );

    const toastErrorMsg = errorToast ? (
        <Toast content={toastMsg} error onDismiss={toggleErrorMsgActive} />
    ) : null;

    const toastSuccessMsg = successToast ? (
        <Toast content={toastMsg} onDismiss={toggleSuccessMsgActive} />
    ) : null;

    const fetchData = async () => {
        let sessionToken = await getSessionToken(appBridge);
        try {
            // console.log("`Bearer ${sessionToken}`",`Bearer ${sessionToken}`)
            const response = await axios.get(`${apiUrl}all-widgets`, {
                headers: {
                    Authorization: `Bearer ${sessionToken}`,
                },
            });
            if (response?.status == 200) {
                if (response?.data?.status == "success") {
                    // if (response?.data?.billing_url) {
                    //     // Extract the shop name from the billing URL
                    //     const shopName = response?.data?.billing_url?.match(
                    //         /https:\/\/(.+?)\.myshopify\.com/
                    //     )[1];
                    //     // Extract the dynamic part of the billing URL
                    //     const dynamicPart = response?.data?.billing_url?.split(
                    //         `${shopName}.myshopify.com`
                    //     )[1];
                    //     // Construct the new billing URL
                    //     const newBillingUrl = `https://admin.shopify.com/store/${shopName}${dynamicPart}`;
                    //     // Redirect the user to the new billing URL
                    //     window.top.location.href = newBillingUrl;
                    //     // Prevent further execution
                    //     return false;
                    // }
                    setToggleLoadData(false);
                    setSessionData(response.data?.session);
                    setAllWidgetData(response.data?.all_widgets);
                    setShopWidgetData(response.data?.shop_widgets);
                    setStoreStatus(true);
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
        if (toggleLoadData) {
            fetchData();
        }
    }, [toggleLoadData]);

    const handleCheckboxChangeIsWidgetActive = async (
        index,
        widgetId,
        value
    ) => {
        let sessionToken = await getSessionToken(appBridge);
        let enableValue = "";
        setBtnLoading((prev) => {
            let toggleId;
            if (prev[index]) {
                toggleId = { [index]: false };
            } else {
                toggleId = { [index]: true };
            }
            return { ...toggleId };
        });

        if (value == 0) {
            enableValue = 1;
        } else {
            enableValue = 0;
        }
        try {
            const response = await axios.post(
                `${apiUrl}active-widget/${widgetId}`,
                {
                    status: enableValue,
                },
                {
                    headers: {
                        Authorization: `Bearer ${sessionToken}`,
                    },
                }
            );
            if (response.data?.status == "success") {
                setSuccessToast(true);
                setToastMsg(response?.data?.message);
                setToggleLoadData(true);
            }
        } catch (error) {
            setErrorToast(true);
            setToastMsg(error?.data?.message);
            setBtnLoading(false);
            console.error("Error updating widget status", error);
        }
    };

    const handleEnableWidget = async (index, widgetId) => {
        let sessionToken = await getSessionToken(appBridge);
        setBtnLoading((prev) => {
            let toggleId;
            if (prev[index]) {
                toggleId = { [index]: false };
            } else {
                toggleId = { [index]: true };
            }
            return { ...toggleId };
        });

        try {
            const response = await axios.get(
                `${apiUrl}enable-widget/${widgetId}`,
                {
                    headers: {
                        Authorization: `Bearer ${sessionToken}`,
                    },
                }
            );
            if (response?.data?.status == "success") {
                setSuccessToast(true);
                setToastMsg(response?.data?.message);
                setToggleLoadData(true);
            }
        } catch (error) {
            setBtnLoading(false);
            console.error("Error updating widget status", error);
        }
    };

    function convertNumberToBoolean(value) {
        let booleanValue;
        if (value == 1) {
            booleanValue = true;
        } else {
            booleanValue = false;
        }
        return booleanValue;
    }

    const generateSkeletonCells = (count) => {
        const cells = [];
        for (let i = 0; i < count; i++) {
            cells.push(
                <Grid.Cell
                    key={i}
                    columnSpan={{
                        xs: 6,
                        sm: 3,
                        md: 3,
                        lg: 4,
                        xl: 4,
                    }}
                >
                    <LegacyCard>
                        <LegacyCard.Section>
                            <TextContainer>
                                <SkeletonDisplayText size="small" />
                                <SkeletonBodyText />
                            </TextContainer>
                        </LegacyCard.Section>
                    </LegacyCard>
                </Grid.Cell>
            );
        }
        return cells;
    };

    return (
        <div className="add-widget-page">
            {loading ? (
                <SkeletonPage>
                    <Grid>{generateSkeletonCells(8)}</Grid>
                </SkeletonPage>
            ) : (
                <Page title={`${storeStatus === true ? "Widgets" : ""}`}>
                    {/*{*/}
                    {/*    sessionData?.partnerDevelopment == 1 &&*/}
                    {/*    <div style={{marginBottom: '20px'}}>*/}
                    {/*        <AlertBanner/>*/}
                    {/*    </div>*/}
                    {/*}*/}

                    <Grid>
                        {allWidgetData?.length
                            ? allWidgetData?.map((data, index) => {
                                  const isWidgetEnabled =
                                      shopWidgetData?.length &&
                                      shopWidgetData?.find(
                                          (shopData) =>
                                              shopData?.widget?.id === data.id
                                      );

                                  return (
                                      <Grid.Cell
                                          key={index}
                                          columnSpan={{
                                              xs: 6,
                                              sm: 3,
                                              md: 3,
                                              lg: 4,
                                              xl: 4,
                                          }}
                                      >
                                          {/*${sessionData?.partnerDevelopment == 1 ? 'pointerOff' : ''}*/}
                                          <div className={`widget-card `}>
                                              <LegacyCard
                                                  title={
                                                      <Button
                                                          disabled={
                                                              isWidgetEnabled
                                                                  ?.widget
                                                                  ?.id !==
                                                              data?.id
                                                          }
                                                          variant="plain"
                                                          textAlign="left"
                                                          onClick={() =>
                                                              navigate(
                                                                  data?.widget_type ==
                                                                      "product recommendation"
                                                                      ? "/product-recommendations"
                                                                      : data?.widget_type ==
                                                                        "warranty and insurance options"
                                                                      ? "/warranty-and-insurance"
                                                                      : data?.widget_type ==
                                                                        "address validation and autocompletion"
                                                                      ? "/address-validation-and-autocompletion"
                                                                      : data?.widget_type ==
                                                                        "custom checkout fields"
                                                                      ? "/custom-checkout-fields"
                                                                      : data?.widget_type ==
                                                                        "gift wrap and message options"
                                                                      ? "/gift-wrap-and-message"
                                                                      : data?.widget_type ==
                                                                        "delivery date and time selection"
                                                                      ? "/delivery-date-and-time-selection"
                                                                      : data?.widget_type ==
                                                                        "custom styling and branding"
                                                                      ? "/custom-styling-and-branding"
                                                                      : data?.widget_type ==
                                                                        "age verification"
                                                                      ? "/age-verification"
                                                                      : data?.widget_type ==
                                                                        "dynamic content"
                                                                      ? "/dynamic-content"
                                                                      : data?.widget_type ==
                                                                        "static content"
                                                                      ? "/static-content"
                                                                      : ""
                                                              )
                                                          }
                                                      >
                                                          <Text
                                                              as="h2"
                                                              variant="headingSm"
                                                          >
                                                              {data?.name}
                                                          </Text>
                                                      </Button>
                                                  }
                                                  actions={
                                                      isWidgetEnabled?.widget
                                                          ?.id === data?.id
                                                          ? [
                                                                {
                                                                    content: (
                                                                        <Icon
                                                                            source={
                                                                                EditMajor
                                                                            }
                                                                            tone="base"
                                                                        />
                                                                    ),
                                                                    onAction:
                                                                        () =>
                                                                            navigate(
                                                                                data?.widget_type ==
                                                                                    "product recommendation"
                                                                                    ? "/product-recommendations"
                                                                                    : data?.widget_type ==
                                                                                      "warranty and insurance options"
                                                                                    ? "/warranty-and-insurance"
                                                                                    : data?.widget_type ==
                                                                                      "address validation and autocompletion"
                                                                                    ? "/address-validation-and-autocompletion"
                                                                                    : data?.widget_type ==
                                                                                      "custom checkout fields"
                                                                                    ? "/custom-checkout-fields"
                                                                                    : data?.widget_type ==
                                                                                      "gift wrap and message options"
                                                                                    ? "/gift-wrap-and-message"
                                                                                    : data?.widget_type ==
                                                                                      "delivery date and time selection"
                                                                                    ? "/delivery-date-and-time-selection"
                                                                                    : data?.widget_type ==
                                                                                      "custom styling and branding"
                                                                                    ? "/custom-styling-and-branding"
                                                                                    : data?.widget_type ==
                                                                                      "age verification"
                                                                                    ? "/age-verification"
                                                                                    : data?.widget_type ==
                                                                                      "dynamic content"
                                                                                    ? "/dynamic-content"
                                                                                    : data?.widget_type ==
                                                                                      "static content"
                                                                                    ? "/static-content"
                                                                                    : ""
                                                                            ),
                                                                },
                                                            ]
                                                          : ""
                                                  }
                                              >
                                                  <LegacyCard.Section>
                                                      <LegacyStack vertical>
                                                          <Text
                                                              tone="subdued"
                                                              as="span"
                                                          >
                                                              {
                                                                  data?.description
                                                              }
                                                          </Text>
                                                      </LegacyStack>
                                                  </LegacyCard.Section>
                                                  <div class="Polaris-LegacyCard__Footer Polaris-LegacyCard__LastSectionPadding">
                                                      <div class="Polaris-ButtonGroup">
                                                          <div class="Polaris-ButtonGroup__Item">
                                                              {isWidgetEnabled
                                                                  ?.widget
                                                                  ?.id ===
                                                              data?.id ? (
                                                                  btnLoading[
                                                                      index
                                                                  ] ? (
                                                                      <div className="toggleSpinner">
                                                                          <Spinner size="small" />
                                                                      </div>
                                                                  ) : (
                                                                      <span>
                                                                          <input
                                                                              disabled={
                                                                                  btnLoading[
                                                                                      index
                                                                                  ]
                                                                              }
                                                                              id={`toggle-${data.id}`}
                                                                              type="checkbox"
                                                                              name="status"
                                                                              // ${sessionData?.partnerDevelopment == 1 ? 'pointerOff' : ''}
                                                                              className={`tgl tgl-light  `}
                                                                              checked={convertNumberToBoolean(
                                                                                  isWidgetEnabled?.status
                                                                              )}
                                                                              onChange={() =>
                                                                                  handleCheckboxChangeIsWidgetActive(
                                                                                      index,
                                                                                      isWidgetEnabled?.id,
                                                                                      isWidgetEnabled?.status
                                                                                  )
                                                                              }
                                                                          />
                                                                          <label
                                                                              htmlFor={`toggle-${data.id}`}
                                                                              className="tgl-btn"
                                                                          ></label>
                                                                      </span>
                                                                  )
                                                              ) : (
                                                                  <Button
                                                                      loading={
                                                                          btnLoading[
                                                                              index
                                                                          ]
                                                                      }
                                                                      disabled={
                                                                          btnLoading[
                                                                              index
                                                                          ]
                                                                      }
                                                                      onClick={() =>
                                                                          handleEnableWidget(
                                                                              index,
                                                                              data?.id
                                                                          )
                                                                      }
                                                                  >
                                                                      Enable
                                                                  </Button>
                                                              )}
                                                          </div>
                                                      </div>
                                                  </div>
                                              </LegacyCard>
                                          </div>
                                      </Grid.Cell>
                                  );
                              })
                            : ""}
                    </Grid>
                    {toastErrorMsg}
                    {toastSuccessMsg}
                </Page>
            )}
        </div>
    );
}
