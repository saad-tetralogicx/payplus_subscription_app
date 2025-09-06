import { Card, Icon, OptionList, Popover, TextField } from "@shopify/polaris";
import { CalendarMinor, ClockMinor } from "@shopify/polaris-icons";
import React, { useState } from "react";

export default function TimePicker({ label, selected, onChange, handleInputValueChange }) {
  console.log("selectedselectedselected", selected);
  const [visible, setVisible] = useState(false);
  function handleOnClose() {
    setVisible(false);
  }

  const generateTimeOptions = () => {
    let options = [];
    for (let hour = 12; hour <= 23; hour++) {
      for (let minute = 0; minute <= 30; minute += 15) {
        // Incrementing by 15 minutes for readability
        let amPm = hour >= 12 ? "PM" : "AM";
        let formattedHour = hour % 12 || 12;
        let formattedMinute = minute === 0 ? "00" : minute;
        options.push({ value: `${formattedHour}:${formattedMinute} ${amPm}`, label: `${formattedHour}:${formattedMinute} ${amPm}` });
      }
    }
    return options;
  };
  return (
    <Popover
      active={visible}
      autofocusTarget="none"
      preferredAlignment="left"
      fullWidth
      preferInputActivator={false}
      preferredPosition="below"
      preventCloseOnChildOverlayClick
      onClose={handleOnClose}
      activator={
        <TextField
          role="combobox"
          type="text"
          label={label}
          prefix={<Icon source={ClockMinor} />}
          value={selected[0]}
          onFocus={() => setVisible(true)}
          onChange={(value) => handleInputValueChange([value])}
          autoComplete="off"
          placeholder="Enter time"
        />
      }
    >
      <OptionList
        onChange={(selected) => onChange(selected)}
        options={[
          { value: "12:00 AM", label: "12:00 AM" },
          { value: "12:30 AM", label: "12:30 AM" },
          { value: "1:00 AM", label: "1:00 AM" },
          { value: "1:30 AM", label: "1:30 AM" },
          { value: "2:00 AM", label: "2:00 AM" },
          { value: "2:30 AM", label: "2:30 AM" },
          { value: "3:00 AM", label: "3:00 AM" },
          { value: "3:30 AM", label: "3:30 AM" },
          { value: "4:00 AM", label: "4:00 AM" },
          { value: "4:30 AM", label: "4:30 AM" },
          { value: "5:00 AM", label: "5:00 AM" },
          { value: "5:30 AM", label: "5:30 AM" },
          { value: "6:00 AM", label: "6:00 AM" },
          { value: "6:30 AM", label: "6:30 AM" },
          { value: "7:00 AM", label: "7:00 AM" },
          { value: "7:30 AM", label: "7:30 AM" },
          { value: "8:00 AM", label: "8:00 AM" },
          { value: "8:30 AM", label: "8:30 AM" },
          { value: "9:00 AM", label: "9:00 AM" },
          { value: "9:30 AM", label: "9:30 AM" },
          { value: "10:00 AM", label: "10:00 AM" },
          { value: "10:30 AM", label: "10:30 AM" },
          { value: "11:00 AM", label: "11:00 AM" },
          { value: "11:30 AM", label: "11:30 AM" },
          { value: "12:00 PM", label: "12:00 PM" },
          { value: "12:30 PM", label: "12:30 PM" },
          { value: "1:00 PM", label: "1:00 PM" },
          { value: "1:30 PM", label: "1:30 PM" },
          { value: "2:00 PM", label: "2:00 PM" },
          { value: "2:30 PM", label: "2:30 PM" },
          { value: "3:00 PM", label: "3:00 PM" },
          { value: "3:30 PM", label: "3:30 PM" },
          { value: "4:00 PM", label: "4:00 PM" },
          { value: "4:30 PM", label: "4:30 PM" },
          { value: "5:00 PM", label: "5:00 PM" },
          { value: "5:30 PM", label: "5:30 PM" },
          { value: "6:00 PM", label: "6:00 PM" },
          { value: "6:30 PM", label: "6:30 PM" },
          { value: "7:00 PM", label: "7:00 PM" },
          { value: "7:30 PM", label: "7:30 PM" },
          { value: "8:00 PM", label: "8:00 PM" },
          { value: "8:30 PM", label: "8:30 PM" },
          { value: "9:00 PM", label: "9:00 PM" },
          { value: "9:30 PM", label: "9:30 PM" },
          { value: "10:00 PM", label: "10:00 PM" },
          { value: "10:30 PM", label: "10:30 PM" },
          { value: "11:00 PM", label: "11:00 PM" },
          { value: "11:30 PM", label: "11:30 PM" },
        ]}
        selected={selected}
      />
    </Popover>
  );
}
