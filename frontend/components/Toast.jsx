import React from "react";
import ReactDOM from "react-dom";

const Toast = ({ message, type, onClose }) => {
  const toastTypeStyles =
    type === "success" ? "tw-bg-green-100 tw-border-green-500 tw-text-green-700" : "tw-bg-red-100 tw-border-red-500 tw-text-red-700";

  const toastContent = (
    <div
      className={`tw-fixed tw-top-[20px] tw-right-[20px] tw-z-[999999] tw-max-w-[320px] tw-border-l-[4px] tw-rounded tw-px-[16px] tw-py-[8px] tw-shadow-md ${toastTypeStyles}`}
    >
      <div className="tw-flex tw-justify-between tw-items-center">
        <span>{message}</span>
        <button onClick={onClose} className="tw-ml-[16px] tw-text-[14px] tw-font-semibold tw-text-gray-500 hover:tw-text-gray-700">
          ×
        </button>
      </div>
    </div>
  );

  // Render the toast content into the <body> using ReactDOM.createPortal
  return ReactDOM.createPortal(toastContent, document.body);
};

export default Toast;
