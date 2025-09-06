import React from "react";

export default function SkeletonLoading() {
  return (
    <div class="!tw-flex !tw-flex-col !tw-gap-[20px] tw-animate-pulse">
      <div>
        <div class="tw-h-[40px] tw-w-[200px] tw-bg-gray-200 tw-rounded !tw-block"></div>
      </div>
      <div class="!tw-rounded-[6px] tw-p-[16px] !tw-border !tw-border-solid !tw-border-gray-300 !tw-flex tw-flex-col !tw-gap-[16px]">
        <div class="tw-h-[16px] tw-bg-gray-200 tw-rounded !tw-block"></div>
        <div class="tw-h-[16px] tw-bg-gray-300 tw-rounded !tw-block"></div>
        <div class="tw-h-[16px] tw-bg-gray-200 tw-rounded !tw-block"></div>
        <div class="tw-h-[16px] tw-bg-gray-300 tw-rounded !tw-block"></div>
        <div class="tw-h-[16px] tw-bg-gray-200 tw-rounded !tw-block"></div>
        <div class="tw-h-[16px] tw-bg-gray-200 tw-rounded !tw-block"></div>
        <div class="tw-h-[16px] tw-bg-gray-200 tw-rounded !tw-block"></div>
        <div class="tw-h-[16px] tw-bg-gray-200 tw-rounded !tw-block"></div>
      </div>
    </div>
  );
}
