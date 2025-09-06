// IMPORTANT: If using this component in Remix, you must wrap it in the <ClientOnly> component from the remix-utils package

import { Card, Text, Box, Bleed, InlineStack } from "@shopify/polaris";
import { ArrowUpMinor, ArrowDownMinor } from "@shopify/polaris-icons";
import { SparkLineChart } from "@shopify/polaris-viz";

export const StatBox = ({ title, value, data = [] }) => {
  const hasData = data && data.length;
  const percentageChange = hasData ? getPercentageChange(Number(data[0]), Number(data.at(-1))) : null;

  return (
    <>
      <Card>
        <div className="flex relative h-full w-full flex-col gap-[4px]">
          <Bleed marginBlockStart={"400"} marginInline={"400"}>
            <Box paddingBlockStart={"400"} paddingBlockEnd={"100"} paddingInline={"400"}>
              <Text as="p" variant="headingSm">
                {title}
              </Text>
            </Box>
          </Bleed>
          <InlineStack gap={"400"} align="space-between" blockAlign="center">
            <div className="flex items-center gap-[8px] min-w-0 flex-grow flex-shrink-0">
              <Text as="p" variant="headingMd" truncate>
                {value}
              </Text>
              <div className="flex items-center">
                {percentageChange ? (
                  percentageChange > 0 ? (
                    <ArrowUpMinor style={{ height: 12, width: 12 }} fill={"green"} />
                  ) : (
                    <ArrowDownMinor style={{ height: 12, width: 12 }} fill={"red"} />
                  )
                ) : null}
                <Text variant="bodyXs" tone="subdued">
                  <span
                    style={
                      percentageChange
                        ? {
                            color: percentageChange > 0 ? "green" : "red",
                          }
                        : undefined
                    }
                  >
                    {Math.abs(percentageChange) || "-"}%
                  </span>
                </Text>
              </div>
            </div>
            <div className="max-w-[80px] min-w-0 min-h-[20px] w-full h-full">
              <SparkLineChart
                accessibilityLabel="Customer growth over time"
                data={formatChartData(data)}
                isAnimated
                theme="StateBox"
              />
            </div>
          </InlineStack>
        </div>
      </Card>
      {/* <Card padding="0">
        <Box padding={"400"}>
          <div
            style={{
              height: 65,
              position: "relative",
              width: "100%",
              display: "flex",
              justifyContent: "space-between",
            }}
          >
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                justifyContent: "end",
                minWidth: 30,
              }}
            >
              <div
                style={{
                  position: "absolute",
                  top: -8,
                  left: -2,
                  zIndex: 20,
                }}
              >
                <Text as="p" variant="headingSm">
                  {title}
                </Text>
              </div>
              <Text as="h2" variant="headingLg" fontWeight="bold">
                {value}
              </Text>
              <div style={{ display: "flex", alignItems: "center", marginBottom: -4 }}>
                {percentageChange ? (
                  percentageChange > 0 ? (
                    <ArrowUpMinor style={{ height: 12, width: 12 }} fill={"green"} />
                  ) : (
                    <ArrowDownMinor style={{ height: 12, width: 12 }} fill={"red"} />
                  )
                ) : null}
                <Text variant="bodySm" tone="subdued">
                  <span
                    style={
                      percentageChange
                        ? {
                            color: percentageChange > 0 ? "green" : "red",
                          }
                        : undefined
                    }
                  >
                    {Math.abs(percentageChange) || "-"}%
                  </span>
                </Text>
              </div>
            </div>
            {hasData ? (
              <div style={{ flex: 1, width: "50%", height: "80%", alignSelf: "end" }}>
                <SparkLineChart accessibilityLabel="" offsetLeft={4} offsetRight={0} data={formatChartData(data)} />
              </div>
            ) : null}
          </div>
        </Box>
      </Card> */}
    </>
  );
};

// Formats number array to expected format from polaris-viz chart
const formatChartData = (values = []) => {
  return [{ data: values?.map((stat, idx) => ({ key: idx, value: stat })) }];
};

// Gets rate of change based on first + last entry in chart data
const getPercentageChange = (start = 0, end = 0) => {
  if (isNaN(start) || isNaN(end)) return null;

  const percentage = (((end - start) / start) * 100).toFixed(0);

  if (percentage > 999) {
    return 999;
  }

  if (percentage < -999) {
    return -999;
  }

  return percentage;
};
