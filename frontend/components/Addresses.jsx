import React from "react";

export default function Addresses({ activeSection, customerAddresses, handleAddNew, handleEdit, handleDelete, customerPortalData, getTranslation }) {
  return (
    <section id="address-section" className={`section ${activeSection === "address" ? "" : "tw-hidden"}`} data-section="content">
      <div className="tw-flex tw-flex-col !tw-gap-[20px]">
        <header className="!tw-bg-white !tw-flex !tw-justify-between !tw-items-center">
          <h1 className="tw-text-[28px] tw-font-semibold !tw-m-0">{getTranslation("Address Book", "Address Book", "general")}</h1>
          <button
            type="button"
            onClick={handleAddNew}
            className="!tw-min-h-fit !tw-min-w-fit !tw-rounded-[6px] before:!tw-content-none after:!tw-content-none !tw-bg-white !tw-px-[12px] !tw-py-[8px] !tw-text-[14px] !tw-leading-[20px] !tw-font-semibold !tw-text-gray-900 !tw-shadow-sm !tw-ring-1 !tw-ring-inset !tw-ring-gray-300 hover:!tw-bg-gray-50 !tw-m-0"
          >
            {getTranslation("Add new address", "Add new address", "addresses")}
          </button>
        </header>

        <div className="!tw-grid grid-cols-1 !tw-gap-[12px] sm:!tw-grid-cols-12">
          {customerAddresses?.length &&
            customerAddresses
              .slice()
              .sort((a, b) => (b.default ? 1 : 0) - (a.default ? 1 : 0))
              ?.map((address, index) => {
                return (
                  <div
                    key={index}
                    className="sm:!tw-col-span-4 !tw-flex !tw-flex-col !tw-rounded-[6px] !tw-border !tw-border-solid !tw-divide-y !tw-divide-gray-300"
                    style={{
                      borderColor: `#${customerPortalData?.customizedata?.borderColor || "d1d5db"}`,
                    }}
                  >
                    <div className="tw-p-6 !tw-flex-grow !tw-flex-shrink basis-0 !tw-flex !tw-flex-col !tw-relative">
                      {address?.default ? (
                        <div className="tw-flex tw-justify-end">
                          <span className="!tw-inline-flex !tw-items-center !tw-rounded-md !tw-bg-blue-100 !tw-px-[8px] !tw-py-[4px] !tw-text-[14px] !tw-font-medium !tw-text-blue-700">
                            {getTranslation("Default", "Default", "addresses")}
                          </span>
                        </div>
                      ) : (
                        ""
                      )}
                      <span className="!tw-text-[14px] !tw-leading-[24px]">
                        {address.first_name} {address.last_name}
                      </span>
                      <span
                        className="!tw-text-[14px] !tw-leading-[24px]"
                        style={{
                          lineBreak: "anywhere",
                        }}
                      >
                        {address.address1}
                      </span>
                      <span
                        className="!tw-text-[14px] !tw-leading-[24px]"
                        style={{
                          lineBreak: "anywhere",
                        }}
                      >
                        {address.address2}
                      </span>
                      <span className="!tw-text-[14px] !tw-leading-[24px]">
                        {address.city} {address.province_code} {address.zip}
                      </span>
                      <span className="!tw-text-[14px] !tw-leading-[24px]">{address.country}</span>
                      <span className="!tw-text-[14px] !tw-leading-[24px]">{address.phone}</span>
                    </div>
                    <div className="tw-p-6 sm:!tw-flex sm:!tw-flex-row-reverse">
                      {!address?.default ? (
                        <button
                          type="button"
                          onClick={() => handleDelete(address)}
                          aria-label={`Delete ${index}`}
                          className="!tw-min-h-fit !tw-min-w-fit !tw-rounded-[6px] before:!tw-content-none after:!tw-content-none !tw-inline-flex !tw-w-full !tw-justify-center !tw-bg-red-600 !tw-px-[12px] !tw-py-[8px] !tw-text-[14px] !tw-font-semibold !tw-text-white !tw-shadow-sm hover:!tw-bg-red-500  focus-visible:!tw-outline focus-visible:!tw-outline-2 focus-visible:!tw-outline-offset-2 focus-visible:!tw-outline-indigo-600 sm:!tw-ml-[12px] sm:!tw-w-auto !tw-m-0"
                        >
                          {getTranslation("Delete", "Delete", "addresses")}
                        </button>
                      ) : (
                        ""
                      )}
                      <button
                        type="button"
                        onClick={() => handleEdit(address)}
                        className="!tw-min-h-fit !tw-min-w-fit !tw-max-w-fit !tw-rounded-[6px] before:!tw-content-none after:!tw-content-none tw-inline-flex tw-w-full tw-justify-center tw-bg-white !tw-px-[12px] !tw-py-[8px] !tw-text-[14px] !tw-font-semibold !tw-text-gray-900 !tw-shadow-sm !tw-ring-1 !tw-ring-inset !tw-ring-gray-300 hover:!tw-bg-gray-50 !tw-m-0"
                      >
                        {getTranslation("Edit", "Edit", "addresses")}
                      </button>
                    </div>
                  </div>
                );
              })}
        </div>
      </div>
    </section>
  );
}
