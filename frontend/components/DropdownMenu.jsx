import React, { useEffect, useRef, useState } from "react";

const DropdownMenu = ({ buttonLabel, menuItems, id }) => {
  const [openDropdownID, setOpenDropdownID] = useState(null);
  const dropdownRef = useRef(null);

  const toggleDropdown = (menuID) => {
    // Toggle the dropdown, if it's already open, close it, otherwise open it
    setOpenDropdownID(openDropdownID === menuID ? null : menuID);
  };

  const handleClickOutside = (event) => {
    // Close the dropdown if the click is outside of it
    if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
      setOpenDropdownID(null);
    }
  };

  useEffect(() => {
    // Attach a click listener to the document to detect clicks outside the dropdown
    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      // Cleanup the event listener when the component unmounts
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <div className="tw-relative tw-inline-block tw-text-left tw-w-fit" ref={dropdownRef}>
      <button
        type="button"
        className="tw-inline-flex tw-w-fit tw-justify-center tw-gap-x-1.5 tw-rounded-md tw-bg-white tw-px-[12px] tw-py-[8px] tw-text-[14px] tw-font-semibold tw-text-gray-900 tw-shadow-sm tw-ring-1 tw-ring-inset tw-ring-gray-300 hover:tw-bg-gray-50"
        id={`menu-button-${id}`}
        aria-expanded={openDropdownID == id ? "true" : "false"}
        aria-haspopup="true"
        onClick={() => toggleDropdown(id)}
      >
        {buttonLabel}
        <svg className="-mr-[4px] tw-size-[20px] tw-text-gray-400" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
          <path
            fillRule="evenodd"
            d="M5.22 8.22a.75.75 0 0 1 1.06 0L10 11.94l3.72-3.72a.75.75 0 1 1 1.06 1.06l-4.25 4.25a.75.75 0 0 1-1.06 0L5.22 9.28a.75.75 0 0 1 0-1.06Z"
            clipRule="evenodd"
          />
        </svg>
      </button>

      {openDropdownID == id && (
        <div
          className="!tw-h-[180px] !tw-overflow-auto tw-absolute tw-right-0 tw-z-10 tw-mt-[8px] tw-w-[224px] tw-origin-top-right tw-rounded-[6px] tw-bg-white tw-shadow-lg tw-ring-1 tw-ring-black/5 focus:tw-outline-none"
          role="menu"
          style={{
            maxHeight: "180px",
            overflow: "auto",
          }}
          aria-orientation="vertical"
          aria-labelledby={`menu-button-${id}`}
          tabIndex="-1"
        >
          <div className="tw-py-[4px]" role="none">
            {menuItems.map((item, index) => (
              <span
                onClick={item.onAction}
                key={index}
                className="tw-block tw-px-[16px] tw-py-[8px] tw-text-[14px] tw-text-gray-700 hover:!tw-bg-gray-50 tw-cursor-pointer action-item"
                role="menuitem"
                tabIndex="-1"
                id={`menu-item-${index}`}
              >
                {item.label}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default DropdownMenu;
