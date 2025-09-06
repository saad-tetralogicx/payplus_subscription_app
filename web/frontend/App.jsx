import { useEffect, useMemo, useState } from "react";
import Routes from "./Routes";
import { QueryProvider, AppContext } from "./components";
import { Frame } from "@shopify/polaris";

import { NavigationMenu, useAppBridge, useNavigate } from "@shopify/app-bridge-react";
import { MantleProvider } from "@heymantle/react";
import { getSessionToken } from "@shopify/app-bridge-utils";
import axios from "axios";

export default function App() {
  const navigate = useNavigate();
  const appBridge = useAppBridge();
  const pages = import.meta.globEager("./pages/**/!(*.test.[jt]sx)*.([jt]sx)");

  // State variables
  const [shopDetails, setShopDetails] = useState("");
  const [selectedApp, setSelectedApp] = useState("");
  const [shop, setShop] = useState("");
  const [shopName, setShopName] = useState("");
  const [heymantleAccessToken, setHeymantleAccessToken] = useState("");
  const [userPlanId, setUserPlanId] = useState(null);

  // Configuration constants
  const config = {
    // Environment-specific configuration
    staging: {

      apiUrl: "https://phpstack-1013056-4419343.cloudwaysapps.com/api/",
      appUrl: "https://phpstack-1013056-4419343.cloudwaysapps.com/",
      apiUrlHamza: "https://phpstack-1013056-4419343.cloudwaysapps.com/hamza/",
      heymantleAppId: "3b819ac1-792e-49a0-ad48-6bae30854964",

      apiUrl: "https://phpstack-1443252-5402756.cloudwaysapps.com/api/",
      appUrl: "https://phpstack-1443252-5402756.cloudwaysapps.com/"
    },
    production: {
      apiUrl: "https://aoc.pattypattypie.com/api/",
      appUrl: "https://aoc.pattypattypie.com/",
      apiUrlHamza: "https://aoc.pattypattypie.com/hamza/",
      heymantleAppId: "ae4a0409-f218-4511-90f0-e8213f558afa",
    },
  };

  // Use staging configuration (change to config.production when needed)
  const { apiUrl, appUrl, apiUrlHamza, heymantleAppId } = config.staging;

  // Extract shop from URL
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const shopParam = params.get("shop");
    if (shopParam) {
      setShop(shopParam);
    }
    setShopDetails(window.location.search);
  }, []);

  // Load selected module from localStorage
  useEffect(() => {
    const storedData = localStorage.getItem("selected_module");
    if (storedData) {
      setSelectedApp(storedData);
    }
  }, []);

  const fetchUserData = async () => {
    try {
      const sessionToken = await getSessionToken(appBridge);
      const response = await axios.get(`${apiUrl}plans`, {
        headers: {
          Authorization: `Bearer ${sessionToken}`,
        },
      });

      const userData = response?.data?.user || {};
      const planId = userData?.plan_id;

      // Update state with user data
      setShop(userData?.shop || "");
      setShopName(userData?.shop_name || "");
      setUserPlanId(planId);

      // Set global variables
      window.CURRENTSHOP = userData.shop;
      window.CURRENTSHOPNAME = userData.shop_name;
      window.SHOPCURRENCY = userData?.currency_symbol;

      // Set Mantle access token
      setHeymantleAccessToken(response?.data?.mentalAccessToken?.apiToken || "");

      // Handle navigation based on plan status
      if (planId === null) {
        navigate("/settings/billing");
      }
    } catch (error) {
      console.error("Error fetching user data:", error);
    }
  };

  // Fetch data when selectedApp changes
  useEffect(() => {
    fetchUserData();
  }, [selectedApp, appBridge, navigate]);

  // Define navigation links based on selected app
  const navigationLinks = useMemo(() => {
    const navLinks = {
      Checkout_Blocks: [
        { label: "CB-Blocks", destination: `/blocks` },
        { label: "CB-Customizations", destination: `/customizations` },
        { label: "CB-Discounts", destination: `/discounts` },
        { label: "CB-Settings", destination: `/settings` },
      ],
      Shipping: [
        { label: "ASR-Profiles", destination: `/shipping/profiles` },
        { label: "ASR-Shipping Groups", destination: `/shipping/shipping-groups` },
        { label: "ASR-Product Groups", destination: `/shipping/product-groups` },
        { label: "ASR-Rates", destination: `/shipping/rates` },
        { label: "ASR-Rate Groups", destination: `/shipping/rate-groups` },
        { label: "ASR-Zones", destination: `/shipping/zones` },
        { label: "ASR-Locations", destination: `/shipping/locations` },
        { label: "ASR-Settings", destination: `/shipping/settings` },
      ],
      Subscription: [
        { label: "Home", destination: `/` },
        { label: "Analytics", destination: "/subscription/analytics/checkout" },
        { label: "Customers", destination: `/subscription/customers` },
        { label: "Subscriptions", destination: `/subscription/subscriptions` },
        { label: "Orders", destination: `/subscription/orders` },
        { label: "Selling Plans", destination: `/subscription/selling-plans` },
        // { label: "Selling Products", destination: `/subscription/products` },
        { label: "Bundles", destination: `/subscription/bundles` },
        { label: "Customer Portal", destination: `/subscription/customer-portal` },
        { label: "Upselling", destination: "/subscription/upsell-profiles" },
        { label: "Settings", destination: `/subscription/settings` },
        { label: "Integrations", destination: `/subscription/integrations` },
      ],
      B2B_and_Wholesale: [
        { label: "B2B-Dashboard", destination: `/b2b-&-wholesale/dashboard` },
        { label: "B2B-Orders", destination: `/b2b-&-wholesale/orders` },
        { label: "B2B-Customer Groups", destination: `/b2b-&-wholesale/customer-groups` },
        { label: "B2B-Price Lists", destination: `/b2b-&-wholesale/price-lists` },
        { label: "B2B-Import & Export", destination: `/b2b-&-wholesale/import-export` },
        // { label: "B2B-Net Terms", destination: `/b2b-&-wholesale/net-terms` },
        { label: "B2B-Wholesale Forms", destination: `/b2b-&-wholesale/wholesale-forms` },
        { label: "B2B-Details Pricing", destination: `/b2b-&-wholesale/details-pricing` },
      ],
      Smarter_Returns: [
        { label: "SR-Home", destination: "/smarter-returns/analytics" },
        { label: "SR-Returns", destination: "/smarter-returns/returns" },
        { label: "SR-Customizations", destination: "/smarter-returns/customizations" },
        { label: "SR-Return Policy", destination: "/smarter-returns/return-policy" },
        { label: "SR-Settings", destination: "/smarter-returns/settings" },
      ],
      Product_Options: [
        { label: "PO-Home", destination: "/product-options" },
        { label: "PO-Option Sets", destination: "/product-options/option-sets" },
        { label: "PO-Templates", destination: "/product-options/templates" },
        { label: "PO-Settings", destination: "/product-options/settings" },
        // { label: "PO-Translations", destination: "/product-options/translations" },
        { label: "PO-Automations", destination: "/product-options/automations" },
      ],
      Order_Edit: [
        // { label: "OE-Home", destination: "/order-edits/dashboard" },
        { label: "OE-Modules", destination: "/order-edits/modules" },
        { label: "OE-Settings", destination: "/order-edits/settings" },
        // { label: "OE-Integrations", destination: "/order-edits/integrations" },
      ],
      default: [
        { label: "Checkout Blocks", destination: `/checkout-blocks` },
        { label: "Advanced Shipping Rules", destination: `/shipping/profiles` },
        { label: "Subscription", destination: `/subscription/dashboard` },
        { label: "B2B & Wholesale", destination: `/b2b-&-wholesale/dashboard` },
        { label: "Smarter Returns", destination: "/smarter-returns/analytics" },
        { label: "Product Options", destination: "/product-options" },
        { label: "Order Edit", destination: "/order-edits/modules" },
      ],
    };

    return navLinks[selectedApp] || navLinks.default;
  }, [selectedApp]);

  // Context value
  const contextValue = {
    apiUrl,
    appUrl,
    apiUrlHamza,
    shop,
    shopName,
    setShop,
    setShopName,
    selectedApp,
    setSelectedApp,
    userPlanId,
    setUserPlanId,
    heymantleAppId
  };

  return (
    <QueryProvider>
      {userPlanId !== null && <NavigationMenu navigationLinks={navigationLinks} />}
      <AppContext.Provider value={contextValue}>
        <MantleProvider
          appId={heymantleAppId}
          customerApiToken={heymantleAccessToken}
          apiUrl={"https://appapi.heymantle.com/v1"}
        >
          <Frame>
            <Routes pages={pages} />
          </Frame>
        </MantleProvider>
      </AppContext.Provider>
    </QueryProvider>
  );
}
