import { BlockStack, Box, Button, Divider, Select, Text, TextField } from "@shopify/polaris";
import React from "react";

export const DynamicText = ({ option, handleChangeValue }) => {
  return (
    <BlockStack gap={400}>
      <TextField
        label="Markdown content"
        value={option?.text_markdown_content}
        onChange={(value) => handleChangeValue("text_markdown_content", value, option.id)}
        multiline={4}
        autoComplete="off"
      />
      <Divider />
      <Text as="p" variant="headingSm">
        Styling
      </Text>
      <Select
        label="Alignment"
        options={[
          {
            label: "Left",
            value: "start",
          },
          {
            label: "Center",
            value: "center",
          },
          {
            label: "Right",
            value: "end",
          },
        ]}
        onChange={(value) => handleChangeValue("text_alignment", value, option?.id)}
        value={option?.text_alignment}
      />
      <Select
        label="Color"
        options={[
          {
            label: "Default",
            value: "",
          },
          {
            label: "Success (green)",
            value: "success",
          },
          {
            label: "Critical (red)",
            value: "critical",
          },
          {
            label: "Warning (yellow)",
            value: "warning",
          },
          {
            label: "Info (blue)",
            value: "info",
          },
          {
            label: "Subdued (lighter)",
            value: "subdued",
          },
        ]}
        onChange={(value) => handleChangeValue("text_color", value, option?.id)}
        value={option?.text_color}
      />
      <Select
        label="Size"
        options={[
          {
            label: "Base",
            value: "Base",
          },
          {
            label: "Small",
            value: "small",
          },
          {
            label: "Medium",
            value: "medium",
          },
          {
            label: "Large",
            value: "large",
          },
          {
            label: "Extra small",
            value: "extraSmall",
          },
          {
            label: "Extra large",
            value: "extraLarge",
          },
        ]}
        onChange={(value) => handleChangeValue("text_size", value, option?.id)}
        value={option?.text_size}
      />
    </BlockStack>
  );
};
