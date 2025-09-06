import { BlockStack, Divider, Select, Text, TextField } from "@shopify/polaris";
import React from "react";

export const DynamicButton = ({ option, handleChangeValue }) => {
    return (
        <BlockStack gap={400}>
            <TextField
                label="Label"
                value={option?.button_label}
                onChange={(value) =>
                    handleChangeValue("button_label", value, option?.id)
                }
                autoComplete="off"
            />
            <TextField
                label="Url"
                value={option?.button_url}
                onChange={(value) =>
                    handleChangeValue("button_url", value, option?.id)
                }
                autoComplete="off"
            />
            <Divider />
            <Text as="p" variant="headingSm">
                Styling
            </Text>
            <Select
                label="Button icon"
                options={[
                    {
                        label: "None",
                        value: "",
                    },
                    {
                        label: "Email",
                        value: "email",
                    },
                    {
                        label: "Info",
                        value: "info",
                    },
                    {
                        label: "Map",
                        value: "map",
                    },
                    {
                        label: "Marker",
                        value: "marker",
                    },
                    {
                        label: "Phone",
                        value: "mobile",
                    },
                    {
                        label: "Question",
                        value: "question",
                    }
                ]}
                onChange={(value) =>
                    handleChangeValue("button_icon", value, option?.id)
                }
                value={option?.button_icon}
            />
            <Select
                label="Button icon alignment"
                options={[
                    {
                        label: "Inline",
                        value: "Inline",
                    },
                    {
                        label: "Stacked",
                        value: "block",
                    },
                ]}
                onChange={(value) =>
                    handleChangeValue(
                        "button_icon_alignment",
                        value,
                        option?.id
                    )
                }
                value={option?.button_icon_alignment}
            />
            <Select
                label="Button style"
                options={[
                    {
                        label: "Primary",
                        value: "primary",
                    },
                    {
                        label: "Secondary",
                        value: "secondary",
                    },
                ]}
                onChange={(value) =>
                    handleChangeValue("button_style", value, option?.id)
                }
                value={option?.button_style}
                helpText="Primary buttons open the url in the same window. Secondary buttons open the url in a new window."
            />
        </BlockStack>
    );
};
