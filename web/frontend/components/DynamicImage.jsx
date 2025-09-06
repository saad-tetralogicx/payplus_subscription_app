import {
    ActionList,
    BlockStack,
    Box,
    Button,
    ButtonGroup,
    Checkbox,
    Divider,
    InlineGrid,
    InlineStack,
    LegacyStack,
    Link,
    Modal,
    Popover,
    Scrollable,
    Select,
    Text,
    TextField,
} from "@shopify/polaris";
import React, { useCallback, useState } from "react";
import { DynamicImagePopover } from "./DynamicImagePopover";

export const DynamicImage = ({
    selectedImageId,
    handleSelect,
    handleSelectImageDone,
    mediaImages,
    option,
    handleChangeValue,
    handleChangeCheckbox,
    convertNumberToBoolean,
}) => {
    console.log("optionoptionoptionoptionoption", option);
    const [popoverActiveDesktop, setPopoverActiveDesktop] = useState(false);
    const [popoverActiveMobile, setPopoverActiveMobile] = useState(false);

    const togglePopoverActiveDesktop = useCallback(
        () =>
            setPopoverActiveDesktop(
                (popoverActiveDesktop) => !popoverActiveDesktop
            ),
        []
    );
    const togglePopoverActiveMobile = useCallback(
        () =>
            setPopoverActiveMobile(
                (popoverActiveMobile) => !popoverActiveMobile
            ),
        []
    );

    return (
        <BlockStack gap={400}>
            <BlockStack gap={300}>
                <BlockStack gap={100}>
                    <div class="Polaris-Label">
                        <label
                            id="undefinedLabel"
                            class="Polaris-Label__Text Polaris-Label__RequiredIndicator"
                        >
                            Desktop image
                        </label>
                    </div>
                    <LegacyStack spacing="none">
                        <LegacyStack.Item fill>
                            <Box
                                background="bg"
                                borderRadius="200"
                                borderWidth="025"
                                borderColor="border"
                            >
                                {option?.desktop_image !== "" ? (
                                    <div
                                        style={{
                                            position: "relative",
                                            display: "flex",
                                            padding: "0.5rem",
                                        }}
                                    >
                                        <img
                                            alt="desktop_image"
                                            src={option?.desktop_image}
                                            style={{
                                                display: "block",
                                                maxWidth: "100%",
                                                maxHeight: "250px",
                                                minHeight: "100px",
                                                marginBottom: " 0.5rem",
                                            }}
                                        />
                                    </div>
                                ) : (
                                    <div
                                        style={{
                                            width: "100%",
                                            display: "flex",
                                            alignItems: "center",
                                            flexDirection: "column",
                                            justifyContent: "center",
                                            minHeight: "120px",
                                        }}
                                    >
                                        <DynamicImagePopover
                                            option={option}
                                            field="desktop_image"
                                            selectedImageId={selectedImageId}
                                            handleSelect={handleSelect}
                                            handleSelectImageDone={
                                                handleSelectImageDone
                                            }
                                            mediaImages={mediaImages}
                                            popoverActive={popoverActiveDesktop}
                                            togglePopoverActive={
                                                togglePopoverActiveDesktop
                                            }
                                        />
                                    </div>
                                )}
                            </Box>
                        </LegacyStack.Item>
                    </LegacyStack>
                </BlockStack>
                <BlockStack gap={100}>
                    <div class="Polaris-Label">
                        <label
                            id="undefinedLabel"
                            class="Polaris-Label__Text Polaris-Label__RequiredIndicator"
                        >
                            Mobile image (optional)
                        </label>
                    </div>
                    <LegacyStack spacing="none">
                        <LegacyStack.Item fill>
                            <Box
                                background="bg"
                                borderRadius="200"
                                borderWidth="025"
                                borderColor="border"
                            >
                                {option?.mobile_image !== "" ? (
                                    <div
                                        style={{
                                            position: "relative",
                                            display: "flex",
                                            padding: "0.5rem",
                                        }}
                                    >
                                        <img
                                            alt="mobile_image"
                                            src={option?.mobile_image}
                                            style={{
                                                display: "block",
                                                maxWidth: "100%",
                                                maxHeight: "250px",
                                                minHeight: "100px",
                                                marginBottom: " 0.5rem",
                                            }}
                                        />
                                    </div>
                                ) : (
                                    <div
                                        style={{
                                            width: "100%",
                                            display: "flex",
                                            alignItems: "center",
                                            flexDirection: "column",
                                            justifyContent: "center",
                                            minHeight: "120px",
                                        }}
                                    >
                                        <DynamicImagePopover
                                            option={option}
                                            field="mobile_image"
                                            selectedImageId={selectedImageId}
                                            handleSelect={handleSelect}
                                            handleSelectImageDone={
                                                handleSelectImageDone
                                            }
                                            mediaImages={mediaImages}
                                            popoverActive={popoverActiveMobile}
                                            togglePopoverActive={
                                                togglePopoverActiveMobile
                                            }
                                        />
                                    </div>
                                )}
                            </Box>
                        </LegacyStack.Item>
                    </LegacyStack>
                    <Text as="p" variant="bodySm" tone="subdued">
                        If you don't upload a mobile image, the desktop image
                        will be used instead.
                    </Text>
                </BlockStack>
                <Box
                    background="bg-fill"
                    borderColor="border"
                    borderStyle="solid"
                    borderWidth="025"
                    borderRadius="200"
                >
                    <Box
                        background="bg-fill"
                        borderStartStartRadius="200"
                        borderStartEndRadius="200"
                        borderColor="border"
                        borderEndStartRadius={
                            option?.make_image_clickable == 1 ? "0" : "200"
                        }
                        borderEndEndRadius={
                            option?.make_image_clickable == 1 ? "0" : "200"
                        }
                        borderBlockEndWidth="025"
                        padding={300}
                    >
                        <Text variant="headingSm">
                            <Checkbox
                                label="Make image clickable"
                                checked={convertNumberToBoolean(
                                    option?.make_image_clickable
                                )}
                                onChange={() =>
                                    handleChangeCheckbox(
                                        "make_image_clickable",
                                        option?.make_image_clickable,
                                        option?.id
                                    )
                                }
                            />
                        </Text>
                    </Box>
                    {option?.make_image_clickable == 1 && (
                        <Box
                            background="bg-fill"
                            borderStartStartRadius="200"
                            borderStartEndRadius="200"
                            borderEndStartRadius="200"
                            borderEndEndRadius="200"
                            padding={300}
                        >
                            <BlockStack gap={400}>
                                <TextField
                                    label="Link url"
                                    value={option?.image_link_url}
                                    onChange={(value) =>
                                        handleChangeValue(
                                            "image_link_url",
                                            value,
                                            option.id
                                        )
                                    }
                                    autoComplete="off"
                                    helpText="Url will open in a new tab"
                                />
                                <Checkbox
                                    label="Open link in new tab"
                                    checked={convertNumberToBoolean(
                                        option?.image_open_link_in_new_tab
                                    )}
                                    onChange={() =>
                                        handleChangeCheckbox(
                                            "image_open_link_in_new_tab",
                                            option?.image_open_link_in_new_tab,
                                            option?.id
                                        )
                                    }
                                />
                            </BlockStack>
                        </Box>
                    )}
                </Box>
            </BlockStack>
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
                    handleChangeValue("image_alignment", value, option?.id)
                }
                value={option?.image_alignment}
            />
            <Select
                label="Alignment"
                options={[
                    {
                        label: "None",
                        value: "none",
                    },
                    {
                        label: "Base",
                        value: "base",
                    },
                    {
                        label: "Tight",
                        value: "tight",
                    },
                    {
                        label: "Small",
                        value: "small",
                    },
                    {
                        label: "Large",
                        value: "large",
                    },
                    {
                        label: "Loose",
                        value: "loose",
                    },
                    {
                        label: "Fully rounded",
                        value: "fullyRounded",
                    },
                    {
                        label: "Tight",
                        value: "Tight",
                    },
                ]}
                onChange={(value) =>
                    handleChangeValue("image_border_radius", value, option?.id)
                }
                value={option?.image_border_radius}
            />
            <Select
                label="Alignment"
                options={[
                    {
                        label: "None",
                        value: "none",
                    },
                    {
                        label: "Base",
                        value: "base",
                    },
                ]}
                onChange={(value) =>
                    handleChangeValue("image_shadow_border", value, option?.id)
                }
                value={option?.image_shadow_border}
            />
            <BlockStack gap={100}>
                <div class="Polaris-Label">
                    <label id="undefinedLabel" class="Polaris-Label__Text">
                        Image max width
                    </label>
                </div>
                <InlineGrid columns={{ xs: "auto 1fr" }} gap={200}>
                    <Select
                        labelHidden
                        label="Image max width"
                        options={[
                            {
                                label: "Fill",
                                value: "fill",
                            },
                            {
                                label: "Pixels",
                                value: "pixels",
                            },
                            {
                                label: "Percentage",
                                value: "percentage",
                            },
                        ]}
                        onChange={(value) =>
                            handleChangeValue(
                                "image_max_width_type",
                                value,
                                option?.id
                            )
                        }
                        value={option?.image_max_width_type}
                    />
                    {option?.image_max_width_type === "fill" ? (
                        <TextField
                            label=""
                            labelHidden
                            value="100"
                            autoComplete="off"
                            readOnly
                            suffix="%"
                            helpText="Image will be 100% of it's natural size."
                        />
                    ) : option?.image_max_width_type === "pixels" ? (
                        <TextField
                            type="number"
                            label=""
                            labelHidden
                            value={option?.image_width_pixels}
                            onChange={(value) =>
                                handleChangeValue(
                                    "image_width_pixels",
                                    value,
                                    option?.id
                                )
                            }
                            autoComplete="off"
                            suffix="px"
                        />
                    ) : (
                        <TextField
                            label=""
                            labelHidden
                            type="number"
                            max={100}
                            min={0}
                            value={option?.image_width_percentage}
                            onChange={(value) =>
                                handleChangeValue(
                                    "image_width_percentage",
                                    value,
                                    option?.id
                                )
                            }
                            autoComplete="off"
                            suffix="%"
                            helpText="Image will be 100% of it's natural size."
                        />
                    )}
                </InlineGrid>
            </BlockStack>
            {/* <LegacyStack>
                <LegacyStack.Item>
             
                {option?.image_max_width_type === "fill" ? (
                    <LegacyStack.Item fill>
                        <TextField
                            label=""
                            // labelHidden
                            value="100"
                            disabled
                            autoComplete="off"
                        />
                    </LegacyStack.Item>
                ) : (
                    ""
                )}
            </LegacyStack> */}
        </BlockStack>
    );
};
