import {
  Badge,
  BlockStack,
  Box,
  Button,
  Card,
  Divider,
  Icon,
  InlineGrid,
  InlineStack,
  Layout,
  Link,
  Page,
  SkeletonBodyText,
  SkeletonDisplayText,FooterHelp,
  SkeletonPage,
  SkeletonThumbnail,
  Tag,
  Text,
  Thumbnail,
} from "@shopify/polaris";
import React, { useContext, useEffect, useState } from "react";
import BreadCrumbs from "../../../components/BreadCrumbs";
import { useLocation } from "react-router-dom";
import { useAppBridge } from "@shopify/app-bridge-react";
import { AppContext } from "../../../components";
import { getSessionToken } from "@shopify/app-bridge-utils";
import axios from "axios";
import { ViewMajor } from "@shopify/polaris-icons";

function formatDate(isoDateString) {
  const date = new Date(isoDateString);

  // Format options to get the desired output
  const options = {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "numeric",
    hour12: true, // 12-hour format
  };

  // Format the date using locale "en-US"
  return new Intl.DateTimeFormat("en-US", options).format(date);
}

function LoadingSkeleton() {
  return (
    <SkeletonPage primaryAction>
      <Layout>
        <Layout.Section>
          <BlockStack gap={"400"}>
            <Card>
              <SkeletonBodyText lines={10} />
            </Card>
            <Card>
              <SkeletonBodyText lines={10} />
            </Card>
          </BlockStack>
        </Layout.Section>
        <Layout.Section variant="oneThird">
          <BlockStack gap={"400"}>
            <Card>
              <BlockStack gap={"200"}>
                <SkeletonDisplayText size="small" />
                <BlockStack gap={"400"}>
                  <SkeletonBodyText lines={2} />
                  <BlockStack gap={"200"}>
                    <SkeletonDisplayText size="small" />
                    <SkeletonBodyText lines={6} />
                  </BlockStack>
                </BlockStack>
              </BlockStack>
            </Card>
            <Card>
              <BlockStack gap={"200"}>
                <SkeletonDisplayText size="small" />
                <BlockStack gap={"400"}>
                  <SkeletonBodyText lines={2} />
                  <BlockStack gap={"200"}>
                    <SkeletonDisplayText size="small" />
                    <SkeletonBodyText lines={2} />
                  </BlockStack>
                  <BlockStack gap={"200"}>
                    <SkeletonDisplayText size="small" />
                    <SkeletonBodyText lines={6} />
                  </BlockStack>
                </BlockStack>
              </BlockStack>
            </Card>
          </BlockStack>
        </Layout.Section>
      </Layout>
    </SkeletonPage>
  );
}

