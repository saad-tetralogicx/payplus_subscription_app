import React from "react";

export default function UpcomingOrderDetails({
  currencySymbol,
  upcomingOrderDetails,
  handleModalUpComingOrder,
  handleModalRemoveDiscount,
  customerPortalData,
  getTranslation,
  handleBackToTable,
}) {
  const subscriptionData = JSON.parse(upcomingOrderDetails?.data);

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
    <div id={`order-details-${upcomingOrderDetails.id}`} className="order-details-section !tw-flex !tw-flex-col !tw-gap-[20px]">
      <div className="!tw-flex !tw-flex-col !tw-gap-[12px]">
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
                    className="!tw-px-[24px] !tw-py-[12px] !tw-font-bold !tw-leading-[16px]  !tw-rounded-tr-[6px]"
                  >
                    {getTranslation("Quantity", "Quantity", "orders")}
                  </th>
                  <th
                    id="ColumnTotal"
                    scope="col"
                    role="columnheader"
                    className="!tw-px-[24px] !tw-py-[12px] !tw-font-bold !tw-leading-[16px]  !tw-rounded-tr-[6px]"
                  >
                    {getTranslation("Total", "Total", "orders")}
                  </th>
                </tr>
              </thead>
              <tbody role="rowgroup" className="!tw-divide-y !tw-divide-gray-300">
                {upcomingOrderDetails?.subscription_lines &&
                  upcomingOrderDetails?.subscription_lines?.map((item, index) => {
                    const data = JSON.parse(item?.data);
                    return (
                      <tr
                        role="row"
                        key={index}
                        className={`!tw-bg-white !tw-text-[14px] hover:!tw-bg-gray-50 ${
                          upcomingOrderDetails?.subscription_lines?.length < 2 ? "tw-border-b tw-border-solid tw-border-gray-300" : ""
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
                            <p className="!tw-p-0 !tw-text-[14px] !tw-m-0 !tw-leading-[20px]">{data.title}</p>
                            {data?.variant_title && <p className="!tw-p-0 !tw-text-[14px] !tw-m-0 !tw-leading-[20px]">{data?.variant_title}</p>}
                          </div>
                        </td>
                        <td
                          className="!tw-px-[24px] !tw-py-[16px] !tw-align-middle"
                          headers={`Row${item.id} ColumnSku`}
                          role="cell"
                          data-label={getTranslation("SKU", "SKU", "orders")}
                        >
                          {data.sku}
                        </td>
                        <td
                          className="!tw-px-[24px] !tw-py-[16px] !tw-align-middle"
                          headers={`Row${item.id} ColumnPrice`}
                          role="cell"
                          data-label={getTranslation("Price", "Price", "orders")}
                        >
                          {currencySymbol}
                          {data?.currentPrice?.amount}
                        </td>
                        <td
                          className="!tw-px-[24px] !tw-py-[16px] !tw-align-middle !tw-rounded-tr-[6px]"
                          headers={`Row${item.id} ColumnQuantity`}
                          role="cell"
                          data-label={getTranslation("Quantity", "Quantity", "orders")}
                        >
                          {data.quantity}
                        </td>
                        <td
                          className="!tw-px-[24px] !tw-py-[16px] !tw-align-middle !tw-rounded-tr-[6px] tw-text-end"
                          headers={`Row${item.id} ColumnTotal`}
                          role="cell"
                          data-label={getTranslation("Total", "Total", "orders")}
                        >
                          {currencySymbol}
                          {(data?.currentPrice?.amount * data?.quantity).toFixed(2)}
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
              <tfoot role="rowgroup" className="!tw-divide-y !tw-divide-gray-300">
                <tr role="row" className="!tw-bg-white !tw-text-[14px]">
                  <td className="!tw-px-[24px] !tw-py-[12px] !tw-align-middle" id="RowSubtotal" role="rowheader" scope="row">
                    {getTranslation("Subtotal", "Subtotal", "orders")}
                  </td>
                  <td
                    className="!tw-px-[24px] !tw-py-[12px] !tw-align-middle tw-text-end"
                    headers="RowSubtotal"
                    role="cell"
                    data-label={getTranslation("Subtotal", "Subtotal", "orders")}
                    colspan="4"
                  >
                    {window.CUSTOMER_PORTAL_CONFIG.currency.symbol ? window.CUSTOMER_PORTAL_CONFIG.currency.symbol : "$"}
                    {subscriptionData?.lines?.nodes
                      .reduce((total, node) => total + node.quantity * parseFloat(node.currentPrice.amount), 0)
                      .toFixed(2)}
                  </td>
                </tr>
                <tr role="row" className="!tw-bg-white !tw-text-[14px]">
                  <td className="!tw-px-[24px] !tw-py-[12px] !tw-align-top !tw-rounded-bl-[6px]" id="RowTotal" role="rowheader" scope="row">
                    <div className="tw-flex tw-items-center	tw-gap-[12px]">
                      <p>{getTranslation("Discount", "Discount", "orders")}</p>
                      {customerPortalData?.selectedActions.includes("Apply discount") ? (
                        <div
                          className="tw-p-[4px] tw-rounded-[6px] tw-cursor-pointer hover:!tw-bg-gray-50 tw-flex tw-items-center tw-gap-[8px]"
                          onClick={() => handleModalUpComingOrder("applyDiscountModal", true, upcomingOrderDetails)}
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" fill="none" className="tw-w-[14px] tw-h-[14px]" viewBox="0 0 10 10">
                            <path
                              fill="currentColor"
                              fillRule="evenodd"
                              d="M1 4.51a.5.5 0 0 0 0 1h3.5l.01 3.5a.5.5 0 0 0 1-.01V5.5l3.5-.01a.5.5 0 0 0-.01-1H5.5L5.49.99a.5.5 0 0 0-1 .01v3.5l-3.5.01z"
                              clipRule="evenodd"
                            ></path>
                          </svg>{" "}
                          <p>{getTranslation("Add discount", "Add discount", "orders")}</p>
                        </div>
                      ) : (
                        ""
                      )}
                    </div>
                  </td>
                  <td
                    className="!tw-px-[24px] !tw-py-[12px] !tw-align-top !tw-rounded-bl-[6px]"
                    id="RowDiscount"
                    role="rowheader"
                    scope="row"
                    colspan="3"
                  >
                    {subscriptionData?.discounts?.nodes?.length &&
                      subscriptionData?.discounts?.nodes
                        .filter((discount) => {
                          return discount?.recurringCycleLimit === null || Number(discount?.recurringCycleLimit) > Number(discount?.usageCount);
                        })
                        .map((discount, index) => {
                          return (
                            <div key={index} className="tw-flex tw-items-center	tw-gap-[12px]">
                              <p>{discount?.title}</p>
                              {customerPortalData?.selectedActions.includes("Remove discount") ? (
                                <div
                                  className="tw-p-[4px] tw-rounded-[6px] tw-cursor-pointer hover:!tw-bg-gray-50"
                                  onClick={() => handleModalRemoveDiscount("removeDiscountModal", true, upcomingOrderDetails, discount?.id)}
                                >
                                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" className="tw-w-[14px] tw-h-[14px]" viewBox="0 0 18 17">
                                    <path
                                      fill="currentColor"
                                      d="M.865 15.978a.5.5 0 0 0 .707.707l7.433-7.431 7.579 7.282a.501.501 0 0 0 .846-.37.5.5 0 0 0-.153-.351L9.712 8.546l7.417-7.416a.5.5 0 1 0-.707-.708L8.991 7.853 1.413.573a.5.5 0 1 0-.693.72l7.563 7.268z"
                                    ></path>
                                  </svg>
                                </div>
                              ) : (
                                ""
                              )}
                            </div>
                          );
                        })}
                  </td>
                  <td
                    className="!tw-px-[24px] !tw-py-[12px] !tw-align-top !tw-rounded-br-[6px] tw-text-end"
                    headers="RowDiscount"
                    role="cell"
                    data-label={getTranslation("Discount", "Discount", "orders")}
                  >
                    {subscriptionData?.discounts?.nodes?.length &&
                      (() => {
                        const applicableDiscounts = subscriptionData.discounts.nodes.filter(
                          (discount) =>
                            discount?.recurringCycleLimit === null || Number(discount?.recurringCycleLimit) > Number(discount?.usageCount),
                        );

                        let remainingAmount = subscriptionData?.lines?.nodes.reduce(
                          (subtotal, node) => subtotal + node.quantity * parseFloat(node.currentPrice.amount),
                          0,
                        );

                        return applicableDiscounts.map((discount, index) => {
                          let discountAmount = 0;

                          if (discount?.targetType === "SHIPPING_LINE") {
                            discountAmount = (parseFloat(subscriptionData?.deliveryPrice?.amount) * discount?.value?.percentage) / 100;
                          } else if (discount?.value?.percentage) {
                            discountAmount = (remainingAmount * discount.value.percentage) / 100;
                            remainingAmount -= discountAmount;
                          } else if (discount?.value?.amount) {
                            discountAmount = parseFloat(discount.value.amount.amount);
                            remainingAmount -= discountAmount;
                          }

                          return <p key={index}>-{window.CUSTOMER_PORTAL_CONFIG.currency.symbol ? window.CUSTOMER_PORTAL_CONFIG.currency.symbol : "$"}{discountAmount.toFixed(2)}</p>;
                        });
                      })()}
                  </td>
                </tr>
                <tr role="row" className="!tw-bg-white !tw-text-[14px]">
                  <td className="!tw-px-[24px] !tw-py-[12px] !tw-align-top !tw-rounded-bl-[6px]" id="RowShipping" role="rowheader" scope="row">
                    {getTranslation("Shipping", "Shipping", "orders")}
                  </td>
                  <td
                    className="!tw-px-[24px] !tw-py-[12px] !tw-align-top !tw-rounded-bl-[6px]"
                    id="RowShipping"
                    role="rowheader"
                    scope="row"
                    colspan="3"
                  >
                    {subscriptionData?.deliveryMethod?.shippingOption?.title}
                  </td>
                  <td
                    className="!tw-px-[24px] !tw-py-[12px] !tw-align-top !tw-rounded-br-[6px] tw-text-end"
                    headers="RowShipping"
                    role="cell"
                    data-label={getTranslation("Shipping", "Shipping", "orders")}
                  >
                    {window.CUSTOMER_PORTAL_CONFIG.currency.symbol ? window.CUSTOMER_PORTAL_CONFIG.currency.symbol : "$"}{subscriptionData?.deliveryPrice?.amount}
                  </td>
                </tr>
                <tr role="row" className="!tw-bg-white !tw-text-[14px]">
                  <td className="!tw-px-[24px] !tw-py-[12px] !tw-align-top !tw-rounded-bl-[6px]" id="RowTotal" role="rowheader" scope="row">
                    {getTranslation("Total", "Total", "orders")}
                  </td>
                  <td
                    className="!tw-px-[24px] !tw-py-[12px] !tw-align-top !tw-rounded-br-[6px] tw-text-end"
                    headers="RowTotal"
                    role="cell"
                    data-label={getTranslation("Total", "Total", "orders")}
                    colspan="4"
                  >
                    {window.CUSTOMER_PORTAL_CONFIG.currency.symbol ? window.CUSTOMER_PORTAL_CONFIG.currency.symbol : "$"}
                    {subscriptionData?.discounts?.nodes?.length &&
                    subscriptionData?.discounts?.nodes.find(
                      (discount) =>
                        (discount?.recurringCycleLimit === null || Number(discount?.recurringCycleLimit) > Number(discount?.usageCount)) &&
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
                            subscriptionData?.discounts?.nodes?.find((discount) => discount?.targetType === "SHIPPING_LINE")?.value?.percentage) /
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
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
