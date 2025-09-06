import { Button, Checkbox, LegacyStack, Select, TextField } from "@shopify/polaris";
import React from "react";

export const DynamicBanner = ({ option, convertNumberToBoolean, handleChangeValue, handleChangeCheckbox }) => {
    return (
        <LegacyStack vertical>
            <LegacyStack.Item>
                <TextField
                    label="Title"
                    value={option?.banner_title}
                    onChange={(
                        value
                    ) =>
                        handleChangeValue(
                            "banner_title",
                            value,
                            option?.id
                        )
                    }
                    autoComplete="off"
                />
            </LegacyStack.Item>
            <LegacyStack.Item>
                <TextField
                    label="Content*"
                    value={option?.banner_content}
                    onChange={(
                        value
                    ) =>
                        handleChangeValue(
                            "banner_content",
                            value,
                            option?.id
                        )
                    }
                    multiline={4}
                    autoComplete="off"
                />
            </LegacyStack.Item>
            <LegacyStack.Item>
                <Select
                    label="Banner status"
                    options={[
                        {
                            label: "Info banner",
                            value: "info",
                        },
                        {
                            label: "Critical banner",
                            value: "critical",
                        },
                        {
                            label: "Warning banner",
                            value: "warning",
                        },
                        {
                            label: "Success banner",
                            value: "success",
                        },
                        {
                            label: "Plain banner",
                            value: "",
                        },
                    ]}
                    onChange={(
                        value
                    ) =>
                        handleChangeValue(
                            "banner_status",
                            value,
                            option?.id
                        )
                    }
                    value={option?.banner_status}
                />
            </LegacyStack.Item>
            <LegacyStack.Item>
                <TextField
                    label="Button label"
                    value={option?.banner_button_label}
                    onChange={(
                        value
                    ) =>
                        handleChangeValue(
                            "banner_button_label",
                            value,
                            option?.id
                        )
                    }
                    autoComplete="off"
                    helpText="Optionally show a button"
                />
            </LegacyStack.Item>
            <LegacyStack.Item>
                <TextField
                    label="Button url"
                    value={option?.banner_button_url}
                    onChange={(
                        value
                    ) =>
                        handleChangeValue(
                            "banner_button_url",
                            value,
                            option?.id
                        )
                    }
                    autoComplete="off"
                    helpText="Url will open in a new tab."
                />
            </LegacyStack.Item>
            <LegacyStack.Item>
                    <Checkbox
                        label="Collapse banner"
                        checked={convertNumberToBoolean(option?.banner_collapse_banner)}
                        onChange={() =>
                            handleChangeCheckbox(
                                "banner_collapse_banner",
                                option?.banner_collapse_banner,
                                option?.id,
                            )
                        }
                        helpText="Collapses the banner by default. Requires a banner title."
                    />
                </LegacyStack.Item>
        </LegacyStack>
    );
};
