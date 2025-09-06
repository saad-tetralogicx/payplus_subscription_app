import { Box, Card, DatePicker, Icon, Popover, TextField } from "@shopify/polaris";
import { CalendarMinor } from "@shopify/polaris-icons";
import { useEffect, useRef, useState } from "react";
import React from "react";

export default function DatePicking({ label, selectedDate, handleDateSelection, handleInputValueChange }) {
  const [visible, setVisible] = useState(false);
  const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
  let date = selectedDate ? new Date(selectedDate) : new Date();
  const currentDate = new Date();

  if (!dateRegex.test(selectedDate)) {
    date = new Date(); // If not in correct format, set it to current date
  }

  const [{ month, year }, setDate] = useState({
    month: date?.getMonth(),
    year: date?.getFullYear(),
  });

  useEffect(() => {
    if (selectedDate) {
      setDate({
        month: date.getMonth(),
        year: date.getFullYear(),
      });
    }
  }, [selectedDate]);

  function handleOnClose() {
    setVisible(false);
  }

  function handleMonthChange(month, year) {
    setDate({ month, year });
  }

  const disableDatesBefore = new Date(currentDate.setHours(0, 0, 0, 0));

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
          prefix={<Icon source={CalendarMinor} />}
          value={selectedDate}
          onFocus={() => setVisible(true)}
          onChange={(value) => handleInputValueChange(value)}
          autoComplete="off"
          placeholder="YYYY-MM-DD"
        />
      }
    >
      <Card>
        <DatePicker
          month={month}
          year={year}
          selected={date}
          onMonthChange={handleMonthChange}
          // disableDatesBefore={disableDatesBefore}
          onChange={(newDate) => {
            handleDateSelection(newDate);
            setVisible(false);
          }}
        />
      </Card>
    </Popover>
  );
}
