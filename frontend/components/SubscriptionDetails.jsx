import React, { useState } from "react";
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

export default function SubscriptionDetails({
  currencySymbol,
  subscriptionDetails,
  productsData,
  subscriptionContractData,
  handleModal,
  customerPortalData,
  getTranslation,
  validProfileData,
  validUpsellProducts,
  getUpsellProductDetails,
  generalUpsellProfileData,
  customerPermissions,
  portalTemplates,
  handleBackToSubscription,
}) {
  const templateSections = JSON.parse(portalTemplates?.find((template) => template?.template_name === "Subscription details page")?.data || "[]");

  const status = subscriptionDetails.subscription_contract?.contractStatus;
  const [showAllProducts, setShowAllProducts] = useState(false);

  const excludedVariantIds = new Set(
    generalUpsellProfileData?.excludedProducts?.flatMap((product) => product?.product_variants?.map((variant) => variant?.shopify_variant_id)) || [],
  );

  const filteredProducts = generalUpsellProfileData?.recommendedProducts
    ?.map((product) => ({
      ...product,
      product_variants: product?.product_variants?.filter((variant) => !excludedVariantIds?.has(variant?.shopify_variant_id)),
    }))
    .filter((product) => product?.product_variants?.length > 0);

  const displayedProducts =
    validProfileData && validProfileData?.upsellItemsToShow?.includes("continue_showing_above_recommended_items_only") && showAllProducts
      ? validUpsellProducts
      : validProfileData && validProfileData?.upsellItemsToShow?.includes("show_all_upsell_items_added_in_general_profile") && showAllProducts
      ? Array.from(new Set([...validUpsellProducts, ...filteredProducts]?.map((p) => p.shopify_product_id)))?.map((id) =>
          [...validUpsellProducts, ...filteredProducts].find((p) => p.shopify_product_id === id),
        )
      : !validProfileData && validUpsellProducts.length > 6 && showAllProducts
      ? validUpsellProducts
      : validUpsellProducts?.slice(0, 4);

  return (
    <div id={`subscription-details-${subscriptionDetails.id}`} className="subscription-details-section !tw-flex !tw-flex-col !tw-gap-[12px]">
      {templateSections?.map((section, index) => (
        <React.Fragment key={index}>
          {section?.section_type === "back-button" && section?.is_hide_section === 0 ? (
            <button
              onClick={handleBackToSubscription}
              id="back-button"
              className="!tw-min-h-fit tw-flex !tw-m-0 !tw-mb-4 !tw-p-0 !tw-items-center !tw-gap-2 !tw-text-gray-600 hover:!tw-text-gray-800"
            >
              <svg className="!tw-w-5 !tw-h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              {getTranslation("Back", "Back", "general")}
            </button>
          ) : section?.section_type === "subscription-overview" && section?.is_hide_section === 0 ? (
            <header className="!tw-bg-white !tw-flex !tw-flex-col">
              <div className="!tw-flex !tw-justify-left !tw-items-center !tw-gap-[12px]">
                <h1 className="tw-text-[28px] tw-font-semibold !tw-m-0">{`#${subscriptionDetails?.shopify_contract_id?.split("/").pop()}`}</h1>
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
                  {subscriptionDetails.subscription_contract?.contractStatus}
                  {/* {subscriptionDetails.subscription_contract?.contractStatus === "ACTIVE"
              ? "Active"
              : subscriptionDetails.subscription_contract?.contractStatus === "PAUSED"
              ? "Paused"
              : "Cancelled"} */}
                </span>
              </div>
              <p className="!tw-text-[14px] !tw-font-medium !tw-m-0">
                {getTranslation("Next billing:", "Next billing:", "subscriptions")}:{" "}
                {subscriptionDetails?.subscription_contract?.nextBillingDate
                  ? formatDate(subscriptionDetails?.subscription_contract?.nextBillingDate)
                  : ""}
              </p>
            </header>
          ) : section?.section_type === "table" && section?.is_hide_section === 0 ? (
            <div
              className="!tw-rounded-[6px] !tw-border !tw-border-solid"
              style={{
                borderColor: `#${customerPortalData?.customizedata?.borderColor || "d1d5db"}`,
              }}
            >
              <div className="!tw-relative">
                <table className="!tw-w-full !tw-text-[14px] !tw-text-left rtl:!tw-text-right !tw-text-gray-500 !tw-divide-y !tw-divide-gray-300">
                  <thead
                    role="rowgroup"
                    className="!tw-text-[12px] !tw-text-gray-700 !tw-uppercase !tw-bg-gray-50 !tw-rounded-t-[6px] !tw-border-b"
                    style={{
                      borderColor: `#${customerPortalData?.customizedata?.borderColor || "d1d5db"}`,
                    }}
                  >
                    <tr role="row">
                      <th scope="col" className="!tw-px-[16px] !tw-py-[12px] !tw-font-bold !tw-leading-[16px] !tw-rounded-tl-[6px]">
                        {getTranslation("Product/Variant", "Product/Variant", "subscriptions")}
                      </th>
                      <th scope="col" className="!tw-px-[16px] !tw-py-[12px] !tw-font-bold !tw-leading-[16px]">
                        {getTranslation("Price", "Price", "subscriptions")}
                      </th>
                      <th scope="col" className="!tw-px-[16px] !tw-py-[12px] !tw-font-bold !tw-leading-[16px]">
                        {getTranslation("Quantity", "Quantity", "subscriptions")}
                      </th>
                      <th scope="col" className="!tw-px-[16px] !tw-py-[12px] !tw-font-bold !tw-leading-[16px]">
                        {getTranslation("Next billing date", "Next billing date", "subscriptions")}
                      </th>
                      <th scope="col" className="!tw-px-[16px] !tw-py-[12px] !tw-font-bold !tw-leading-[16px]">
                        {getTranslation("Frequency", "Frequency", "subscriptions")}
                      </th>
                      <th
                        id="ColumnAction"
                        scope="col"
                        role="columnheader"
                        className="!tw-px-[16px] !tw-py-[12px] !tw-font-bold !tw-leading-[16px] !tw-rounded-tr-[6px]"
                      >
                        {getTranslation("Action", "Action", "subscriptions")}
                      </th>
                    </tr>
                  </thead>
                  <tbody role="rowgroup" className="!tw-divide-y !tw-divide-gray-300">
                    <tr role="row" className="!tw-bg-white !tw-text-[14px] hover:!tw-bg-gray-50">
                      <th
                        scope="row"
                        className="!tw-px-[16px] !tw-py-[16px] !tw-font-bold !tw-text-black !tw-whitespace-nowrap !tw-rounded-bl-[6px] !tw-align-middle"
                      >
                        <div data-order-id={subscriptionDetails.id} className="!tw-max-w-[250px] !tw-whitespace-break-spaces tw-cursor-pointer">
                          {productsData?.title}
                        </div>
                      </th>
                      <td className="!tw-px-[16px] !tw-py-[16px] !tw-align-middle">
                        {currencySymbol}
                        {Number(productsData?.currentPrice?.amount).toFixed(2)}
                      </td>
                      <td className="!tw-px-[16px] !tw-py-[16px] !tw-align-middle">{productsData?.quantity}</td>
                      <td class="!tw-px-[16px] !tw-py-[16px] !tw-align-middle">
                        <div className="!tw-max-w-[160px] !tw-whitespace-break-spaces">
                          {subscriptionDetails?.subscription_contract?.nextBillingDate
                            ? formatDate(subscriptionDetails?.subscription_contract?.nextBillingDate)
                            : "-"}
                        </div>
                      </td>

                      <td className="!tw-px-[16px] !tw-py-[16px] !tw-align-middle">
                        <div className="!tw-max-w-[70px] !tw-whitespace-break-spaces">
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
                      <td className="!tw-px-[16px] !tw-py-[16px] !tw-rounded-br-[6px] !tw-align-middle">
                        <DropdownMenu
                          buttonLabel={getTranslation("Action", "Action", "subscriptions")}
                          menuItems={[
                            {
                              label: getTranslation("Skip order", "Skip order", "subscriptions"),
                              onAction: () => handleModal("skipOrderModal", true, subscriptionDetails),
                            },
                            {
                              label: getTranslation("Reschedule next order", "Reschedule next order", "subscriptions"),
                              onAction: () => handleModal("rescheduleNextOrderModal", true, subscriptionDetails),
                            },
                            {
                              label: getTranslation("Order attributes", "Order attributes", "subscriptions"),
                              onAction: () => handleModal("orderAttributesModal", true, subscriptionDetails),
                            },
                            { label: "Order note", onAction: () => handleModal("orderNoteModal", true, subscriptionDetails) },
                            {
                              label: getTranslation("Edit line item properties", "Edit line item properties", "subscriptions"),
                              onAction: () => handleModal("editLineItemPropertiesModal", true, subscriptionDetails),
                            },
                            {
                              label: getTranslation("Edit subscription product", "Edit subscription product", "subscriptions"),
                              onAction: () => handleModal("editSubscriptionProductModal", true, subscriptionDetails),
                            },
                            {
                              label: getTranslation("Remove subscription product", "Remove subscription product", "subscriptions"),
                              onAction: () => handleModal("removeSubscriptionProductModal", true, subscriptionDetails),
                            },

                            {
                              label: getTranslation("Swap product", "Swap product", "subscriptions"),
                              onAction: () => handleModal("swapModal", true, subscriptionDetails),
                            },
                            ...(subscriptionDetails.subscription_contract?.contractStatus === "ACTIVE"
                              ? [
                                  {
                                    label: getTranslation("Pause subscription", "Pause subscription", "subscriptions"),
                                    onAction: () => handleModal("pauseSubscriptionModal", true, subscriptionDetails),
                                  },
                                  {
                                    label: getTranslation("Cancel subscription", "Cancel subscription", "subscriptions"),
                                    onAction: () => handleModal("cancelSubscriptionModal", true, subscriptionDetails),
                                  },
                                ]
                              : subscriptionDetails.subscription_contract?.contractStatus === "PAUSED"
                              ? [
                                  {
                                    label: getTranslation("Active subscription", "Active subscription", "subscriptions"),
                                    onAction: () => handleModal("activeSubscriptionModal", true, subscriptionDetails),
                                  },
                                  {
                                    label: getTranslation("Cancel subscription", "Cancel subscription", "subscriptions"),
                                    onAction: () => handleModal("cancelSubscriptionModal", true, subscriptionDetails),
                                  },
                                ]
                              : subscriptionDetails.subscription_contract?.contractStatus === "CANCELLED"
                              ? [
                                  {
                                    label: getTranslation("Active subscription", "Active subscription", "subscriptions"),
                                    onAction: () => handleModal("activeSubscriptionModal", true, subscriptionDetails),
                                  },
                                  {
                                    label: getTranslation("Pause subscription", "Pause subscription", "subscriptions"),
                                    onAction: () => handleModal("pauseSubscriptionModal", true, subscriptionDetails),
                                  },
                                ]
                              : []),
                          ].filter((item) => customerPortalData?.selectedActions.includes(item.label))}
                          id={subscriptionDetails.id}
                        />
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          ) : section?.section_type === "shipping-and-payment" && section?.is_hide_section === 0 ? (
            <div className="!tw-grid !tw-grid-cols-2 !tw-gap-[12px]">
              <div
                className="tw-p-6 !tw-rounded-[6px] !tw-border !tw-border-solid !tw-w-full"
                style={{
                  borderColor: `#${customerPortalData?.customizedata?.borderColor || "d1d5db"}`,
                }}
              >
                <div className="!tw-flex tw-flex-col tw-h-full !tw-gap-[8px]">
                  <h3 className="!tw-text-[14px] !tw-font-bold">{getTranslation("Shipping Details", "Shipping Details", "subscriptions")}</h3>

                  <span className="!tw-text-[14px]">
                    {subscriptionContractData?.deliveryMethod?.address.first_name || ""}
                    {subscriptionContractData?.deliveryMethod?.address.last_name || ""}
                    {(subscriptionContractData?.deliveryMethod?.address.first_name ||
                      subscriptionContractData?.deliveryMethod?.address.last_name) && <br />}
                    {subscriptionContractData?.deliveryMethod?.address.address1 || ""}
                    <br />
                    {subscriptionContractData?.deliveryMethod?.address.address2 && (
                      <>
                        {subscriptionContractData?.deliveryMethod?.address.address2 || ""}
                        <br />
                      </>
                    )}
                    {subscriptionContractData?.deliveryMethod?.address.city || ""},{" "}
                    {subscriptionContractData?.deliveryMethod?.address.province_code || ""},{" "}
                    {subscriptionContractData?.deliveryMethod?.address.zip || ""}
                    <br />
                    {subscriptionContractData?.deliveryMethod?.address.country || ""}
                  </span>

                  <div className="tw-flex tw-items-end tw-flex-1 tw-gap-[12px]">
                    {customerPortalData?.selectedActions.includes("Move address") ? (
                      <button
                        type="button"
                        className="tw-mt-[12px] tw-inline-flex tw-w-full tw-justify-center tw-rounded-[6px] tw-bg-white tw-px-[12px] tw-py-[8px] tw-text-[14px] tw-font-semibold tw-text-gray-900 tw-shadow-sm tw-ring-1 tw-ring-inset tw-ring-gray-300 hover:tw-bg-gray-50 sm:tw-mt-0 sm:tw-w-auto"
                        onClick={() => handleModal("moveAddressModal", true, subscriptionDetails)}
                      >
                        {getTranslation("Move address", "Move address", "subscriptions")}
                      </button>
                    ) : (
                      ""
                    )}
                    {customerPortalData?.selectedActions.includes("Update delivery address") ? (
                      <button
                        type="button"
                        className="tw-mt-[12px] tw-inline-flex tw-w-full tw-justify-center tw-rounded-[6px] tw-bg-white tw-px-[12px] tw-py-[8px] tw-text-[14px] tw-font-semibold tw-text-gray-900 tw-shadow-sm tw-ring-1 tw-ring-inset tw-ring-gray-300 hover:tw-bg-gray-50 sm:tw-mt-0 sm:tw-w-auto"
                        onClick={() => handleModal("editAddressModal", true, subscriptionDetails)}
                      >
                        {getTranslation("Edit address", "Edit address", "subscriptions")}
                      </button>
                    ) : (
                      ""
                    )}
                  </div>
                </div>
              </div>
              <div
                className="tw-p-6 !tw-rounded-[6px] !tw-border !tw-border-solid !tw-w-full"
                style={{
                  borderColor: `#${customerPortalData?.customizedata?.borderColor || "d1d5db"}`,
                }}
              >
                <div className="!tw-flex tw-flex-col tw-h-full !tw-gap-[8px]">
                  <h3 className="!tw-text-[14px] !tw-font-bold">{getTranslation("Payment Method", "Payment Method", "subscriptions")}</h3>
                  <span className="!tw-text-[14px]">
                    Payment method: {subscriptionContractData?.customerPaymentMethod?.instrument?.name || ""}
                    <br />
                    Card number: {subscriptionContractData?.customerPaymentMethod?.instrument?.maskedNumber || ""}
                    <br />
                    Expiry date: {subscriptionContractData?.customerPaymentMethod?.instrument?.expiryMonth || ""}/
                    {subscriptionContractData?.customerPaymentMethod?.instrument?.expiryYear || ""}
                  </span>
                  <div className="tw-flex tw-items-end tw-flex-1 tw-gap-[12px]">
                    <button
                      type="button"
                      className="tw-mt-[12px] tw-inline-flex tw-w-full tw-justify-center tw-rounded-[6px] tw-bg-white tw-px-[12px] tw-py-[8px] tw-text-[14px] tw-font-semibold tw-text-gray-900 tw-shadow-sm tw-ring-1 tw-ring-inset tw-ring-gray-300 hover:tw-bg-gray-50 sm:tw-mt-0 sm:tw-w-auto"
                      onClick={() => handleModal("updatePaymentModal", true, subscriptionDetails)}
                    >
                      {getTranslation("Update payment method", "Update payment method", "subscriptions")}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : section?.section_type === "upsell" && section?.is_hide_section === 0 ? (
            <>
              {customerPermissions?.length > 0 && validUpsellProducts?.length > 0 && (
                <div
                  className="tw-bg-transparent !tw-border !tw-border-solid tw-p-[24px] tw-rounded-[6px]"
                  style={{
                    borderColor: `#${customerPortalData?.customizedata?.borderColor || "d1d5db"}`,
                  }}
                >
                  {validProfileData?.upsellHeaderText && (
                    <h2
                      className="tw-text-gray-800 tw-text-[14px] tw-mb-[16px]"
                      dangerouslySetInnerHTML={{ __html: validProfileData?.upsellHeaderText }}
                    />
                  )}
                  <div class="tw-grid tw-grid-cols-1 sm:tw-grid-cols-2 md:tw-grid-cols-3 lg:tw-grid-cols-4 tw-gap-[16px]">
                    {displayedProducts?.map((product) => (
                      <ProductCard
                        key={product.shopify_product_id}
                        name={product.product_title}
                        price={product.product_price}
                        originalPrice={product?.originalPrice || null}
                        image={product.product_image}
                        onAdd={() => {
                          handleModal("addUpsellProductModal", true, subscriptionDetails);
                          getUpsellProductDetails(product);
                        }}
                        customerPortalData={customerPortalData}
                      />
                    ))}
                  </div>

                  {validUpsellProducts?.length > 6 && (
                    <button
                      className="tw-text-gray-800 tw-underline tw-text-[14px] tw-block tw-mt-[16px]"
                      onClick={() => setShowAllProducts((prevState) => !prevState)}
                    >
                      {showAllProducts ? "Show less products" : "See more products"}
                    </button>
                  )}
                </div>
              )}
            </>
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
  );
}

const ProductCard = ({ image, name, price, originalPrice, onAdd, customerPortalData }) => {
  return (
    <div
      className="tw-w-full tw-bg-white !tw-border !tw-border-solid tw-rounded-[12px] tw-p-[10px] tw-flex tw-flex-col tw-gap-[13px]"
      style={{
        borderColor: `#${customerPortalData?.customizedata?.borderColor || "d1d5db"}`,
      }}
    >
      <div className="tw-relative">
        <img src={image} alt={name} className="tw-w-full tw-min-w-[90px] tw-h-[120px] tw-object-contain tw-rounded-[8px]" />
      </div>
      <div className="tw-flex tw-flex-col tw-gap-[8px] tw-flex-grow tw-justify-between tw-items-center">
        <div className="tw-flex tw-flex-col tw-flex-grow tw-gap-[4px]">
          <h3 className="tw-flex-grow tw-text-gray-800 tw-font-medium tw-line-clamp-3">{name}</h3>
          <div className="tw-flex tw-gap-[8px] tw-items-center">
            <span className="tw-text-gray-900">{window.CUSTOMER_PORTAL_CONFIG.currency.symbol ? window.CUSTOMER_PORTAL_CONFIG.currency.symbol : "$"}{Number(price)?.toFixed(2)}</span>
            {originalPrice && <span className="tw-text-gray-400 tw-line-through">{window.CUSTOMER_PORTAL_CONFIG.currency.symbol ? window.CUSTOMER_PORTAL_CONFIG.currency.symbol : "$"}{originalPrice.toFixed(2)}</span>}
          </div>
        </div>
        <button
          onClick={onAdd}
          className="tw-w-full tw-text-[16px] tw-p-[4px] tw-text-[#ffffff] tw-flex tw-items-center tw-justify-center tw-bg-black tw-rounded-[8px]"
        >
          Add
        </button>
      </div>
    </div>
  );
};

{
  /* <div className="tw-flex tw-gap-[16px] tw-overflow-x-auto tw-pb-[16px] no-scrollbar">
      {validUpsellProducts?.map((product) => (
        <ProductCard
          key={product.shopify_product_id}
          name={product.product_title}
          price={product.product_price}
          originalPrice={product?.originalPrice || null}
          image={product.product_image}
          onAdd={() => {
            handleModal("addUpsellProductModal", true, subscriptionDetails);
            getUpsellProductDetails(product);
          }}
        />
      ))}
    </div> */
}
