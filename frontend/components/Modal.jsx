import React from "react";
import ReactDOM from "react-dom";

const Modal = ({ isOpen, onClose, title, primaryAction, secondaryActions, children }) => {
  if (!isOpen) return null;

  // Modal content to render
  const modalContent = (
    <div className="tw-relative tw-z-[9999]" aria-labelledby="modal-title" role="dialog" aria-modal="true">
      {/* Background overlay */}
      <div className="tw-fixed tw-inset-0 tw-bg-gray-500/75 tw-transition-opacity !tw-block" aria-hidden="true"></div>

      {/* Modal container */}
      <div className="tw-fixed tw-inset-0 tw-z-10 tw-overflow-y-auto">
        <div className="tw-flex tw-min-h-full tw-items-end tw-justify-center tw-p-[16px] tw-text-center sm:tw-items-center sm:tw-p-0">
          {/* Modal panel */}
          <div className="tw-relative tw-transform tw-overflow-hidden tw-rounded-lg tw-bg-white tw-px-[16px] tw-pb-[16px] tw-pt-[20px] tw-text-left tw-shadow-xl tw-transition-all sm:tw-my-[32px] sm:tw-w-full sm:tw-max-w-[576px] sm:tw-p-[24px]">
            {/* Close button */}
            <div className="!tw-flex !tw-justify-between !tw-items-center">
              <h3 className="tw-text-[18px] tw-font-semibold tw-text-gray-900" id="modal-title">
                {title}
              </h3>
              <button
                type="button"
                className="tw-rounded-[6px] tw-bg-white tw-text-gray-400 hover:tw-text-gray-500 focus:tw-outline-none"
                onClick={onClose}
              >
                <span className="tw-sr-only">Close</span>
                <svg className="tw-size-[24px]" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Modal content */}
            <div className="tw-pt-[16px]">{children}</div>
            {/* Modal actions */}
            {primaryAction && secondaryActions && (
              <div className="tw-mt-[20px]] sm:tw-mt-[16px] sm:tw-flex sm:tw-flex-row-reverse">
                <button
                  disabled={primaryAction?.loading}
                  type="button"
                  className={`tw-min-w-[95px] tw-inline-flex tw-justify-center tw-rounded-[6px] !tw-px-[12px] !tw-py-[8px] tw-text-[14px] tw-font-semibold tw-shadow-sm sm:tw-ml-[12px] sm:tw-w-auto`}
                  style={primaryAction?.style}
                  onClick={primaryAction?.onAction}
                >
                  {primaryAction?.loading ? (
                    <div
                      className="tw-inline-block tw-h-[18px] tw-w-[18px] tw-animate-spin tw-rounded-full tw-border-[3px] tw-border-solid tw-border-current tw-border-e-transparent tw-align-[-0.125em] tw-text-surface motion-reduce:tw-animate-[spin_1.5s_linear_infinite] dark:tw-text-white"
                      role="status"
                    >
                      <span className="!tw-absolute !-tw-m-px !tw-h-px !tw-w-px !tw-overflow-hidden !tw-whitespace-nowrap !tw-border-0 !tw-p-0 ![clip:tw-rect(0,0,0,0)]">
                        Loading...
                      </span>
                    </div>
                  ) : (
                    primaryAction?.content
                  )}
                </button>
                <button
                  type="button"
                  className="tw-mt-[12px] tw-inline-flex tw-w-full tw-justify-center tw-rounded-[6px] tw-bg-white tw-px-[12px] tw-py-[8px] tw-text-[14px] tw-font-semibold tw-border tw-border-solid tw-shadow-sm hover:tw-bg-gray-50 sm:tw-mt-0 sm:tw-w-auto"
                  style={secondaryActions?.style}
                  onClick={secondaryActions?.onAction}
                >
                  {secondaryActions?.content}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  // Render the modal content into the <body> using ReactDOM.createPortal
  return ReactDOM.createPortal(modalContent, document.body);
};

export default Modal;
