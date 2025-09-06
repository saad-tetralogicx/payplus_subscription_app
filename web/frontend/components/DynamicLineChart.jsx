import { LineChart } from "@shopify/polaris-viz";
import React from "react";

export default function DynamicLineChart({ data, type, showLegend = true }) {
  return (
    <LineChart
      theme="LineChart"
      isAnimated
      data={data}
      tooltipOptions={{
        valueFormatter: (value) => (type === "price" ? `${window.SHOPCURRENCY || '$'}${value}` : type === "percentage" ? `${value}%` : `${value}`),
        titleFormatter: function titleFormatter(value) {
          return new Date(value).toLocaleDateString("en-CA", {
            month: "short",
            day: "numeric",
            year: "numeric",
          });
        },
      }}
      yAxisOptions={{
        labelFormatter: (value) => (type === "price" ? `${window.SHOPCURRENCY || '$'}${value}` : type === "percentage" ? `${value}%` : `${value}`),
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
