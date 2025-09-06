import { Button, Card, Checkbox, InlineGrid, LegacyStack, Select, Text, TextField } from "@shopify/polaris";
import { DeleteMinor } from "@shopify/polaris-icons";
import React from "react";

export const AccordionTab = ({
  key,
  tab,
  index,
  option,
  convertNumberToBoolean,
  handleChangeRemoveTab,
  handleChangeValueAccordion,
  handleChangeCheckboxAccordion,
}) => {
  return (
    <Card key={key}>
      <InlineGrid columns="1fr auto">
        <Text as="h3" variant="headingSm" fontWeight="medium">
          {`Tab ${index + 1}`}
        </Text>
        <Button
          icon={DeleteMinor}
          variant="tertiary"
          tone="critical"
          size="medium"
          onClick={() => handleChangeRemoveTab(option?.id, index)}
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
                ]}
                onChange={(value) => handleChangeValueAccordion("icon", option?.id, index, value)}
                value={tab?.icon}
              />
            </LegacyStack.Item>
            {tab?.icon === "shopify_icon" && (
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
                  onChange={(value) => handleChangeValueAccordion("icon_type", option?.id, index, value)}
                  value={tab?.icon_type}
                />
              </LegacyStack.Item>
            )}
          </LegacyStack>
        </LegacyStack.Item>
        <LegacyStack.Item>
          <TextField
            label="Title"
            value={tab?.title}
            onChange={(value) => handleChangeValueAccordion("title", option.id, index, value)}
            autoComplete="off"
          />
        </LegacyStack.Item>
        <LegacyStack.Item>
          <TextField
            label="Description content"
            value={tab?.description_content}
            onChange={(value) => handleChangeValueAccordion("description_content", option.id, index, value)}
            multiline={4}
            autoComplete="off"
          />
        </LegacyStack.Item>

        <LegacyStack.Item>
          <Checkbox
            label="Auto expand"
            checked={convertNumberToBoolean(tab?.auto_expand)}
            onChange={() => handleChangeCheckboxAccordion(option?.id, index, tab?.auto_expand)}
          />
        </LegacyStack.Item>
      </LegacyStack>
    </Card>
  );
};
