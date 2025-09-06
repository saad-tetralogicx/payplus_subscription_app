import React from "react";

const formatOrderName = (name) => {
  if (name && name.startsWith("Order ")) {
    return name.replace("Order ", ""); // Remove "Order " from the name
  }
  return name; // Return as is if no match
};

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

export default function OrderDetails({ currencySymbol, orderDetails, customerPortalData, getTranslation, portalTemplates, handleBackToTable }) {
  const templateSections = JSON.parse(portalTemplates?.find((template) => template?.template_name === "Order details page")?.data || "[]");

  return (
    <>
      <div id={`order-details-${orderDetails.id}`} className="order-details-section !tw-flex !tw-flex-col !tw-gap-[12px]">
        {templateSections?.map((section, index) => (
          <React.Fragment key={index}>
            {section?.section_type === "back-button" && section?.is_hide_section === 0 ? (
              <button
                onClick={handleBackToTable}
                id="back-button"
                className="!tw-min-h-fit tw-flex !tw-m-0 !tw-p-0 !tw-items-center !tw-gap-2 !tw-text-gray-600 hover:!tw-text-gray-800"
              >
                <svg className="!tw-w-5 !tw-h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
                {getTranslation("Back", "Back", "general")}
              </button>
            ) : section?.section_type === "order-overview" && section?.is_hide_section === 0 ? (
              <header className="!tw-bg-white !tw-flex !tw-flex-col">
                <div className="!tw-flex !tw-justify-left !tw-items-center !tw-gap-[12px]">
                  <h1 className="tw-text-[28px] tw-font-semibold !tw-m-0">{formatOrderName(orderDetails.name)}</h1>
                  {orderDetails.financial_status ? (
                    <span
                      className="!tw-inline-flex !tw-items-center !tw-rounded-[6px] !tw-px-[8px] !tw-py-[4px] !tw-text-[12px] !tw-font-medium !tw-leading-[16px]"
                      style={{
                        backgroundColor:
                          orderDetails.financial_status === "paid"
                            ? `#${customerPortalData?.customizedata?.orderLabelPaid}`
                            : `#${customerPortalData?.customizedata?.orderLabelProcessing}`,
                        color:
                          orderDetails.financial_status === "paid"
                            ? `#${customerPortalData?.customizedata?.orderLabelPaidText}`
                            : `#${customerPortalData?.customizedata?.orderLabelProcessingText}`,
                      }}
                    >
                      {orderDetails.financial_status?.toUpperCase()}
                    </span>
                  ) : (
                    ""
                  )}
                  {orderDetails.fulfillment_status ? (
                    <span
                      className="!tw-inline-flex !tw-items-center !tw-rounded-[6px] !tw-px-[8px] !tw-py-[4px] !tw-text-[12px] !tw-font-medium !tw-leading-[16px]"
                      style={{
                        backgroundColor:
                          orderDetails.fulfillment_status === "Unfulfilled"
                            ? `#${customerPortalData?.customizedata?.orderLabelSkipped}`
                            : `#${customerPortalData?.customizedata?.orderLabelProcessing}`,
                        color:
                          orderDetails.fulfillment_status === "Unfulfilled"
                            ? `#${customerPortalData?.customizedata?.orderLabelSkippedText}`
                            : `#${customerPortalData?.customizedata?.orderLabelProcessingText}`,
                      }}
                    >
                      {orderDetails.fulfillment_status?.toUpperCase()}
                    </span>
                  ) : (
                    ""
                  )}
                </div>
                <p className="!tw-text-[14px] !tw-font-medium !tw-m-0">
                  {getTranslation("Placed on", "Placed on", "orders")} {orderDetails.created_at ? formatDate(orderDetails.created_at) : ""}
                </p>
              </header>
            ) : section?.section_type === "table" && section?.is_hide_section === 0 ? (
              <div className="tw-flex-1 !tw-flex tw-flex-col !tw-gap-[12px]">
                <div
                  className="!tw-rounded-[6px] !tw-border !tw-border-solid"
                  style={{
                    borderColor: `#${customerPortalData?.customizedata?.borderColor || "d1d5db"}`,
                  }}
                >
                  <table role="table" className="order-details !tw-w-full !tw-text-[14px] !tw-text-left rtl:!tw-text-right !tw-text-gray-500">
                    <thead
                      role="rowgroup"
                      className="!tw-text-[12px] !tw-text-gray-700 !tw-uppercase !tw-bg-gray-50 !tw-rounded-t-[6px] !tw-border-b"
                      style={{
                        borderColor: `#${customerPortalData?.customizedata?.borderColor || "d1d5db"}`,
                      }}
                    >
                      <tr role="row">
                        <th
                          id="ColumnProduct"
                          scope="col"
                          role="columnheader"
                          className="!tw-px-[24px] !tw-py-[12px] !tw-font-bold !tw-leading-[16px] !tw-rounded-tl-[6px]"
                        >
                          {getTranslation("Product", "Product", "orders")}
                        </th>
                        <th id="ColumnSku" scope="col" role="columnheader" className="!tw-px-[24px] !tw-py-[12px] !tw-font-bold !tw-leading-[16px]">
                          {getTranslation("SKU", "SKU", "orders")}
                        </th>
                        <th id="ColumnPrice" scope="col" role="columnheader" className="!tw-px-[24px] !tw-py-[12px] !tw-font-bold !tw-leading-[16px]">
                          {getTranslation("Price", "Price", "orders")}
                        </th>
                        <th
                          id="ColumnQuantity"
                          scope="col"
                          role="columnheader"
                          className="!tw-px-[24px] !tw-py-[12px] !tw-font-bold !tw-leading-[16px]"
                        >
                          {getTranslation("Quantity", "Quantity", "orders")}
                        </th>
                        <th
                          id="ColumnTotal"
                          scope="col"
                          role="columnheader"
                          className="!tw-px-[24px] !tw-py-[12px] !tw-font-bold !tw-leading-[16px] !tw-rounded-tr-[6px] !tw-text-end"
                        >
                          {getTranslation("Total", "Total", "orders")}
                        </th>
                        {/* <th
                    id="ColumnAction"
                    scope="col"
                    role="columnheader"
                    className="!tw-px-[24px] !tw-py-[12px] !tw-font-bold !tw-leading-[16px] !tw-rounded-tr-[6px]"
                  >
                    ACTION
                  </th> */}
                      </tr>
                    </thead>
                    <tbody role="rowgroup" className="!tw-divide-y !tw-divide-gray-300">
                      {orderDetails?.line_items &&
                        orderDetails?.line_items?.map((item, index) => (
                          <tr
                            role="row"
                            key={index}
                            className={`!tw-bg-white !tw-text-[14px] hover:!tw-bg-gray-50 ${
                              orderDetails?.line_items?.length < 2 ? "tw-border-b tw-border-solid tw-border-gray-300" : ""
                            }`}
                          >
                            <td
                              id={`Row${item.id}`}
                              headers="ColumnProduct"
                              role="rowheader"
                              scope="row"
                              data-label={getTranslation("Product", "Product", "orders")}
                              className="!tw-px-[24px] !tw-py-[16px] !tw-align-middle"
                            >
                              <div>
                                {item.url ? (
                                  <a className="!tw-p-0 !tw-text-[14px] !tw-leading-[20px]" href={item.url}>
                                    {item.title}
                                  </a>
                                ) : (
                                  <p className="!tw-p-0 !tw-text-[14px] !tw-m-0 !tw-leading-[20px]">{item.title}</p>
                                )}
                              </div>
                            </td>
                            <td
                              className="!tw-px-[24px] !tw-py-[16px] !tw-align-middle"
                              headers={`Row${item.id} ColumnSku`}
                              role="cell"
                              data-label="SKU"
                            >
                              {item.sku}
                            </td>
                            <td
                              className="!tw-px-[24px] !tw-py-[16px] !tw-align-middle"
                              headers={`Row${item.id} ColumnPrice`}
                              role="cell"
                              data-label={getTranslation("Price", "Price", "orders")}
                            >
                              {item?.totalDiscount > 0 && (
                                <span
                                  style={{
                                    textDecoration: "line-through",
                                    paddingRight: "8px",
                                    color: "#616161",
                                  }}
                                >
                                  {window.CUSTOMER_PORTAL_CONFIG.currency.symbol ? window.CUSTOMER_PORTAL_CONFIG.currency.symbol : "$"}
                                  {item?.originalUnitPrice?.toFixed(2)}
                                </span>
                              )}
                              {window.CUSTOMER_PORTAL_CONFIG.currency.symbol ? window.CUSTOMER_PORTAL_CONFIG.currency.symbol : "$"}
                              {item?.discountedUnitPrice?.toFixed(2)}
                            </td>
                            <td
                              className="!tw-px-[24px] !tw-py-[16px] !tw-align-middle"
                              headers={`Row${item.id} ColumnQuantity`}
                              role="cell"
                              data-label={getTranslation("Quantity", "Quantity", "orders")}
                            >
                              {item.quantity}
                            </td>
                            <td
                              className="!tw-px-[24px] !tw-py-[16px] !tw-align-middle !tw-text-end"
                              headers={`Row${item.id} ColumnTotal`}
                              role="cell"
                              data-label={getTranslation("Total", "Total", "orders")}
                            >
                              {window.CUSTOMER_PORTAL_CONFIG.currency.symbol ? window.CUSTOMER_PORTAL_CONFIG.currency.symbol : "$"}
                              {item?.discountedTotal?.toFixed(2)}
                            </td>
                          </tr>
                        ))}
                    </tbody>
                    <tfoot role="rowgroup" className="!tw-divide-y !tw-divide-gray-300">
                      <tr role="row" className="!tw-bg-white !tw-text-[14px]">
                        <td className="!tw-px-[24px] !tw-py-[12px] !tw-align-middle" id="RowSubtotal" role="rowheader" scope="row" colspan="4">
                          {getTranslation("Subtotal", "Subtotal", "orders")}
                        </td>
                        <td
                          className="!tw-px-[24px] !tw-py-[12px] !tw-align-middle !tw-text-end"
                          headers="RowSubtotal"
                          role="cell"
                          data-label="Subtotal"
                        >
                          {window.CUSTOMER_PORTAL_CONFIG.currency.symbol ? window.CUSTOMER_PORTAL_CONFIG.currency.symbol : "$"}
                          {orderDetails.subtotal_price}
                        </td>
                      </tr>
                      <tr role="row" className="!tw-bg-white !tw-text-[14px]">
                        <td
                          className="!tw-px-[24px] !tw-py-[12px] !tw-align-middle !tw-rounded-bl-[6px]"
                          id="RowTotal"
                          role="rowheader"
                          scope="row"
                          colspan="3"
                        >
                          {getTranslation("Total", "Total", "orders")}
                        </td>
                        <td
                          className="!tw-px-[24px] !tw-py-[12px] !tw-align-middle !tw-rounded-br-[6px] !tw-text-end"
                          headers="RowTotal"
                          role="cell"
                          colspan="2"
                          data-label="Total"
                        >
                          {window.CUSTOMER_PORTAL_CONFIG.currency.symbol ? window.CUSTOMER_PORTAL_CONFIG.currency.symbol : "$"}
                          {orderDetails.total_price}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>
            ) : section?.section_type === "billing-and-shipping-address" && section?.is_hide_section === 0 ? (
              <div className="!tw-flex !tw-gap-[12px]">
                <div
                  className="tw-p-6 !tw-rounded-[6px] !tw-border !tw-border-solid !tw-w-[50%]"
                  style={{
                    borderColor: `#${customerPortalData?.customizedata?.borderColor || "d1d5db"}`,
                  }}
                >
                  <div className="!tw-flex tw-flex-col !tw-gap-[8px]">
                    <h3 className="!tw-text-[13px] !tw-font-bold">{getTranslation("Billing address", "Billing address", "orders")}</h3>
                    <p className="!tw-text-[13px] !tw-m-0">
                      <strong>{getTranslation("Payment status", "Payment status", "orders")}: </strong>
                      {orderDetails.financial_status}
                    </p>
                    <span className="!tw-text-[13px]">
                      {JSON.parse(orderDetails.billing_address).first_name || ""}
                      {JSON.parse(orderDetails.billing_address).last_name || ""}
                      {(JSON.parse(orderDetails.billing_address).first_name || JSON.parse(orderDetails.billing_address).last_name) && <br />}
                      {JSON.parse(orderDetails.billing_address).address1 || ""}
                      <br />
                      {JSON.parse(orderDetails.billing_address).address2 && (
                        <>
                          {JSON.parse(orderDetails.billing_address).address2 || ""}
                          <br />
                        </>
                      )}
                      {JSON.parse(orderDetails.billing_address).city || ""}, {JSON.parse(orderDetails.billing_address).province_code || ""},{" "}
                      {JSON.parse(orderDetails.billing_address).zip || ""}
                      <br />
                      {JSON.parse(orderDetails.billing_address).country || ""}
                    </span>
                  </div>
                </div>
                <div
                  className="tw-p-6 !tw-rounded-[6px] !tw-border !tw-border-solid !tw-w-[50%]"
                  style={{
                    borderColor: `#${customerPortalData?.customizedata?.borderColor || "d1d5db"}`,
                  }}
                >
                  <div className="!tw-flex tw-flex-col !tw-gap-[8px]">
                    <h3 className="!tw-text-[13px] !tw-font-bold">{getTranslation("Shipping address", "Shipping address", "orders")}</h3>
                    <p className="!tw-text-[13px] !tw-m-0">
                      <strong>{getTranslation("Fulfillment status", "Fulfillment status", "orders")}: </strong>
                      {orderDetails.fulfillment_status}
                    </p>
                    <span className="!tw-text-[13px]">
                      {JSON.parse(orderDetails.shipping_address).first_name || ""}
                      {JSON.parse(orderDetails.shipping_address).last_name || ""}
                      {(JSON.parse(orderDetails.shipping_address).first_name || JSON.parse(orderDetails.shipping_address).last_name) && <br />}
                      {JSON.parse(orderDetails.shipping_address).address1 || ""}
                      <br />
                      {JSON.parse(orderDetails.shipping_address).address2 && (
                        <>
                          {JSON.parse(orderDetails.shipping_address).address2 || ""}
                          <br />
                        </>
                      )}
                      {JSON.parse(orderDetails.shipping_address).city || ""}, {JSON.parse(orderDetails.shipping_address).province_code || ""},{" "}
                      {JSON.parse(orderDetails.shipping_address).zip || ""}
                      <br />
                      {JSON.parse(orderDetails.shipping_address).country || ""}
                    </span>
                  </div>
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
    </>
  );
}
