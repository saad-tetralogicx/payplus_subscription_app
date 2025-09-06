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

export default function OrdersListing({
  hasNextPage,
  hasPreviousPage,
  selectedOrderTab,
  handleOrderSelectChange,
  handleOrderTabClick,
  handlePagination,
  handleSelectOrder,
  handleSelectUpcomingOrder,
  handleModalUpComingOrder,
  previousOrders,
  upcomingOrders,
  orders,
  currencySymbol,
  customerPortalData,
  getTranslation,
  portalTemplates,
}) {
  const templateSections = JSON.parse(portalTemplates?.find((template) => template?.template_name === "Orders listing page")?.data || "[]");
  // Column headers with translations
  const previousOrderColumns = [
    { id: "ColumnOrder", label: getTranslation("Order", "ORDER", "orders") },
    { id: "ColumnDate", label: getTranslation("Date", "DATE", "orders") },
    { id: "ColumnTotal", label: getTranslation("Total", "TOTAL", "orders") },
    { id: "ColumnPayment", label: getTranslation("Payment", "PAYMENT", "orders") },
    { id: "ColumnFulfillment", label: getTranslation("Fulfillment", "FULFILLMENT", "orders") },
    { id: "ColumnItem", label: getTranslation("Items", "ITEMS", "orders") },
  ];

  const upcomingOrderColumns = [
    { id: "ColumnOrder", label: getTranslation("Date", "DATE", "orders") },
    { id: "ColumnDate", label: getTranslation("Total", "TOTAL", "orders") },
    { id: "ColumnTotal", label: getTranslation("Status", "STATUS", "orders") },
    { id: "ColumnPayment", label: getTranslation("Action", "ACTION", "orders") },
  ];

  return (
    <div className="tw-flex tw-flex-col !tw-gap-[20px]">
      {templateSections?.map((section, index) => (
        <React.Fragment key={index}>
          {section?.section_type === "title" && section?.is_hide_section === 0 ? (
            <header className="!tw-bg-white !tw-flex !tw-justify-between">
              <h1 className="tw-text-[28px] tw-font-semibold !tw-m-0">{getTranslation("My Orders", "My Orders", "general")}</h1>
            </header>
          ) : section?.section_type === "tabs" && section?.is_hide_section === 0 ? (
            <>
              {(upcomingOrders.length > 0 || previousOrders.length > 0) && (
                <div>
                  <div className="sm:tw-hidden">
                    <label htmlFor="tabs" for="tabs" className="tw-sr-only">
                      {getTranslation("Select a tab", "Select a tab", "orders")}
                    </label>
                    <select
                      id="tabs"
                      name="tabs"
                      className="tw-block tw-w-full tw-rounded-md tw-border-gray-300 tw-py-2 tw-pl-3 tw-pr-10 tw-text-base tw-focus:border-indigo-500 tw-focus:outline-none tw-focus:ring-indigo-500 sm:tw-text-[14px]"
                      value={selectedOrderTab}
                      onChange={handleOrderSelectChange}
                    >
                      <option value="Previous Orders">{getTranslation("Previous Orders", "Previous Orders", "orders")}</option>
                      <option value="Upcoming Orders">{getTranslation("Upcoming Orders", "Upcoming Orders", "orders")}</option>
                    </select>
                  </div>
                  {/* Desktop View */}
                  <div className="tw-hidden sm:tw-block">
                    <div
                      className="tw-border-b"
                      style={{
                        borderColor: `#${customerPortalData?.customizedata?.borderColor || "d1d5db"}`,
                      }}
                    >
                      <nav className="tw--mb-px tw-flex tw-space-x-8" aria-label="Tabs">
                        {["Previous Orders", "Upcoming Orders"].map((tab) => (
                          <span
                            key={tab}
                            onClick={() => handleOrderTabClick(tab)}
                            className={`tw-whitespace-nowrap tw-border-b-2 tw-px-[4px] tw-pt-0 tw-py-[16px] tw-text-[14px] tw-font-medium tw-cursor-pointer ${
                              selectedOrderTab === tab
                                ? "tw-border-black tw-text-black"
                                : "tw-border-transparent tw-text-gray-500 hover:tw-border-gray-300 hover:tw-text-gray-700"
                            }`}
                            aria-current={selectedOrderTab === tab ? "page" : undefined}
                          >
                            {getTranslation(tab, tab, "orders")}
                          </span>
                        ))}
                      </nav>
                    </div>
                  </div>
                </div>
              )}
            </>
          ) : section?.section_type === "table" && section?.is_hide_section === 0 ? (
            <div
              className="!tw-rounded-[6px] !tw-border !tw-border-solid"
              style={{
                borderColor: `#${customerPortalData?.customizedata?.borderColor || "d1d5db"}`,
                color: `#${customerPortalData?.customizedata?.text} `,
              }}
            >
              <div className="!tw-relative">
                {selectedOrderTab === "Previous Orders" && previousOrders?.length > 0 ? (
                  <table role="table" className="!tw-w-full !tw-text-[14px] !tw-text-left rtl:!tw-text-right !tw-text-gray-500 ">
                    <thead
                      role="rowgroup"
                      className="!tw-text-[12px] !tw-text-gray-700 !tw-uppercase !tw-bg-gray-50 !tw-rounded-t-[6px] !tw-border-b"
                      style={{
                        borderColor: `#${customerPortalData?.customizedata?.borderColor || "d1d5db"}`,
                      }}
                    >
                      <tr role="row">
                        {previousOrderColumns.map((column) => (
                          <th
                            key={column.id}
                            id={column.id}
                            scope="col"
                            role="columnheader"
                            className="!tw-px-[24px] !tw-py-[12px] !tw-font-bold !tw-leading-[16px]"
                          >
                            {column.label}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody role="rowgroup" className="!tw-divide-y !tw-divide-gray-300">
                      {previousOrders?.length ? (
                        previousOrders.map((order, index) => {
                          return (
                            <tr role="row" key={index} className="!tw-bg-white !tw-text-[14px] hover:!tw-bg-gray-50">
                              <th
                                id="RowOrder"
                                role="cell"
                                headers="ColumnOrder"
                                data-label="Order number"
                                className="!tw-px-[24px] !tw-py-[16px] !tw-font-bold !tw-text-black !tw-whitespace-nowrap !tw-rounded-bl-[6px] !tw-align-middle"
                              >
                                <div
                                  data-order-id={order.id}
                                  onClick={() => handleSelectOrder(order)}
                                  className="tw-cursor-pointer hover:tw-underline"
                                >
                                  {order.name}
                                </div>
                              </th>
                              <td
                                headers="RowOrder ColumnDate"
                                role="cell"
                                data-label="Date"
                                className="!tw-px-[24px] !tw-py-[16px] !tw-align-middle"
                              >
                                {order.created_at ? formatDate(order.created_at) : "-"}
                              </td>
                              <td
                                headers="RowOrder ColumnTotal"
                                role="cell"
                                data-label="Total"
                                className="!tw-px-[24px] !tw-py-[16px] !tw-align-middle"
                              >
                                {currencySymbol}
                                {order.total_price}
                              </td>
                              <td
                                headers="RowOrder ColumnPayment"
                                role="cell"
                                data-label="Payment status"
                                className="!tw-px-[24px] !tw-py-[16px] !tw-align-middle"
                              >
                                <span
                                  className="!tw-inline-flex !tw-items-center tw-uppercase !tw-rounded-[6px] !tw-px-[8px] !tw-py-[4px] !tw-text-[12px] !tw-font-medium !tw-leading-[16px]"
                                  style={{
                                    backgroundColor:
                                      order.financial_status === "paid"
                                        ? `#${customerPortalData?.customizedata?.orderLabelPaid}`
                                        : `#${customerPortalData?.customizedata?.orderLabelProcessing}`,
                                    color:
                                      order.financial_status === "paid"
                                        ? `#${customerPortalData?.customizedata?.orderLabelPaidText}`
                                        : `#${customerPortalData?.customizedata?.orderLabelProcessingText}`,
                                  }}
                                >
                                  {order.financial_status.toUpperCase()}
                                </span>
                              </td>
                              <td
                                headers="RowOrder ColumnFulfillment"
                                role="cell"
                                data-label="Fulfillment status"
                                className="!tw-px-[24px] !tw-py-[16px] !tw-align-middle"
                              >
                                <span
                                  className="!tw-inline-flex !tw-items-center tw-uppercase !tw-rounded-[6px] !tw-px-[8px] !tw-py-[4px] !tw-text-[12px] !tw-font-medium !tw-leading-[16px]"
                                  style={{
                                    backgroundColor:
                                      order.fulfillment_status === "Unfulfilled"
                                        ? `#${customerPortalData?.customizedata?.orderLabelSkipped}`
                                        : `#${customerPortalData?.customizedata?.orderLabelProcessing}`,
                                    color:
                                      order.fulfillment_status === "Unfulfilled"
                                        ? `#${customerPortalData?.customizedata?.orderLabelSkippedText}`
                                        : `#${customerPortalData?.customizedata?.orderLabelProcessingText}`,
                                  }}
                                >
                                  {order.fulfillment_status ? order.fulfillment_status.toUpperCase() : "UNFULFILLED"}
                                </span>
                              </td>
                              <td
                                headers="RowOrder ColumnItem"
                                role="cell"
                                data-label="Items"
                                className="!tw-px-[24px] !tw-py-[16px] !tw-align-middle"
                              >
                                {order.line_items?.length}
                              </td>
                            </tr>
                          );
                        })
                      ) : (
                        <tr>
                          <td colSpan="7" className="!tw-px-[24px] !tw-py-[16px] !tw-text-center">
                            {getTranslation("No orders available", "No orders available", "orders")}
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                ) : (
                  ""
                )}
                {selectedOrderTab === "Upcoming Orders" && upcomingOrders?.length > 0 ? (
                  <table role="table" className="!tw-w-full !tw-text-[14px] !tw-text-left rtl:!tw-text-right !tw-text-gray-500 ">
                    <thead
                      role="rowgroup"
                      className="!tw-text-[12px] !tw-text-gray-700 !tw-uppercase !tw-bg-gray-50 !tw-rounded-t-[6px] !tw-border-b"
                      style={{
                        borderColor: `#${customerPortalData?.customizedata?.borderColor || "d1d5db"}`,
                      }}
                    >
                      <tr role="row">
                        {upcomingOrderColumns.map((column) => (
                          <th
                            key={column.id}
                            id={column.id}
                            scope="col"
                            role="columnheader"
                            className="!tw-px-[24px] !tw-py-[12px] !tw-font-bold !tw-leading-[16px]"
                          >
                            {column.label}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody role="rowgroup" className="!tw-divide-y !tw-divide-gray-300">
                      {upcomingOrders?.length ? (
                        upcomingOrders.map((order, index) => {
                          const subscriptionData = JSON.parse(order?.data);

                          const processedDiscounts = (() => {
                            // Early return if no contract lines exist
                            if (!subscriptionData?.lines?.nodes) return {};

                            // Create a new object to store processed discounts
                            const updatedDiscounts = {};

                            // Track processed line IDs to prevent duplicate processing
                            const processedLineIds = new Set();

                            // Iterate through each line item in the contract
                            subscriptionData.lines.nodes.forEach((item) => {
                              // Skip if this line has already been processed
                              if (processedLineIds.has(item.id)) return;

                              // Check if the item has discount allocations
                              item?.discountAllocations?.forEach((allocation) => {
                                const discountId = allocation.discount.id;
                                const discountAmount = parseFloat(allocation.amount.amount);

                                // Add the discount amount
                                updatedDiscounts[discountId] = (updatedDiscounts[discountId] || 0) + discountAmount;
                              });

                              // Mark this line as processed
                              processedLineIds.add(item.id);
                            });

                            // Return the updated discounts
                            return updatedDiscounts;
                          })();
                          return (
                            <tr role="row" key={index} className="!tw-bg-white !tw-text-[14px] hover:!tw-bg-gray-50">
                              <th
                                id="RowOrder"
                                role="cell"
                                headers="ColumnOrder"
                                data-label="Order number"
                                className="!tw-px-[24px] !tw-py-[16px] !tw-font-bold !tw-text-black !tw-whitespace-nowrap !tw-rounded-bl-[6px] !tw-align-middle"
                              >
                                <div
                                  data-order-id={order.id}
                                  onClick={() => handleSelectUpcomingOrder(order)}
                                  className="tw-cursor-pointer hover:tw-underline"
                                >
                                  {order.nextBillingDate ? formatDate(order.nextBillingDate) : "-"}
                                </div>
                              </th>
                              <td
                                headers="RowOrder ColumnDate"
                                role="cell"
                                data-label="Date"
                                className="!tw-px-[24px] !tw-py-[16px] !tw-align-middle"
                              >
                                $
                                {subscriptionData?.discounts?.nodes?.length &&
                                subscriptionData?.discounts?.nodes.find(
                                  (discount) =>
                                    (discount?.recurringCycleLimit === null ||
                                      Number(discount?.recurringCycleLimit) > Number(discount?.usageCount)) &&
                                    discount.targetType === "SHIPPING_LINE",
                                )
                                  ? (
                                      subscriptionData?.lines?.nodes.reduce(
                                        (subtotal, node) => subtotal + node.quantity * parseFloat(node.currentPrice.amount),
                                        0,
                                      ) -
                                      Object.values(processedDiscounts).reduce((total, discount) => {
                                        return total + parseFloat(discount);
                                      }, 0) +
                                      parseFloat(subscriptionData?.deliveryPrice?.amount) -
                                      (parseFloat(subscriptionData?.deliveryPrice?.amount) *
                                        subscriptionData?.discounts?.nodes?.find((discount) => discount?.targetType === "SHIPPING_LINE")?.value
                                          ?.percentage) /
                                        100
                                    ).toFixed(2)
                                  : (
                                      subscriptionData?.lines?.nodes.reduce(
                                        (subtotal, node) => subtotal + node.quantity * parseFloat(node.currentPrice.amount),
                                        0,
                                      ) -
                                      Object.values(processedDiscounts).reduce((total, discount) => {
                                        return total + parseFloat(discount);
                                      }, 0) +
                                      parseFloat(subscriptionData?.deliveryPrice?.amount)
                                    ).toFixed(2)}
                              </td>
                              <td
                                headers="RowOrder ColumnPayment"
                                role="cell"
                                data-label="Payment status"
                                className="!tw-px-[24px] !tw-py-[16px] !tw-align-middle"
                              >
                                <span
                                  className="!tw-inline-flex !tw-items-center tw-uppercase !tw-rounded-[6px] !tw-px-[8px] !tw-py-[4px] !tw-text-[12px] !tw-font-medium !tw-leading-[16px]"
                                  style={{
                                    backgroundColor: `#${customerPortalData?.customizedata?.orderLabelProcessing}`,
                                    color: `#${customerPortalData?.customizedata?.orderLabelProcessingText}`,
                                  }}
                                >
                                  DRAFT
                                </span>
                              </td>
                              <td className="!tw-px-[24px] !tw-py-[16px] !tw-rounded-br-[6px] !tw-align-middle tw-flex tw-justify-center">
                                <DropdownMenu
                                  buttonLabel={getTranslation("Action", "Action", "orders")}
                                  id={order.id}
                                  menuItems={[
                                    {
                                      label: getTranslation("Skip order", "Skip order", "orders"),
                                      onAction: () => handleModalUpComingOrder("skipOrderModal", true, order),
                                    },
                                    {
                                      label: getTranslation("Order attributes", "Order attributes", "orders"),
                                      onAction: () => handleModalUpComingOrder("orderAttributesModal", true, order),
                                    },
                                    {
                                      label: getTranslation("Order note", "Order note", "orders"),
                                      onAction: () => handleModalUpComingOrder("orderNoteModal", true, order),
                                    },
                                    {
                                      label: getTranslation("Process order", "Process order", "orders"),
                                      onAction: () => handleModalUpComingOrder("processOrderModal", true, order),
                                    },
                                  ].filter((item) => customerPortalData?.selectedActions.includes(item.label))}
                                />
                              </td>
                            </tr>
                          );
                        })
                      ) : (
                        <tr>
                          <td colSpan="7" className="!tw-px-[24px] !tw-py-[16px] !tw-text-center">
                            {getTranslation("No orders available", "No orders available", "orders")}
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                ) : (
                  ""
                )}

                {!upcomingOrders?.length && !previousOrders?.length && orders?.length > 0 ? (
                  <table role="table" className="!tw-w-full !tw-text-[14px] !tw-text-left rtl:!tw-text-right !tw-text-gray-500 ">
                    <thead
                      role="rowgroup"
                      className="!tw-text-[12px] !tw-text-gray-700 !tw-uppercase !tw-bg-gray-50 !tw-rounded-t-[6px] !tw-border-b"
                      style={{
                        borderColor: `#${customerPortalData?.customizedata?.borderColor || "d1d5db"}`,
                      }}
                    >
                      <tr role="row">
                        {previousOrderColumns.map((column) => (
                          <th
                            key={column.id}
                            id={column.id}
                            scope="col"
                            role="columnheader"
                            className="!tw-px-[24px] !tw-py-[12px] !tw-font-bold !tw-leading-[16px]"
                          >
                            {column.label}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody role="rowgroup" className="!tw-divide-y !tw-divide-gray-300">
                      {orders?.length ? (
                        orders.map((order, index) => {
                          return (
                            <tr role="row" key={index} className="!tw-bg-white !tw-text-[14px] hover:!tw-bg-gray-50">
                              <th
                                id="RowOrder"
                                role="cell"
                                headers="ColumnOrder"
                                data-label="Order number"
                                className="!tw-px-[24px] !tw-py-[16px] !tw-font-bold !tw-text-black !tw-whitespace-nowrap !tw-rounded-bl-[6px] !tw-align-middle"
                              >
                                <div
                                  data-order-id={order.id}
                                  onClick={() => handleSelectOrder(order)}
                                  className="tw-cursor-pointer hover:tw-underline"
                                >
                                  {order.name}
                                </div>
                              </th>
                              <td
                                headers="RowOrder ColumnDate"
                                role="cell"
                                data-label="Date"
                                className="!tw-px-[24px] !tw-py-[16px] !tw-align-middle"
                              >
                                {order.created_at ? formatDate(order.created_at) : "-"}
                              </td>
                              <td
                                headers="RowOrder ColumnTotal"
                                role="cell"
                                data-label="Total"
                                className="!tw-px-[24px] !tw-py-[16px] !tw-align-middle"
                              >
                                {currencySymbol}
                                {order.total_price}
                              </td>
                              <td
                                headers="RowOrder ColumnPayment"
                                role="cell"
                                data-label="Payment status"
                                className="!tw-px-[24px] !tw-py-[16px] !tw-align-middle"
                              >
                                <span
                                  className="!tw-inline-flex !tw-items-center tw-uppercase !tw-rounded-[6px] !tw-px-[8px] !tw-py-[4px] !tw-text-[12px] !tw-font-medium !tw-leading-[16px]"
                                  style={{
                                    backgroundColor:
                                      order.financial_status === "paid"
                                        ? `#${customerPortalData?.customizedata?.orderLabelPaid}`
                                        : `#${customerPortalData?.customizedata?.orderLabelProcessing}`,
                                    color:
                                      order.financial_status === "paid"
                                        ? `#${customerPortalData?.customizedata?.orderLabelPaidText}`
                                        : `#${customerPortalData?.customizedata?.orderLabelProcessingText}`,
                                  }}
                                >
                                  {order.financial_status.toUpperCase()}
                                </span>
                              </td>
                              <td
                                headers="RowOrder ColumnFulfillment"
                                role="cell"
                                data-label="Fulfillment status"
                                className="!tw-px-[24px] !tw-py-[16px] !tw-align-middle"
                              >
                                <span
                                  className="!tw-inline-flex !tw-items-center tw-uppercase !tw-rounded-[6px] !tw-px-[8px] !tw-py-[4px] !tw-text-[12px] !tw-font-medium !tw-leading-[16px]"
                                  style={{
                                    backgroundColor:
                                      order.fulfillment_status === "Unfulfilled"
                                        ? `#${customerPortalData?.customizedata?.orderLabelSkipped}`
                                        : `#${customerPortalData?.customizedata?.orderLabelProcessing}`,
                                    color:
                                      order.fulfillment_status === "Unfulfilled"
                                        ? `#${customerPortalData?.customizedata?.orderLabelSkippedText}`
                                        : `#${customerPortalData?.customizedata?.orderLabelProcessingText}`,
                                  }}
                                >
                                  {order.fulfillment_status ? order.fulfillment_status.toUpperCase() : "UNFULFILLED"}
                                </span>
                              </td>
                              <td
                                headers="RowOrder ColumnItem"
                                role="cell"
                                data-label="Items"
                                className="!tw-px-[24px] !tw-py-[16px] !tw-align-middle"
                              >
                                {order.line_items?.length}
                              </td>
                            </tr>
                          );
                        })
                      ) : (
                        <tr>
                          <td colSpan="7" className="!tw-px-[24px] !tw-py-[16px] !tw-text-center">
                            {getTranslation("No orders available", "No orders available", "orders")}
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                ) : (
                  ""
                )}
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

      {/* <div className="tw-flex tw-justify-center">
        <button
          disabled={!hasPreviousPage}
          onClick={() => handlePagination("prev")}
          className="tw-flex tw-items-center tw-justify-center tw-px-[12px] tw-h-[32px] tw-me-[12px] tw-text-[14px] tw-font-medium tw-text-gray-500 tw-bg-white tw-border tw-border-gray-300 tw-rounded-lg hover:tw-bg-gray-100 hover:tw-text-gray-700 dark:tw-bg-gray-800 dark:tw-border-gray-700 dark:tw-text-gray-400 dark:hover:tw-bg-gray-700 dark:hover:tw-text-white"
        >
          <svg
            className="tw-w-[14px] tw-h-[14px] tw-me-[8px] rtl:tw-rotate-180"
            aria-hidden="true"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 14 10"
          >
            <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 5H1m0 0 4 4M1 5l4-4" />
          </svg>
          Previous
        </button>
        <button
          disabled={!hasNextPage}
          onClick={() => handlePagination("next")}
          className="tw-flex tw-items-center tw-justify-center tw-px-[12px] tw-h-[32px] tw-text-[14px] tw-font-medium tw-text-gray-500 tw-bg-white tw-border tw-border-gray-300 tw-rounded-lg hover:tw-bg-gray-100 hover:tw-text-gray-700 dark:tw-bg-gray-800 dark:tw-border-gray-700 dark:tw-text-gray-400 dark:hover:tw-bg-gray-700 dark:hover:tw-text-white"
        >
          Next
          <svg
            className="tw-w-[14px] tw-h-[14px] tw-ms-[8px] rtl:tw-rotate-180"
            aria-hidden="true"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 14 10"
          >
            <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M1 5h12m0 0L9 1m4 4L9 9" />
          </svg>
        </button>
      </div> */}
    </div>
  );
}
