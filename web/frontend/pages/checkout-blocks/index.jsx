import React, { useContext, useEffect, useState } from "react";
import {
  Page,
  LegacyCard,
  Layout,
  BlockStack,
  Card,
  Box,
  ActionList,
  Icon,
  Text,
  InlineStack,
  LegacyStack,
  Divider,
  Button,
  Link,
  SkeletonPage,
  SkeletonBodyText,
  SkeletonDisplayText,
  Badge,
} from "@shopify/polaris";
import {
  AddCodeMajor,
  ChevronLeftMinor,
  ChevronRightMinor,
  CodeMinor,
  DiscountCodeMajor,
  DiscountsMajor,
  DiscountsMinor,
  PaintBrushMajor,
  SandboxMajor,
  SendMajor,
  SettingsMinor,
  StatusActiveMajor,
} from "@shopify/polaris-icons";
import { useNavigate } from "react-router-dom";
import { useAppBridge } from "@shopify/app-bridge-react";
import { getSessionToken } from "@shopify/app-bridge-utils";
import axios from "axios";
import { AppContext } from "../../components";
import BreadCrumbs from "../../components/BreadCrumbs";

export default function Dashboard() {
  const navigate = useNavigate();
  const appBridge = useAppBridge();
  const { apiUrl, selectedApp, setSelectedApp } = useContext(AppContext);
  const [sessionData, setSessionData] = useState("");
  const [loading, setLoading] = useState(true);
  const [storeStatus, setStoreStatus] = useState(false);

  useEffect(() => {
    if (selectedApp !== "Checkout_Blocks") {
      setSelectedApp("Checkout_Blocks");
    }
  }, [selectedApp]);

  const fetchData = async () => {
    let sessionToken = await getSessionToken(appBridge);
    try {
      const response = await axios.get(`${apiUrl}dashboard`, {
        headers: {
          Authorization: `Bearer ${sessionToken}`,
        },
      });
      if (response?.status == 200) {
        // if (response?.data?.billing_url !== null) {
        //   // Extract the shop name from the billing URL
        //   const shopName = response?.data?.billing_url?.match(/https:\/\/(.+?)\.myshopify\.com/)[1];
        //   // Extract the dynamic part of the billing URL
        //   const dynamicPart = response?.data?.billing_url?.split(`${shopName}.myshopify.com`)[1];
        //   // Construct the new billing URL
        //   const newBillingUrl = `https://admin.shopify.com/store/${shopName}${dynamicPart}`;
        //   // Redirect the user to the new billing URL
        //   window.top.location.href = newBillingUrl;
        //   // Prevent further execution
        //   return false;
        // } else {
        setLoading(false);
        setStoreStatus(true);
        // }
      }
    } catch (error) {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const pages = [
    { name: "Checkout Blocks", href: "#", current: false },
    { name: "Home", href: "#", current: false },
  ];

  return (
    <>
       {/*<BreadCrumbs pages={pages} />*/}
      {loading ? (
        <SkeletonPage primaryAction>
          <Layout>
            <Layout.Section variant="fullWidth">
              <BlockStack gap={400}>
                <Card>
                  <BlockStack gap={400}>
                    <Box borderColor="border" borderStyle="solid" borderRadius="200" borderWidth="025">
                      <Box>
                        <Box padding="400">
                          <BlockStack gap={400}>
                            <SkeletonBodyText />
                            <SkeletonBodyText />
                            <SkeletonBodyText />
                          </BlockStack>
                        </Box>
                      </Box>
                    </Box>
                    <Box borderColor="border" borderStyle="solid" borderRadius="200" borderWidth="025">
                      <Box>
                        <Box padding="400">
                          <SkeletonBodyText />
                        </Box>
                      </Box>
                    </Box>
                  </BlockStack>
                </Card>
              </BlockStack>
            </Layout.Section>
          </Layout>
        </SkeletonPage>
      ) : (
        storeStatus && (
          <Page
            title="Dasboard"
            // subtitle={
              // <BlockStack style={{justifyContent:'start'}}>
              // <img style={{width:'10px'}} src={'/web/frontend/assets/userGuid.svg'} /> <Link url={'https://script-and-theory.gitbook.io/all-in-one-commerce-docs/checkout-blocks'}   removeUnderline={true} monochrome={'6d7175'}   external={'6d7175'} target={'_blank'}>User guide</Link>
              // </BlockStack>
            // }
            secondaryActions={[{ content: "Settings", icon: SettingsMinor, onAction: () => navigate("/settings") }]}
          >
            <Layout>
              <Layout.Section variant="fullWidth">
                <BlockStack gap={400}>
                  <Card>
                    <BlockStack gap={400}>
                      <Box borderColor="border" borderStyle="solid" borderRadius="200" borderWidth="025">
                        <Box>
                          <Box padding="150">
                            <ActionList
                              actionRole="menuitem"
                              items={[
                                {
                                  content: (
                                    <InlineStack blockAlign="center" wrap={false} gap={300}>
                                      <InlineStack>
                                        <Box padding="300">
                                          <Icon source={SandboxMajor} tone="interactive" />
                                        </Box>
                                      </InlineStack>
                                      <LegacyStack.Item fill>
                                        <BlockStack>
                                          <InlineStack gap={200} blockAlign="center">
                                            <Text as="p" variant="headingMd">
                                              Blocks
                                            </Text>{" "}
                                            <Text as="span" variant="bodySm" tone="subdued">
                                              (Powered by Shopify UI Extensions)
                                            </Text>
                                          </InlineStack>
                                          <Text as="p" tone="subdued">
                                            Add custom fields, dynamic content, upsells, & more to checkout.
                                          </Text>
                                        </BlockStack>
                                      </LegacyStack.Item>
                                      <Icon source={ChevronRightMinor} tone="subdued" />
                                    </InlineStack>
                                  ),
                                  onAction: () => navigate("/blocks"),
                                },
                                {
                                  content: (
                                    <InlineStack blockAlign="center" wrap={false} gap={300}>
                                      <InlineStack>
                                        <Box padding="300">
                                          <Icon source={AddCodeMajor} tone="interactive" />
                                        </Box>
                                      </InlineStack>
                                      <LegacyStack.Item fill>
                                        <BlockStack>
                                          <InlineStack gap={200} blockAlign="center">
                                            <Text as="p" variant="headingMd">
                                              Customizations
                                            </Text>{" "}
                                            <Text as="span" variant="bodySm" tone="subdued">
                                              (Powered by Shopify Functions)
                                            </Text>
                                          </InlineStack>
                                          <Text as="p" tone="subdued">
                                            Modify delivery & payment methods.
                                          </Text>
                                        </BlockStack>
                                      </LegacyStack.Item>
                                      <Icon source={ChevronRightMinor} tone="subdued" />
                                    </InlineStack>
                                  ),
                                  onAction: () => navigate("/customizations"),
                                },
                                {
                                  content: (
                                    <InlineStack blockAlign="center" wrap={false} gap={300}>
                                      <InlineStack>
                                        <Box padding="300">
                                          <Icon source={DiscountsMajor} tone="interactive" />
                                        </Box>
                                      </InlineStack>
                                      <LegacyStack.Item fill>
                                        <BlockStack>
                                          <InlineStack gap={200} blockAlign="center">
                                            <Text as="p" variant="headingMd">
                                              Discounts
                                            </Text>{" "}
                                            <Badge tone="info">
                                              <Text as="span" variant="bodySm">
                                                New feature!
                                              </Text>
                                            </Badge>
                                          </InlineStack>
                                          <Text as="p" tone="subdued">
                                            Create custom discount logic.
                                          </Text>
                                        </BlockStack>
                                      </LegacyStack.Item>
                                      <Icon source={ChevronRightMinor} tone="subdued" />
                                    </InlineStack>
                                  ),
                                  onAction: () => navigate("/discounts"),
                                },
                              ]}
                            />
                          </Box>
                        </Box>
                      </Box>
                      <Box borderColor="border" borderStyle="solid" borderRadius="200" borderWidth="025">
                        <Box>
                          <Box padding="150">
                            <ActionList
                              actionRole="menuitem"
                              items={[
                                {
                                  content: (
                                    <InlineStack blockAlign="center" wrap={false} gap={300}>
                                      <InlineStack>
                                        <Box padding="300">
                                          <Icon source={PaintBrushMajor} tone="interactive" />
                                        </Box>
                                      </InlineStack>
                                      <LegacyStack.Item fill>
                                        <BlockStack>
                                          <InlineStack gap={200} blockAlign="center">
                                            <Text as="p" variant="headingMd">
                                              Branding editor
                                            </Text>{" "}
                                            <Text as="span" variant="bodySm" tone="subdued">
                                              (Powered by Checkout Branding API)
                                            </Text>
                                          </InlineStack>
                                          <Text as="p" tone="subdued">
                                            Customize your checkout & new customer accounts page styles without touching
                                            any code.
                                          </Text>
                                        </BlockStack>
                                      </LegacyStack.Item>
                                      <Icon source={ChevronRightMinor} tone="subdued" />
                                    </InlineStack>
                                  ),
                                  onAction: () => navigate("/custom-styling-and-branding"),
                                },
                              ]}
                            />
                          </Box>
                        </Box>
                      </Box>
                    </BlockStack>
                  </Card>
                </BlockStack>
              </Layout.Section>
              {/* <Layout.Section variant="oneHalf">
                            <BlockStack gap={300}>
                                <Card padding="0">
                                    <Box padding={400}>
                                        <BlockStack gap={300}>
                                            <Text as="p" variant="headingSm">
                                                Help center
                                            </Text>
                                            <Box
                                                borderColor="border"
                                                borderRadius="200"
                                                borderStyle="solid"
                                                borderWidth="025"
                                            >
                                                <BlockStack>
                                                    <Box>
                                                        <Box padding="150">
                                                            <ActionList
                                                                actionRole="menuitem"
                                                                items={[
                                                                    {
                                                                        content:
                                                                            (
                                                                                <InlineStack
                                                                                    blockAlign="center"
                                                                                    wrap={
                                                                                        false
                                                                                    }
                                                                                    gap={
                                                                                        300
                                                                                    }
                                                                                >
                                                                                    <InlineStack>
                                                                                        <Box padding="300">
                                                                                            <Icon
                                                                                                source={
                                                                                                    StatusActiveMajor
                                                                                                }
                                                                                                tone="base"
                                                                                            />
                                                                                        </Box>
                                                                                    </InlineStack>
                                                                                    <LegacyStack.Item
                                                                                        fill
                                                                                    >
                                                                                        <BlockStack>
                                                                                            <Text
                                                                                                as="p"
                                                                                                variant="headingSm"
                                                                                            >
                                                                                                Get
                                                                                                started
                                                                                                with
                                                                                                Checkout
                                                                                                Blocks.
                                                                                            </Text>
                                                                                            <Text
                                                                                                as="p"
                                                                                                tone="subdued"
                                                                                            >
                                                                                                Get
                                                                                                started
                                                                                                with
                                                                                                Checkout
                                                                                                Blocks.
                                                                                            </Text>
                                                                                        </BlockStack>
                                                                                    </LegacyStack.Item>
                                                                                    <Icon
                                                                                        source={
                                                                                            ChevronRightMinor
                                                                                        }
                                                                                        tone="subdued"
                                                                                    />
                                                                                </InlineStack>
                                                                            ),
                                                                    },
                                                                    {
                                                                        content:
                                                                            (
                                                                                <InlineStack
                                                                                    blockAlign="center"
                                                                                    wrap={
                                                                                        false
                                                                                    }
                                                                                    gap={
                                                                                        300
                                                                                    }
                                                                                >
                                                                                    <InlineStack>
                                                                                        <Box padding="300">
                                                                                            <span className="Polaris-Icon Polaris-Icon--toneBase">
                                                                                                <svg
                                                                                                    viewBox="0 0 20 20"
                                                                                                    className="Polaris-Icon__Svg"
                                                                                                    focusable="false"
                                                                                                    aria-hidden="true"
                                                                                                >
                                                                                                    <path d="M6.75 6a.75.75 0 0 0 0 1.5h.5a.75.75 0 0 0 0-1.5h-.5Z"></path>
                                                                                                    <path d="M6.75 9a.75.75 0 0 0 0 1.5h.5a.75.75 0 0 0 0-1.5h-.5Z"></path>
                                                                                                    <path d="M6.75 12a.75.75 0 0 0 0 1.5h.5a.75.75 0 0 0 0-1.5h-.5Z"></path>
                                                                                                    <path d="M12 6.75a.75.75 0 0 1 .75-.75h.5a.75.75 0 0 1 0 1.5h-.5a.75.75 0 0 1-.75-.75Z"></path>
                                                                                                    <path d="M12 9.75a.75.75 0 0 1 .75-.75h.5a.75.75 0 0 1 0 1.5h-.5a.75.75 0 0 1-.75-.75Z"></path>
                                                                                                    <path
                                                                                                        fillRule="evenodd"
                                                                                                        d="M7.586 3.5c.87 0 1.714.273 2.414.771a4.164 4.164 0 0 1 2.414-.771h2.336c.966 0 1.75.784 1.75 1.75v9.5a1.75 1.75 0 0 1-1.75 1.75h-.238a9.25 9.25 0 0 0-3.161.557l-1.095.398a.75.75 0 0 1-.493.007l-1.46-.487a9.25 9.25 0 0 0-2.926-.475h-.127a1.75 1.75 0 0 1-1.75-1.75v-9.5c0-.966.784-1.75 1.75-1.75h2.336Zm-2.586 1.75a.25.25 0 0 1 .25-.25h2.336c.608 0 1.194.208 1.664.584v10.125l-.473-.157a10.75 10.75 0 0 0-3.4-.552h-.127a.25.25 0 0 1-.25-.25v-9.5Zm5.75 10.43v-10.096a2.664 2.664 0 0 1 1.664-.584h2.336a.25.25 0 0 1 .25.25v9.5a.25.25 0 0 1-.25.25h-.238a10.75 10.75 0 0 0-3.674.647l-.088.032Z"
                                                                                                    ></path>
                                                                                                </svg>
                                                                                            </span>
                                                                                        </Box>
                                                                                    </InlineStack>
                                                                                    <LegacyStack.Item
                                                                                        fill
                                                                                    >
                                                                                        <BlockStack>
                                                                                            <Text
                                                                                                as="p"
                                                                                                variant="headingSm"
                                                                                            >
                                                                                                Documentation
                                                                                                &
                                                                                                Guides
                                                                                            </Text>
                                                                                            <Text
                                                                                                as="p"
                                                                                                tone="subdued"
                                                                                            >
                                                                                                Learn
                                                                                                more
                                                                                                about
                                                                                                each
                                                                                                feature.
                                                                                            </Text>
                                                                                        </BlockStack>
                                                                                    </LegacyStack.Item>
                                                                                    <Icon
                                                                                        source={
                                                                                            ChevronRightMinor
                                                                                        }
                                                                                        tone="subdued"
                                                                                    />
                                                                                </InlineStack>
                                                                            ),
                                                                    },
                                                                    {
                                                                        content:
                                                                            (
                                                                                <InlineStack
                                                                                    blockAlign="center"
                                                                                    wrap={
                                                                                        false
                                                                                    }
                                                                                    gap={
                                                                                        300
                                                                                    }
                                                                                >
                                                                                    <InlineStack>
                                                                                        <Box padding="300">
                                                                                            <span className="Polaris-Icon Polaris-Icon--toneBase">
                                                                                                <svg
                                                                                                    viewBox="0 0 20 20"
                                                                                                    className="Polaris-Icon__Svg"
                                                                                                    focusable="false"
                                                                                                    aria-hidden="true"
                                                                                                >
                                                                                                    <path d="M3 7.25a2.75 2.75 0 0 1 2.75-2.75h8.5a2.75 2.75 0 0 1 2.75 2.75v2.5a.75.75 0 0 1-1.5 0v-2.5c0-.69-.56-1.25-1.25-1.25h-8.5c-.69 0-1.25.56-1.25 1.25v5.5c0 .69.56 1.25 1.25 1.25h4.25a.75.75 0 0 1 0 1.5h-4.25a2.75 2.75 0 0 1-2.75-2.75v-5.5Z"></path>
                                                                                                    <path d="M11.75 14.25a.75.75 0 0 1 .75-.75h2.94l-.72-.72a.75.75 0 1 1 1.06-1.06l2 2a.75.75 0 0 1 0 1.06l-2 2a.75.75 0 1 1-1.06-1.06l.72-.72h-2.94a.75.75 0 0 1-.75-.75Z"></path>
                                                                                                    <path d="M6.567 7.57a.75.75 0 0 0-.634 1.36l3.538 1.651a1.25 1.25 0 0 0 1.058 0l3.538-1.651a.75.75 0 0 0-.634-1.36l-3.433 1.603-3.433-1.602Z"></path>
                                                                                                </svg>
                                                                                            </span>
                                                                                        </Box>
                                                                                    </InlineStack>
                                                                                    <LegacyStack.Item
                                                                                        fill
                                                                                    >
                                                                                        <BlockStack>
                                                                                            <Text
                                                                                                as="p"
                                                                                                variant="headingSm"
                                                                                            >
                                                                                                Contact
                                                                                                support
                                                                                            </Text>
                                                                                            <Text
                                                                                                as="p"
                                                                                                tone="subdued"
                                                                                            >
                                                                                                Got
                                                                                                a
                                                                                                question
                                                                                                for
                                                                                                our
                                                                                                team?
                                                                                            </Text>
                                                                                        </BlockStack>
                                                                                    </LegacyStack.Item>
                                                                                    <Icon
                                                                                        source={
                                                                                            SendMajor
                                                                                        }
                                                                                        tone="subdued"
                                                                                    />
                                                                                </InlineStack>
                                                                            ),
                                                                    },
                                                                ]}
                                                            />
                                                        </Box>
                                                    </Box>
                                                </BlockStack>
                                            </Box>
                                        </BlockStack>
                                    </Box>
                                </Card>
                            </BlockStack>
                        </Layout.Section> */}
              {/* <Layout.Section variant="oneHalf">
                            <BlockStack gap={300}>
                                <Card padding="0">
                                    <Box padding={400}>
                                        <BlockStack gap={300}>
                                            <Text as="p" variant="headingSm">
                                                Recent updates
                                            </Text>
                                            <BlockStack gap={400}>
                                                <BlockStack gap={300}>
                                                    <BlockStack gap={100}>
                                                        <BlockStack>
                                                            <InlineStack
                                                                gap={200}
                                                                blockAlign="center"
                                                            >
                                                                <Text
                                                                    as="p"
                                                                    variant="bodySm"
                                                                    tone="subdued"
                                                                >
                                                                    Feb 28
                                                                </Text>
                                                                <Text
                                                                    as="p"
                                                                    variant="bodySm"
                                                                    tone="subdued"
                                                                >
                                                                    •
                                                                </Text>
                                                                <Text
                                                                    as="p"
                                                                    variant="bodySm"
                                                                    tone="subdued"
                                                                    fontWeight="medium"
                                                                >
                                                                    Feature
                                                                </Text>
                                                            </InlineStack>
                                                            <Link
                                                                removeUnderline
                                                            >
                                                                <Text
                                                                    as="p"
                                                                    variant="headingMd"
                                                                >
                                                                    Add shipping
                                                                    icons above
                                                                    shipping
                                                                    methods
                                                                </Text>
                                                            </Link>
                                                            <Text
                                                                as="p"
                                                                variant="bodyMd"
                                                                tone="subdued"
                                                            >
                                                                You can now
                                                                easily add
                                                                shipping carrier
                                                                icons directly
                                                                above the
                                                                shipping method
                                                                options. Also,
                                                                you are also
                                                                able to e...
                                                            </Text>
                                                        </BlockStack>
                                                    </BlockStack>
                                                    <Divider />
                                                    <BlockStack gap={100}>
                                                        <BlockStack>
                                                            <InlineStack
                                                                gap={200}
                                                                blockAlign="center"
                                                            >
                                                                <Text
                                                                    as="p"
                                                                    variant="bodySm"
                                                                    tone="subdued"
                                                                >
                                                                    Jan 8
                                                                </Text>
                                                                <Text
                                                                    as="p"
                                                                    variant="bodySm"
                                                                    tone="subdued"
                                                                >
                                                                    •
                                                                </Text>
                                                                <Text
                                                                    as="p"
                                                                    variant="bodySm"
                                                                    tone="subdued"
                                                                    fontWeight="medium"
                                                                >
                                                                    Block
                                                                </Text>
                                                            </InlineStack>
                                                            <Link
                                                                removeUnderline
                                                            >
                                                                <Text
                                                                    as="p"
                                                                    variant="headingMd"
                                                                >
                                                                    Header &
                                                                    Footer now
                                                                    supported on
                                                                    some blocks
                                                                </Text>
                                                            </Link>
                                                            <Text
                                                                as="p"
                                                                variant="bodyMd"
                                                                tone="subdued"
                                                            >
                                                                Some blocks such
                                                                as Payment
                                                                Icons, Dynamic
                                                                content, and
                                                                Static content
                                                                now support the
                                                                Header & Footer
                                                                checkout
                                                                location...
                                                            </Text>
                                                        </BlockStack>
                                                    </BlockStack>
                                                    <Divider />
                                                    <BlockStack gap={100}>
                                                        <BlockStack>
                                                            <InlineStack
                                                                gap={200}
                                                                blockAlign="center"
                                                            >
                                                                <Text
                                                                    as="p"
                                                                    variant="bodySm"
                                                                    tone="subdued"
                                                                >
                                                                    Dec 5, 2023
                                                                </Text>
                                                                <Text
                                                                    as="p"
                                                                    variant="bodySm"
                                                                    tone="subdued"
                                                                >
                                                                    •
                                                                </Text>
                                                                <Text
                                                                    as="p"
                                                                    variant="bodySm"
                                                                    tone="subdued"
                                                                    fontWeight="medium"
                                                                >
                                                                    Customization
                                                                </Text>
                                                            </InlineStack>
                                                            <Link
                                                                removeUnderline
                                                            >
                                                                <Text
                                                                    as="p"
                                                                    variant="headingMd"
                                                                >
                                                                    New
                                                                    Customization:
                                                                    Manually
                                                                    reorder
                                                                    delivery
                                                                    methods
                                                                </Text>
                                                            </Link>
                                                            <Text
                                                                as="p"
                                                                variant="bodyMd"
                                                                tone="subdued"
                                                            >
                                                                We now support
                                                                manual sorting
                                                                of delivery
                                                                methods in
                                                                checkout....
                                                            </Text>
                                                        </BlockStack>
                                                    </BlockStack>
                                                </BlockStack>
                                                <Divider />
                                                <InlineStack>
                                                    <Button
                                                        as="a"
                                                        variant="plain"
                                                        size="medium"
                                                        textAlign="center"
                                                        style={{
                                                            color: "#005bd3",
                                                        }}
                                                    >
                                                        See all posts
                                                    </Button>
                                                </InlineStack>
                                            </BlockStack>
                                        </BlockStack>
                                    </Box>
                                </Card>
                            </BlockStack>
                        </Layout.Section> */}
              <Layout.Section></Layout.Section>
              <Layout.Section></Layout.Section>
            </Layout>
          </Page>
        )
      )}
      ;
    </>
  );
}
