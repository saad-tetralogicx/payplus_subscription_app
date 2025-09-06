import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Button,
  ButtonGroup,
  Icon,
  InlineGrid,
  InlineStack,
  Box,
  Popover,
  Select,
  Scrollable,
  OptionList,
  TextField,
  DatePicker,
  useBreakpoints,
  BlockStack,
  Text,
} from "@shopify/polaris";
import { ArrowRightMinor, CalendarMajor, ChevronLeftMinor, ChevronRightMinor } from "@shopify/polaris-icons";

export function DateRangeSelector({
  type = "days", // 'days' or 'months'
  activeDateRange,
  setActiveDateRange,
  ranges,
  onApply,
  loading,
  disableDatesAfter,
}) {
  const { mdDown } = useBreakpoints();
  const shouldShowMultiMonth = !mdDown;
  const datePickerRef = useRef(null);
  const [popoverActive, setPopoverActive] = useState(false);
  const [inputValues, setInputValues] = useState({});

  const currentDate = new Date();
  const [startYear, setStartYear] = useState(currentDate.getFullYear());
  const [startDate, setStartDate] = useState(activeDateRange?.period?.since || null);
  const [endDate, setEndDate] = useState(activeDateRange?.period?.until || null);

  const months = [
    ["Jan", "Feb", "Mar"],
    ["Apr", "May", "Jun"],
    ["Jul", "Aug", "Sep"],
    ["Oct", "Nov", "Dec"],
  ];

  // Get today's date
  const today = new Date();
  if (type === "months") {
    today.setDate(1); // First day of current month for month picker
  }
  today.setHours(0, 0, 0, 0);

  const [{ month, year }, setDate] = useState({
    month: activeDateRange?.period?.since?.getMonth(),
    year: activeDateRange?.period?.since?.getFullYear(),
  });

  function handleMonthChange(month, year) {
    setDate({ month, year });

    if (type === "months") {
      // Create dates for first and last day of selected month
      const firstDay = new Date(year, month, 1);
      const lastDay = new Date(year, month + 1, 0);

      // Don't allow future months
      if (firstDay > today) {
        return;
      }

      const newDateRange = ranges.find(
        (range) =>
          range.period.since.valueOf() === firstDay.valueOf() && range.period.until.valueOf() === lastDay.valueOf(),
      ) || {
        alias: "custom",
        title: "Custom",
        period: { since: firstDay, until: lastDay },
      };

      setActiveDateRange(newDateRange);
    }
  }

  const handleYearChange = (increment) => {
    setStartYear((prev) => prev + increment);
  };

  function handleCalendarChange({ start, end }) {
    if (type === "days") {
      const newDateRange = ranges.find(
        (range) => range.period.since.valueOf() === start.valueOf() && range.period.until.valueOf() === end.valueOf(),
      ) || {
        alias: "custom",
        title: "Custom",
        period: { since: start, until: end },
      };
      setActiveDateRange(newDateRange);
    }
  }

  function handleStartInputValueChange(value) {
    if (type !== "days") return;

    setInputValues((prev) => ({ ...prev, since: value }));
    if (isValidDate(value)) {
      const newSince = parseYearMonthDayDateString(value);
      if (newSince > today) return;

      setActiveDateRange((prev) => ({
        ...prev,
        period:
          prev.period && newSince <= prev.period.until
            ? { since: newSince, until: prev.period.until }
            : { since: newSince, until: newSince },
      }));
    }
  }

  function handleEndInputValueChange(value) {
    if (type !== "days") return;

    setInputValues((prev) => ({ ...prev, until: value }));
    if (isValidDate(value)) {
      const newUntil = parseYearMonthDayDateString(value);
      if (newUntil > today) return;

      setActiveDateRange((prev) => ({
        ...prev,
        period:
          prev.period && newUntil >= prev.period.since
            ? { since: prev.period.since, until: newUntil }
            : { since: newUntil, until: newUntil },
      }));
    }
  }

  function handleInputBlur({ relatedTarget }) {
    const isRelatedTargetWithinPopover = relatedTarget != null && isNodeWithinPopover(relatedTarget);
    // If focus moves from the TextField to the Popover
    // we don't want to close the popover
    if (isRelatedTargetWithinPopover) {
      return;
    }
    setPopoverActive(false);
  }

  function handleApply() {
    onApply()
  }

  useEffect(() => {
    if (!loading) setPopoverActive(false);
  }, [loading]);

  function formatDate(date) {
    const year = String(date?.getFullYear());
    let month = String(date?.getMonth() + 1);
    let day = String(date?.getDate());
    if (month.length < 2) {
      month = String(month).padStart(2, "0");
    }
    if (day.length < 2) {
      day = String(day).padStart(2, "0");
    }
    return [year, month, day].join("-");
  }

  useEffect(() => {
    if (activeDateRange) {
      setInputValues({
        since: formatDate(activeDateRange?.period?.since),
        until: formatDate(activeDateRange?.period?.until),
      });
      function monthDiff(referenceDate, newDate) {
        return newDate.month - referenceDate.month + 12 * (referenceDate.year - newDate.year);
      }

      const monthDifference = monthDiff(
        { year, month },
        {
          year: activeDateRange?.period?.until?.getFullYear(),
          month: activeDateRange?.period?.until?.getMonth(),
        },
      );

      if (monthDifference > 1 || monthDifference < 0) {
        setDate({
          month: activeDateRange?.period?.until?.getMonth(),
          year: activeDateRange?.period?.until?.getFullYear(),
        });
      }

      setStartDate(activeDateRange?.period?.since);
      setEndDate(activeDateRange?.period?.until);
    }
  }, [activeDateRange]);

  const buttonValue =
    type === "months"
      ? activeDateRange?.title === "Custom"
        ? `${activeDateRange?.period?.since?.toLocaleString("default", {
            month: "long",
            year: "numeric",
          })} - ${activeDateRange?.period?.until?.toLocaleString("default", { month: "long", year: "numeric" })}`
        : activeDateRange?.title
      : activeDateRange?.title === "Custom"
      ? `${activeDateRange?.period?.since?.toDateString()} - ${activeDateRange?.period?.until?.toDateString()}`
      : activeDateRange?.title;

  const handleMonthClick = (year, monthIndex) => {
    const selectedDate = new Date(year, monthIndex, 1); // Always set to first day of month

    if (!startDate || (startDate && endDate)) {
      // Start a new range
      setStartDate(selectedDate);
      setEndDate(null);
    } else {
      let newStartDate = startDate;
      let newEndDate = selectedDate;

      if (selectedDate < startDate) {
        newStartDate = selectedDate;
        newEndDate = startDate;
      }

      setStartDate(newStartDate);
      setEndDate(newEndDate);

      // Update activeDateRange when both start and end dates are set
      setActiveDateRange({
        alias: "custom",
        title: "Custom",
        period: { since: newStartDate, until: newEndDate },
      });
    }
  };

  const isMonthInRange = (year, monthIndex) => {
    if (!startDate || !endDate) return false;
    const currentDate = new Date(year, monthIndex);
    return currentDate >= startDate && currentDate <= endDate;
  };

  const isMonthSelected = (year, monthIndex) => {
    if (!startDate) return false;
    const currentDate = new Date(year, monthIndex);
    return (
      (startDate && currentDate.getTime() === startDate.getTime()) ||
      (endDate && currentDate.getTime() === endDate.getTime())
    );
  };

  const isMonthDisabled = (year, monthIndex) => {
    const currentDate = new Date(year, monthIndex);
    return currentDate > new Date();
  };

  const renderYearGrid = (year) => (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "8px" }}>
      {months.map((row, rowIndex) => (
        <React.Fragment key={rowIndex}>
          {row.map((month, colIndex) => {
            const monthIndex = rowIndex * 3 + colIndex;
            const isDisabled = isMonthDisabled(year, monthIndex);
            const isSelected = isMonthSelected(year, monthIndex);
            const isInRange = isMonthInRange(year, monthIndex);

            return (
              <Button
                key={`${year}-${monthIndex}`}
                onClick={() => !isDisabled && handleMonthClick(year, monthIndex)}
                disabled={isDisabled}
                variant={isSelected ? "primary" : "tertiary"}
                pressed={isInRange && !isSelected}
                textAlign="center"
              >
                {month}
              </Button>
            );
          })}
        </React.Fragment>
      ))}
    </div>
  );

  return (
    <Popover
      active={popoverActive}
      autofocusTarget="none"
      preferredAlignment="left"
      preferredPosition="below"
      fluidContent
      sectioned={false}
      fullHeight
      activator={
        <Button fullWidth size="slim" icon={CalendarMajor} onClick={() => setPopoverActive(!popoverActive)}>
          {buttonValue}
        </Button>
      }
      onClose={() => setPopoverActive(false)}
    >
      <Popover.Pane fixed>
        <InlineGrid
          columns={{
            xs: "1fr",
            mdDown: "1fr",
            md: "max-content max-content",
          }}
          gap={0}
          ref={datePickerRef}
        >
          <Box
            maxWidth={mdDown ? "516px" : "212px"}
            width={mdDown ? "100%" : "212px"}
            padding={{ xs: 500, md: 0 }}
            paddingBlockEnd={{ xs: 100, md: 0 }}
          >
            {mdDown ? (
              <Select
                label={type === "months" ? "monthRangeLabel" : "dateRangeLabel"}
                labelHidden
                onChange={(value) => {
                  const result = ranges.find(({ title, alias }) => title === value || alias === value);
                  setActiveDateRange(result);
                }}
                value={activeDateRange?.title || activeDateRange?.alias || ""}
                options={ranges.map(({ alias, title }) => title || alias)}
              />
            ) : (
              <Scrollable style={{ height: "334px" }}>
                <OptionList
                  options={ranges.map((range) => ({
                    value: range.alias,
                    label: range.title,
                  }))}
                  selected={activeDateRange.alias}
                  onChange={(value) => {
                    setActiveDateRange(ranges.find((range) => range.alias === value[0]));
                  }}
                />
              </Scrollable>
            )}
          </Box>
          <Scrollable style={{
            maxHeight: "100%"
          }}>
            <Box padding={{ xs: 500 }} maxWidth={mdDown ? "320px" : "516px"}>
              {type == "months" ? (
                <>
                  <div className="relative">
                    <div className="flex absolute justify-between w-full">
                      <Button icon={ChevronLeftMinor} onClick={() => handleYearChange(-1)} />
                      <Button icon={ChevronRightMinor} onClick={() => handleYearChange(1)} />
                    </div>
                  </div>
                  <InlineStack gap={"200"}>
                    <div
                      style={{
                        flex: "1 1 14.375rem",
                        marginTop: "4px",
                        maxWidth: "calc(100% - 16px)",
                        minWidth: "14.375rem",
                      }}
                    >
                      <BlockStack gap="400">
                        <InlineStack align="center">
                          <Text variant="headingMd">{startYear}</Text>
                        </InlineStack>
                        {renderYearGrid(startYear)}
                      </BlockStack>
                    </div>
                    <div
                      style={{
                        flex: "1 1 14.375rem",
                        marginTop: "4px",
                        maxWidth: "calc(100% - 16px)",
                        minWidth: "14.375rem",
                      }}
                    >
                      <BlockStack gap="400">
                        <InlineStack align="center">
                          <Text variant="headingMd">{startYear + 1}</Text>
                        </InlineStack>
                        {renderYearGrid(startYear + 1)}
                      </BlockStack>
                    </div>
                  </InlineStack>
                </>
              ) : (
                <BlockStack gap="400">
                  <InlineStack gap="200" wrap={false}>
                    <div style={{ flexGrow: 1 }}>
                      <TextField
                        role="combobox"
                        label={"Since"}
                        labelHidden
                        prefix={<Icon source={CalendarMajor} />}
                        value={inputValues.since}
                        onChange={handleStartInputValueChange}
                        onBlur={handleInputBlur}
                        placeholder="YYYY-MM-DD"
                        autoComplete="off"
                      />
                    </div>
                    <Icon source={ArrowRightMinor} />
                    <div style={{ flexGrow: 1 }}>
                      <TextField
                        role="combobox"
                        label={"Until"}
                        labelHidden
                        prefix={<Icon source={CalendarMajor} />}
                        value={inputValues.until}
                        onChange={handleEndInputValueChange}
                        onBlur={handleInputBlur}
                        placeholder="YYYY-MM-DD"
                        autoComplete="off"
                      />
                    </div>
                  </InlineStack>
                  <div>
                    <DatePicker
                      month={month}
                      year={year}
                      selected={{
                        start: activeDateRange?.period?.since,
                        end: activeDateRange?.period?.until,
                      }}
                      onMonthChange={handleMonthChange}
                      onChange={handleCalendarChange}
                      multiMonth={shouldShowMultiMonth}
                      allowRange={type === "days"}
                      disableDatesAfter={disableDatesAfter || today}
                    />
                  </div>
                </BlockStack>
              )}
            </Box>
          </Scrollable>
        </InlineGrid>
      </Popover.Pane>
      <Popover.Pane fixed>
        <Popover.Section>
          <InlineStack align="end">
            <ButtonGroup>
              <Button onClick={() => setPopoverActive(false)}>Cancel</Button>
              <Button loading={loading} variant="primary" onClick={handleApply}>
                Apply
              </Button>
            </ButtonGroup>
          </InlineStack>
        </Popover.Section>
      </Popover.Pane>
    </Popover>
  );
}
