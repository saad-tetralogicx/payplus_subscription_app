import { ActionList, Button, Icon, Popover } from "@shopify/polaris";
import { TickSmallMinor } from "@shopify/polaris-icons";
import { useNavigate } from "react-router-dom";
import { useCallback, useState } from "react";

export function AnalyticsMenu({ activeMenu = "" }) {
  const navigate = useNavigate();
  const [active, setActive] = useState(false);

  const toggleActive = useCallback(() => setActive((active) => !active), []);

  const menuSections = [
    {
      title: "Performance",
      items: [
        {
          content: "Checkout",
          active: activeMenu === "checkout",
          suffix: activeMenu === "checkout" ? <Icon source={TickSmallMinor} /> : null,
          onAction: () => navigate("/subscription/analytics/checkout"),
        },
        {
          content: "Lifetime revenue",
          active: activeMenu === "lifetime-revenue",
          suffix: activeMenu === "lifetime-revenue" ? <Icon source={TickSmallMinor} /> : null,
          onAction: () => navigate("/subscription/analytics/lifetime-revenue"),
        },
      ],
    },
    {
      title: "Revenue",
      items: [
        {
          content: "Overview",
          active: activeMenu === "revenue-overview",
          suffix: activeMenu === "revenue-overview" ? <Icon source={TickSmallMinor} /> : null,
          onAction: () => navigate("/subscription/analytics/revenue-overview"),
        },
        {
          content: "Upcoming orders",
          active: activeMenu === "upcoming-orders",
          suffix: activeMenu === "upcoming-orders" ? <Icon source={TickSmallMinor} /> : null,
          onAction: () => navigate("/subscription/analytics/upcoming-orders"),
        },
      ],
    },
    {
      title: "Customer",
      items: [
        {
          content: "Overview",
          active: activeMenu === "customers-overview",
          suffix: activeMenu === "customers-overview" ? <Icon source={TickSmallMinor} /> : null,
          onAction: () => navigate("/subscription/analytics/customers-overview"),
        },
        {
          content: "Actions",
          active: activeMenu === "customer-actions",
          suffix: activeMenu === "customer-actions" ? <Icon source={TickSmallMinor} /> : null,
          onAction: () => navigate("/subscription/analytics/customer-actions"),
        },
      ],
    },
    {
      title: "Subscriptions",
      items: [
        {
          content: "Overview",
          active: activeMenu === "subscriptions-overview",
          suffix: activeMenu === "subscriptions-overview" ? <Icon source={TickSmallMinor} /> : null,
          onAction: () => navigate("/subscription/analytics/subscriptions-overview"),
        },
        // {
        //   content: "Product SKU",
        //   active: activeMenu === "product-sku",
        //   suffix: activeMenu === "product-sku" ? <Icon source={TickSmallMinor} /> : null,
        //   onAction: () => navigate("/subscription/analytics/product-sku"),
        // },
        // {
        //   content: "Product variant",
        //   active: activeMenu === "product-variant",
        //   suffix: activeMenu === "product-variant" ? <Icon source={TickSmallMinor} /> : null,
        //   onAction: () => navigate("/subscription/analytics/product-variant"),
        // },
      ],
    },
  ];

  const activeMenuItem =
    menuSections.flatMap((section) => section.items).find((item) => item.active)?.content || "More actions";

  return (
    <Popover
      active={active}
      activator={
        <Button onClick={toggleActive} disclosure>
          {activeMenuItem}
        </Button>
      }
      autofocusTarget="first-node"
      onClose={toggleActive}
    >
      <ActionList actionRole="menuitem" sections={menuSections} />
    </Popover>
  );
}
