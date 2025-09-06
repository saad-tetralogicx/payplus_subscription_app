import { BlockStack, Box, Button, Divider, Select, Text, TextField } from "@shopify/polaris";
import React from "react";

export const DynamicHeading = ({ option, handleChangeValue }) => {
    return (
        <BlockStack gap={400}>
            {/* <BlockStack gap={100}>
                <div class="Polaris-Label">
                    <label class="Polaris-Label__Text">
                        Content
                    </label>
                </div>
                <Box paddingBlockEnd={100}  borderColor="border" borderWidth="025" borderRadius="200">
                    <Box padding={100} background="subdued" borderStartStartRadius="200" borderStartEndRadius="200">
                        <Button>Personalize</Button>
                    </Box>
                    <Divider />
                </Box>
            </BlockStack> */}
            <TextField
                label="Content"
                value={option?.heading_content}
                onChange={(value) =>
                    handleChangeValue("heading_content", value, option.id)
                }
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
                onChange={(value) =>
                    handleChangeValue("heading_alignment", value, option?.id)
                }
                value={option?.heading_alignment}
            />
        </BlockStack>
    );
};
