import { BlockStack, Box, Card, DatePicker, Icon, Popover, TextField } from "@shopify/polaris";
import { CalendarMajor } from "@shopify/polaris-icons";
import React, { useState, useRef, useEffect } from "react";

// Utility functions for UTC date handling
function formatDateToUTC(date) {
  if (!date) return "";
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function convertLocalToUTC(date) {
  if (!date) return null;
  return new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate(), 0, 0, 0, 0));
}

function convertUTCToLocal(date) {
  if (!date) return null;
  return new Date(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
}

function formatDateToLocal(date) {
  // Get the year, month, and day in the local timezone
  const year = date?.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function CustomDatePicker({ label = "Start date", selectedDate, onDateChange }) {
  const [visible, setVisible] = useState(false);
  const [{ month, year }, setDate] = useState({
    month: selectedDate ? selectedDate.getUTCMonth() : new Date().getUTCMonth(),
    year: selectedDate ? selectedDate.getUTCFullYear() : new Date().getUTCFullYear(),
  });

  function handleInputValueChange() {
    console.log("handleInputValueChange");
  }

  function handleOnClose({ relatedTarget }) {
    setVisible(false);
  }

  function handleMonthChange(month, year) {
    setDate({ month, year });
  }

  function handleDateSelection({ end: newSelectedDate }) {
    // Convert the selected date to UTC midnight
    const utcDate = new Date(
      Date.UTC(newSelectedDate.getFullYear(), newSelectedDate.getMonth(), newSelectedDate.getDate()),
    );
    onDateChange(utcDate); // Send the selected date to the parent component
    setVisible(false);
  }

  useEffect(() => {
    if (selectedDate) {
      setDate({
        month: selectedDate.getUTCMonth(),
        year: selectedDate.getUTCFullYear(),
      });
    }
  }, [selectedDate]);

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
          label={label}
          prefix={<Icon source={CalendarMajor} />}
          value={formatDateToUTC(selectedDate)}
          onFocus={() => setVisible(true)}
          onChange={handleInputValueChange}
          autoComplete="off"
        />
      }
    >
      <Card>
        <DatePicker
          month={month}
          year={year}
          selected={selectedDate}
          onMonthChange={handleMonthChange}
          onChange={handleDateSelection}
        />
      </Card>
    </Popover>
  );
}

export default CustomDatePicker;
