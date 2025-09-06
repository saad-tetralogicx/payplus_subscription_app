import { Box, InlineStack, LegacyStack, Tag, TextField } from "@shopify/polaris";
import { useState } from "react";

export function MultiTagsComponent({ placeholder, addNewTag, newTags, removeTag }) {
  const [inputValue, setInputValue] = useState("");

  const handleKeyPress = (event) => {
    const enterKeyPressed = event.keyCode === 13;
    if (enterKeyPressed) {
      event.preventDefault();
      addNewTag(inputValue);
      setInputValue("");
    }
  };

  const handleChange = (value) => {
    // const lastChar = value?.charAt(value?.length - 1);
    // if (lastChar === " ") {
    //     return addNewTag(value?.slice(0, -1));
    // }
    setInputValue(value);
  };

  let tagsToAddMarkup = null;
  if (newTags?.length > 0) {
    const tagsToAdd = newTags?.map((tag) => (
      <Tag key={tag} onRemove={() => removeTag(tag)}>
        {tag}
      </Tag>
    ));
    tagsToAddMarkup = <InlineStack gap={"200"}>{tagsToAdd}</InlineStack>;
  }

  return (
    <div className="brand-fields">
      <div className="Type-Section" onKeyDown={handleKeyPress}>
        <TextField
          id="inputValue"
          placeholder={placeholder}
          name="tags"
          value={inputValue}
          onChange={(value) => handleChange(value)}
        />
      </div>
      {newTags?.length ? (
        <Box paddingBlockStart={"200"} paddingBlockEnd={"200"}>
          {tagsToAddMarkup}
        </Box>
      ) : (
        ""
      )}
    </div>
  );
}
