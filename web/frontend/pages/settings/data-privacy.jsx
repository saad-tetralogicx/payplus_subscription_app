import { useAppBridge } from "@shopify/app-bridge-react";
import { getSessionToken } from "@shopify/app-bridge-utils";
import {
  Badge,
  BlockStack,
  Box,
  Button,
  Card,
  Divider,
  Icon,
  InlineStack,
  Layout,
  LegacyStack, Link,
  Page,
  SkeletonBodyText,
  SkeletonDisplayText,
  SkeletonPage,
  Text,
  Tooltip,
} from '@shopify/polaris'
import React, { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AppContext } from "../../components";
import axios from "axios";
import {
  DnsSettingsMajor,
  PaymentsMajor,
  ShipmentMajor,
  DiscountsMajor,
  ThemesMajor,
  LocationMajor,
  ProductsMajor,
  FileMinor,
  InventoryMajor,
  MicrophoneMajor,
} from "@shopify/polaris-icons";
import BreadCrumbs from "../../components/BreadCrumbs";

export default function DataPrivacy() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState("");
  const [scops, setScops] = useState("");
  const appBridge = useAppBridge();
  const { apiUrl } = useContext(AppContext);
  // console.log("scopsscopsscopsscops", scops);
  const [displayCount, setDisplayCount] = useState(5);

  const handleViewAll = () => {
    setDisplayCount(scops.length);
  };

  const handleViewLess = () => {
    setDisplayCount(5);
  };

  const fetchData = async () => {
    try {
      const sessionToken = await getSessionToken(appBridge);
      const response = await axios.get(`${apiUrl}data-privacy`, {
        headers: {
          Authorization: `Bearer ${sessionToken}`,
        },
      });
      setData(response?.data?.data_privacy);
      setScops(JSON.parse(response?.data?.data_privacy?.scopes));
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const pages = [
    { name: "Checkout Blocks", href: "/blocks", current: false },
    { name: "Settings", href: "/settings", current: false },
    { name: "Data & Privacy", href: "#", current: false },
  ];

  return (
    <>
       {/*<BreadCrumbs pages={pages} />*/}

      {loading ? (
        <SkeletonPage>
          <Layout>
            <Layout.AnnotatedSection
              title={<SkeletonDisplayText size="small" />}
              description={<SkeletonBodyText lines={2} />}
            >
              <Card>
                <BlockStack gap={400}>
                  <SkeletonBodyText />
                  <SkeletonBodyText />
                  <SkeletonBodyText />
                  <SkeletonBodyText />
                  <SkeletonBodyText />
                </BlockStack>
              </Card>
            </Layout.AnnotatedSection>
          </Layout>
        </SkeletonPage>
      ) : (
        <Page title="Data & Privacy"
              // subtitle={
            //     <BlockStack style={{justifyContent:'start'}}>
            // <img style={{width:'10px'}} src={'/web/frontend/assets/userGuid.svg'} /> <Link url={'https://script-and-theory.gitbook.io/all-in-one-commerce-docs/checkout-blocks/settings'}   removeUnderline={true} monochrome={'6d7175'}   external={'6d7175'} target={'_blank'}>User guide</Link>
            //     </BlockStack>
            //   }
        >
          <Layout>
            <Layout.AnnotatedSection
              title="Data access"
              description="Learn more about what data we have access to and why."
            >
              <Card>
                {scops?.length
                  ? scops?.slice(0, displayCount).map((scop, index) => {
                      return scop?.handle !== "read_pixels" && scop?.handle !== "write_pixels" ? (
                        <React.Fragment key={index}>
                          <Box paddingBlockEnd={300}>
                            <BlockStack gap={300}>
                              <LegacyStack wrap={false} spacing="tight">
                                <LegacyStack.Item fill>
                                  <InlineStack wrap={false} gap={300}>
                                    <Box>
                                      <InlineStack>
                                        <Box
                                          background="bg-fill"
                                          borderColor="border"
                                          borderStyle="solid"
                                          borderWidth="025"
                                          borderRadius="150"
                                          padding={300}
                                        >
                                          {scop?.handle === "customer_read_customers" ||
                                          scop?.handle === "read_customers" ||
                                          scop?.handle === "write_customers" ||
                                          scop?.handle === "read_customer_events" ? (
                                            <span class="Polaris-Icon Polaris-Icon--toneSubdued">
                                              <svg
                                                viewBox="0 0 20 20"
                                                class="Polaris-Icon__Svg"
                                                focusable="false"
                                                aria-hidden="true"
                                              >
                                                <path
                                                  fillRule="evenodd"
                                                  d="M10 3a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Zm-2 3.5a2 2 0 1 1 4 0 2 2 0 0 1-4 0Z"
                                                ></path>
                                                <path
                                                  fillRule="evenodd"
                                                  d="M15.484 14.227a6.274 6.274 0 0 0-10.968 0l-.437.786a1.338 1.338 0 0 0 1.17 1.987h9.502a1.338 1.338 0 0 0 1.17-1.987l-.437-.786Zm-9.657.728a4.773 4.773 0 0 1 8.346 0l.302.545h-8.95l.302-.545Z"
                                                ></path>
                                              </svg>
                                            </span>
                                          ) : scop?.handle === "read_checkout_branding_settings" ||
                                            scop?.handle === "write_checkout_branding_settings" ? (
                                            <Icon source={DnsSettingsMajor} tone="subdued" />
                                          ) : scop?.handle === "read_payment_customizations" ||
                                            scop?.handle === "write_payment_customizations" ||
                                            scop?.handle === "read_customer_payment_methods" ||
                                            scop?.handle === "read_payment_terms" ||
                                            scop?.handle === "write_payment_terms" ? (
                                            <Icon source={PaymentsMajor} tone="subdued" />
                                          ) : scop?.handle === "read_delivery_customizations" ||
                                            scop?.handle === "write_delivery_customizations" ||
                                            scop?.handle === "read_shipping" ||
                                            scop?.handle === "write_shipping" ? (
                                            <Icon source={ShipmentMajor} tone="subdued" />
                                          ) : scop?.handle === "read_themes" ? (
                                            <Icon source={ThemesMajor} tone="subdued" />
                                          ) : scop?.handle === "read_locations" ? (
                                            <Icon source={LocationMajor} tone="subdued" />
                                          ) : scop?.handle === "write_products" || scop?.handle === "read_products" ? (
                                            <Icon source={ProductsMajor} tone="subdued" />
                                          ) : scop?.handle === "read_files" || scop?.handle === "write_files" ? (
                                            <Icon source={FileMinor} tone="subdued" />
                                          ) : scop?.handle === "read_inventory" ||
                                            scop?.handle === "write_inventory" ? (
                                            <Icon source={InventoryMajor} tone="subdued" />
                                          ) : scop?.handle === "read_publications" ||
                                            scop?.handle === "write_publications" ? (
                                            <Icon source={MicrophoneMajor} tone="subdued" />
                                          ) : scop?.handle === "read_own_subscription_contracts" ||
                                            scop?.handle === "write_own_subscription_contracts" ? (
                                            <span class="Polaris-Icon Polaris-Icon--toneSubdued">
                                              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                                                <path d="M8 7.5a.75.75 0 0 1 .75-.75h2.5a.75.75 0 0 1 0 1.5h-2.5a.75.75 0 0 1-.75-.75Z" />
                                                <path d="M8.75 9.75a.75.75 0 0 0 0 1.5h2.5a.75.75 0 0 0 0-1.5h-2.5Z" />
                                                <path
                                                  fillRule="evenodd"
                                                  d="M2.5 5.75a2 2 0 0 1 2-2h8.5a2 2 0 0 1 2 2v7.5h2a.75.75 0 0 1 .75.75v1.5a2.25 2.25 0 0 1-2.25 2.25h-7.75a2.75 2.75 0 0 1-2.75-2.75v-4.75h-1.75a.75.75 0 0 1-.75-.75v-3.75Zm5.25 10.5c.69 0 1.25-.56 1.25-1.25v-1a.75.75 0 0 1 .75-.75h3.75v-7.5a.5.5 0 0 0-.5-.5h-6.563a1.982 1.982 0 0 1 .063.5v9.25c0 .69.56 1.25 1.25 1.25Zm2.75-1.5v.25c0 .45-.108.875-.3 1.25h5.3a.75.75 0 0 0 .75-.75v-.75h-5.75Zm-6.5-9a.5.5 0 0 1 .498-.5h.002a.5.5 0 0 1 .5.5v3h-1v-3Z"
                                                />
                                              </svg>
                                            </span>
                                          ) : scop?.handle === "read_discounts" ||
                                            scop?.handle === "write_discounts" ? (
                                            <Icon source={DiscountsMajor} tone="subdued" />
                                          ) : (
                                            <span class="Polaris-Icon Polaris-Icon--toneSubdued">
                                              <svg
                                                viewBox="0 0 20 20"
                                                class="Polaris-Icon__Svg"
                                                focusable="false"
                                                aria-hidden="true"
                                              >
                                                <path d="M13.75 3.25c0-.414-.336-.75-.75-.75h-3.029c-.87 0-1.703.348-2.313.968l-4.692 4.755c-.29.295-.288.77.007 1.06.295.292.77.289 1.06-.006l4.693-4.756c.328-.333.777-.521 1.245-.521h3.029c.414 0 .75-.336.75-.75Z"></path>
                                                <path d="M12.75 9.5c.552 0 1-.448 1-1s-.448-1-1-1-1 .448-1 1 .448 1 1 1Z"></path>
                                                <path
                                                  fillRule="evenodd"
                                                  d="M8.767 6.098c.703-.703 1.657-1.098 2.652-1.098h2.081c1.519 0 2.75 1.231 2.75 2.75v2.289c0 .861-.342 1.688-.952 2.298l-4.206 4.206c-.976.976-2.56.976-3.536 0l-2.672-2.672c-1.074-1.075-1.074-2.816 0-3.89l3.883-3.883Zm2.652.402c-.597 0-1.17.237-1.591.659l-3.883 3.883c-.489.488-.489 1.28 0 1.768l2.672 2.672c.39.39 1.024.39 1.414 0l4.206-4.206c.329-.328.513-.773.513-1.237v-2.289c0-.69-.56-1.25-1.25-1.25h-2.081Z"
                                                ></path>
                                              </svg>
                                            </span>
                                          )}
                                        </Box>
                                      </InlineStack>
                                    </Box>
                                    <BlockStack gap={50}>
                                      <InlineStack blockAlign="center" gap={200}>
                                        <Text as="h3" variant="headingMd">
                                          <Tooltip hasUnderline content={scop?.handle}>
                                            <Text as="span">
                                              {scop?.handle === "write_products"
                                                ? "Products"
                                                : scop?.handle === "customer_read_customers"
                                                ? "Customers"
                                                : scop?.handle === "read_products"
                                                ? "Products"
                                                : scop?.handle === "read_themes"
                                                ? "Themes"
                                                : scop?.handle === "read_shipping"
                                                ? "Shipping"
                                                : scop?.handle === "write_shipping"
                                                ? "Shipping"
                                                : scop?.handle === "read_customers"
                                                ? "Customers"
                                                : scop?.handle === "write_customers"
                                                ? "Customers"
                                                : scop?.handle === "read_customer_payment_methods"
                                                ? "Customers Payment Methods"
                                                : scop?.handle === "read_checkout_branding_settings"
                                                ? "Checkout Branding Settings"
                                                : scop?.handle === "write_checkout_branding_settings"
                                                ? "Checkout Branding Settings"
                                                : scop?.handle === "read_payment_customizations"
                                                ? "Payment Customizations"
                                                : scop?.handle === "write_payment_customizations"
                                                ? "Payment Customizations"
                                                : scop?.handle === "read_delivery_customizations"
                                                ? "Delivery Customizations"
                                                : scop?.handle === "write_delivery_customizations"
                                                ? "Delivery Customizations"
                                                : scop?.handle === "read_discounts"
                                                ? "Discounts"
                                                : scop?.handle === "write_discounts"
                                                ? "Discounts"
                                                : scop?.handle === "write_pixels"
                                                ? "Pixels"
                                                : scop?.handle === "read_customer_events"
                                                ? "Customer Events"
                                                : scop?.handle === "read_payment_terms"
                                                ? "Payment Terms"
                                                : scop?.handle === "write_payment_terms"
                                                ? "Payment Terms"
                                                : scop?.handle === "read_orders"
                                                ? "Orders"
                                                : scop?.handle === "write_orders"
                                                ? "Orders"
                                                : scop?.handle === "read_order_edits"
                                                ? "Order Edits"
                                                : scop?.handle === "write_order_edits"
                                                ? "Order Edits"
                                                : scop?.handle === "read_draft_orders"
                                                ? "Draft Orders"
                                                : scop?.handle === "write_draft_orders"
                                                ? "Draft Orders"
                                                : scop?.handle === "read_files"
                                                ? "Files"
                                                : scop?.handle === "write_files"
                                                ? "Files"
                                                : scop?.handle === "read_own_subscription_contracts"
                                                ? "Own Subscription Contracts"
                                                : scop?.handle === "write_own_subscription_contracts"
                                                ? "Own Subscription Contracts"
                                                : scop?.handle === "read_publications"
                                                ? "Publications"
                                                : scop?.handle === "write_publications"
                                                ? "Publications"
                                                : scop?.handle === "read_purchase_options"
                                                ? "Purchase Options"
                                                : scop?.handle === "write_purchase_options"
                                                ? "Purchase Options"
                                                : scop?.handle === "read_files"
                                                ? "Files"
                                                : scop?.handle === "read_inventory"
                                                ? "Inventory"
                                                : scop?.handle === "read_locations"
                                                ? "Locations"
                                                : ""}
                                            </Text>
                                          </Tooltip>
                                        </Text>
                                      </InlineStack>
                                      <Text as="p" tone="subdued">
                                        {scop?.handle === "write_products"
                                          ? "Create products"
                                          : scop?.handle === "customer_read_customers"
                                          ? "Fetch customer tags, companies, and metafields."
                                          : scop?.handle === "read_products"
                                          ? "Read products"
                                          : scop?.handle === "read_themes"
                                          ? "Allows us to check if UTM app embed is active."
                                          : scop?.handle === "read_customers"
                                          ? "Fetch customer tags, companies, and metafields."
                                          : scop?.handle === "write_customers"
                                          ? "Update customer tags, companies, and metafields."
                                          : scop?.handle === "write_checkout_branding_settings"
                                          ? "Update checkout branding settings"
                                          : scop?.handle === "read_checkout_branding_settings"
                                          ? "View checkout branding settings"
                                          : scop?.handle === "read_shipping"
                                          ? "View shipping details"
                                          : scop?.handle === "write_shipping"
                                          ? "Update shipping details"
                                          : scop?.handle === "read_payment_customizations"
                                          ? "View payment customizations"
                                          : scop?.handle === "write_payment_customizations"
                                          ? "Update payment customizations"
                                          : scop?.handle === "read_customer_payment_methods"
                                          ? "View customer payment methods"
                                          : scop?.handle === "read_delivery_customizations"
                                          ? "View delivery customizations"
                                          : scop?.handle === "write_delivery_customizations"
                                          ? "Update delivery customizations"
                                          : scop?.handle === "read_discounts"
                                          ? "View discounts"
                                          : scop?.handle === "write_discounts"
                                          ? "Add discounts"
                                          : scop?.handle === "write_pixels"
                                          ? "Add pixels"
                                          : scop?.handle === "read_customer_events"
                                          ? "View customer events"
                                          : scop?.handle === "read_payment_terms"
                                          ? "View payment terms"
                                          : scop?.handle === "write_payment_terms"
                                          ? "Update payment terms"
                                          : scop?.handle === "read_orders"
                                          ? "View orders"
                                          : scop?.handle === "write_orders"
                                          ? "Update orders"
                                          : scop?.handle === "read_order_edits"
                                          ? "View order edits"
                                          : scop?.handle === "write_order_edits"
                                          ? "Update order edits"
                                          : scop?.handle === "read_draft_orders"
                                          ? "View draft orders"
                                          : scop?.handle === "write_draft_orders"
                                          ? "Update draft orders"
                                          : scop?.handle === "read_files"
                                          ? "View files"
                                          : scop?.handle === "write_files"
                                          ? "Update files"
                                          : scop?.handle === "read_own_subscription_contracts"
                                          ? "View own subscription contracts"
                                          : scop?.handle === "write_own_subscription_contracts"
                                          ? "Update own subscription contracts"
                                          : scop?.handle === "read_publications"
                                          ? "View publications"
                                          : scop?.handle === "write_publications"
                                          ? "Update publications"
                                          : scop?.handle === "read_purchase_options"
                                          ? "View purchase options"
                                          : scop?.handle === "write_purchase_options"
                                          ? "Update purchase options"
                                          : scop?.handle === "read_files"
                                          ? "View files"
                                          : scop?.handle === "read_inventory"
                                          ? "View inventory"
                                          : scop?.handle === "read_locations"
                                          ? "View locations"
                                          : ""}
                                      </Text>
                                    </BlockStack>
                                  </InlineStack>
                                </LegacyStack.Item>
                                <LegacyStack.Item>
                                  <span class="Polaris-Badge">
                                    <span class="Polaris-Badge__Icon">
                                      <span class="Polaris-Icon">
                                        <span class="Polaris-Text--root Polaris-Text--visuallyHidden">
                                          Partially complete
                                        </span>
                                        <svg viewBox="0 0 20 20">
                                          <path
                                            fillRule="evenodd"
                                            d="m8.888 6.014-.017-.018-.02.02c-.253.013-.45.038-.628.086a3 3 0 0 0-2.12 2.122C6 8.605 6 9.07 6 10s0 1.395.102 1.777a3 3 0 0 0 2.121 2.12C8.605 14 9.07 14 10 14c.93 0 1.395 0 1.776-.102a3 3 0 0 0 2.122-2.121C14 11.395 14 10.93 14 10c0-.93 0-1.395-.102-1.776a3 3 0 0 0-2.122-2.122C11.395 6 10.93 6 10 6c-.475 0-.829 0-1.112.014ZM8.446 7.34a1.75 1.75 0 0 0-1.041.94l4.314 4.315c.443-.2.786-.576.941-1.042L8.446 7.34Zm4.304 2.536L10.124 7.25c.908.001 1.154.013 1.329.06a1.75 1.75 0 0 1 1.237 1.237c.047.175.059.42.06 1.329ZM8.547 12.69c.182.05.442.06 1.453.06h.106L7.25 9.894V10c0 1.01.01 1.27.06 1.453a1.75 1.75 0 0 0 1.237 1.237Z"
                                          ></path>
                                        </svg>
                                      </span>
                                    </span>
                                    <span class="Polaris-Text--root Polaris-Text--bodySm">{scop?.handle}</span>
                                  </span>
                                </LegacyStack.Item>
                              </LegacyStack>
                            </BlockStack>
                          </Box>
                        </React.Fragment>
                      ) : (
                        ""
                      );
                    })
                  : ""}
                {scops?.length > 5 && displayCount !== scops?.length && (
                  <BlockStack gap={300}>
                    <Divider />
                    <Button size="large" fullWidth textAlign="center" onClick={handleViewAll}>
                      View all
                    </Button>
                  </BlockStack>
                )}
                {displayCount !== 5 && (
                  <BlockStack gap={300}>
                    <Divider />
                    <Button size="large" fullWidth textAlign="center" onClick={handleViewLess}>
                      View less
                    </Button>
                  </BlockStack>
                )}
              </Card>
            </Layout.AnnotatedSection>
            <Layout.Section></Layout.Section>
          </Layout>
        </Page>
      )}
    </>
  );
}
