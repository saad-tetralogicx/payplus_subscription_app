import { BarChart } from "@shopify/polaris-viz";
import React from "react";

export default function DynamicBarChart({ data, type, showLegend = true }) {
  return (
    <BarChart
      theme="BarChart"
      type="stacked"
      data={data}
      isAnimated
      tooltipOptions={{
        valueFormatter: (value) => (type === "price" ? `${window.SHOPCURRENCY || '$'}${value}` : `${value}`),
        titleFormatter: function titleFormatter(value) {
          return new Date(value).toLocaleDateString("en-CA", {
            month: "short",
            day: "numeric",
            year: "numeric",
          });
        },
      }}
      yAxisOptions={{
        labelFormatter: (value) => (type === "price" ? `${window.SHOPCURRENCY || '$'}${value}` : `${value}`),
        integersOnly: false,
      }}
      xAxisOptions={{
        labelFormatter: function formatLinearXAxisLabel(value) {
          return new Date(value).toLocaleDateString("en-CA", {
            month: "short",
            day: "numeric",
            year: "numeric",
          });
        },
      }}
      showLegend={showLegend}
    />
  );
}
