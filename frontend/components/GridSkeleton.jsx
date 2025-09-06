import React from "react";

export default function GridSkeleton() {
  return (
    <div class="!tw-flex !tw-flex-col !tw-gap-[20px] tw-animate-pulse">
      <div>
        <div class="tw-h-[40px] tw-w-[200px] tw-bg-gray-200 tw-rounded !tw-block"></div>
      </div>
      <div className="!tw-grid grid-cols-1 !tw-gap-[12px] sm:!tw-grid-cols-12">
        <div className="tw-p-6 sm:!tw-col-span-4 !tw-flex !tw-flex-col !tw-gap-[16px] !tw-rounded-[6px] !tw-border !tw-border-solid !tw-border-gray-300 !tw-divide-y !tw-divide-gray-300">
          <div class="tw-h-[16px] tw-bg-gray-200 tw-rounded !tw-block"></div>
          <div class="tw-h-[16px] tw-bg-gray-200 tw-rounded !tw-block"></div>
          <div class="tw-h-[16px] tw-bg-gray-200 tw-rounded !tw-block"></div>
          <div class="tw-h-[16px] tw-bg-gray-200 tw-rounded !tw-block"></div>
          <div class="tw-h-[16px] tw-bg-gray-200 tw-rounded !tw-block"></div>
          <div class="tw-h-[16px] tw-bg-gray-200 tw-rounded !tw-block"></div>
          <div class="tw-h-[16px] tw-bg-gray-200 tw-rounded !tw-block"></div>
          <div class="tw-h-[16px] tw-bg-gray-200 tw-rounded !tw-block"></div>
          <div class="tw-h-[16px] tw-bg-gray-200 tw-rounded !tw-block"></div>
        </div>
        <div className="tw-p-6 sm:!tw-col-span-4 !tw-flex !tw-flex-col !tw-gap-[16px] !tw-rounded-[6px] !tw-border !tw-border-solid !tw-border-gray-300 !tw-divide-y !tw-divide-gray-300">
          <div class="tw-h-[16px] tw-bg-gray-200 tw-rounded !tw-block"></div>
          <div class="tw-h-[16px] tw-bg-gray-200 tw-rounded !tw-block"></div>
          <div class="tw-h-[16px] tw-bg-gray-200 tw-rounded !tw-block"></div>
          <div class="tw-h-[16px] tw-bg-gray-200 tw-rounded !tw-block"></div>
          <div class="tw-h-[16px] tw-bg-gray-200 tw-rounded !tw-block"></div>
          <div class="tw-h-[16px] tw-bg-gray-200 tw-rounded !tw-block"></div>
          <div class="tw-h-[16px] tw-bg-gray-200 tw-rounded !tw-block"></div>
          <div class="tw-h-[16px] tw-bg-gray-200 tw-rounded !tw-block"></div>
          <div class="tw-h-[16px] tw-bg-gray-200 tw-rounded !tw-block"></div>
        </div>
        <div className="tw-p-6 sm:!tw-col-span-4 !tw-flex !tw-flex-col !tw-gap-[16px] !tw-rounded-[6px] !tw-border !tw-border-solid !tw-border-gray-300 !tw-divide-y !tw-divide-gray-300">
          <div class="tw-h-[16px] tw-bg-gray-200 tw-rounded !tw-block"></div>
          <div class="tw-h-[16px] tw-bg-gray-200 tw-rounded !tw-block"></div>
          <div class="tw-h-[16px] tw-bg-gray-200 tw-rounded !tw-block"></div>
          <div class="tw-h-[16px] tw-bg-gray-200 tw-rounded !tw-block"></div>
          <div class="tw-h-[16px] tw-bg-gray-200 tw-rounded !tw-block"></div>
          <div class="tw-h-[16px] tw-bg-gray-200 tw-rounded !tw-block"></div>
          <div class="tw-h-[16px] tw-bg-gray-200 tw-rounded !tw-block"></div>
          <div class="tw-h-[16px] tw-bg-gray-200 tw-rounded !tw-block"></div>
          <div class="tw-h-[16px] tw-bg-gray-200 tw-rounded !tw-block"></div>
        </div>
      </div>
    </div>
  );
}
