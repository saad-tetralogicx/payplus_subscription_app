import React, { useCallback, useContext, useEffect, useState } from "react";
import {
  Page,
  Layout,
  BlockStack,
  Card,
  Box,
  Icon,
  Text,
  InlineStack,
  Button,
  Link,
  Badge,
  EmptyState,
  Modal,
  ResourceItem,
  InlineGrid,
  ResourceList,
  IndexTable,
  ButtonGroup,
} from "@shopify/polaris";
import BreadCrumbs from "../../../components/BreadCrumbs";
import { useNavigate } from "react-router-dom";
import { useAppBridge } from "@shopify/app-bridge-react";
import { AppContext } from "../../../components";
import { ChevronRightMinor, ViewMajor } from "@shopify/polaris-icons";
import { getSessionToken } from "@shopify/app-bridge-utils";
import axios from "axios";
import { SkeltonPageForTable } from "../../../components/global/SkeltonPage";

export default function Bundles() {
  const navigate = useNavigate();
  const appBridge = useAppBridge();
  const { apiUrl, selectedApp, setSelectedApp } = useContext(AppContext);
  const [toggleLoadData, setToggleLoadData] = useState(true);
  const [loading, setLoading] = useState(true);
  const [bundles, setBundles] = useState([]);
  const [bundleTypeModal, setBundleTypeModal] = useState(false);

  useEffect(() => {
    if (selectedApp !== "Subscription") {
      setSelectedApp("Subscription");
    }
  }, [selectedApp]);

  const fetchBundles = async () => {
    const sessionToken = await getSessionToken(appBridge);
    try {
      const response = await axios.get(`${apiUrl}all-subscription-bundles`, {
        headers: {
          Authorization: `Bearer ${sessionToken}`,
        },
      });
      const { bundles } = response?.data;
      setBundles(bundles || []);
    } catch (error) {
      setLoading(false);
    } finally {
      setToggleLoadData(false);
      setLoading(false);
    }
  };

  useEffect(() => {
    if (toggleLoadData) fetchBundles();
  }, [toggleLoadData]);

  const handleBundleTypeModal = useCallback(() => setBundleTypeModal(!bundleTypeModal), [bundleTypeModal]);

  const rowMarkup = bundles?.map(
    ({ id, bundle_internal_name, bundle_type, bundle_size_type, status, data, bundle_link }, index) => {
      const bundleData = JSON.parse(data);
      const bundleSizesCount =
        bundle_type === "Preset fixed"
          ? bundleData?.parent_product?.variants?.length
          : bundleData?.bundle_sizes?.length;

      const detailsLink =
        bundle_type === "Preset fixed"
          ? `/subscription/bundles/presetFixed/${id}`
          : `/subscription/bundles/buildYourBundle/${id}`;

      return (
        <IndexTable.Row id={id} key={id} position={index}>
          <IndexTable.Cell>
            <Link removeUnderline monochrome url={detailsLink}>
              <Text variant="headingSm">{bundle_internal_name}</Text>
            </Link>
          </IndexTable.Cell>
          <IndexTable.Cell>
            {bundle_type === "Build your bundle" ? (
              <InlineStack gap={"200"}>
                <Badge tone="success">{bundle_type}</Badge>
                <Badge tone={bundle_size_type === "Fixed" ? "info" : "attention"}>{bundle_size_type}</Badge>
              </InlineStack>
            ) : (
              <Badge tone="new">{bundle_type}</Badge>
            )}
          </IndexTable.Cell>
          <IndexTable.Cell>
            <Badge tone={status == 1 ? "success" : "attention"}>{status == 1 ? "Active" : "Draft"}</Badge>
          </IndexTable.Cell>
          <IndexTable.Cell>{`${bundleSizesCount} bundle size${bundleSizesCount > 1 ? "s" : ""}`}</IndexTable.Cell>
          <IndexTable.Cell>
            <InlineStack align="end">
              <ButtonGroup>
                <Button icon={ViewMajor} target="_blank" url={bundle_link} />
              </ButtonGroup>
            </InlineStack>
          </IndexTable.Cell>
        </IndexTable.Row>
      );
    },
  );

  const pages = [
    { name: "Subscription", href: "/", current: false },
    { name: "Bundles", href: "#", current: false },
  ];
  return (
    <>
       {/*<BreadCrumbs pages={pages} />*/}
      <Modal
        open={bundleTypeModal}
        onClose={handleBundleTypeModal}
        title="Select bundle type"
        secondaryActions={[
          {
            content: "Close",
            onAction: handleBundleTypeModal,
          },
        ]}
      >
        <Box padding={"0"}>
          <ResourceList
            resourceName={{ singular: "customer", plural: "customers" }}
            items={[
              {
                id: "1",
                url: "/subscription/bundles/presetFixed/new",
                title: "Preset fixed",
                desc: "Customer will not be able to edit the bundle during or after purchase.",
              },
              {
                id: "2",
                url: "/subscription/bundles/buildYourBundle/new",
                title: "Build your bundle",
                desc: "Customers will be building their own bundle on first purchase and will be able to edit it post purchase via customer portal.",
              },
            ]}
            renderItem={(item) => {
              const { id, url, title, desc } = item;

              return (
                <ResourceItem id={id} onClick={() => navigate(url)} accessibilityLabel={`View details for ${title}`}>
                  <InlineGrid columns={"1fr auto"}>
                    <BlockStack>
                      <Text variant="headingMd">{title}</Text>
                      <Text tone="subdued">{desc}</Text>
                    </BlockStack>
                    <Icon source={ChevronRightMinor} />
                  </InlineGrid>
                </ResourceItem>
              );
            }}
          />
        </Box>
      </Modal>
      {loading ? (
        <SkeltonPageForTable />
      ) : (
        <Page
          title="Bundles"
          subtitle={
            <BlockStack>
              <Text as={'span'} variant={'bodyMd'}>Create and manage your subscription bundles and boost your subscription revenue.</Text>
              {/*<BlockStack style={{justifyContent:'start'}}>*/}
              {/*  <img style={{width:'10px'}} src={'/web/frontend/assets/userGuid.svg'} /> <Link url={'https://script-and-theory.gitbook.io/all-in-one-commerce-docs/subscription/bundles'}   removeUnderline={true} monochrome={'6d7175'}   external={'6d7175'} target={'_blank'}>User guide</Link>*/}
              {/*</BlockStack>*/}
            </BlockStack>
          }
          primaryAction={{ content: "Create bundle", onAction: handleBundleTypeModal }}
        >
          <Layout>
            <Layout.Section>
              <Card padding={"0"}>
                <IndexTable
                  resourceName={{
                    singular: "bundle",
                    plural: "bundles",
                  }}
                  itemCount={bundles?.length || []}
                  selectable={false}
                  headings={[
                    { title: "Name" },
                    { title: "Type	" },
                    { title: "Status" },
                    { title: "Summary" },
                    { title: "Actions", hidden: true },
                  ]}
                  emptyState={
                    <EmptyState
                      heading="Create your first subscription bundle"
                      action={{ content: "Create bundle", onAction: handleBundleTypeModal }}
                      image="https://cdn.shopify.com/s/files/1/0262/4071/2726/files/emptystate-files.png"
                    >
                      <p>
                        Offer interesting bundle subscriptions to your customers and boost your subscription revenue
                      </p>
                    </EmptyState>
                  }
                >
                  {rowMarkup}
                </IndexTable>
              </Card>
            </Layout.Section>
            <Layout.Section></Layout.Section>
          </Layout>
        </Page>
      )}
    </>
  );
}
