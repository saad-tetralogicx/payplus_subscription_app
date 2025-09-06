import {
  Box,
  Button,
  ButtonGroup,
  Checkbox,
  InlineGrid,
  InlineStack,
  LegacyStack,
  Link,
  Modal,
  Popover,
  Scrollable,
  Text,
  TextField,
} from "@shopify/polaris";
import React from "react";

export const DynamicImagePopover = ({
  option,
  field,
  selectedImageId,
  handleSelect,
  handleSelectImageDone,
  mediaImages,
  popoverActive,
  togglePopoverActive,
}) => {
  return (
    <Popover
      preferredPosition="above"
      fluidContent
      active={popoverActive}
      activator={<Button onClick={togglePopoverActive}>Select Image</Button>}
      autofocusTarget="first-node"
      onClose={togglePopoverActive}
    >
      <Popover.Pane fixed>
        <Popover.Section>
          <Box paddingBlockStart={200} paddingBlockEnd={150} paddingInlineStart={300} paddingInlineEnd={300}>
            <InlineStack align="space-between">
              <TextField labelHidden placeholder="Search image" />
              <ButtonGroup>
                <Button onClick={togglePopoverActive}>Cancel</Button>
                <Button variant="primary" onClick={() => handleSelectImageDone(field, option?.id)}>
                  Done
                </Button>
              </ButtonGroup>
            </InlineStack>
          </Box>
        </Popover.Section>
      </Popover.Pane>
      <Scrollable>
        <Scrollable
          style={{
            position: "relative",
            height: "500px",
            maxHeight: "100%",
          }}
        >
          <Modal.Section>
            <Box as="section">
              <LegacyStack vertical>
                <LegacyStack.Item>
                  <Text as="p" variant="bodySm" tone="subdued">
                    You can upload a new image to your store under{" "}
                    <Text as="span" variant="bodyMd">
                      <Link
                        removeUnderline
                        url="https://kemana-candidates.myshopify.com/admin/content/files"
                        target="_blank"
                      >
                        Content → Files
                      </Link>
                    </Text>
                  </Text>
                </LegacyStack.Item>
                <LegacyStack.Item>
                  <LegacyStack vertical>
                    <LegacyStack.Item>
                      <InlineGrid
                        columns={{
                          xs: "repeat(3, minmax(0, 1fr))",
                        }}
                        gap={400}
                      >
                        {mediaImages?.map((file, index) => (
                          <button
                            key={index}
                            style={{
                              position: "relative",
                              border: "0px",
                              backgroundImage:
                                "linear-gradient(45deg, rgb(223, 227, 232) 25%, rgba(0, 0, 0, 0) 0px, rgba(0, 0, 0, 0) 75%, rgb(223, 227, 232) 0px, rgb(223, 227, 232)), linear-gradient(45deg, rgb(223, 227, 232) 25%, rgb(255, 255, 255) 0px, rgb(255, 255, 255) 75%, rgb(223, 227, 232) 0px, rgb(223, 227, 232))",
                              backgroundPosition: "0px 0px, 0.375rem 0.375rem",
                              backgroundSize: "0.75rem 0.75rem",
                              borderRadius: "3px",
                              cursor: "pointer",
                              height: "200px",
                              width: "250px",
                            }}
                            onClick={() => handleSelect(file?.src, file?.id)}
                          >
                            <div
                              style={{
                                position: "absolute",
                                top: "1px",
                                left: "1px",
                                zIndex: "1",
                              }}
                            >
                              <Checkbox
                                labelHidden
                                checked={file?.id === selectedImageId}
                                onChange={() => handleSelect(file?.src, file?.id)}
                              />
                            </div>
                            <img
                              src={file?.src}
                              alt=""
                              style={{
                                borderRadius: "3px",
                                maxHeight: "200px",
                                maxWidth: "100%",
                              }}
                            />
                          </button>
                        ))}
                      </InlineGrid>
                    </LegacyStack.Item>
                    <LegacyStack.Item></LegacyStack.Item>
                    <LegacyStack.Item>
                      <Button size="medium" fullWidth textAlign="center">
                        Load more
                      </Button>
                    </LegacyStack.Item>
                  </LegacyStack>
                </LegacyStack.Item>
              </LegacyStack>
            </Box>
          </Modal.Section>
        </Scrollable>
      </Scrollable>
    </Popover>
  );
};
