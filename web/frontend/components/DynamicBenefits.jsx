import {
    Button,
    Card,
    Checkbox,
    InlineGrid,
    LegacyStack,
    Select,
    Text,
    TextField,
} from "@shopify/polaris";
import { DeleteMinor } from "@shopify/polaris-icons";
import React from "react";

export const DynamicBenefits = ({
    key,
    benefit,
    index,
    option,
    handleChangeRemoveBenefit,
    handleChangeValueBenefits,
}) => {
    return (
        <Card key={key}>
            <InlineGrid columns="1fr auto">
                <Text as="h3" variant="headingSm" fontWeight="medium">
                    {`Benefit ${index + 1}`}
                </Text>
                <Button
                    icon={DeleteMinor}
                    variant="tertiary"
                    tone="critical"
                    size="medium"
                    onClick={() => handleChangeRemoveBenefit(option?.id, index)}
                    accessibilityLabel="Delete"
                />
            </InlineGrid>
            <LegacyStack vertical>
                <LegacyStack.Item>
                    <LegacyStack>
                        <LegacyStack.Item>
                            <Select
                                label="Icon"
                                options={[
                                    {
                                        label: "No icon",
                                        value: "no_icon",
                                    },
                                    {
                                        label: "Shopify icon",
                                        value: "shopify_icon",
                                    },
                                    {
                                        label: "Image url",
                                        value: "image_url",
                                    },
                                    {
                                        label: "SVG code",
                                        value: "svg_code",
                                    },
                                ]}
                                onChange={(value) =>
                                    handleChangeValueBenefits(
                                        "icon",
                                        option?.id,
                                        index,
                                        value
                                    )
                                }
                                value={benefit?.icon}
                            />
                        </LegacyStack.Item>
                        {benefit?.icon === "shopify_icon" ? (
                            <LegacyStack.Item fill>
                                {" "}
                                <Select
                                    label="Icon type"
                                    options={[
                                        {
                                            label: "No",
                                            value: "no",
                                        },
                                        {
                                            label: "arrowLeft",
                                            value: "arrowLeft",
                                        },
                                        {
                                            label: "arrowRight",
                                            value: "arrowRight",
                                        },
                                        {
                                            label: "arrowUp",
                                            value: "arrowUp",
                                        },
                                    ]}
                                    onChange={(value) =>
                                        handleChangeValueBenefits(
                                            "icon_type",
                                            option?.id,
                                            index,
                                            value
                                        )
                                    }
                                    value={benefit?.icon_type}
                                />
                            </LegacyStack.Item>
                        ) : benefit?.icon === "image_url" ? (
                            <LegacyStack.Item fill>
                                <TextField
                                    label="Image url"
                                    value={benefit?.image_url}
                                    onChange={(value) =>
                                        handleChangeValueBenefits(
                                            "image_url",
                                            option.id,
                                            index,
                                            value
                                        )
                                    }
                                    autoComplete="off"
                                />
                            </LegacyStack.Item>
                        ) : benefit?.icon === "svg_code" ? (
                            <LegacyStack.Item fill>
                                <TextField
                                    label="SVG code"
                                    value={benefit?.svg_code}
                                    onChange={(value) =>
                                        handleChangeValueBenefits(
                                            "svg_code",
                                            option.id,
                                            index,
                                            value
                                        )
                                    }
                                    autoComplete="off"
                                    placeholder="<svg>...</svg>"
                                />
                            </LegacyStack.Item>
                        ) : (
                            ""
                        )}
                    </LegacyStack>
                </LegacyStack.Item>
                <LegacyStack.Item>
                    <TextField
                        label="Title"
                        value={benefit?.title}
                        onChange={(value) =>
                            handleChangeValueBenefits(
                                "title",
                                option.id,
                                index,
                                value
                            )
                        }
                        autoComplete="off"
                    />
                </LegacyStack.Item>
                <LegacyStack.Item>
                    <TextField
                        label="Description"
                        value={benefit?.description_content}
                        onChange={(value) =>
                            handleChangeValueBenefits(
                                "description_content",
                                option.id,
                                index,
                                value
                            )
                        }
                        multiline={4}
                        autoComplete="off"
                    />
                </LegacyStack.Item>
            </LegacyStack>
        </Card>
    );
};
