import {
  Badge,
  BlockStack,
  Box,
  Button,
  ButtonGroup,
  Card,
  Checkbox,
  ChoiceList,
  Divider,
  EmptyState,
  Icon,
  InlineGrid,
  InlineStack,
  Layout,
  Link,
  Modal,
  Page,
  Scrollable,
  Select,
  SkeletonBodyText,
  SkeletonDisplayText,
  SkeletonPage,
  SkeletonThumbnail,
  Spinner,
  Tabs,
  Text,
  TextField,
  Thumbnail,
  Toast,
} from "@shopify/polaris";
import React, { useCallback, useContext, useEffect, useRef, useState } from "react";
import BreadCrumbs from "../../../components/BreadCrumbs";
import axios from "axios";
import { getSessionToken } from "@shopify/app-bridge-utils";
import { AppContext } from "../../../components";
import { useAppBridge, useNavigate } from "@shopify/app-bridge-react";
import { DeleteMajor, EditMajor, SearchMajor } from "@shopify/polaris-icons";

export default function EditRecommendations() {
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
    eligibleItems: ["all"],
  });

  const [upsellSettings, setUpsellSettings] = useState({
    purchaseOptions: "one-time-subscription",
    oneTimeDiscountType: "none",
    oneTimeDiscountValue: 0,
    subscriptionDiscountType: "selling-plan",
    subscriptionDiscountValue: 0,
  });

  const [selectedRecommendedProducts, setSelectedRecommendedProducts] = useState([]);
  const [recommendedProducts, setRecommendedProducts] = useState([]);
  const [selectedExcludedProducts, setSelectedExcludedProducts] = useState([]);
  const [excludedProducts, setExcludedProducts] = useState([]);
  const [selectedRecommendedCollections, setSelectedRecommendedCollections] = useState([]);
  const [recommendedCollections, setRecommendedCollections] = useState([]);
  const [selectedExcludedCollections, setSelectedExcludedCollections] = useState([]);
  const [excludedCollections, setExcludedCollections] = useState([]);
  const [selectedRecommendedBundles, setSelectedRecommendedBundles] = useState([]);
  const [recommendedBundles, setRecommendedBundles] = useState([]);
  const [selectedExcludedBundles, setSelectedExcludedBundles] = useState([]);
  const [excludedBundles, setExcludedBundles] = useState([]);

  const [selectedRecommendedTab, setSelectedRecommendedTab] = useState(0);
  const [selectedExcludedTab, setSelectedExcludedTab] = useState(0);

  const [toggleLoadProducts, setToggleLoadProducts] = useState(false);
  const [toggleLoadCollections, setToggleLoadCollections] = useState(false);
  const [toggleLoadBundles, setToggleLoadBundles] = useState(false);

  const debounceTimer = useRef(null);

  const [modalSearch, setModalSearch] = useState("");
  const [modalLoading, setModalLoading] = useState(true);
  const [loadMoreLoading, setLoadMoreLoading] = useState(false);

  const [modalProductsList, setModalProductsList] = useState([]);
  const [productsList, setProductsList] = useState([]);

  const [collectionsList, setCollectionsList] = useState([]);

  const [bundlesList, setBundlesList] = useState([]);

  const [nextPageUrl, setNextPageUrl] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [modalType, setModalType] = useState("");
  const [modalContext, setModalContext] = useState("");

  const [upsellSettingsModal, setUpsellSettingsModal] = useState(false);

  // Add these new state variables
  const [editingVariant, setEditingVariant] = useState(null);
  const [editingProduct, setEditingProduct] = useState(null);
  const [editingCollection, setEditingCollection] = useState(null);

  const tabs = [
    {
      id: "products-1",
      content: "Products",
      panelID: "products-content-1",
    },
    {
      id: "collections-1",
      content: "Collections",
      panelID: "collections-content-1",
    },
    {
      id: "bundles-1",
      content: "Bundles",
      panelID: "bundles-content-1",
    },
  ];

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
      const response = await axios.get(`${apiUrl}subscription-upsell-general-detail`, {
        headers: {
          Authorization: `Bearer ${sessionToken}`,
        },
      });
      const { general_upsell } = response?.data;
      const generalUpsellProfileData = general_upsell?.general_upsell_profile_data
        ? JSON.parse(general_upsell?.general_upsell_profile_data)
        : null;
      setData((prev) => ({
        ...prev,
        eligibleItems: generalUpsellProfileData ? generalUpsellProfileData?.eligibleItems : [],
      }));
      setRecommendedProducts(generalUpsellProfileData?.recommendedProducts || []);
      setExcludedProducts(generalUpsellProfileData?.excludedProducts || []);
      setToggleLoadData(false);
      setLoading(false);
    } catch (error) {
      setToggleLoadData(false);
      setLoading(false);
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

  const fetchProducts = async () => {
    let sessionToken = await getSessionToken(appBridge);
    try {
      const response = await axios.get(`${apiUrl}product-variants?search=${modalSearch}`, {
        headers: {
          Authorization: `Bearer ${sessionToken}`,
        },
      });
      const { products } = response?.data;
      setModalProductsList(products?.data);
      setProductsList((prevProducts) => {
        const allProducts = [...prevProducts, ...products?.data];
        const uniqueProducts = Array.from(new Set(allProducts.map((product) => product.shopify_product_id))).map((id) =>
          allProducts.find((product) => Number(product.shopify_product_id) === Number(id)),
        );
        return uniqueProducts;
      });
      setNextPageUrl(products?.next_page_url || "");
      setModalLoading(false);
      setToggleLoadProducts(false);
    } catch (error) {
      setModalLoading(false);
    } finally {
      setModalLoading(false);
    }
  };

  useEffect(() => {
    if (toggleLoadProducts) {
      fetchProducts();
    }
  }, [toggleLoadProducts, modalSearch]);

  const fetchCollections = async () => {
    let sessionToken = await getSessionToken(appBridge);
    try {
      const response = await axios.get(`${apiUrl}get-all-collections?search=${modalSearch}`, {
        headers: {
          Authorization: `Bearer ${sessionToken}`,
        },
      });
      if (response?.status == 200) {
        setCollectionsList(response?.data?.all_collections);
        setModalLoading(false);
        setToggleLoadCollections(false);
      }
    } catch (error) {
      setModalLoading(false);
      setToggleLoadCollections(false);
    } finally {
      setModalLoading(false);
      setToggleLoadCollections(false);
    }
  };

  useEffect(() => {
    if (toggleLoadCollections) {
      fetchCollections();
    }
  }, [toggleLoadCollections, modalSearch]);

  const fetchBundles = async () => {
    let sessionToken = await getSessionToken(appBridge);
    try {
      const response = await axios.get(`${apiUrl}all-subscription-bundles?search=${modalSearch}`, {
        headers: {
          Authorization: `Bearer ${sessionToken}`,
        },
      });
      if (response?.status == 200) {
        setBundlesList(response?.data?.bundles);
        setModalLoading(false);
        setToggleLoadBundles(false);
      }
    } catch (error) {
      setModalLoading(false);
      setToggleLoadBundles(false);
    } finally {
      setModalLoading(false);
      setToggleLoadBundles(false);
    }
  };

  useEffect(() => {
    if (toggleLoadBundles) {
      fetchBundles();
    }
  }, [toggleLoadBundles, modalSearch]);

  const handleTabChange = useCallback((type, selectedTabIndex) => {
    type === "recommended" ? setSelectedRecommendedTab(selectedTabIndex) : setSelectedExcludedTab(selectedTabIndex);
  }, []);

  const handleChangeData = useCallback((field, value) => {
    setData((prev) => ({ ...prev, [field]: value }));
    setUpsellSettings((prev) => ({ ...prev, [field]: value }));
  }, []);

  const handleModalOpen = (type, context) => {
    setModalType(type); // 'products', 'collections', or 'bundles'
    setModalContext(context); // 'recommended' or 'excluded'
    setModalLoading(true);
    setModalOpen(true);

    setUpsellSettings({
      purchaseOptions: "one-time-subscription",
      oneTimeDiscountType: "none",
      oneTimeDiscountValue: 0,
      subscriptionDiscountType: "selling-plan",
      subscriptionDiscountValue: 0,
    });

    // Trigger appropriate data loading based on type
    switch (type) {
      case "products":
        setModalSearch("");
        setToggleLoadProducts(true);
        break;
      case "collections":
        setModalSearch("");
        setToggleLoadCollections(true);
        break;
      case "bundles":
        setModalSearch("");
        setToggleLoadBundles(true);
        break;
    }
  };

  const handleModalSearchChange = useCallback((value, type) => {
    setModalSearch(value);
    setModalLoading(true);

    // Clear the previous debounce timer
    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
    }
    debounceTimer.current = setTimeout(() => {
      switch (type) {
        case "products":
          setToggleLoadProducts(true);
          break;
        case "collections":
          setToggleLoadCollections(true);
          break;
        case "bundles":
          setToggleLoadBundles(true);
          break;
        default:
          break;
      }
    }, 300);
  }, []);

  // ------------------------- PRODUCTS -------------------------

  const updateSelectedProductVariantIds = (product, variants, context) => {
    let selectedIds = context === "recommended" ? [...selectedRecommendedProducts] : [...selectedExcludedProducts];

    // Find the entry for this product
    const productEntry = selectedIds?.find(
      (entry) => Number(entry.shopify_product_id) === Number(product.shopify_product_id),
    );

    if (variants.length === 0) {
      selectedIds = selectedIds.filter(
        (entry) => Number(entry.shopify_product_id) !== Number(product.shopify_product_id),
      );
    } else if (productEntry) {
      productEntry.product_variants = variants;
    } else {
      // Add new product with variants and default upsellSettings
      selectedIds.push({
        shopify_product_id: product.shopify_product_id,
        product_title: product?.title,
        product_image: product?.image,
        product_price: product?.price,
        product_variants: variants,
      });
    }

    context === "recommended" ? setSelectedRecommendedProducts(selectedIds) : setSelectedExcludedProducts(selectedIds);
  };

  const handleParentCheckboxChange = (product, context) => {
    const selectedIds = context === "recommended" ? [...selectedRecommendedProducts] : [...selectedExcludedProducts];
    const productEntry = selectedIds?.find(
      (entry) => Number(entry.shopify_product_id) === Number(product.shopify_product_id),
    );

    if (productEntry) {
      updateSelectedProductVariantIds(product, [], context);
    } else {
      const variants = product?.variants?.map((variant) => ({
        shopify_variant_id: variant.shopify_variant_id,
        variant_title: variant.title, // Include variant title here
        variant_price: variant.price, // Include variant price here
      }));
      updateSelectedProductVariantIds(product, variants, context);
    }
  };

  const handleChildCheckboxChange = (product, variant, context) => {
    const selectedIds = context === "recommended" ? [...selectedRecommendedProducts] : [...selectedExcludedProducts];
    const productEntry = selectedIds?.find(
      (entry) => Number(entry.shopify_product_id) === Number(product?.shopify_product_id),
    );
    let variants = productEntry ? [...productEntry.product_variants] : [];

    const variantExists = variants?.some((v) => Number(v.shopify_variant_id) === Number(variant.shopify_variant_id));

    if (variantExists) {
      variants = variants?.filter((v) => Number(v.shopify_variant_id) !== Number(variant.shopify_variant_id));
    } else {
      // Select the variant
      variants.push({
        shopify_variant_id: variant.shopify_variant_id,
        variant_title: variant.title,
        variant_price: variant.price,
      });
    }

    // Update product and variant selections
    updateSelectedProductVariantIds(product, variants, context);
  };

  const handleScrollBottom = async () => {
    if (!nextPageUrl) return;
    let sessionToken = await getSessionToken(appBridge);

    try {
      const response = await axios.get(`${nextPageUrl}`, {
        headers: {
          Authorization: `Bearer ${sessionToken}`,
        },
      });
      const { products } = response?.data;
      setModalProductsList((prevProducts) => [...prevProducts, ...products?.data]);
      setProductsList((prevProducts) => {
        const allProducts = [...prevProducts, ...products?.data];
        const uniqueProducts = Array.from(new Set(allProducts.map((product) => product.shopify_product_id))).map((id) =>
          allProducts.find((product) => Number(product.shopify_product_id) === Number(id)),
        );
        return uniqueProducts;
      });

      setNextPageUrl(products?.next_page_url || "");
      setModalLoading(false);
      setToggleLoadProducts(false);
    } catch (error) {
      setModalLoading(false);
    } finally {
      setModalLoading(false);
    }
  };

  const handleDeleteVariant = (productId, variantId, context) => {
    // Helper function to handle the deletion logic
    const updateProductsList = (prevProducts) => {
      const updatedProducts = [...prevProducts];
      const productIndex = updatedProducts.findIndex(
        (product) => Number(product.shopify_product_id) === Number(productId),
      );

      if (productIndex === -1) return prevProducts;

      const product = updatedProducts[productIndex];

      // If this is the only variant, remove the entire product
      if (product.product_variants.length === 1) {
        return updatedProducts.filter((p) => Number(p.shopify_product_id) !== Number(productId));
      }

      // Otherwise, just remove the specific variant
      product.product_variants = product.product_variants.filter(
        (variant) => Number(variant.shopify_variant_id) !== Number(variantId),
      );

      return updatedProducts;
    };

    // Update both st ates using the same logic
    context === "recommended"
      ? setSelectedRecommendedProducts((prevProducts) => updateProductsList(prevProducts))
      : setSelectedExcludedProducts((prevProducts) => updateProductsList(prevProducts));
    context === "recommended"
      ? setRecommendedProducts((prevProducts) => updateProductsList(prevProducts))
      : setExcludedProducts((prevProducts) => updateProductsList(prevProducts));
  };

  // ------------------------- COLLECTIONS -------------------------

  const handleSelectCollection = (collection, context) => {
    let selectedIds =
      context === "recommended" ? [...selectedRecommendedCollections] : [...selectedExcludedCollections];
    const collectionEntry = selectedIds?.find(
      (entry) => Number(entry.shopify_collection_id) === Number(collection.shopify_collection_id),
    );

    if (collectionEntry) {
      selectedIds = selectedIds.filter(
        (entry) => Number(entry.shopify_collection_id) !== Number(collection.shopify_collection_id),
      );
    } else {
      selectedIds.push(collection);
    }

    context === "recommended"
      ? setSelectedRecommendedCollections(selectedIds)
      : setSelectedExcludedCollections(selectedIds);
  };

  const handleDeleteCollection = (collectionId, context) => {
    context === "recommended"
      ? setRecommendedCollections((prevCollections) =>
          prevCollections.filter((c) => c.shopify_collection_id !== collectionId),
        )
      : setExcludedCollections((prevCollections) =>
          prevCollections.filter((c) => c.shopify_collection_id !== collectionId),
        );
  };

  // ------------------------- BUNDLES -------------------------

  const handleSelectBundle = (bundle, context) => {
    let selectedIds = context === "recommended" ? [...selectedRecommendedBundles] : [...selectedExcludedBundles];
    const bundleEntry = selectedIds?.find((entry) => Number(entry.id) === Number(bundle.id));

    if (bundleEntry) {
      selectedIds = selectedIds.filter((entry) => Number(entry.id) !== Number(bundle.id));
    } else {
      selectedIds.push(bundle);
    }

    context === "recommended" ? setSelectedRecommendedBundles(selectedIds) : setSelectedExcludedBundles(selectedIds);
  };

  const handleSaveBundles = (context) => {
    if (context === "recommended") {
      setRecommendedBundles((prevRecommendedBundles) => {
        const updatedBundles = [...prevRecommendedBundles];
        selectedRecommendedBundles.forEach((newBundle) => {
          const existingBundleIndex = updatedBundles.findIndex((c) => Number(c.id) === Number(newBundle.id));
          if (existingBundleIndex === -1) {
            updatedBundles.push(newBundle);
          }
        });

        return updatedBundles;
      });

      setSelectedRecommendedBundles([]);
    } else {
      setExcludedBundles((prevExcludedBundles) => {
        const updatedBundles = [...prevExcludedBundles];
        selectedExcludedBundles.forEach((newBundle) => {
          const existingBundleIndex = updatedBundles.findIndex((c) => Number(c.id) === Number(newBundle.id));
          if (existingBundleIndex === -1) {
            updatedBundles.push(newBundle);
          }
        });
        return updatedBundles;
      });

      setSelectedExcludedBundles([]);
    }

    setModalOpen(false);
  };

  const handleDeleteBundle = (bundleId, context) => {
    context === "recommended"
      ? setRecommendedBundles((prevBundles) => prevBundles.filter((b) => b.id !== bundleId))
      : setExcludedBundles((prevBundles) => prevBundles.filter((b) => b.id !== bundleId));
  };

  // ------------------------- RECOMMENDED PRODUCTS -------------------------

  const handleSelectRecommendedProducts = () => {
    // Apply current upsellSettings to newly selected products and their variants
    const updatedProducts = selectedRecommendedProducts?.map((product) => ({
      ...product,
      product_variants: product.product_variants.map((variant) => ({
        ...variant,
        upsellSettings: variant.upsellSettings || { ...upsellSettings },
      })),
    }));

    setSelectedRecommendedProducts(updatedProducts);
    setModalOpen(false);
    setUpsellSettingsModal(true);
  };

  const handleEditVariantSettings = (product, variant) => {
    // Store the product and variant being edited
    setEditingProduct(product);
    setEditingVariant(variant);

    // Load the variant's existing settings
    setUpsellSettings(
      variant.upsellSettings || {
        purchaseOptions: "one-time-subscription",
        oneTimeDiscountType: "none",
        oneTimeDiscountValue: 0,
        subscriptionDiscountType: "selling-plan",
        subscriptionDiscountValue: 0,
      },
    );
    setUpsellSettingsModal(true);
  };

  const handleSaveRecommendedProducts = () => {
    if (editingVariant && editingProduct) {
      // Update only the specific variant's settings
      const updatedProducts = recommendedProducts.map((product) => {
        if (Number(product.shopify_product_id) === Number(editingProduct.shopify_product_id)) {
          return {
            ...product,
            product_variants: product.product_variants.map((variant) => {
              if (Number(variant.shopify_variant_id) === Number(editingVariant.shopify_variant_id)) {
                return {
                  ...variant,
                  upsellSettings: { ...upsellSettings },
                };
              }
              return variant;
            }),
          };
        }
        return product;
      });

      setSelectedRecommendedProducts(updatedProducts);

      // Update recommendedProducts only if the product exists there
      setRecommendedProducts((prevRecommendedProducts) => {
        return prevRecommendedProducts.map((product) => {
          if (Number(product.shopify_product_id) === Number(editingProduct.shopify_product_id)) {
            return updatedProducts.find((p) => Number(p.shopify_product_id) === Number(product.shopify_product_id));
          }
          return product;
        });
      });

      // Reset editing states
      setEditingVariant(null);
      setEditingProduct(null);
    } else {
      // Handle bulk update for newly added products
      const updatedProducts = selectedRecommendedProducts?.map((product) => ({
        ...product,
        product_variants: product.product_variants.map((variant) => ({
          ...variant,
          upsellSettings: { ...upsellSettings },
        })),
      }));

      setSelectedRecommendedProducts(updatedProducts);

      // Update recommendedProducts while preserving existing products
      setRecommendedProducts((prevRecommendedProducts) => {
        const newRecommendedProducts = [...prevRecommendedProducts];

        updatedProducts.forEach((updatedProduct) => {
          const existingProductIndex = newRecommendedProducts.findIndex(
            (p) => Number(p.shopify_product_id) === Number(updatedProduct?.shopify_product_id),
          );

          if (existingProductIndex === -1) {
            // Product doesn't exist, add it
            newRecommendedProducts.push(updatedProduct);
          } else {
            // Product exists, check variants
            const existingProduct = newRecommendedProducts[existingProductIndex];
            const updatedVariants = [...existingProduct.product_variants];

            updatedProduct.product_variants.forEach((newVariant) => {
              const existingVariantIndex = updatedVariants.findIndex(
                (v) => Number(v.shopify_variant_id) === Number(newVariant.shopify_variant_id),
              );

              if (existingVariantIndex === -1) {
                // Variant doesn't exist, add it
                updatedVariants.push(newVariant);
              } else {
                // Update existing variant
                updatedVariants[existingVariantIndex] = newVariant;
              }
            });

            // Update product with merged variants
            newRecommendedProducts[existingProductIndex] = {
              ...existingProduct,
              product_variants: updatedVariants,
            };
          }
        });

        return newRecommendedProducts;
      });
    }

    setUpsellSettingsModal(false);
    setUpsellSettings({
      purchaseOptions: "one-time-subscription",
      oneTimeDiscountType: "none",
      oneTimeDiscountValue: 0,
      subscriptionDiscountType: "selling-plan",
      subscriptionDiscountValue: 0,
    });
    setSelectedRecommendedProducts([]);
  };

  // ------------------------- RECOMMENDED COLLECTIONS -------------------------

  const handleSelectRecommendedCollections = () => {
    // Apply current upsellSettings to newly selected collections
    const updatedCollections = selectedRecommendedCollections?.map((collection) => ({
      ...collection,
      upsellSettings: collection.upsellSettings || { ...upsellSettings },
    }));

    setSelectedRecommendedCollections(updatedCollections);
    setModalOpen(false);
    setUpsellSettingsModal(true);
  };

  const handleEditCollection = (collection) => {
    setEditingCollection(collection);

    setUpsellSettings(
      collection.upsellSettings || {
        purchaseOptions: "one-time-subscription",
        oneTimeDiscountType: "none",
        oneTimeDiscountValue: 0,
        subscriptionDiscountType: "selling-plan",
        subscriptionDiscountValue: 0,
      },
    );
    setUpsellSettingsModal(true);
  };

  const handleSaveRecommendedCollections = () => {
    if (editingCollection) {
      // Update only the specific variant's settings
      const updatedCollections = recommendedCollections.map((collection) => {
        if (Number(collection.shopify_collection_id) === Number(editingCollection.shopify_collection_id)) {
          return {
            ...collection,
            upsellSettings: { ...upsellSettings },
          };
        }
        return collection;
      });

      setSelectedRecommendedCollections(updatedCollections);

      // Update recommendedCollections only if the collection exists there
      setRecommendedCollections((prevRecommendedCollections) => {
        return prevRecommendedCollections.map((collection) => {
          if (Number(collection.shopify_collection_id) === Number(editingCollection.shopify_collection_id)) {
            return updatedCollections.find(
              (c) => Number(c.shopify_collection_id) === Number(collection.shopify_collection_id),
            );
          }
          return collection;
        });
      });

      // Reset editing states
      setEditingCollection(null);
    } else {
      // Handle bulk update for newly added collections
      const updatedCollections = selectedRecommendedCollections?.map((collection) => ({
        ...collection,
        upsellSettings: { ...upsellSettings },
      }));

      setSelectedRecommendedCollections(updatedCollections);

      // Update recommendedCollections while preserving existing collections
      setRecommendedCollections((prevRecommendedCollections) => {
        const newRecommendedCollections = [...prevRecommendedCollections];

        updatedCollections.forEach((updatedCollection) => {
          const existingCollectionIndex = newRecommendedCollections.findIndex(
            (c) => Number(c.shopify_collection_id) === Number(updatedCollection?.shopify_collection_id),
          );

          if (existingCollectionIndex === -1) {
            // Collection doesn't exist, add it
            newRecommendedCollections.push(updatedCollection);
          } else {
            // Update existing collection
            newRecommendedCollections[existingCollectionIndex] = updatedCollection;
          }
        });

        return newRecommendedCollections;
      });
    }

    setUpsellSettingsModal(false);
    setUpsellSettings({
      purchaseOptions: "one-time-subscription",
      oneTimeDiscountType: "none",
      oneTimeDiscountValue: 0,
      subscriptionDiscountType: "selling-plan",
      subscriptionDiscountValue: 0,
    });
    setSelectedRecommendedCollections([]);
  };

  // ------------------------- EXLUDED PRODUCTS -------------------------

  const handleSelectExcludedProducts = () => {
    setExcludedProducts((prevExcludedProducts) => {
      const updatedProducts = [...prevExcludedProducts];

      selectedExcludedProducts.forEach((newProduct) => {
        const existingProductIndex = updatedProducts.findIndex(
          (p) => Number(p.shopify_product_id) === Number(newProduct.shopify_product_id),
        );

        if (existingProductIndex === -1) {
          // Product doesn't exist, add it
          updatedProducts.push(newProduct);
        } else {
          // Product exists, update its variants
          const existingProduct = updatedProducts[existingProductIndex];
          const updatedVariants = [...existingProduct.product_variants];

          newProduct.product_variants.forEach((newVariant) => {
            const existingVariantIndex = updatedVariants.findIndex(
              (v) => Number(v.shopify_variant_id) === Number(newVariant.shopify_variant_id),
            );

            if (existingVariantIndex === -1) {
              // Variant doesn't exist, add it
              updatedVariants.push(newVariant);
            }
          });

          // Update product with merged variants
          updatedProducts[existingProductIndex] = {
            ...existingProduct,
            product_variants: updatedVariants,
          };
        }
      });

      return updatedProducts;
    });

    setModalOpen(false);
    setSelectedExcludedProducts([]);
  };

  // ------------------------- EXLUDED COLLECTIONS -------------------------

  const handleSelectExcludedCollections = () => {
    setExcludedCollections((prevExcludedCollections) => {
      const updatedCollections = [...prevExcludedCollections];

      selectedExcludedCollections.forEach((newCollection) => {
        const existingCollectionIndex = updatedCollections.findIndex(
          (c) => Number(c.shopify_collection_id) === Number(newCollection.shopify_collection_id),
        );

        if (existingCollectionIndex === -1) {
          // Collection doesn't exist, add it
          updatedCollections.push(newCollection);
        }
      });

      return updatedCollections;
    });

    setModalOpen(false);
    setSelectedExcludedCollections([]);
  };

  const handleSave = async (btnLoadingKey) => {
    setBtnLoading((prev) => ({
      ...prev,
      [btnLoadingKey]: !prev[btnLoadingKey],
    }));

    try {
      let sessionToken = await getSessionToken(appBridge);
      const payload = {
        general_upsell_profile_data: {
          eligibleItems: data?.eligibleItems,
          recommendedProducts: recommendedProducts,
          excludedProducts: excludedProducts,
        },
      };

      const response = await axios.post(`${apiUrl}subscription-upsell-general-save`, payload, {
        headers: {
          Authorization: `Bearer ${sessionToken}`,
        },
      });
      setSuccessToast(true);
      setToastMsg(response.data.message);
      setBtnLoading(false);
      setTimeout(() => {
        navigate("/subscription/upsell-profiles");
      }, 1000);
    } catch (error) {
      setErrorToast(true);
      setToastMsg(error?.response?.data?.message);
      console.error("Error while saving:", error);
      setBtnLoading(false);
    }
  };

  const pages = [
    { name: "Subscription", href: "/", current: false },
    { name: "Upselling", href: "/subscription/upsell-profiles", current: false },
    { name: "Edit general upsell profile", href: "#", current: true },
  ];

  return (
    <>
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={`Select ${modalType}`}
        primaryAction={{
          content: "Select",
          onAction: () => {
            modalType === "products" && modalContext === "recommended"
              ? handleSelectRecommendedProducts()
              : modalType === "products" && modalContext === "excluded"
              ? handleSelectExcludedProducts()
              : modalType === "collections" && modalContext === "recommended"
              ? handleSelectRecommendedCollections()
              : modalType === "collections" && modalContext === "excluded"
              ? handleSelectExcludedCollections()
              : modalType === "bundles" && modalContext === "recommended"
              ? handleSaveBundles(modalContext)
              : modalType === "bundles" && modalContext === "excluded"
              ? handleSaveBundles(modalContext)
              : "";
          },
        }}
        secondaryActions={[
          {
            content: "Cancel",
            onAction: () => setModalOpen(false),
          },
        ]}
      >
        <div className="ModalBodyWrapper flex flex-col h-full">
          <div className="SearchAreaWrapper py-3 px-4 sticky border-b border-solid border-[#ebebeb] bg-[#ffffff]">
            <TextField
              label="Search"
              labelHidden
              type="text"
              placeholder={`Search ${modalType}`}
              value={modalSearch}
              prefix={<Icon source={SearchMajor} tone="base" />}
              onChange={(value) => handleModalSearchChange(value, modalType)}
              clearButton
              onClearButtonClick={() => handleModalSearchChange("", modalType)}
              autoComplete="off"
            />
          </div>
          <div className="ResourceListContainer overflow-auto relative z-10">
            {modalType === "products" ? (
              <Scrollable onScrolledToBottom={handleScrollBottom} shadow className="ScrollableContainer">
                {modalLoading ? (
                  <div className="modal-loading flex justify-center items-center w-full p-4">
                    <Spinner size="large" />
                  </div>
                ) : !modalLoading && modalProductsList?.length > 0 ? (
                  modalProductsList?.map((product, index) => {
                    const productEntry =
                      modalContext === "recommended"
                        ? selectedRecommendedProducts?.find(
                            (entry) => Number(entry.shopify_product_id) === Number(product.shopify_product_id),
                          )
                        : selectedExcludedProducts?.find(
                            (entry) => Number(entry.shopify_product_id) === Number(product.shopify_product_id),
                          );

                    return (
                      <React.Fragment key={index}>
                        <div
                          className="ResourceItem flex items-center py-2 px-4 cursor-pointer border-b border-solid border-[#ebebeb] bg-[#ffffff]"
                          onClick={() => handleParentCheckboxChange(product, modalContext)}
                        >
                          <div className="ResourceListCheckboxContainer flex mr-3 pointer-events-none min-w-[20px]">
                            <Checkbox
                              labelHidden
                              checked={productEntry}
                              onChange={() => handleParentCheckboxChange(product, modalContext)}
                            />
                          </div>
                          <div className="RendererContainer flex-grow flex-shrink-0 basis-[0%]">
                            <BlockStack gap={"100"}>
                              <InlineStack align="space-between" gap={"0"}>
                                <InlineStack blockAlign="center" gap={"400"} wrap={false}>
                                  {product?.image ? (
                                    <Thumbnail size="small" source={product?.image || ""} alt={product?.title} />
                                  ) : (
                                    <SkeletonThumbnail size="small" />
                                  )}
                                  <Text as="span" variant="bodyMd" fontWeight="regular">
                                    {product?.title}
                                  </Text>
                                </InlineStack>
                                {product?.variants?.length == 1 && (
                                  <InlineStack blockAlign="center" gap={"400"}>
                                    <Box>
                                      <Box minWidth="2000">
                                        <Text as="span" variant="bodyMd" alignment="end">
                                          {window.SHOPCURRENCY || '$'}{product?.variants[0]?.price.toFixed(2)}
                                        </Text>
                                      </Box>
                                    </Box>
                                  </InlineStack>
                                )}
                              </InlineStack>
                            </BlockStack>
                          </div>
                        </div>
                        {product?.variants?.length > 1 &&
                          product?.variants?.map((variant, j) => {
                            const isChildChecked =
                              productEntry &&
                              productEntry?.product_variants?.some(
                                (v) => Number(v.shopify_variant_id) === Number(variant.shopify_variant_id),
                              );

                            return (
                              <div
                                key={j}
                                className="ResourceChild flex items-center py-2 px-4 pl-12 cursor-pointer border-b border-solid border-[#ebebeb] bg-[#ffffff]"
                                onClick={() => handleChildCheckboxChange(product, variant, modalContext)}
                              >
                                <div className="ResourceListCheckboxContainer flex mr-3 pointer-events-none min-w-[20px]">
                                  <Checkbox
                                    labelHidden
                                    checked={isChildChecked}
                                    onChange={() => handleChildCheckboxChange(product, variant, modalContext)}
                                  />
                                </div>
                                <div className="RendererContainer flex-grow flex-shrink-0 basis-[0%]">
                                  <BlockStack gap={"100"}>
                                    <InlineStack align="space-between" blockAlign="center" gap={"0"}>
                                      <InlineStack gap={"100"}>
                                        <InlineStack gap={"0"}>
                                          <div className="mr-2 break-words">{variant?.title}</div>
                                        </InlineStack>
                                      </InlineStack>
                                      <InlineStack blockAlign="end" gap={"400"}>
                                        <Box>
                                          <Box minWidth="2000">
                                            <Text as="span" variant="bodyMd" alignment="end">
                                              {window.SHOPCURRENCY || '$'}{variant?.price.toFixed(2)}
                                            </Text>
                                          </Box>
                                        </Box>
                                      </InlineStack>
                                    </InlineStack>
                                  </BlockStack>
                                </div>
                              </div>
                            );
                          })}
                      </React.Fragment>
                    );
                  })
                ) : (
                  <Box padding={"400"}>
                    <Text as="span" variant="bodyMd" tone="subdued">
                      No results found for "{modalSearch}"
                    </Text>
                  </Box>
                )}
              </Scrollable>
            ) : modalType === "collections" ? (
              <Scrollable shadow className="ScrollableContainer">
                {modalLoading ? (
                  <div className="modal-loading flex justify-center items-center w-full p-4">
                    <Spinner size="large" />
                  </div>
                ) : !modalLoading && collectionsList?.length > 0 ? (
                  collectionsList?.map((collection, index) => {
                    const collectionEntry =
                      modalContext === "recommended"
                        ? selectedRecommendedCollections?.find(
                            (entry) => Number(entry.shopify_collection_id) === Number(collection.shopify_collection_id),
                          )
                        : selectedExcludedCollections?.find(
                            (entry) => Number(entry.shopify_collection_id) === Number(collection.shopify_collection_id),
                          );
                    return (
                      <React.Fragment key={index}>
                        <div
                          className="ResourceItem flex items-center py-2 px-4 cursor-pointer border-b border-solid border-[#ebebeb] bg-[#ffffff]"
                          onClick={() => handleSelectCollection(collection, modalContext)}
                        >
                          <div className="ResourceListCheckboxContainer flex mr-3 pointer-events-none min-w-[20px]">
                            <Checkbox
                              labelHidden
                              checked={collectionEntry}
                              onChange={() => handleSelectCollection(collection, modalContext)}
                            />
                          </div>
                          <div className="RendererContainer flex-grow flex-shrink-0 basis-[0%]">
                            <BlockStack gap={"100"}>
                              <InlineStack blockAlign="center" gap={"400"} wrap={false}>
                                {collection?.image ? (
                                  <Thumbnail size="small" source={collection?.image || ""} alt={collection?.title} />
                                ) : (
                                  <SkeletonThumbnail size="small" />
                                )}
                                <Text as="span" variant="bodyMd" fontWeight="regular">
                                  {collection?.title}
                                </Text>
                              </InlineStack>
                            </BlockStack>
                          </div>
                        </div>
                      </React.Fragment>
                    );
                  })
                ) : (
                  <Box padding={"400"}>
                    <Text as="span" variant="bodyMd" tone="subdued">
                      No results found for "{modalSearch}"
                    </Text>
                  </Box>
                )}
              </Scrollable>
            ) : modalType === "bundles" ? (
              <Scrollable shadow className="ScrollableContainer">
                {modalLoading ? (
                  <div className="modal-loading flex justify-center items-center w-full p-4">
                    <Spinner size="large" />
                  </div>
                ) : !modalLoading && bundlesList?.length > 0 ? (
                  bundlesList?.map((bundle, index) => {
                    const bundleEntry =
                      modalContext === "recommended"
                        ? selectedRecommendedBundles?.find((entry) => Number(entry.id) === Number(bundle.id))
                        : selectedExcludedBundles?.find((entry) => Number(entry.id) === Number(bundle.id));
                    return (
                      <React.Fragment key={index}>
                        <div
                          className="ResourceItem flex items-center py-2 px-4 cursor-pointer border-b border-solid border-[#ebebeb] bg-[#ffffff]"
                          onClick={() => handleSelectBundle(bundle, modalContext)}
                        >
                          <div className="ResourceListCheckboxContainer flex mr-3 pointer-events-none min-w-[20px]">
                            <Checkbox
                              labelHidden
                              checked={bundleEntry}
                              onChange={() => handleSelectBundle(bundle, modalContext)}
                            />
                          </div>
                          <div className="RendererContainer flex-grow flex-shrink-0 basis-[0%]">
                            <BlockStack gap={"100"}>
                              <InlineStack blockAlign="center" gap={"400"} wrap={false}>
                                {bundle?.bundle_image ? (
                                  <Thumbnail
                                    size="small"
                                    source={`${appUrl}/${bundle?.bundle_image}` || ""}
                                    alt={bundle?.bundle_internal_name}
                                  />
                                ) : (
                                  <SkeletonThumbnail size="small" />
                                )}
                                <Text as="span" variant="bodyMd" fontWeight="regular">
                                  {bundle?.bundle_internal_name}
                                </Text>
                              </InlineStack>
                            </BlockStack>
                          </div>
                        </div>
                      </React.Fragment>
                    );
                  })
                ) : (
                  <Box padding={"400"}>
                    <Text as="span" variant="bodyMd" tone="subdued">
                      No results found for "{modalSearch}"
                    </Text>
                  </Box>
                )}
              </Scrollable>
            ) : (
              ""
            )}
          </div>
        </div>
      </Modal>

      <Modal
        open={upsellSettingsModal}
        onClose={() => {
          setUpsellSettingsModal(false);
          setEditingVariant(null);
          setEditingProduct(null);
        }}
        title={editingVariant ? "Edit settings" : "Upsell settings"}
        primaryAction={{
          content: "Save",
          onAction: () => {
            modalType === "products" && modalContext === "recommended"
              ? handleSaveRecommendedProducts()
              : modalType === "collections" && modalContext === "recommended"
              ? handleSaveRecommendedCollections()
              : "";
          },
        }}
        secondaryActions={[
          {
            content: "Cancel",
            onAction: () => {
              setUpsellSettings({
                purchaseOptions: "one-time-subscription",
                oneTimeDiscountType: "none",
                oneTimeDiscountValue: 0,
                subscriptionDiscountType: "selling-plan",
                subscriptionDiscountValue: 0,
              });
              setUpsellSettingsModal(false);
              setEditingVariant(null);
              setEditingProduct(null);
            },
          },
        ]}
      >
        <Box padding={"400"}>
          <BlockStack gap={"400"}>
            <Select
              label="Purchase options"
              options={[
                { label: "One-time & subscription", value: "one-time-subscription" },
                { label: "One-time", value: "one-time" },
                { label: "Subscription", value: "subscription" },
              ]}
              value={upsellSettings.purchaseOptions}
              onChange={(value) => handleChangeData("purchaseOptions", value)}
              helpText="Subscription options will only be available for products mapped to a selling plan."
            />
            {(upsellSettings?.purchaseOptions === "one-time-subscription" ||
              upsellSettings?.purchaseOptions === "one-time") && (
              <InlineGrid alignItems="center" gap={"400"} columns={["oneThird", "twoThirds"]}>
                <Text as="span" variant="bodyMd">
                  One-time add-on discount:
                </Text>
                <InlineGrid
                  alignItems="center"
                  gap={"200"}
                  columns={upsellSettings?.oneTimeDiscountType !== "none" ? "1fr 1fr" : "1fr"}
                >
                  <Select
                    label="One-time discount type"
                    labelHidden
                    options={[
                      { label: "None", value: "none" },
                      { label: "Percentage", value: "percentage" },
                      { label: "Fixed", value: "fixed" },
                    ]}
                    value={upsellSettings.oneTimeDiscountType}
                    onChange={(value) => handleChangeData("oneTimeDiscountType", value)}
                  />
                  {upsellSettings?.oneTimeDiscountType !== "none" && (
                    <TextField
                      label="Value"
                      labelHidden
                      type="number"
                      min={0}
                      suffix={upsellSettings?.oneTimeDiscountType === "percentage" ? "%" : (window.SHOPCURRENCY || '$')}
                      value={upsellSettings.oneTimeDiscountValue}
                      onChange={(value) => handleChangeData("oneTimeDiscountValue", value)}
                    />
                  )}
                </InlineGrid>
              </InlineGrid>
            )}
            {(upsellSettings?.purchaseOptions === "one-time-subscription" ||
              upsellSettings?.purchaseOptions === "subscription") && (
              <InlineGrid alignItems="center" gap={"400"} columns={["oneThird", "twoThirds"]}>
                <Text as="span" variant="bodyMd">
                  Subscription discount:
                </Text>
                <InlineGrid
                  alignItems="center"
                  gap={"200"}
                  columns={upsellSettings?.subscriptionDiscountType !== "selling-plan" ? "1fr 1fr" : "1fr"}
                >
                  <Select
                    label="Subscription discount type"
                    labelHidden
                    options={[
                      { label: "Based on selling plan", value: "selling-plan" },
                      { label: "Percentage", value: "percentage" },
                      { label: "Fixed", value: "fixed" },
                    ]}
                    value={upsellSettings.subscriptionDiscountType}
                    onChange={(value) => handleChangeData("subscriptionDiscountType", value)}
                  />
                  {upsellSettings?.subscriptionDiscountType !== "selling-plan" && (
                    <TextField
                      label="Value"
                      labelHidden
                      type="number"
                      min={0}
                      suffix={upsellSettings?.subscriptionDiscountType === "percentage" ? "%" : (window.SHOPCURRENCY || '$')}
                      value={upsellSettings.subscriptionDiscountValue}
                      onChange={(value) => handleChangeData("subscriptionDiscountValue", value)}
                    />
                  )}
                </InlineGrid>
              </InlineGrid>
            )}
          </BlockStack>
        </Box>
      </Modal>

       {/*<BreadCrumbs pages={pages} />*/}
      {loading ? (
        <SkeletonPage primaryAction>
          <Layout>
            <Layout.Section>
              <BlockStack gap={"400"}>
                <Card>
                  <BlockStack gap={"300"}>
                    <BlockStack gap={"200"}>
                      <SkeletonDisplayText size="small" />
                      <SkeletonBodyText lines={1} />
                    </BlockStack>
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
                    <SkeletonBodyText lines={10} />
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
                    <SkeletonBodyText lines={10} />
                  </Box>
                </Card>
              </BlockStack>
            </Layout.Section>
          </Layout>
        </SkeletonPage>
      ) : (
        <Page
          backAction={{url: '/subscription/upsell-profiles'}}
          title="Edit general upsell profile"
          primaryAction={{ content: "Save", loading: btnLoading["Save"], onAction: () => handleSave("Save") }}
        >
          <Layout>
            <Layout.Section>
              <BlockStack gap={"400"}>
                <Card>
                  <BlockStack gap={"300"}>
                    <BlockStack>
                      <Text as="h2" variant="headingMd">
                        Eligible items
                      </Text>
                      <Text as="span" tone="subdued">
                        Which items shall be shown as part of general upsell recommendations?
                      </Text>
                    </BlockStack>
                    <ChoiceList
                      choices={[
                        { label: "All items", value: "all" },
                        { label: "Only recommended items", value: "recommended" },
                      ]}
                      selected={data.eligibleItems}
                      onChange={(value) => handleChangeData("eligibleItems", value)}
                    />
                  </BlockStack>
                </Card>
                <Card padding={"0"}>
                  <Box padding={"400"}>
                    <BlockStack>
                      <Text as="h2" variant="headingMd">
                        Recommended items
                      </Text>
                      <Text as="span" tone="subdued">
                        These items shall be shown in the upsell section in assigned priority order with products
                        followed by collections and bundles respectively.
                      </Text>
                    </BlockStack>
                  </Box>
                  <Divider />
                  {/* <Tabs
                  tabs={tabs}
                  selected={selectedRecommendedTab}
                  onSelect={(index) => handleTabChange("recommended", index)}
                />
                <Divider /> */}
                  {selectedRecommendedTab === 0 ? (
                    <>
                      {recommendedProducts?.length > 0 ? (
                        <>
                          <Box paddingBlock={"200"} paddingInline={"400"}>
                            <InlineStack align="space-between" blockAlign="center" wrap={false}>
                              <Text as="h3" variant="headingSm">
                                Products
                              </Text>
                              <Button
                                size="medium"
                                textAlign="center"
                                onClick={() => handleModalOpen("products", "recommended")}
                              >
                                Add products
                              </Button>
                            </InlineStack>
                          </Box>
                          <Divider />
                          <Scrollable shadow style={{ maxHeight: "500px" }} focusable>
                            {recommendedProducts?.map((product, index) => {
                              return (
                                <>
                                  <Box paddingBlock={"200"} paddingInline={"400"} key={index}>
                                    <InlineStack align="start" blockAlign="center" gap={"300"} wrap={false}>
                                      {product?.product_image ? (
                                        <Thumbnail
                                          size="small"
                                          source={product?.product_image || ""}
                                          alt={product?.product_title}
                                        />
                                      ) : (
                                        <SkeletonThumbnail size="small" />
                                      )}
                                      <div className="flex-grow flex-shrink basis-0">
                                        <InlineStack align="space-between" blockAlign="center" gap={"300"}>
                                          <Text as="span" variant="bodyMd">{product?.product_title}</Text>
                                          {product?.product_variants?.length === 1 ? (
                                            <ButtonGroup>
                                              <Button
                                                variant="tertiary"
                                                size="medium"
                                                textAlign="center"
                                                icon={EditMajor}
                                                onClick={() =>
                                                  handleEditVariantSettings(product, product.product_variants[0])
                                                }
                                              />
                                              <Button
                                                variant="tertiary"
                                                size="medium"
                                                textAlign="center"
                                                icon={DeleteMajor}
                                                onClick={() =>
                                                  handleDeleteVariant(
                                                    product.shopify_product_id,
                                                    product.product_variants[0].shopify_variant_id,
                                                    "recommended",
                                                  )
                                                }
                                              />
                                            </ButtonGroup>
                                          ) : (
                                            ""
                                          )}
                                        </InlineStack>
                                      </div>
                                    </InlineStack>
                                  </Box>
                                  <Divider />
                                  {product?.product_variants?.length > 1 &&
                                    product?.product_variants?.map((variant, j) => (
                                      <>
                                        <Box
                                          paddingBlock={"200"}
                                          paddingInlineStart={"1000"}
                                          paddingInline={"400"}
                                          key={j}
                                        >
                                          <InlineStack align="space-between" blockAlign="center" gap={"300"}>
                                            <Text as="span" variant="bodyMd">{variant?.variant_title}</Text>
                                            <ButtonGroup>
                                              <Button
                                                variant="tertiary"
                                                size="medium"
                                                textAlign="center"
                                                icon={EditMajor}
                                                onClick={() => handleEditVariantSettings(product, variant)}
                                              />
                                              <Button
                                                variant="tertiary"
                                                size="medium"
                                                textAlign="center"
                                                icon={DeleteMajor}
                                                onClick={() =>
                                                  handleDeleteVariant(
                                                    product.shopify_product_id,
                                                    variant.shopify_variant_id,
                                                    "recommended",
                                                  )
                                                }
                                              />
                                            </ButtonGroup>
                                          </InlineStack>
                                        </Box>
                                        {product?.product_variants?.length - 1 !== j && <Divider />}
                                      </>
                                    ))}
                                </>
                              );
                            })}
                          </Scrollable>
                        </>
                      ) : (
                        <EmptyState
                          heading="No products added yet"
                          action={{
                            content: "Add products",
                            onAction: () => handleModalOpen("products", "recommended"),
                          }}
                          image="https://cdn.shopify.com/s/files/1/0262/4071/2726/files/emptystate-files.png"
                        />
                      )}
                    </>
                  ) : selectedRecommendedTab === 1 ? (
                    <>
                      {recommendedCollections?.length > 0 ? (
                        <>
                          <Box paddingBlock={"200"} paddingInline={"400"}>
                            <InlineStack align="space-between" blockAlign="center" wrap={false}>
                              <Text as="h3" variant="headingSm">
                                Collections
                              </Text>
                              <Button
                                size="medium"
                                textAlign="center"
                                onClick={() => handleModalOpen("collections", "recommended")}
                              >
                                Add collections
                              </Button>
                            </InlineStack>
                          </Box>
                          <Divider />
                          <Scrollable shadow style={{ maxHeight: "500px" }} focusable>
                            {recommendedCollections?.map((collection, index) => (
                              <React.Fragment key={index}>
                                <Box paddingBlock={"200"} paddingInline={"400"}>
                                  <InlineStack align="start" blockAlign="center" gap={"300"} wrap={false}>
                                    {collection?.image ? (
                                      <Thumbnail
                                        size="small"
                                        source={collection?.image || ""}
                                        alt={collection?.title}
                                      />
                                    ) : (
                                      <SkeletonThumbnail size="small" />
                                    )}
                                    <div className="flex-grow flex-shrink basis-0">
                                      <InlineStack align="space-between" blockAlign="center" gap={"300"}>
                                        <Text as="span" variant="bodyMd">{collection?.title}</Text>
                                        <ButtonGroup>
                                          <Button
                                            variant="tertiary"
                                            size="medium"
                                            textAlign="center"
                                            icon={EditMajor}
                                            onClick={() => handleEditCollection(collection)}
                                          />
                                          <Button
                                            variant="tertiary"
                                            size="medium"
                                            textAlign="center"
                                            icon={DeleteMajor}
                                            onClick={() =>
                                              handleDeleteCollection(collection.shopify_collection_id, "recommended")
                                            }
                                          />
                                        </ButtonGroup>
                                      </InlineStack>
                                    </div>
                                  </InlineStack>
                                </Box>
                                {index !== recommendedCollections.length - 1 && <Divider />}
                              </React.Fragment>
                            ))}
                          </Scrollable>
                        </>
                      ) : (
                        <EmptyState
                          heading="No collections added yet"
                          action={{
                            content: "Add collections",
                            onAction: () => handleModalOpen("collections", "recommended"),
                          }}
                          image="https://cdn.shopify.com/s/files/1/0262/4071/2726/files/emptystate-files.png"
                        />
                      )}
                    </>
                  ) : selectedRecommendedTab === 2 ? (
                    <>
                      {recommendedBundles?.length > 0 ? (
                        <>
                          <Box paddingBlock={"200"} paddingInline={"400"}>
                            <InlineStack align="space-between" blockAlign="center" wrap={false}>
                              <Text as="h3" variant="headingSm">
                                Bundles
                              </Text>
                              <Button
                                size="medium"
                                textAlign="center"
                                onClick={() => handleModalOpen("bundles", "recommended")}
                              >
                                Add bundles
                              </Button>
                            </InlineStack>
                          </Box>
                          <Divider />
                          <Scrollable shadow style={{ maxHeight: "500px" }} focusable>
                            {recommendedBundles?.map((bundle, index) => (
                              <React.Fragment key={index}>
                                <Box paddingBlock={"200"} paddingInline={"400"}>
                                  <InlineStack align="start" blockAlign="center" gap={"300"} wrap={false}>
                                    {bundle?.bundle_image ? (
                                      <Thumbnail
                                        size="small"
                                        source={`${appUrl}/${bundle?.bundle_image}` || ""}
                                        alt={bundle?.bundle_internal_name}
                                      />
                                    ) : (
                                      <SkeletonThumbnail size="small" />
                                    )}
                                    <div className="flex-grow flex-shrink basis-0">
                                      <InlineStack align="space-between" blockAlign="center" gap={"300"}>
                                        <InlineStack blockAlign="center" gap={"400"}>
                                          <Text>{bundle?.bundle_internal_name}</Text>
                                          <Badge tone="new">{bundle?.bundle_type}</Badge>
                                        </InlineStack>
                                        <Button
                                          variant="tertiary"
                                          size="medium"
                                          textAlign="center"
                                          icon={DeleteMajor}
                                          onClick={() => handleDeleteBundle(bundle.id, "recommended")}
                                        />
                                      </InlineStack>
                                    </div>
                                  </InlineStack>
                                </Box>
                                {index !== recommendedBundles.length - 1 && <Divider />}
                              </React.Fragment>
                            ))}
                          </Scrollable>
                        </>
                      ) : (
                        <EmptyState
                          heading="No bundles added yet"
                          action={{
                            content: "Add bundles",
                            onAction: () => handleModalOpen("bundles", "recommended"),
                          }}
                          image="https://cdn.shopify.com/s/files/1/0262/4071/2726/files/emptystate-files.png"
                        />
                      )}
                    </>
                  ) : (
                    ""
                  )}
                </Card>
                <Card padding={"0"}>
                  <Box padding={"400"}>
                    <BlockStack>
                      <Text as="h2" variant="headingMd">
                        Excluded items
                      </Text>
                      <Text as="span" tone="subdued">
                        These items will not be shown to customers to add either as one-time or subscription.
                      </Text>
                    </BlockStack>
                  </Box>
                  <Divider />
                  {/* <Tabs
                  tabs={tabs}
                  selected={selectedExcludedTab}
                  onSelect={(index) => handleTabChange("excluded", index)}
                />
                <Divider /> */}
                  {selectedExcludedTab === 0 ? (
                    <>
                      {excludedProducts?.length > 0 ? (
                        <>
                          <Box paddingBlock={"200"} paddingInline={"400"}>
                            <InlineStack align="space-between" blockAlign="center" wrap={false}>
                              <Text as="h3" variant="headingSm">
                                Products
                              </Text>
                              <Button
                                size="medium"
                                textAlign="center"
                                onClick={() => handleModalOpen("products", "excluded")}
                              >
                                Add products
                              </Button>
                            </InlineStack>
                          </Box>
                          <Divider />
                          <Scrollable shadow style={{ maxHeight: "500px" }} focusable>
                            {excludedProducts?.map((product, index) => {
                              return (
                                <>
                                  <Box paddingBlock={"200"} paddingInline={"400"} key={index}>
                                    <InlineStack align="start" blockAlign="center" gap={"300"} wrap={false}>
                                      {product?.product_image ? (
                                        <Thumbnail
                                          size="small"
                                          source={product?.product_image || ""}
                                          alt={product?.product_title}
                                        />
                                      ) : (
                                        <SkeletonThumbnail size="small" />
                                      )}
                                      <div className="flex-grow flex-shrink basis-0">
                                        <InlineStack align="space-between" blockAlign="center" gap={"300"}>
                                          <Text as="span" variant="bodyMd">{product?.product_title}</Text>
                                          {product?.product_variants?.length === 1 ? (
                                            <Button
                                              variant="tertiary"
                                              size="medium"
                                              textAlign="center"
                                              icon={DeleteMajor}
                                              onClick={() =>
                                                handleDeleteVariant(
                                                  product.shopify_product_id,
                                                  product.product_variants[0].shopify_variant_id,
                                                  "excluded",
                                                )
                                              }
                                            />
                                          ) : (
                                            ""
                                          )}
                                        </InlineStack>
                                      </div>
                                    </InlineStack>
                                  </Box>
                                  <Divider />
                                  {product?.product_variants?.length > 1 &&
                                    product?.product_variants?.map((variant, j) => (
                                      <>
                                        <Box
                                          paddingBlock={"200"}
                                          paddingInlineStart={"1000"}
                                          paddingInline={"400"}
                                          key={j}
                                        >
                                          <InlineStack align="space-between" blockAlign="center" gap={"300"}>
                                            <Text as="span" variant="bodyMd">{variant?.variant_title}</Text>
                                            <Button
                                              variant="tertiary"
                                              size="medium"
                                              textAlign="center"
                                              icon={DeleteMajor}
                                              onClick={() =>
                                                handleDeleteVariant(
                                                  product.shopify_product_id,
                                                  variant.shopify_variant_id,
                                                  "excluded",
                                                )
                                              }
                                            />
                                          </InlineStack>
                                        </Box>
                                        {product?.product_variants?.length - 1 !== j && <Divider />}
                                      </>
                                    ))}
                                </>
                              );
                            })}
                          </Scrollable>
                        </>
                      ) : (
                        <EmptyState
                          heading="No products added yet"
                          action={{
                            content: "Add products",
                            onAction: () => handleModalOpen("products", "excluded"),
                          }}
                          image="https://cdn.shopify.com/s/files/1/0262/4071/2726/files/emptystate-files.png"
                        />
                      )}
                    </>
                  ) : selectedExcludedTab === 1 ? (
                    <>
                      {excludedCollections?.length > 0 ? (
                        <>
                          <Box paddingBlock={"200"} paddingInline={"400"}>
                            <InlineStack align="space-between" blockAlign="center" wrap={false}>
                              <Text as="h3" variant="headingSm">
                                Collections
                              </Text>
                              <Button
                                size="medium"
                                textAlign="center"
                                onClick={() => handleModalOpen("collections", "excluded")}
                              >
                                Add collections
                              </Button>
                            </InlineStack>
                          </Box>
                          <Divider />
                          <Scrollable shadow style={{ maxHeight: "500px" }} focusable>
                            {excludedCollections?.map((collection, index) => (
                              <React.Fragment key={index}>
                                <Box paddingBlock={"200"} paddingInline={"400"}>
                                  <InlineStack align="start" blockAlign="center" gap={"300"} wrap={false}>
                                    {collection?.image ? (
                                      <Thumbnail
                                        size="small"
                                        source={collection?.image || ""}
                                        alt={collection?.title}
                                      />
                                    ) : (
                                      <SkeletonThumbnail size="small" />
                                    )}
                                    <div className="flex-grow flex-shrink basis-0">
                                      <InlineStack align="space-between" blockAlign="center" gap={"300"}>
                                        <Text as="span" variant="bodyMd">{collection?.title}</Text>
                                        <Button
                                          variant="tertiary"
                                          size="medium"
                                          textAlign="center"
                                          icon={DeleteMajor}
                                          onClick={() =>
                                            handleDeleteCollection(collection.shopify_collection_id, "excluded")
                                          }
                                        />
                                      </InlineStack>
                                    </div>
                                  </InlineStack>
                                </Box>
                                {index !== excludedCollections.length - 1 && <Divider />}
                              </React.Fragment>
                            ))}
                          </Scrollable>
                        </>
                      ) : (
                        <EmptyState
                          heading="No collections added yet"
                          action={{
                            content: "Add collections",
                            onAction: () => handleModalOpen("collections", "excluded"),
                          }}
                          image="https://cdn.shopify.com/s/files/1/0262/4071/2726/files/emptystate-files.png"
                        />
                      )}
                    </>
                  ) : selectedExcludedTab === 2 ? (
                    <>
                      {excludedBundles?.length > 0 ? (
                        <>
                          <Box paddingBlock={"200"} paddingInline={"400"}>
                            <InlineStack align="space-between" blockAlign="center" wrap={false}>
                              <Text as="h3" variant="headingSm">
                                Bundles
                              </Text>
                              <Button
                                size="medium"
                                textAlign="center"
                                onClick={() => handleModalOpen("bundles", "excluded")}
                              >
                                Add bundles
                              </Button>
                            </InlineStack>
                          </Box>
                          <Divider />
                          <Scrollable shadow style={{ maxHeight: "500px" }} focusable>
                            {excludedBundles?.map((bundle, index) => (
                              <React.Fragment key={index}>
                                <Box paddingBlock={"200"} paddingInline={"400"}>
                                  <InlineStack align="start" blockAlign="center" gap={"300"} wrap={false}>
                                    {bundle?.bundle_image ? (
                                      <Thumbnail
                                        size="small"
                                        source={`${appUrl}/${bundle?.bundle_image}` || ""}
                                        alt={bundle?.bundle_internal_name}
                                      />
                                    ) : (
                                      <SkeletonThumbnail size="small" />
                                    )}
                                    <div className="flex-grow flex-shrink basis-0">
                                      <InlineStack align="space-between" blockAlign="center" gap={"300"}>
                                        <InlineStack blockAlign="center" gap={"400"}>
                                          <Text>{bundle?.bundle_internal_name}</Text>
                                          <Badge tone="new">{bundle?.bundle_type}</Badge>
                                        </InlineStack>
                                        <Button
                                          variant="tertiary"
                                          size="medium"
                                          textAlign="center"
                                          icon={DeleteMajor}
                                          onClick={() => handleDeleteBundle(bundle.id, "excluded")}
                                        />
                                      </InlineStack>
                                    </div>
                                  </InlineStack>
                                </Box>
                                {index !== excludedBundles.length - 1 && <Divider />}
                              </React.Fragment>
                            ))}
                          </Scrollable>
                        </>
                      ) : (
                        <EmptyState
                          heading="No bundles added yet"
                          action={{
                            content: "Add bundles",
                            onAction: () => handleModalOpen("bundles", "excluded"),
                          }}
                          image="https://cdn.shopify.com/s/files/1/0262/4071/2726/files/emptystate-files.png"
                        />
                      )}
                    </>
                  ) : (
                    ""
                  )}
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
}
