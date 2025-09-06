import React from "react";

export default function Home({ activeSection, customerPortalData }) {
  return (
    <section id="home-section" className={`section ${activeSection === "home" ? "" : "tw-hidden"}`} data-section="content">
      <div className="tw-flex tw-flex-col tw-overflow-y-auto !tw-gap-[20px]">
        <header className="!tw-bg-white !tw-flex !tw-justify-between">
          <h1 className="tw-text-[28px] tw-font-semibold !tw-m-0">
            Hello {window.CUSTOMER_PORTAL_CONFIG.firstName} {window.CUSTOMER_PORTAL_CONFIG.lastName}!
          </h1>
        </header>

        <div
          className="tw-p-6 !tw-rounded-[6px] !tw-border !tw-border-solid !tw-border-gray-300 tw-space-y-4"
          style={{
            borderColor: `#${customerPortalData?.customizedata?.borderColor || "d1d5db"}`,
            color: `#${customerPortalData?.customizedata?.text} `,
          }}
        >
          <div className="!tw-flex !tw-justify-between !tw-items-center">
            <h3 className="!tw-text-2xl !tw-font-bold">Latest Order</h3>
            <a href="#" className="!tw-text-blue-600 !tw-text-[14px] !tw-font-medium !tw-no-underline">
              View order
            </a>
          </div>
          <div className="!tw-flex !tw-justify-between !tw-items-center">
            <a href="#" className="!tw-text-blue-600 !tw-text-3xl !tw-font-bold !tw-no-underline">
              #{window.CUSTOMER_PORTAL_CONFIG.last_order.order_number}
            </a>
            <span className="!tw-text-[16px] !tw-font-medium">{window.CUSTOMER_PORTAL_CONFIG.last_order.created_at}</span>
          </div>
          {window.CUSTOMER_PORTAL_CONFIG?.last_order?.line_items &&
            JSON.parse(window.CUSTOMER_PORTAL_CONFIG?.last_order.line_items)?.map((items, index) => (
              <div className="!tw-flex !tw-justify-between !tw-items-center" key={index}>
                <a href="#" className="!tw-text-2xl !tw-font-medium !tw-no-underline">
                  {items.title}
                </a>
                <span className="!tw-text-[16px] !tw-font-medium">{items.price}</span>
              </div>
            ))}
        </div>
      </div>
    </section>
  );
}
