import React, { useState, useCallback, useMemo, useEffect } from "react";
import { Autocomplete, Icon, InlineError } from "@shopify/polaris";
import { SearchMajor, SelectMinor } from "@shopify/polaris-icons";

const ReusableAutocomplete = ({
  initialOptions = [],
  selectedDefaultValue = [],
  label = "Select",
  placeholder = "Search",
  helpText = "",
  onSelectionChange,
  error,
}) => {
  const [selectedOptions, setSelectedOptions] = useState(selectedDefaultValue);
  const [inputValue, setInputValue] = useState("");
  const [options, setOptions] = useState(initialOptions);

  const deselectedOptions = useMemo(() => initialOptions, [initialOptions]);

  // Update options when initialOptions change
  useEffect(() => {
    setOptions(initialOptions);
  }, [initialOptions]);

  // Update selected value if the parent passes a new one (e.g., when data is pre-filled)
  useEffect(() => {
    setSelectedOptions(selectedDefaultValue);
    const matchedOption = options.find((option) => option.value == selectedDefaultValue[0])?.label;
    setInputValue(matchedOption || "");
  }, []);

  const updateText = useCallback(
    (value) => {
      setInputValue(value);

      if (value === "") {
        setOptions(deselectedOptions);
        return;
      }

      const filterRegex = new RegExp(value, "i");
      const resultOptions = deselectedOptions.filter((option) => option.label.match(filterRegex));

      setOptions(resultOptions);
    },
    [deselectedOptions],
  );

  const updateSelection = useCallback(
    (selected) => {
      const selectedValue = selected.map((selectedItem) => {
        const matchedOption = options.find((option) => option.value.match(selectedItem));
        return matchedOption && matchedOption.label;
      });

      setSelectedOptions(selected);
      setInputValue(selectedValue[0] || "");

      if (onSelectionChange) {
        onSelectionChange(selected);
      }
    },
    [options, onSelectionChange],
  );

  const textField = (
    <div className="custom-input">
      <Autocomplete.TextField
        // onChange={updateText}
        label={label}
        value={inputValue}
        suffix={<Icon source={SelectMinor} tone="base" />}
        placeholder={placeholder}
        helpText={helpText}
        autoComplete="off"
        error={error} // Inline error handling
      />
    </div>
  );

  return <Autocomplete options={options} selected={selectedOptions} onSelect={updateSelection} textField={textField} />;
};

export default ReusableAutocomplete;
