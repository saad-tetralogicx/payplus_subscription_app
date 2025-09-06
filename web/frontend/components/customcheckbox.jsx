import React from "react";

const CustomCheckbox = ({ label, checked, onChange }) => {
  return (
    <div className="swym-checkbox-container flex items-start space-x-2 mb-2">
      <div
        className={`w-4 h-4 mt-1 flex items-center justify-center rounded-full ${
          checked ? "bg-black" : "bg-transparent border border-black"
        } cursor-pointer`}
        onClick={(e) => {
          e.stopPropagation(); // Prevent parent task click
          onChange(!checked); // Toggle checkbox state
        }}
      >
        {checked && (
          <svg
            className="w-3 h-3 text-white"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            viewBox="0 0 24 24"
          >
            <path d="M5 13l4 4L19 7" />
          </svg>
        )}
      </div>
      <span className="text-sm font-medium text-black cursor-pointer">
        {label}
      </span>
    </div>
  );
};

export default CustomCheckbox;