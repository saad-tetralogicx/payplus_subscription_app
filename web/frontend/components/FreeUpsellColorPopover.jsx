import { BlockStack, Box, Button, ColorPicker, LegacyStack, Popover, Text, TextField } from "@shopify/polaris";
import React from "react";

export const FreeUpsellColorPopover = ({
  title,
  popoverActive,
  togglePopoverActive,
  colorPicker,
  barColor,
  handleColorChange,
  handleClearButtonClick,
  colorPickerFunc,
}) => {
  return (
    <Popover
      active={popoverActive}
      activator={
        <Button onClick={togglePopoverActive} size="medium" textAlign="left">
          <Text as="span" variant="bodySm" fontWeight="medium">
            <LegacyStack wrap={false}>
              <LegacyStack.Item>
                <div
                  style={{
                    background:
                      "repeating-conic-gradient(var(--p-surface) 0 25%,var(--p-surface-neutral-subdued) 0 50%) 50% /.5rem .5rem",
                    borderRadius: "50%",
                    boxShadow: "rgba(0, 0, 0, 0.19) 0px 0px 0px 1px inset",
                    width: "2.2rem",
                    height: "2.2rem",
                  }}
                >
                  <div
                    style={{
                      width: "100%",
                      height: "100%",
                      borderRadius: "inherit",
                      boxShadow: "inherit",
                      background: `#${barColor}`,
                    }}
                  ></div>
                </div>
              </LegacyStack.Item>
              <LegacyStack.Item fill>
                <Box>
                  <LegacyStack vertical spacing="extraTight">
                    <LegacyStack.Item>
                      <BlockStack>
                        <Text variant="headingMd">{title}</Text>
                        <Text variant="bodySm">{`#${barColor}`}</Text>
                      </BlockStack>
                    </LegacyStack.Item>
                  </LegacyStack>
                </Box>
              </LegacyStack.Item>
            </LegacyStack>
          </Text>
        </Button>
      }
      autofocusTarget="first-node"
      onClose={togglePopoverActive}
    >
      <Popover.Section>
        <BlockStack gap={"400"}>
          <ColorPicker onChange={(newColor) => colorPickerFunc(newColor)} color={colorPicker} />
          <LegacyStack spacing="tight">
            <LegacyStack.Item>
              <div
                style={{
                  background:
                    "repeating-conic-gradient(var(--p-surface) 0 25%,var(--p-surface-neutral-subdued) 0 50%) 50% /.5rem .5rem",
                  borderRadius: "3px",
                  boxShadow: "rgba(0, 0, 0, 0.19) 0px 0px 0px 1px inset",
                  width: "2.2rem",
                  height: "2.2rem",
                }}
              >
                <div
                  style={{
                    width: "100%",
                    height: "100%",
                    borderRadius: "inherit",
                    boxShadow: "inherit",
                    background: `#${barColor}`,
                  }}
                ></div>
              </div>
            </LegacyStack.Item>
            <LegacyStack.Item fill>
              <div
                style={{
                  maxWidth: "148px",
                }}
              >
                <TextField
                  label="Color"
                  labelHidden
                  autoComplete="off"
                  prefix="#"
                  value={barColor}
                  onChange={(value) => handleColorChange(value)}
                  clearButton
                  onClearButtonClick={handleClearButtonClick}
                />
              </div>
            </LegacyStack.Item>
          </LegacyStack>
        </BlockStack>
      </Popover.Section>
    </Popover>
  );
};
