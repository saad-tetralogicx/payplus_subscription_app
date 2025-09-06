import { useAppBridge } from "@shopify/app-bridge-react";
import {
  Bleed,
  BlockStack,
  Box,
  Card,
  Icon,
  InlineGrid,
  InlineStack,
  Layout, Link,
  Page,
  ResourceItem,
  ResourceList,
  SkeletonBodyText,
  SkeletonDisplayText,
  Text,
} from '@shopify/polaris'
import { ChevronRightMinor } from "@shopify/polaris-icons";
import React, { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AppContext } from "../../../components";
import { getSessionToken } from "@shopify/app-bridge-utils";
import axios from "axios";
import BreadCrumbs from "../../../components/BreadCrumbs";

export default function Translations() {
  const navigate = useNavigate();
  const appBridge = useAppBridge();
  const { apiUrl, shop } = useContext(AppContext);
  const [loading, setLoading] = useState(true);
  const [btnLoading, setBtnLoading] = useState(false);
  const [errorToast, setErrorToast] = useState(false);
  const [successToast, setSuccessToast] = useState(false);
  const [toastMsg, setToastMsg] = useState("");
  const [toggleLoadData, setToggleLoadData] = useState(true);

  const fetchTranslation = async () => {
    let sessionToken = await getSessionToken(appBridge);
    try {
      const response = await axios.get(`${apiUrl}translations`, {
        headers: {
          Authorization: `Bearer ${sessionToken}`,
        },
      });
      if (response?.data?.status === "success") {
        setLoading(false);
      }
    } catch (error) {
      console.log(error);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTranslation();
  }, []);

  const pages = [
    { name: "Checkout Blocks", href: "/blocks", current: false },
    { name: "Settings", href: "/settings", current: false },
    { name: "Translations", href: "#", current: false },
  ];

  return (
    <>
       {/*<BreadCrumbs pages={pages} />*/}
      <Page title="Translations"
            // // subtitle={
            //   // <BlockStack style={{justifyContent:'start'}}>
            //   // <img style={{width:'10px'}} src={'/web/frontend/assets/userGuid.svg'} /> <Link url={'https://script-and-theory.gitbook.io/all-in-one-commerce-docs/checkout-blocks/settings'}   removeUnderline={true} monochrome={'6d7175'}   external={'6d7175'} target={'_blank'}>User guide</Link>
            //   // </BlockStack>
            // {/*}*/}
      >
        <Layout>
          <Layout.Section variant="fullWidth">
            <Card>
              <Bleed marginBlockStart={"400"} marginInlineStart={"400"} marginInlineEnd={"400"}>
                <BlockStack>
                  <Box background="bg-surface-secondary" padding={"400"}>
                    {loading ? <SkeletonDisplayText /> : <Text variant="headingMd">Pick a block to translate:</Text>}
                  </Box>
                  {loading ? (
                    <Box padding={"400"}>
                      <BlockStack gap={"400"}>
                        <SkeletonBodyText lines={2} />
                        <SkeletonBodyText lines={2} />
                        <SkeletonBodyText lines={2} />
                        <SkeletonBodyText lines={2} />
                        <SkeletonBodyText lines={2} />
                        <SkeletonBodyText lines={2} />
                      </BlockStack>
                    </Box>
                  ) : (
                    <ResourceList
                      resourceName={{ singular: "customer", plural: "customers" }}
                      items={[
                        {
                          id: "100",
                          url: `/settings/translations/checkout_address_blocker?shop=${shop || window.CURRENTSHOP}`,
                          title: "Address autofill & blocker",
                          desc: "Translate content for address autofill & blocker blocks",
                        },
                        {
                          id: "200",
                          url: `/settings/translations/checkout_custom_field?shop=${shop || window.CURRENTSHOP}`,
                          title: "Custom field",
                          desc: "Translate content for custom field blocks",
                        },
                        {
                          id: "300",
                          url: `/settings/translations/checkout_static_content?shop=${shop || window.CURRENTSHOP}`,
                          title: "Dynamic content & Static content",
                          desc: "Translate content for dynamic content & static content blocks",
                        },
                        {
                          id: "400",
                          url: `/settings/translations/checkout_shipping_banner?shop=${shop || window.CURRENTSHOP}`,
                          title: "Free shipping upsell",
                          desc: "Translate content for free shipping upsell blocks",
                        },
                        {
                          id: "500",
                          url: `/settings/translations/checkout_line_item_actions?shop=${shop || window.CURRENTSHOP}`,
                          title: "Line item edit & upsell",
                          desc: "Translate content for line item edit & upsell blocks",
                        },
                        {
                          id: "600",
                          url: `/settings/translations/checkout_upsell?shop=${shop || window.CURRENTSHOP}`,
                          title: "Checkout upsell",
                          desc: "Translate content for checkout upsell blocks",
                        },
                      ]}
                      renderItem={(item) => {
                        const { id, url, title, desc } = item;

                        return (
                          <ResourceItem id={id} url={url} accessibilityLabel={`View details for ${title}`}>
                            <InlineGrid columns={"1fr auto"}>
                              <BlockStack>
                                <Text variant="headingMd">{title}</Text>
                                <Text tone="subdued">{desc}</Text>
                              </BlockStack>
                              <InlineStack blockAlign="center" gap={"400"}>
                                <Icon source={ChevronRightMinor} />
                              </InlineStack>
                            </InlineGrid>
                          </ResourceItem>
                        );
                      }}
                    />
                  )}
                </BlockStack>
              </Bleed>
            </Card>
          </Layout.Section>
          <Layout.Section></Layout.Section>
          <Layout.Section></Layout.Section>
        </Layout>
      </Page>
    </>
  );
}