export default function OrderDetails() {
  const location = useLocation();
  const orderId = location?.pathname?.split("/").pop();
  const appBridge = useAppBridge();
  const { apiUrl, selectedApp, setSelectedApp, shop } = useContext(AppContext);
  const [loading, setLoading] = useState(true);
  const [orderDetails, setOrderDetails] = useState("");
  const [customerData, setCustomerData] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");
  const [noteAttributes, setNoteAttributes] = useState([]);
  const [shippingLines, setShippingLines] = useState([]);

  useEffect(() => {
    if (selectedApp !== "Subscription") {
      setSelectedApp("Subscription");
    }
  }, [selectedApp]);

  const fetchDetails = async () => {
    let sessionToken = await getSessionToken(appBridge);
    try {
      const response = await axios.get(`${apiUrl}subscription-order-detail/${orderId}`, {
        headers: {
          Authorization: `Bearer ${sessionToken}`,
        },
      });
      const { order } = response?.data;
      const customerData = order?.customer ? JSON.parse(order?.customer) : "";
      const shippingAddress = order?.shipping_address ? JSON.parse(order?.shipping_address) : "";
      const noteAttributes = order?.note_attributes ? JSON.parse(order?.note_attributes) : [];
      const shippingLinesData = order?.shipping_lines ? JSON.parse(order?.shipping_lines) : [];

      setOrderDetails(order);
      setShippingLines(shippingLinesData || []);
      setCustomerData(customerData || "");
      setShippingAddress(shippingAddress || "");
      setNoteAttributes(noteAttributes || []);
    } catch (error) {
      setLoading(false);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetails();
  }, []);

  const pages = [
    { name: "Subscription", href: "/", current: false },
    { name: "Orders", href: "/subscription/orders", current: false },
    { name: orderDetails?.name, href: "#", current: false },
  ];

  return (
    <>
       {/*<BreadCrumbs pages={pages} />*/}
      {loading ? (
        <LoadingSkeleton />
      ) : (
        <Page
          title={orderDetails?.name}
          titleMetadata={
            <InlineStack gap={"100"}>
              <Badge
                tone={
                  orderDetails?.financial_status === "partially_paid" || orderDetails?.financial_status === "pending"
                    ? "warning"
                    : ""
                }
                progress={
                  orderDetails?.financial_status === "pending"
                    ? "incomplete"
                    : orderDetails?.financial_status === "paid"
                    ? "complete"
                    : "partiallyComplete"
                }
              >
                {orderDetails?.financial_status === "pending"
                  ? "Payment pending"
                  : orderDetails?.financial_status === "paid"
                  ? "Paid"
                  : orderDetails?.financial_status === "partially_paid"
                  ? "Partially paid"
                  : orderDetails?.financial_status === "voided"
                  ? "Voided"
                  : orderDetails?.financial_status === "partially_refunded"
                  ? "Partially refunded"
                  : orderDetails?.financial_status === "refunded"
                  ? "Refunded"
                  : orderDetails?.financial_status === "unpaid"
                  ? "Unpaid"
                  : orderDetails?.financial_status === "authorized"
                  ? "Authorized"
                  : ""}
              </Badge>
              <Badge
                tone={
                  !orderDetails?.fulfillment_status
                    ? "attention"
                    : orderDetails?.fulfillment_status === "partial"
                    ? "warning"
                    : ""
                }
                progress={
                  !orderDetails?.fulfillment_status
                    ? "incomplete"
                    : orderDetails?.fulfillment_status === "partial"
                    ? "partiallyComplete"
                    : "complete"
                }
              >
                {!orderDetails?.fulfillment_status
                  ? "Unfulfilled"
                  : orderDetails?.fulfillment_status === "fulfilled"
                  ? "Fulfilled"
                  : orderDetails?.fulfillment_status === "partial"
                  ? "Partially fulfilled"
                  : ""}
              </Badge>
            </InlineStack>
          }
          subtitle={
            <>
              {orderDetails?.created_at ? formatDate(orderDetails?.created_at) : ""}
            </>
          }
          secondaryActions={[
            {
              content: "View in Shopify",
              external: true,
              icon: ViewMajor,
              url: `https://${shop || window.CURRENTSHOP}/admin/orders/${orderId}`,
            },
          ]}
          backAction={{url: '/subscription/orders'}}
        >
          <Layout>
            <Layout.Section>
              <BlockStack gap={"400"}>
                <Card>
                  <BlockStack gap={"200"}>
                    <BlockStack gap={"400"}>
                      <Box borderColor="border-secondary" borderStyle="solid" borderRadius="200" borderWidth="025">
                        <ul className="m-0 p-0 overflow-auto">
                          {orderDetails?.line_items?.map((item, index) => {
                            const properties = JSON.parse(item?.properties) || [];
                            const subscriptionId = item?.shopify_contract_id
                              ? item?.shopify_contract_id?.split("/").pop()
                              : "";

                            return (
                              <React.Fragment key={index}>
                                <Box padding={"300"}>
                                  <BlockStack gap={"300"}>
                                    <BlockStack>
                                      <InlineStack gap={"300"}>
                                        <BlockStack>
                                          {item?.image ? (
                                            <Thumbnail source={item?.image} size="small" />
                                          ) : (
                                            <SkeletonThumbnail size="small" />
                                          )}
                                        </BlockStack>
                                        <div className="flex-grow flex-shrink basis-0">
                                          <div
                                            className="grid gap-x-3 gap-y-1"
                                            style={{
                                              gridTemplateColumns:
                                                "minmax(6.25rem, 6fr) minmax(5.625rem, auto) minmax(5rem, auto)",
                                              gridTemplateAreas: '"col-2 col-3 col-4"',
                                            }}
                                          >
                                            <div style={{ gridArea: "col-2", alignSelf: "start" }}>
                                              <BlockStack>
                                                <Text as="h3" variant="bodyMd" fontWeight="medium">
                                                  <Link removeUnderline monochrome>
                                                    {item?.title}
                                                  </Link>
                                                </Text>
                                                {item?.variant_title && (
                                                  <Box printHidden overflowX="hidden">
                                                    <Tag>{item?.variant_title}</Tag>
                                                  </Box>
                                                )}
                                                {item?.sku && (
                                                  <Text as="span" variant="bodySm" tone="subdued">
                                                    SKU: {item?.sku}
                                                  </Text>
                                                )}
                                                {item?.shopify_contract_id !== null && (
                                                  <Link
                                                    target="_blank"
                                                    url={`/subscription/subscriptions/${subscriptionId}`}
                                                    removeUnderline
                                                  >
                                                    View subscription
                                                  </Link>
                                                )}
                                              </BlockStack>
                                            </div>
                                            <div
                                              style={{
                                                gridArea: "col-3",
                                                wordBreak: "break-word",
                                                overflowWrap: "break-word",
                                                whiteSpace: "nowrap",
                                                textAlign: "right",
                                              }}
                                            >
                                              <div
                                                className="flex items-center"
                                                style={{
                                                  wordSpacing: "8px",
                                                }}
                                              >
                                                {item?.totalDiscount && (
                                                  <span
                                                    style={{
                                                      textDecoration: "line-through",
                                                      paddingRight: "8px",
                                                      color: "#616161",
                                                    }}
                                                  >
                                                    {window.SHOPCURRENCY || '$'}{item?.originalUnitPrice?.toFixed(2)}
                                                  </span>
                                                )}
                                                {window.SHOPCURRENCY || '$'}{item?.discountedUnitPrice?.toFixed(2)} × {item?.quantity}
                                              </div>
                                            </div>
                                            <div
                                              style={{
                                                gridArea: "col-4",
                                                wordBreak: "break-word",
                                                overflowWrap: "break-word",
                                                whiteSpace: "nowrap",
                                                textAlign: "right",
                                              }}
                                            >
                                              {window.SHOPCURRENCY || '$'}{item?.discountedTotal?.toFixed(2)}
                                            </div>
                                          </div>
                                          <Box>
                                            <BlockStack gap={"100"}>
                                              <Box paddingBlockStart={"100"}>
                                                {item?.totalDiscount && (
                                                  <Box role="presentation">
                                                    <InlineStack gap={"050"} blockAlign="center" wrap={false}>
                                                      <Box>
                                                        <Icon source={ProductsMajor} tone="subdued" />
                                                      </Box>
                                                      <Text as="span" variant="bodyMd" tone="subdued">
                                                        DISCOUNT (-{window.SHOPCURRENCY || '$'}{item?.totalDiscount?.toFixed(2)})
                                                      </Text>
                                                    </InlineStack>
                                                  </Box>
                                                )}
                                              </Box>
                                            </BlockStack>
                                          </Box>
                                        </div>
                                      </InlineStack>
                                    </BlockStack>
                                  </BlockStack>
                                </Box>
                                {index !== orderDetails?.line_items?.length - 1 && <Divider />}
                              </React.Fragment>
                            );
                          })}
                        </ul>
                      </Box>
                    </BlockStack>
                  </BlockStack>
                </Card>
                <Card>
                  <Box borderColor="border-secondary" borderStyle="solid" borderRadius="200" borderWidth="025">
                    <Box padding={"300"}>
                      <BlockStack gap={"200"}>
                        <BlockStack gap={"200"}>
                          <InlineGrid columns={{ xs: "repeat(1, minmax(0, 1fr))", sm: "140px auto" }} gap={"200"}>
                            <InlineStack blockAlign="baseline" wrap={false} gap={"200"}>
                              <Text as="span" variant="bodyMd" fontWeight="regular">
                                Subtotal
                              </Text>
                            </InlineStack>
                            <InlineStack align="space-between" blockAlign="center" wrap={false} gap={"200"}>
                              <Text as="span" variant="bodyMd" fontWeight="regular">
                                {orderDetails?.subtotalLineItemsQuantity > 0
                                  ? `${orderDetails?.subtotalLineItemsQuantity} items`
                                  : orderDetails?.subtotalLineItemsQuantity > 0 &&
                                    orderDetails?.subtotalLineItemsQuantity === 1
                                  ? `${orderDetails?.subtotalLineItemsQuantity} item`
                                  : ""}
                              </Text>
                              <Text as="span" variant="bodyMd" fontWeight="regular">
                                {window.SHOPCURRENCY || '$'}{(orderDetails?.subtotal_price + orderDetails?.cartDiscountAmount)?.toFixed(2)}
                              </Text>
                            </InlineStack>
                          </InlineGrid>
                          {shippingLines?.length && (
                            <InlineGrid columns={{ xs: "repeat(1, minmax(0, 1fr))", sm: "140px auto" }} gap={"200"}>
                              <InlineStack blockAlign="baseline" wrap={false} gap={"200"}>
                                <Text as="span" variant="bodyMd" fontWeight="regular">
                                  Shipping
                                </Text>
                              </InlineStack>
                              <BlockStack gap={"200"}>
                                {shippingLines?.map((line, index) => {
                                  return (
                                    <BlockStack gap={"200"} key={index}>
                                      <InlineGrid columns="1fr auto" gap={"200"}>
                                        <InlineStack blockAlign="baseline" wrap={false} gap={"200"}>
                                          <Text as="span" variant="bodyMd" fontWeight="regular">
                                            {line?.title}
                                          </Text>
                                        </InlineStack>
                                        <InlineStack align="space-between" blockAlign="center" wrap={false} gap={"200"}>
                                          <Text as="span" variant="bodyMd" fontWeight="regular">
                                            {window.SHOPCURRENCY || '$'}{line?.price}
                                          </Text>
                                        </InlineStack>
                                      </InlineGrid>
                                    </BlockStack>
                                  );
                                })}
                              </BlockStack>
                            </InlineGrid>
                          )}
                          {orderDetails?.cartDiscountAmount && orderDetails?.cartDiscountAmount > 0 && (
                            <InlineGrid columns={{ xs: "1fr auto" }} gap={"200"}>
                              <InlineStack blockAlign="baseline" wrap={false} gap={"200"}>
                                <Text as="span" variant="bodyMd" fontWeight="regular">
                                  Discounts
                                </Text>
                              </InlineStack>
                              <InlineStack align="space-between" blockAlign="center" wrap={false} gap={"200"}>
                                <Text as="span" variant="bodyMd" fontWeight="regular">
                                  -{window.SHOPCURRENCY || '$'}{orderDetails?.cartDiscountAmount?.toFixed(2)}
                                </Text>
                              </InlineStack>
                            </InlineGrid>
                          )}
                        </BlockStack>
                        <BlockStack gap={"200"}>
                          <InlineGrid columns={{ xs: "1fr auto" }} gap={"200"}>
                            <InlineStack blockAlign="baseline" gap={"200"} wrap={false}>
                              <Text as="span" variant="bodyMd" fontWeight="semibold">
                                Total
                              </Text>
                            </InlineStack>
                            <InlineStack align="space-between" blockAlign="center" gap={"200"} wrap={false}>
                              <Text as="span" variant="bodyMd" fontWeight="semibold">
                                {window.SHOPCURRENCY || '$'}{orderDetails?.total_price?.toFixed(2)}
                              </Text>
                            </InlineStack>
                          </InlineGrid>
                        </BlockStack>
                      </BlockStack>
                    </Box>
                    <Box borderColor="border-secondary" borderStyle="solid" borderBlockStartWidth="025" padding={"300"}>
                      <BlockStack gap={"200"}>
                        <BlockStack gap={"200"}>
                          <InlineGrid columns={{ xs: "1fr auto" }} gap={"200"}>
                            <InlineStack blockAlign="baseline" wrap={false} gap={"200"}>
                              <Text as="span" variant="bodyMd" fontWeight="regular">
                                Paid
                              </Text>
                            </InlineStack>
                            <InlineStack align="space-between" blockAlign="center" wrap={false} gap={"200"}>
                              <Text as="span" variant="bodyMd" fontWeight="regular"></Text>
                              <Text as="span" variant="bodyMd" fontWeight="regular">
                                {window.SHOPCURRENCY || '$'}{orderDetails?.totalReceived > 0 ? orderDetails?.totalReceived?.toFixed(2) : "0.00"}
                              </Text>
                            </InlineStack>
                          </InlineGrid>
                          {orderDetails?.total_price - orderDetails?.totalReceived > 0 && (
                            <InlineGrid columns={{ xs: "1fr auto" }} gap={"200"}>
                              <InlineStack blockAlign="baseline" wrap={false} gap={"200"}>
                                <Text as="span" variant="bodyMd" fontWeight="regular">
                                  Balance
                                </Text>
                              </InlineStack>
                              <InlineStack align="space-between" blockAlign="center" wrap={false} gap={"200"}>
                                <Text as="span" variant="bodyMd" fontWeight="regular"></Text>
                                <Text as="span" variant="bodyMd" fontWeight="regular">
                                  {window.SHOPCURRENCY || '$'}{(orderDetails?.total_price - orderDetails?.totalReceived).toFixed(2)}
                                </Text>
                              </InlineStack>
                            </InlineGrid>
                          )}
                        </BlockStack>
                      </BlockStack>
                    </Box>
                  </Box>
                </Card>
              </BlockStack>
            </Layout.Section>
            <Layout.Section variant="oneThird">
              <BlockStack gap={"400"}>
                <Card>
                  <BlockStack gap={"200"}>
                    <Text as="h2" variant="headingSm" fontWeight="semibold">
                      Notes
                    </Text>
                    <BlockStack gap={"400"}>
                      <div className="whitespace-break-spaces break-words">
                        {orderDetails?.note ? orderDetails?.note : "No notes from customer"}
                      </div>
                      {noteAttributes?.length > 0 && (
                        <BlockStack gap={"200"}>
                          <Text as="h2" variant="headingSm">
                            Additional details
                          </Text>
                          <BlockStack gap={"200"}>
                            {noteAttributes?.map(
                              (item, index) =>
                                !item.name.startsWith("_") && (
                                  <p key={index}>
                                    {item.name} <br />
                                    <Text as="span" variant="bodyMd" tone="subdued">
                                      {item.value}
                                    </Text>
                                  </p>
                                ),
                            )}
                          </BlockStack>
                        </BlockStack>
                      )}
                    </BlockStack>
                  </BlockStack>
                </Card>
                <Card>
                  <BlockStack gap={"200"}>
                    <Text as="h2" variant="headingMd">
                      Customer
                    </Text>
                    <BlockStack gap={"400"}>
                      <BlockStack gap={"200"}>
                        <Text as="span" variant="bodyMd" tone="subdued">
                          {customerData?.first_name} {customerData?.last_name}
                        </Text>
                        <Box>
                          <Button
                            icon={ViewMajor}
                            target="_blank"
                            url={`https://${shop || window.CURRENTSHOP}/admin/customers/${
                              orderDetails?.shopify_customer_id
                            }`}
                          >
                            View in Shopify
                          </Button>
                        </Box>
                      </BlockStack>
                      <BlockStack gap={"200"}>
                        <Text as="h3" variant="headingSm">
                          Contact information
                        </Text>
                        <BlockStack gap={"100"}>
                          <Text as="span" variant="bodyMd" tone="subdued" breakWord>
                            {customerData?.email}
                          </Text>
                          <Text as="span" variant="bodyMd" tone="subdued">
                            {customerData?.phone ? customerData?.phone : "No phone number"}
                          </Text>
                        </BlockStack>
                      </BlockStack>
                      <BlockStack gap={"200"}>
                        <Text as="h3" variant="headingSm">
                          Shipping address
                        </Text>
                        <BlockStack>
                          <Box>
                            <InlineStack align="space-between" blockAlign="start">
                              <Text>
                                {(shippingAddress?.first_name || shippingAddress?.last_name) && (
                                  <>
                                    {shippingAddress?.first_name} {shippingAddress?.last_name}
                                    <br />
                                  </>
                                )}
                                {shippingAddress?.company && (
                                  <>
                                    {shippingAddress?.company}
                                    <br />
                                  </>
                                )}
                                {shippingAddress?.address1 && (
                                  <>
                                    {shippingAddress?.address1}
                                    <br />
                                  </>
                                )}
                                {shippingAddress?.address2 && (
                                  <>
                                    {shippingAddress?.address2}
                                    <br />
                                  </>
                                )}
                                {(shippingAddress?.city || shippingAddress?.province_code || shippingAddress?.zip) && (
                                  <>
                                    {shippingAddress?.city} {shippingAddress?.province_code} {shippingAddress?.zip}
                                    <br />
                                  </>
                                )}
                                {shippingAddress?.phone && (
                                  <>
                                    {shippingAddress?.phone}
                                    <br />
                                  </>
                                )}
                              </Text>
                            </InlineStack>
                          </Box>
                        </BlockStack>
                      </BlockStack>
                    </BlockStack>
                  </BlockStack>
                </Card>
              </BlockStack>
            </Layout.Section>
            <Layout.Section></Layout.Section>
          </Layout>
          {/*<FooterHelp>*/}
          {/*  <BlockStack style={{justifyContent:'start'}}>*/}
          {/*    <img style={{width:'10px'}} src={'/web/frontend/assets/userGuid.svg'} /> <Link url={'https://script-and-theory.gitbook.io/all-in-one-commerce-docs/subscription/orders/order-details'}   removeUnderline={true} monochrome={'6d7175'}   external={'6d7175'} target={'_blank'}>User guide</Link>*/}
          {/*  </BlockStack>*/}
          {/*</FooterHelp>*/}
        </Page>
      )}
    </>
  );
}
