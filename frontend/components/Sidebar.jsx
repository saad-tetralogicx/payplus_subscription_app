import React from "react";

export default function Sidebar({ activeSection, onSectionChange, customerPortalData, getTranslation, portalTemplates }) {
  // Determine hover and active background colors
  const hoverBgColor = customerPortalData?.customizedata?.sidebarItemHover
    ? `#${customerPortalData.customizedata.sidebarItemHover.toLowerCase()}`
    : "tw-bg-gray-100";

  const activeBgColor = customerPortalData?.customizedata?.sidebarActiveItemBackground
    ? `#${customerPortalData.customizedata.sidebarActiveItemBackground.toLowerCase()}`
    : "tw-bg-gray-200";

  // Create a reusable nav item class generator
  const getNavItemClass = (section) => {
    const isActive = activeSection === section;
    return `
      nav-item 
      tw-block 
      tw-w-full 
      tw-text-${customerPortalData?.customizedata?.sidebarText}
      tw-px-4 
      tw-py-2 
      tw-rounded-[6px] 
      tw-text-[14px] 
      tw-font-medium 
      tw-cursor-pointer 
      tw-transition-colors 
      tw-duration-200 
      ${isActive ? "tw-font-bold tw-pointer-events-none" : ""}
      ${!isActive ? `hover:${hoverBgColor}` : ""}
    `;
  };

  // Navigation items configuration
  // const navItems = [
  //   { section: "orders", label: getTranslation("My Orders", "My Orders", "general") },
  //   { section: "address", label: getTranslation("Address Book", "Address Book", "general") },
  //   { section: "subscription", label: getTranslation("Subscriptions", "Subscriptions", "general") },
  // ];

  const navItems = portalTemplates
    ?.filter((template) => template.template_type === "listing")
    ?.map((template) => ({
      section:
        template.template_name === "Orders listing page"
          ? "orders"
          : template.template_name === "Subscription listing page"
          ? "subscription"
          : template.template_name,
      label:
        template.template_name === "Orders listing page"
          ? getTranslation("My Orders", "My Orders", "general")
          : template.template_name === "Subscription listing page"
          ? getTranslation("Subscriptions", "Subscriptions", "general")
          : getTranslation(template.template_name, template.template_name, "general"),
    }));

  return (
    <aside
      className="tw-min-w-[250px] tw-h-fit tw-rounded-[6px] tw-border tw-border-solid tw-flex-shrink-0 tw-flex tw-flex-col"
      style={{
        borderColor: `#${customerPortalData?.customizedata?.borderColor || "d1d5db"}`,
        color: `#${customerPortalData?.customizedata?.sidebarText} `,
        backgroundColor: `#${customerPortalData?.customizedata?.sidebarBackground}`,
      }}
    >
      <div
        className="tw-px-4 tw-py-5 tw-flex tw-justify-start tw-gap-4 tw-items-center tw-border-b tw-border-solid"
        style={{
          borderColor: `#${customerPortalData?.customizedata?.sidebarSeparator}`,
        }}
      >
        <img
          src="https://cdn.shopify.com/s/files/1/0555/1262/9310/files/profile.jpg?v=1729765801"
          alt="profile"
          width="40"
          height="40"
          className="tw-rounded-[6px]"
        />
        <h2 className="tw-text-[17.6px] tw-font-medium tw-text-black tw-m-0">
          {window.CUSTOMER_PORTAL_CONFIG.firstName} {window.CUSTOMER_PORTAL_CONFIG.lastName}
        </h2>
      </div>

      <nav className="tw-px-2 tw-py-4 tw-space-y-4" id="sidebar-nav">
        {navItems.map((item) => (
          <span
            key={item.section}
            className={getNavItemClass(item.section)}
            data-section={item.section}
            style={{
              backgroundColor: activeSection === item.section ? activeBgColor : "transparent",
            }}
            onClick={() => onSectionChange(item.section)}
          >
            {item.label}
          </span>
        ))}
      </nav>

      <footer
        className="tw-px-4 tw-py-4 tw-border-t tw-border-solid tw-space-y-4"
        style={{
          borderColor: `#${customerPortalData?.customizedata?.sidebarSeparator}`,
        }}
      >
        <span
          className={`
            tw-block 
            tw-w-full 
            tw-text-${customerPortalData?.customizedata?.sidebarText} 
            tw-px-4 
            tw-py-2 
            tw-rounded-[6px] 
            tw-text-[14px] 
            tw-font-medium 
            tw-cursor-pointer 
            tw-transition-colors 
            tw-duration-200
            hover:${hoverBgColor}
          `}
          onClick={() => (window.location.href = "/")}
        >
          {getTranslation("Back to shop", "Back to shop", "general")}
        </span>
        <a
          href="/account/logout"
          className={`
            tw-block 
            tw-w-full 
            tw-text-${customerPortalData?.customizedata?.sidebarText} 
            tw-px-4 
            tw-py-2 
            tw-rounded-[6px] 
            tw-text-[14px] 
            tw-font-medium 
            tw-no-underline 
            tw-transition-colors 
            tw-duration-200
            hover:${hoverBgColor}
          `}
        >
          {getTranslation("Logout", "Logout", "general")}
        </a>
      </footer>
    </aside>
  );
}
