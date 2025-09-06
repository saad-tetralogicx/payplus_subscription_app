import {
  Badge,
  BlockStack,
  Box,
  Button,
  Card,
  Checkbox,
  Divider,
  Icon,
  InlineStack,
  Label,
  Layout,
  LegacyStack, Link,
  Modal,
  Page,
  Scrollable,
  Select,
  SkeletonBodyText,
  SkeletonDisplayText,
  SkeletonPage,
  Spinner,
  Text,
  TextField,
  Thumbnail,
  Toast,
  Tooltip,
} from '@shopify/polaris'
import React, { useCallback, useContext, useEffect, useState } from "react";
import { FreeUpsellColorPopover } from "../../components/FreeUpsellColorPopover";
import tinycolor from "tinycolor2";
import { SearchMajor } from "@shopify/polaris-icons";
import { getSessionToken } from "@shopify/app-bridge-utils";
import { useAppBridge, useNavigate } from "@shopify/app-bridge-react";
import { AppContext } from "../../components";
import axios from "axios";
import BreadCrumbs from "../../components/BreadCrumbs";

export default function General() {
  const navigate = useNavigate();
  const appBridge = useAppBridge();
  const { apiUrl, shop } = useContext(AppContext);
  const [loading, setLoading] = useState(true);
  const [btnLoading, setBtnLoading] = useState(false);
  const [errorToast, setErrorToast] = useState(false);
  const [successToast, setSuccessToast] = useState(false);
  const [toastMsg, setToastMsg] = useState("");
  const [toggleLoadSettingData, setToggleLoadSettingData] = useState(true);
  const [toggleLoadData, setToggleLoadData] = useState(true);
  const [productImages, setProductImages] = useState("cover");
  const [reviewProvider, setReviewProvider] = useState("fera_ai");
  const [popoverActive, setPopoverActive] = useState(false);
  const [colorPicker, setColorPicker] = useState({
    alpha: 1,
    hue: 120,
    brightness: 1,
    saturation: 1,
  });

  console.log("reviewProvider", reviewProvider);

  const [barColor, setBarColor] = useState("eba200");
  const colorPickerFunc = (newColor) => {
    setColorPicker(newColor);
    const rgbaColor = tinycolor({
      h: newColor.hue,
      s: newColor.saturation,
      v: newColor.brightness,
      a: newColor.alpha,
    }).toRgb();
    const hexColor = `${tinycolor(rgbaColor).toHex8()}`;
    setBarColor(hexColor);
  };
  const [selectedHiddenProductsIDs, setSelectedHiddenProductsIDs] = useState([]);
  const [selectedHiddenProducts, setSelectedHiddenProducts] = useState([]);
  const [hiddenProductModal, setHiddenProductModal] = useState(false);
  const [textFieldValueSearch, setTextFieldValueSearch] = useState("");
  const [productsLoading, setProductsLoading] = useState(true);
  const [productsList, setProductsList] = useState([]);
  const [modalProductsList, setModalProductsList] = useState([]);

  console.log("selectedHiddenProducts", selectedHiddenProducts);

  const toggleErrorMsgActive = useCallback(() => setErrorToast((errorToast) => !errorToast), []);
  const toggleSuccessMsgActive = useCallback(() => setSuccessToast((successToast) => !successToast), []);

  const toastErrorMsg = errorToast ? <Toast content={toastMsg} error onDismiss={toggleErrorMsgActive} /> : null;

  const toastSuccessMsg = successToast ? <Toast content={toastMsg} onDismiss={toggleSuccessMsgActive} /> : null;

  const fetchProductList = async () => {
    let sessionToken = await getSessionToken(appBridge);
    try {
      const response = await axios.get(`${apiUrl}product-list?search=${textFieldValueSearch}`, {
        headers: {
          Authorization: `Bearer ${sessionToken}`,
        },
      });
      if (response?.status == 200) {
        const newProducts = response?.data?.products || [];
        setModalProductsList(newProducts);
        setProductsList((prevProducts) => {
          const allProducts = [...prevProducts, ...newProducts];
          const uniqueProducts = Array.from(new Set(allProducts.map((product) => product.id))).map((id) =>
            allProducts.find((product) => product.id === id),
          );
          return uniqueProducts;
        });
        setToggleLoadData(false);
        setProductsLoading(false);
      }
    } catch (error) {
      setProductsLoading(false);
    } finally {
      setProductsLoading(false);
    }
  };

  useEffect(() => {
    if (toggleLoadData) {
      fetchProductList();
    }
  }, [toggleLoadData, textFieldValueSearch]);

  const fetchSettings = async () => {
    let sessionToken = await getSessionToken(appBridge);
    try {
      const response = await axios.get(`${apiUrl}settings`, {
        headers: {
          Authorization: `Bearer ${sessionToken}`,
        },
      });
      const data = response?.data?.setting;
      setProductImages(data?.product_image_type);
      setBarColor(data?.review_color);
      setReviewProvider(data?.review_provider);
      const matchingIds = response?.data?.hidden_products?.map((item) => item.product_id);
      const filteredProducts = productsList?.filter((product) => matchingIds?.includes(product.shopify_product_id));
      setSelectedHiddenProducts(filteredProducts);
      setSelectedHiddenProductsIDs(matchingIds);
      setLoading(false);
      setToggleLoadSettingData(false);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    if (toggleLoadSettingData) {
      fetchSettings();
    }
  }, [toggleLoadSettingData]);

  const handleChangeProductImages = useCallback((value) => setProductImages(value), []);
  const handleChangeReviewProvider = useCallback((value) => setReviewProvider(value), []);
  const togglePopoverActive = useCallback(() => setPopoverActive((popoverActive) => !popoverActive), []);
  const handleClearButtonClick = useCallback(() => setBarColor("eba200"), []);
  const handleColorChange = useCallback((newValue) => {
    const rgbaColor = tinycolor(newValue).toRgb();
    const newColorPicker = {
      alpha: rgbaColor.a,
      hue: tinycolor(rgbaColor).toHsl().h,
      brightness: tinycolor(rgbaColor).toHsl().l,
      saturation: tinycolor(rgbaColor).toHsl().s,
    };
    setColorPicker(newColorPicker);
    setBarColor(newValue);
  }, []);

  const handleTextFieldSearchChange = useCallback((value) => {
    setTextFieldValueSearch(value);
    setToggleLoadData(true);
  }, []);

  const handleChangesOpenHiddenProductModal = useCallback(() => {
    setHiddenProductModal(!hiddenProductModal);
    setToggleLoadData(true);
  }, [hiddenProductModal]);

  const handleChangesCancelHiddenProductModal = useCallback(() => {
    setHiddenProductModal(!hiddenProductModal);
  }, [hiddenProductModal]);

  const handleHiddenProductSelect = (id) => {
    // If the selected product is already in the list, remove it
    if (selectedHiddenProductsIDs.includes(id)) {
      const newArray = selectedHiddenProductsIDs.filter((item) => item !== id);
      setSelectedHiddenProductsIDs(newArray);
    } else {
      // Add the selected product if the limit is not reached
      setSelectedHiddenProductsIDs([...selectedHiddenProductsIDs, id]);
    }
  };

  const handleHiddenProductsSaveModal = () => {
    setHiddenProductModal(false);
    const selectedProd = productsList?.filter((product) =>
      selectedHiddenProductsIDs.includes(product.shopify_product_id),
    );
    setSelectedHiddenProducts(selectedProd);
  };

  const handleChangesClearHiddenProduct = useCallback(() => {
    setSelectedHiddenProductsIDs([]);
    setSelectedHiddenProducts([]);
  }, []);

  const handleSave = async (btnLoading) => {
    setBtnLoading((prev) => {
      let toggleId;
      if (prev[btnLoading]) {
        toggleId = { [btnLoading]: false };
      } else {
        toggleId = { [btnLoading]: true };
      }
      return { ...toggleId };
    });
    try {
      let sessionToken = await getSessionToken(appBridge);
      const payload = {
        product_image_type: productImages,
        review_color: barColor,
        review_provider: reviewProvider,
        product_ids: selectedHiddenProductsIDs,
      };

      const response = await axios.post(`${apiUrl}setting-create`, payload, {
        headers: {
          Authorization: `Bearer ${sessionToken}`,
        },
      });
      setSuccessToast(true);
      setToastMsg(response.data.message);
      setBtnLoading(false);
      setLoading(true);
      setToggleLoadSettingData(true);
    } catch (error) {
      console.error("Error while saving:", error);
      setBtnLoading(false);
    }
  };

  const pages = [
    { name: "Checkout Blocks", href: "/blocks", current: false },
    { name: "Settings", href: "/settings", current: false },
    { name: "General", href: "#", current: false },
  ];

  return (
    <>
       {/*<BreadCrumbs pages={pages} />*/}
      <Modal
        open={hiddenProductModal}
        size="fullScreen"
        onClose={handleChangesCancelHiddenProductModal}
        title="Add products"
        primaryAction={{
          content: "Add",
          disabled: !selectedHiddenProductsIDs?.length,
          onAction: handleHiddenProductsSaveModal,
        }}
        secondaryActions={[
          {
            content: "Cancel",
            onAction: handleChangesCancelHiddenProductModal,
          },
        ]}
      >
        <Box paddingBlockStart={3} paddingBlockEnd={3} paddingInlineStart={4} paddingInlineEnd={4}>
          <TextField
            labelHidden
            type="text"
            placeholder="Search products"
            value={textFieldValueSearch}
            prefix={<Icon source={SearchMajor} tone="base" />}
            onChange={handleTextFieldSearchChange}
            autoComplete="off"
          />
        </Box>
        <Divider borderWidth={1} />
        <div className="product-lists">
          <Scrollable horizontal vertical className="yr5fA CyBRb">
            {productsLoading ? (
              <div
                style={{
                  height: "100%",
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <Spinner size="large" />
              </div>
            ) : modalProductsList?.length ? (
              modalProductsList?.map((product, i) => {
                const isSelectedId = selectedHiddenProductsIDs?.includes(product.shopify_product_id);
                return (
                  <div className="product-list-item" key={i}>
                    <Checkbox
                      labelHidden
                      checked={isSelectedId}
                      onChange={() => handleHiddenProductSelect(product.shopify_product_id)}
                    />
                    <div
                      className="product-list-item-product-title"
                      onClick={() => handleHiddenProductSelect(product.shopify_product_id)}
                    >
                      <div className="product-list-item-product-title-inner">
                        <div className="product-list-item-product-title-thumbnail">
                          <Thumbnail source={product?.image} size="small" />
                        </div>
                        <div className="product-list-item-product-title-text">
                          <div className="ExJYf">
                            <div className="K2zxu">
                              <span>{product?.title}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div
                style={{
                  height: "100%",
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <Text as="h2" variant="headingMd">
                  No Product Found
                </Text>
              </div>
            )}
          </Scrollable>
        </div>
      </Modal>

      {loading ? (
        <SkeletonPage primaryAction>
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
        <Page
          // subtitle={
            // <BlockStack style={{justifyContent:'start'}}>
            // <img style={{width:'10px'}} src={'/web/frontend/assets/userGuid.svg'} /> <Link url={'https://script-and-theory.gitbook.io/all-in-one-commerce-docs/checkout-blocks/settings'}   removeUnderline={true} monochrome={'6d7175'}   external={'6d7175'} target={'_blank'}>User guide</Link>
            // </BlockStack>
          // }
          primaryAction={{
            content: "Save",
            loading: btnLoading["Save"],
            onAction: () => handleSave("Save"),
          }}
          title="General"
        >
          <Layout>
            <Layout.AnnotatedSection title="Product images">
              <Card>
                <Select
                  label="Image fit"
                  options={[
                    { label: "Cover", value: "cover" },
                    { label: "Contain", value: "contain" },
                  ]}
                  onChange={handleChangeProductImages}
                  value={productImages}
                  helpText="This setting only applies to product images within blocks."
                />
              </Card>
            </Layout.AnnotatedSection>
            <Layout.AnnotatedSection
              title="Product reviews"
              description="Select a review platform to show product ratings in checkout."
            >
              <Card>
                <BlockStack gap={"300"}>
                  <Text variant="headingSm">Reviews</Text>
                  <BlockStack gap={"300"}>
                    {/* <LegacyStack spacing="extraLoose" distribution="fillEvenly" alignment="center">
                      <LegacyStack.Item>
                        <FreeUpsellColorPopover
                          title="Review star color"
                          popoverActive={popoverActive}
                          togglePopoverActive={togglePopoverActive}
                          colorPicker={colorPicker}
                          barColor={barColor}
                          handleColorChange={handleColorChange}
                          handleClearButtonClick={handleClearButtonClick}
                          colorPickerFunc={colorPickerFunc}
                        />
                      </LegacyStack.Item>
                    </LegacyStack> */}
                    <Select
                      label="Review provider"
                      options={[
                        { label: "Default" },
                        { label: "Fera.ai", value: "fera_ai" },
                        { label: "Judge.me", value: "judge" },
                        { label: "Junip", value: "junip" },
                        { label: "Loox", value: "loox" },
                        // { label: "Okendo", value: "okendo" },
                        { label: "Opinew", value: "opinew" },
                        { label: "Stamped", value: "stamped" },
                        // { label: "Shopify Reviews", value: "shopify_reviews" },
                        { label: "Reviews.io", value: "reviews.io" },
                        { label: "Yotpo", value: "yotpo" },
                      ]}
                      onChange={handleChangeReviewProvider}
                      value={reviewProvider}
                    />
                  </BlockStack>
                  <BlockStack gap={"100"}>
                    <Label>Review metafields</Label>
                    <Box borderColor="border" borderStyle="solid" borderWidth="025" borderRadius="200" padding={"300"}>
                      <BlockStack gap={"300"}>
                        <InlineStack align="space-between" blockAlign="center" wrap={false}>
                          <InlineStack gap={"300"}>
                            <InlineStack>
                              <Box
                                background="bg-fill"
                                borderColor="border"
                                borderWidth="025"
                                borderStyle="solid"
                                borderRadius="200"
                                padding={"300"}
                              >
                                <span class="Polaris-Icon Polaris-Icon--toneSubdued">
                                  <svg
                                    viewBox="0 0 20 20"
                                    class="Polaris-Icon__Svg"
                                    focusable="false"
                                    aria-hidden="true"
                                  >
                                    <path
                                      fillRule="evenodd"
                                      d="M8.872 4.123c.453-.95 1.803-.95 2.256 0l1.39 2.912 3.199.421c1.042.138 1.46 1.422.697 2.146l-2.34 2.222.587 3.172c.192 1.034-.901 1.828-1.825 1.327l-2.836-1.54-2.836 1.54c-.924.501-2.017-.293-1.825-1.327l.587-3.172-2.34-2.222c-.762-.724-.345-2.008.697-2.146l3.2-.421 1.389-2.912Zm1.128 1.119-1.222 2.561a1.25 1.25 0 0 1-.965.701l-2.814.371 2.058 1.954c.307.292.446.718.369 1.134l-.517 2.791 2.495-1.354a1.25 1.25 0 0 1 1.192 0l2.495 1.354-.517-2.79a1.25 1.25 0 0 1 .369-1.135l2.058-1.954-2.814-.37a1.25 1.25 0 0 1-.965-.702l-1.222-2.561Z"
                                    ></path>
                                  </svg>
                                </span>
                              </Box>
                            </InlineStack>
                            <BlockStack gap={"150"}>
                              <InlineStack>
                                <Tooltip content="Average product rating" hasUnderline>
                                  <Text as="h3" variant="headingSm">
                                    Review rating
                                  </Text>
                                </Tooltip>
                              </InlineStack>
                              <InlineStack>
                                <Badge size="large">
                                  <Text variant="bodySm" fontWeight="medium">
                                    {reviewProvider === "fera_ai"
                                      ? "reviews.rating"
                                      : reviewProvider === "judge"
                                      ? "judgeme.badge"
                                      : reviewProvider === "junip"
                                      ? "junip.rating_average"
                                      : reviewProvider === "loox"
                                      ? "loox.avg_rating"
                                      : reviewProvider === "opinew"
                                      ? "opinew_metafields.reviews_average"
                                      : reviewProvider === "stamped"
                                      ? "stamped.reviews_average"
                                      : reviewProvider === "yotpo"
                                      ? "yotpo.reviews_average"
                                      : "reviews.rating"}
                                  </Text>
                                </Badge>
                              </InlineStack>
                            </BlockStack>
                          </InlineStack>
                          <BlockStack gap={"100"}>
                            <Text tone="caution" fontWeight="medium">
                              Storefronts access must be enabled.
                            </Text>
                            <InlineStack align="end">
                              <Button
                                size="medium"
                                textAlign="center"
                                target="_blank"
                                onClick={() =>
                                  navigate(`https://${shop || window.CURRENTSHOP}/admin//settings/custom_data/PRODUCT/metafields/create`)
                                }
                              >
                                <Text variant="bodySm" fontWeight="medium">
                                  Create definition
                                </Text>
                              </Button>
                            </InlineStack>
                          </BlockStack>
                        </InlineStack>
                        {/* <Divider />
                        <InlineStack align="space-between" blockAlign="center" wrap={false}>
                          <InlineStack gap={"300"}>
                            <InlineStack>
                              <Box background="bg-fill" borderColor="border" borderWidth="025" borderStyle="solid" borderRadius="200" padding={"300"}>
                                <span class="Polaris-Icon Polaris-Icon--toneSubdued">
                                  <svg viewBox="0 0 20 20" class="Polaris-Icon__Svg" focusable="false" aria-hidden="true">
                                    <path
                                      fillRule="evenodd"
                                      d="M14.239 4.379a.75.75 0 1 0-1.478-.257l-.457 2.628h-3.478l.413-2.371a.75.75 0 0 0-1.478-.257l-.457 2.628h-2.804a.75.75 0 0 0 0 1.5h2.543l-.609 3.5h-2.434a.75.75 0 0 0 0 1.5h2.174l-.413 2.372a.75.75 0 1 0 1.478.257l.457-2.629h3.478l-.413 2.372a.75.75 0 1 0 1.478.257l.457-2.629h2.804a.75.75 0 0 0 0-1.5h-2.543l.609-3.5h2.434a.75.75 0 0 0 0-1.5h-2.174l.413-2.371Zm-6.282 7.371h3.477l.61-3.5h-3.478l-.61 3.5Z"
                                    ></path>
                                  </svg>
                                </span>
                              </Box>
                            </InlineStack>
                            <BlockStack gap={"150"}>
                              <InlineStack>
                                <Tooltip content="Total number of reviews" hasUnderline>
                                  <Text as="h3" variant="headingSm">
                                    Review count
                                  </Text>
                                </Tooltip>
                              </InlineStack>
                              <InlineStack>
                                <Badge size="large">
                                  <Text variant="bodySm" fontWeight="medium">
                                    reviews.rating
                                  </Text>
                                </Badge>
                              </InlineStack>
                            </BlockStack>
                          </InlineStack>
                          <BlockStack gap={"100"}>
                            <Text tone="caution" fontWeight="medium">
                              Storefronts access must be enabled.
                            </Text>
                            <InlineStack align="end">
                              <Button size="medium" textAlign="center" target="_blank" onClick={() => navigate(`https://${shop || window.CURRENTSHOP}/admin//settings/custom_data/PRODUCT/metafields/create`)}>
                                <Text variant="bodySm" fontWeight="medium">
                                  Create definition
                                </Text>
                              </Button>
                            </InlineStack>
                          </BlockStack>
                        </InlineStack> */}
                      </BlockStack>
                    </Box>
                  </BlockStack>
                </BlockStack>
              </Card>
            </Layout.AnnotatedSection>
            <Layout.AnnotatedSection
              title="Automatic recommendations"
              description="Settings related to automatic product recommendations."
            >
              <Card>
                <BlockStack gap={"300"}>
                  <Text variant="headingSm">Hidden products</Text>
                  <Text>Prevent the following products from showing within automatic product recommendations.</Text>
                  <BlockStack>
                    <Box
                      borderColor="border"
                      borderBlockStartWidth="025"
                      borderBlockEndWidth={!selectedHiddenProducts?.length ? "025" : ""}
                      borderInlineStartWidth="025"
                      borderInlineEndWidth="025"
                      borderStartStartRadius="200"
                      borderStartEndRadius="200"
                      borderEndStartRadius={!selectedHiddenProducts?.length ? "200" : ""}
                      borderEndEndRadius={!selectedHiddenProducts?.length ? "200" : ""}
                    >
                      <Box padding={"400"}>
                        <BlockStack gap={"200"}>
                          <InlineStack blockAlign="center" align="space-between">
                            <InlineStack gap={"300"} blockAlign="center" wrap>
                              <InlineStack wrap>
                                <Box
                                  background="bg-fill"
                                  borderColor="border"
                                  borderStyle="solid"
                                  borderRadius="150"
                                  borderWidth="025"
                                  padding={"150"}
                                >
                                  <span class="Polaris-Icon Polaris-Icon--toneSubdued">
                                    <svg
                                      viewBox="1 1 18 18"
                                      class="Polaris-Icon__Svg"
                                      focusable="false"
                                      aria-hidden="true"
                                    >
                                      <path d="M11.977 4.751a7.598 7.598 0 0 0-1.977-.251c-2.444 0-4.196 1.045-5.325 2.233a7.188 7.188 0 0 0-1.243 1.773c-.26.532-.432 1.076-.432 1.494 0 .418.171.962.432 1.493.172.354.4.734.687 1.116l1.074-1.074a5.388 5.388 0 0 1-.414-.7c-.221-.453-.279-.753-.279-.835 0-.082.058-.382.279-.835a5.71 5.71 0 0 1 .983-1.398c.89-.937 2.264-1.767 4.238-1.767.24 0 .471.012.693.036l1.284-1.285Z"></path>
                                      <path
                                        fillRule="evenodd"
                                        d="M4.25 14.6a.75.75 0 0 0 1.067 1.053l1.062-1.061c.975.543 2.177.908 3.621.908 2.45 0 4.142-1.05 5.24-2.242 1.078-1.17 1.588-2.476 1.738-3.076a.749.749 0 0 0 0-.364c-.15-.6-.66-1.906-1.738-3.076a7.245 7.245 0 0 0-.51-.502l.923-.923a.75.75 0 0 0-1.053-1.068l-.008.008-10.335 10.336-.008.007Zm5.75-.6c-.978 0-1.809-.204-2.506-.523l1.108-1.109a2.75 2.75 0 0 0 3.766-3.766l1.3-1.299c.169.147.325.3.469.455a6.387 6.387 0 0 1 1.332 2.242 6.387 6.387 0 0 1-1.332 2.242c-.86.933-2.17 1.758-4.137 1.758Zm0-2.75c-.087 0-.172-.01-.254-.026l1.478-1.478a1.25 1.25 0 0 1-1.224 1.504Z"
                                      ></path>
                                    </svg>
                                  </span>
                                </Box>
                              </InlineStack>
                              <Tooltip content="Selected products are hidden across all blocks." hasUnderline>
                                <Text>{`${selectedHiddenProducts?.length} Products`}</Text>
                              </Tooltip>
                            </InlineStack>
                            <Button size="medium" textAlign="center" onClick={handleChangesOpenHiddenProductModal}>
                              {selectedHiddenProducts?.length ? "Edit products" : "Add products"}
                            </Button>
                          </InlineStack>
                        </BlockStack>
                      </Box>
                    </Box>
                    {selectedHiddenProducts?.length ? (
                      <Box
                        background="bg-surface-secondary"
                        padding={"200"}
                        borderColor="border"
                        borderRadius="200"
                        borderWidth="025"
                        borderStartStartRadius="0"
                        borderStartEndRadius="0"
                      >
                        <InlineStack align="end">
                          <Button
                            onClick={handleChangesClearHiddenProduct}
                            variant="tertiary"
                            size="medium"
                            textAlign="center"
                            tone="critical"
                          >
                            <Text variant="bodySm" fontWeight="medium">
                              Clear selection
                            </Text>
                          </Button>
                        </InlineStack>
                      </Box>
                    ) : (
                      ""
                    )}
                  </BlockStack>
                </BlockStack>
              </Card>
            </Layout.AnnotatedSection>
            {/* <Layout.AnnotatedSection title="Metafield definitions" description="Create metafield definitions to trigger blocks based on product and customer metafields.">
              <Card>
                <Box paddingBlockEnd={"300"}>
                  <BlockStack gap={"300"}>
                    <InlineStack align="space-between" blockAlign="center">
                      <InlineStack gap={"300"}>
                        <InlineStack>
                          <Box background="bg-fill" borderColor="border" borderWidth="025" borderStyle="solid" borderRadius="200" padding={"300"}>
                            <span class="Polaris-Icon Polaris-Icon--toneSubdued">
                              <svg viewBox="0 0 20 20" class="Polaris-Icon__Svg" focusable="false" aria-hidden="true">
                                <path d="M6.75 9a.75.75 0 0 0 0 1.5h.5a.75.75 0 0 0 0-1.5h-.5Z"></path>
                                <path d="M8.75 9.75a.75.75 0 0 1 .75-.75h.5a.75.75 0 0 1 0 1.5h-.5a.75.75 0 0 1-.75-.75Z"></path>
                                <path d="M9.5 6.5a.75.75 0 0 0 0 1.5h.5a.75.75 0 0 0 0-1.5h-.5Z"></path>
                                <path d="M6 7.25a.75.75 0 0 1 .75-.75h.5a.75.75 0 0 1 0 1.5h-.5a.75.75 0 0 1-.75-.75Z"></path>
                                <path
                                  fillRule="evenodd"
                                  d="M3.5 5.25c0-.966.784-1.75 1.75-1.75h6.25c.966 0 1.75.784 1.75 1.75v1.75h1.5c.966 0 1.75.784 1.75 1.75v6a1.75 1.75 0 0 1-1.75 1.75h-9.5a1.75 1.75 0 0 1-1.75-1.75v-9.5Zm4.25 9.75h1.25v-1.25a.25.25 0 0 0-.25-.25h-.75a.25.25 0 0 0-.25.25v1.25Zm2.75 0v-1.25a1.75 1.75 0 0 0-1.75-1.75h-.75a1.75 1.75 0 0 0-1.75 1.75v1.25h-1a.25.25 0 0 1-.25-.25v-9.5a.25.25 0 0 1 .25-.25h6.25a.25.25 0 0 1 .25.25v9.5a.25.25 0 0 1-.25.25h-1Zm2.75-.25v-6.25h1.5a.25.25 0 0 1 .25.25v6a.25.25 0 0 1-.25.25h-1.518a1.72 1.72 0 0 0 .018-.25Z"
                                ></path>
                              </svg>
                            </span>
                          </Box>
                        </InlineStack>
                        <BlockStack>
                          <Text as="h3" variant="headingSm">
                            Company metafield
                          </Text>
                          <Text tone="subdued">Trigger blocks based on company trigger.</Text>
                        </BlockStack>
                      </InlineStack>
                      <Box>
                        <Button size="medium" textAlign="center" disabled>
                          <Text variant="bodySm" fontWeight="medium">
                            Create definition
                          </Text>
                        </Button>
                      </Box>
                    </InlineStack>
                  </BlockStack>
                </Box>
                <Divider />
                <Box paddingBlockEnd={"300"} paddingBlockStart={"300"}>
                  <BlockStack gap={"300"}>
                    <InlineStack align="space-between" blockAlign="center">
                      <InlineStack gap={"300"}>
                        <InlineStack>
                          <Box background="bg-fill" borderColor="border" borderWidth="025" borderStyle="solid" borderRadius="200" padding={"300"}>
                            <span class="Polaris-Icon Polaris-Icon--toneSubdued">
                              <svg viewBox="0 0 20 20" class="Polaris-Icon__Svg" focusable="false" aria-hidden="true">
                                <path fillRule="evenodd" d="M10 3a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Zm-2 3.5a2 2 0 1 1 4 0 2 2 0 0 1-4 0Z"></path>
                                <path
                                  fillRule="evenodd"
                                  d="M15.484 14.227a6.274 6.274 0 0 0-10.968 0l-.437.786a1.338 1.338 0 0 0 1.17 1.987h9.502a1.338 1.338 0 0 0 1.17-1.987l-.437-.786Zm-9.657.728a4.773 4.773 0 0 1 8.346 0l.302.545h-8.95l.302-.545Z"
                                ></path>
                              </svg>
                            </span>
                          </Box>
                        </InlineStack>
                        <BlockStack>
                          <Text as="h3" variant="headingSm">
                            Customer metafield
                          </Text>
                          <Text tone="subdued">Trigger blocks based on customer trigger.</Text>
                        </BlockStack>
                      </InlineStack>
                      <Box>
                        <Button size="medium" textAlign="center" disabled>
                          <Text variant="bodySm" fontWeight="medium">
                            Create definition
                          </Text>
                        </Button>
                      </Box>
                    </InlineStack>
                  </BlockStack>
                </Box>
                <Divider />
                <Box paddingBlockEnd={"300"} paddingBlockStart={"300"}>
                  <BlockStack gap={"300"}>
                    <InlineStack align="space-between" blockAlign="center">
                      <InlineStack gap={"300"}>
                        <InlineStack>
                          <Box background="bg-fill" borderColor="border" borderWidth="025" borderStyle="solid" borderRadius="200" padding={"300"}>
                            <span class="Polaris-Icon Polaris-Icon--toneSubdued">
                              <svg viewBox="0 0 20 20" class="Polaris-Icon__Svg" focusable="false" aria-hidden="true">
                                <path d="M13 8a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z"></path>
                                <path
                                  fillRule="evenodd"
                                  d="M11.276 3.5a3.75 3.75 0 0 0-2.701 1.149l-4.254 4.417a2.75 2.75 0 0 0 .036 3.852l2.898 2.898a2.5 2.5 0 0 0 3.502.033l4.747-4.571a3.25 3.25 0 0 0 .996-2.341v-2.187a3.25 3.25 0 0 0-3.25-3.25h-1.974Zm-1.62 2.19a2.25 2.25 0 0 1 1.62-.69h1.974c.966 0 1.75.784 1.75 1.75v2.187c0 .475-.194.93-.536 1.26l-4.747 4.572a1 1 0 0 1-1.401-.014l-2.898-2.898a1.25 1.25 0 0 1-.016-1.75l4.253-4.418Z"
                                ></path>
                              </svg>
                            </span>
                          </Box>
                        </InlineStack>
                        <BlockStack>
                          <Text as="h3" variant="headingSm">
                            Product metafield
                          </Text>
                          <Text tone="subdued">Trigger blocks based on product trigger.</Text>
                        </BlockStack>
                      </InlineStack>
                      <Box>
                        <Button size="medium" textAlign="center" disabled>
                          <Text variant="bodySm" fontWeight="medium">
                            Create definition
                          </Text>
                        </Button>
                      </Box>
                    </InlineStack>
                  </BlockStack>
                </Box>
              </Card>
            </Layout.AnnotatedSection> */}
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
