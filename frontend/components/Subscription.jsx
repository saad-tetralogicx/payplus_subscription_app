import React from "react";
import DropdownMenu from "./DropdownMenu";

const formatDate = (dateString) => {
  // Replace the space with 'T' for Safari compatibility
  const isoDateString = dateString.replace(" ", "T");

  const date = new Date(isoDateString);

  // Validate if the date is valid
  if (isNaN(date.getTime())) {
    throw new Error("Invalid date string");
  }

  // Using Intl.DateTimeFormat for formatting
  const formatter = new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "2-digit",
  });

  const [{ value: month }, , { value: day }, , { value: year }] = formatter.formatToParts(date);

  return `${month}, ${day} ${year}`;
};

export default function Subscription({
  activeSection,
  selectedSubTab,
  handleSubSelectChange,
  handleSubTabClick,
  activeSubscriptions,
  inActiveSubscriptions,
  handleSelectSubscription,
  handleModal,
  customerPortalData,
  getTranslation,
  portalTemplates,
}) {
  const templateSections = JSON.parse(portalTemplates?.find((template) => template?.template_name === "Subscription listing page")?.data || "[]");

  const renderSubscriptions = () => {
    const subscriptions = selectedSubTab === "Active" ? activeSubscriptions : inActiveSubscriptions;
    return subscriptions?.length ? (
      subscriptions.map((subscription, index) => {
        const productsData = JSON.parse(subscription?.data);
        const subscriptionContractData = JSON.parse(subscription?.subscription_contract?.data);
        const status = subscription?.subscription_contract?.contractStatus;
        return (
          <tr role="row" key={index} class="!tw-bg-white !tw-text-[14px] hover:!tw-bg-gray-50">
            <th
              scope="row"
              class="!tw-px-[16px] !tw-py-[16px] !tw-font-bold !tw-text-black !tw-whitespace-nowrap !tw-rounded-bl-[6px] !tw-align-middle"
            >
              <div
                data-order-id={subscription.id}
                onClick={() => handleSelectSubscription(subscription)}
                className="!tw-cursor-pointer hover:tw-underline"
              >
                {subscription?.shopify_contract_id?.split("/").pop()}
              </div>
            </th>
            <th
              scope="row"
              class="!tw-px-[16px] !tw-py-[16px] !tw-font-bold !tw-text-black !tw-whitespace-nowrap !tw-rounded-bl-[6px] !tw-align-middle"
            >
              <div className="!tw-max-w-[230px] !tw-whitespace-break-spaces">{productsData?.title}</div>
            </th>
            <td class="!tw-px-[16px] !tw-py-[16px] !tw-align-middle">{window.CUSTOMER_PORTAL_CONFIG.currency.symbol ? window.CUSTOMER_PORTAL_CONFIG.currency.symbol : "$"}{Number(productsData?.currentPrice?.amount).toFixed(2)}</td>
            {/* <td class="!tw-px-[16px] !tw-py-[16px] !tw-align-middle">{productsData?.quantity}</td> */}
            <td class="!tw-px-[16px] !tw-py-[16px] !tw-align-middle">
              <div className="!tw-max-w-[120px] !tw-whitespace-break-spaces">
                {subscription?.subscription_contract?.nextBillingDate ? formatDate(subscription?.subscription_contract?.nextBillingDate) : "-"}
              </div>
            </td>
            <td class="!tw-px-[16px] !tw-py-[16px] !tw-align-middle">
              <div className="!tw-max-w-[100px] !tw-whitespace-break-spaces">
                Ships {subscriptionContractData?.deliveryPolicy?.intervalCount}{" "}
                {`${subscriptionContractData?.deliveryPolicy?.interval.toLowerCase()}${
                  Number(subscriptionContractData?.deliveryPolicy?.intervalCount) > 1 ? "s" : ""
                }`}
                , Charges {subscriptionContractData?.billingPolicy?.intervalCount}{" "}
                {`${subscriptionContractData?.billingPolicy?.interval.toLowerCase()}${
                  Number(subscriptionContractData?.billingPolicy?.intervalCount) > 1 ? "s" : ""
                }`}
              </div>
            </td>
            <td class="!tw-px-[16px] !tw-py-[16px] !tw-align-middle">
              <span
                className="!tw-inline-flex !tw-items-center !tw-rounded-[6px] !tw-px-[8px] !tw-py-[4px] !tw-text-[12px] !tw-font-medium !tw-leading-[16px]"
                style={{
                  backgroundColor:
                    status === "ACTIVE"
                      ? `#${customerPortalData?.customizedata?.subscriptionLabelActive}`
                      : status === "PAUSED"
                      ? `#${customerPortalData?.customizedata?.subscriptionLabelPaused}`
                      : status === "CANCELLED"
                      ? `#${customerPortalData?.customizedata?.subscriptionLabelCancelled}`
                      : `#${customerPortalData?.customizedata?.subscriptionLabelExpired}`,
                  color:
                    status === "ACTIVE"
                      ? `#${customerPortalData?.customizedata?.subscriptionLabelActiveText}`
                      : status === "PAUSED"
                      ? `#${customerPortalData?.customizedata?.subscriptionLabelPausedText}`
                      : status === "CANCELLED"
                      ? `#${customerPortalData?.customizedata?.subscriptionLabelCancelledText}`
                      : `#${customerPortalData?.customizedata?.subscriptionLabelExpiredText}`,
                }}
              >
                {/* {status === "ACTIVE" ? "Active" : status === "PAUSED" ? "Paused" : status === "CANCELLED" ? "Cancelled" : status} */}
                {status}
              </span>
            </td>
            <td class="!tw-px-[16px] !tw-py-[16px] !tw-rounded-br-[6px] !tw-align-middle">
              <DropdownMenu
                buttonLabel={getTranslation("Action", "Action", "subscriptions")}
                menuItems={[
                  {
                    label: getTranslation("Skip order", "Skip order", "subscriptions"),
                    onAction: () => handleModal("skipOrderModal", true, subscription),
                  },
                  {
                    label: getTranslation("Reschedule next order", "Reschedule next order", "subscriptions"),
                    onAction: () => handleModal("rescheduleNextOrderModal", true, subscription),
                  },
                  {
                    label: getTranslation("Order attributes", "Order attributes", "subscriptions"),
                    onAction: () => handleModal("orderAttributesModal", true, subscription),
                  },
                  {
                    label: getTranslation("Order note", "Order note", "subscriptions"),
                    onAction: () => handleModal("orderNoteModal", true, subscription),
                  },
                  {
                    label: getTranslation("Edit line item properties", "Edit line item properties", "subscriptions"),
                    onAction: () => handleModal("editLineItemPropertiesModal", true, subscription),
                  },
                  {
                    label: getTranslation("Edit subscription product", "Edit subscription product", "subscriptions"),
                    onAction: () => handleModal("editSubscriptionProductModal", true, subscription),
                  },
                  {
                    label: getTranslation("Remove subscription product", "Remove subscription product", "subscriptions"),
                    onAction: () => handleModal("removeSubscriptionProductModal", true, subscription),
                  },
                  {
                    label: getTranslation("Swap product", "Swap product", "subscriptions"),
                    onAction: () => handleModal("swapModal", true, subscription),
                  },
                  ...(status === "ACTIVE"
                    ? [
                        {
                          label: getTranslation("Pause subscription", "Pause subscription", "subscriptions"),
                          onAction: () => handleModal("pauseSubscriptionModal", true, subscription),
                        },
                        {
                          label: getTranslation("Cancel subscription", "Cancel subscription", "subscriptions"),
                          onAction: () => handleModal("cancelSubscriptionModal", true, subscription),
                        },
                      ]
                    : status === "PAUSED"
                    ? [
                        {
                          label: getTranslation("Active subscription", "Active subscription", "subscriptions"),
                          onAction: () => handleModal("activeSubscriptionModal", true, subscription),
                        },
                        {
                          label: getTranslation("Cancel subscription", "Cancel subscription", "subscriptions"),
                          onAction: () => handleModal("cancelSubscriptionModal", true, subscription),
                        },
                      ]
                    : status === "CANCELLED"
                    ? [
                        {
                          label: getTranslation("Active subscription", "Active subscription", "subscriptions"),
                          onAction: () => handleModal("activeSubscriptionModal", true, subscription),
                        },
                        {
                          label: getTranslation("Pause subscription", "Pause subscription", "subscriptions"),
                          onAction: () => handleModal("pauseSubscriptionModal", true, subscription),
                        },
                      ]
                    : []),
                ].filter((item) => customerPortalData?.selectedActions.includes(item.label))}
                id={subscription.id}
              />
            </td>
          </tr>
        );
      })
    ) : (
      <tr>
        <td colSpan="7" className="!tw-px-[16px] !tw-py-[16px] !tw-text-center">
          {getTranslation("No subscriptions available", "No subscriptions available", "subscriptions")}
        </td>
      </tr>
    );
  };

  return (
    <section id="subscription-section" data-section="content" className={`section ${activeSection === "subscription" ? "" : "tw-hidden"}`}>
      <div class="tw-flex tw-flex-col !tw-gap-[20px]">
        {templateSections?.map((section, index) => (
          <React.Fragment key={index}>
            {section?.section_type === "title" && section?.is_hide_section === 0 ? (
              <header class="!tw-bg-white !tw-flex !tw-justify-between !tw-items-center">
                <h1 class="tw-text-[28px] tw-font-semibold !tw-m-0">{getTranslation("Subscriptions", "Subscriptions", "general")}</h1>
              </header>
            ) : section?.section_type === "tabs" && section?.is_hide_section === 0 ? (
              <div>
                <div class="sm:tw-hidden">
                  <label htmlFor="tabs" for="tabs" class="tw-sr-only">
                    {getTranslation("Select a tab", "Select a tab", "subscriptions")}
                  </label>
                  <select
                    id="tabs"
                    name="tabs"
                    class="tw-block tw-w-full tw-rounded-md tw-border-gray-300 tw-py-2 tw-pl-3 tw-pr-10 tw-text-base tw-focus:border-indigo-500 tw-focus:outline-none tw-focus:ring-indigo-500 sm:tw-text-[14px]"
                    value={selectedSubTab}
                    onChange={handleSubSelectChange}
                  >
                    <option>{getTranslation("Active", "Active", "subscriptions")}</option>
                    <option>{getTranslation("Inactive", "Inactive", "subscriptions")}</option>
                  </select>
                </div>
                {/* Desktop View */}
                <div class="tw-hidden sm:tw-block">
                  <div
                    class="tw-border-b"
                    style={{
                      borderColor: `#${customerPortalData?.customizedata?.borderColor || "d1d5db"}`,
                    }}
                  >
                    <nav class="tw--mb-px tw-flex tw-space-x-8" aria-label="Tabs">
                      {["Active", "Inactive"].map((tab) => (
                        <span
                          key={tab}
                          onClick={() => handleSubTabClick(tab)}
                          className={`tw-whitespace-nowrap tw-border-b-2 tw-px-[4px] tw-pt-0 tw-py-[16px] tw-text-[14px] tw-font-medium tw-cursor-pointer ${
                            selectedSubTab === tab
                              ? "tw-border-black tw-text-black"
                              : "tw-border-transparent tw-text-gray-500 hover:tw-border-gray-300 hover:tw-text-gray-700"
                          }`}
                          aria-current={selectedSubTab === tab ? "page" : undefined}
                        >
                          {getTranslation(tab, tab, "subscriptions")}
                        </span>
                      ))}
                    </nav>
                  </div>
                </div>
              </div>
            ) : section?.section_type === "table" && section?.is_hide_section === 0 ? (
              <div
                class="!tw-rounded-[6px] !tw-border !tw-border-solid"
                style={{
                  borderColor: `#${customerPortalData?.customizedata?.borderColor || "d1d5db"}`,
                }}
              >
                <div class="!tw-relative">
                  <table class="!tw-w-full !tw-text-[14px] !tw-text-left rtl:!tw-text-right !tw-text-gray-500 !tw-divide-y !tw-divide-gray-300">
                    <thead
                      role="rowgroup"
                      class="!tw-text-[12px] !tw-text-gray-700 !tw-uppercase !tw-bg-gray-50 !tw-rounded-t-[6px] !tw-border-b"
                      style={{
                        borderColor: `#${customerPortalData?.customizedata?.borderColor || "d1d5db"}`,
                      }}
                    >
                      <tr role="row">
                        <th scope="col" class="!tw-px-[16px] !tw-py-[12px] !tw-font-bold !tw-leading-[16px] !tw-rounded-tl-[6px]">
                          {getTranslation("Subscription ID", "Subscription ID", "subscriptions")}
                        </th>
                        <th scope="col" class="!tw-px-[16px] !tw-py-[12px] !tw-font-bold !tw-leading-[16px]">
                          {getTranslation("Product/Variant", "Product/Variant", "subscriptions")}
                        </th>
                        <th scope="col" class="!tw-px-[16px] !tw-py-[12px] !tw-font-bold !tw-leading-[16px]">
                          {getTranslation("Price", "Price", "subscriptions")}
                        </th>
                        {/* <th scope="col" class="!tw-px-[16px] !tw-py-[12px] !tw-font-bold !tw-leading-[16px]">
                    {getTranslation("Quantity", "Quantity", "subscriptions")}
                  </th> */}
                        <th scope="col" class="!tw-px-[16px] !tw-py-[12px] !tw-font-bold !tw-leading-[16px]">
                          {getTranslation("Next billing date", "Next billing date", "subscriptions")}
                        </th>
                        <th scope="col" class="!tw-px-[16px] !tw-py-[12px] !tw-font-bold !tw-leading-[16px]">
                          {getTranslation("Frequency", "Frequency", "subscriptions")}
                        </th>
                        <th scope="col" class="!tw-px-[16px] !tw-py-[12px] !tw-font-bold !tw-leading-[16px]">
                          {getTranslation("Status", "Status", "subscriptions")}
                        </th>
                        <th
                          id="ColumnAction"
                          scope="col"
                          role="columnheader"
                          class="!tw-px-[16px] !tw-py-[12px] !tw-font-bold !tw-leading-[16px] !tw-rounded-tr-[6px]"
                        >
                          {getTranslation("Action", "Action", "subscriptions")}
                        </th>
                      </tr>
                    </thead>
                    <tbody role="rowgroup" class="!tw-divide-y !tw-divide-gray-300">
                      {renderSubscriptions()}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : section?.section_type === "rich-text" && section?.is_hide_section === 0 ? (
              <div class="ql-snow">
                <div className="ql-editor" dangerouslySetInnerHTML={{ __html: section.text || "<p>No content yet</p>" }} />
              </div>
            ) : (
              ""
            )}
          </React.Fragment>
        ))}
      </div>
    </section>
  );
}
