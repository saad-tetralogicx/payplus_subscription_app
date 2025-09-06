import { Banner, Link } from "@shopify/polaris";
import React from "react";

export function AlertBanner() {
  return (
    <Banner
      title={`Important Information`}
      // action={{content: 'Review risk analysis'}}
      tone="critical"
    >
      <p>{"This app will not available for shopify sandbox or development stores."}</p>
    </Banner>
  );
}
