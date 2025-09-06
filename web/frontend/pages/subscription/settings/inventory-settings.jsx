import React, { useCallback, useContext, useEffect, useState } from "react";
import {
  BlockStack,
  Box,
  Card,
  Checkbox,
  ColorPicker,
  Divider,
  Layout,
  Page,
  Popover,
  Select,
  LegacyStack,
  RadioButton,
  SkeletonBodyText,
  SkeletonDisplayText,Link,
  SkeletonPage,
  Text,
  TextField,
  Toast,
} from "@shopify/polaris";
import BreadCrumbs from "../../../components/BreadCrumbs";
import { useNavigate } from "react-router-dom";
import { useAppBridge } from "@shopify/app-bridge-react";
import { AppContext } from "../../../components";
import { getSessionToken } from "@shopify/app-bridge-utils";
import axios from "axios";
import tinycolor from "tinycolor2";

export default function InvenotorySettings() {
  const navigate = useNavigate();
  const appBridge = useAppBridge();
  const { apiUrl, selectedApp, setSelectedApp } = useContext(AppContext);

  // State declarations
  const [btnLoading, setBtnLoading] = useState({});
  const [toasts, setToasts] = useState({ error: false, success: false, msg: "" });
  const [toggleLoadData, setToggleLoadData] = useState(true);
  const [loading, setLoading] = useState(true);

  const customizedataInitialList = {
    inventory_tracking_location: "All locations", // Pause subscription
    when_no_item_is_available: "Complete subscription", // Pause subscription
    when_atleast_one_item_is_available: "Complete subscription", // Pause subscription
    specific_locations: [
      // {
      //     "title": "My Custom Location",
      //     "shopify_location_id": 61778559038,
      //     "checked": 0
      // },
      // {
      //     "title": "Philipin",
      //     "shopify_location_id": 65090977854,
      //     "checked": 0
      // }
    ],
  };
  const [locations, setLocations] = useState([]);
  const [customizedata, setCustomizeData] = useState(customizedataInitialList);

  useEffect(() => {
    if (selectedApp !== "Subscription") {
      setSelectedApp("Subscription");
    }
  }, [selectedApp]);

  const fetchDetails = async () => {
    let sessionToken = await getSessionToken(appBridge);
    try {
      const response = await axios.get(`${apiUrl}get-inventory-setting`, {
        headers: {
          Authorization: `Bearer ${sessionToken}`,
        },
      });
      const { inventory_setting } = response?.data;
      const data = JSON.parse(inventory_setting?.data);
      // console.log("datadatadata", data);
      setCustomizeData(data);
    } catch (error) {
      setLoading(false);
    } finally {
      setBtnLoading(false);
      setLoading(false);
      setToggleLoadData(false);
    }
  };

  const fetchLocations = async () => {
    let sessionToken = await getSessionToken(appBridge);
    try {
      const response = await axios.get(`${apiUrl}all-locations`, {
        headers: {
          Authorization: `Bearer ${sessionToken}`,
        },
      });
      const { locations } = response?.data;

      // console.log("locations", locations);
      // Filter locations with location_type === "shopify"
      const filteredLocations = response?.data?.locations.filter((location) => location?.location_type === "shopify");
      setLocations(filteredLocations);
    } catch (error) {
      setLoading(false);
    } finally {
      setBtnLoading(false);
      setLoading(false);
      setToggleLoadData(false);
    }
  };

  useEffect(() => {
    if (toggleLoadData) {
      fetchDetails();
      fetchLocations();
    }
  }, [toggleLoadData]);

  const toggleToast = useCallback((type, msg = "") => {
    setToasts((prev) => ({ ...prev, [type]: !prev[type], msg }));
  }, []);

  const handleChangeValue = useCallback((value, field) => {
    // console.log(field)
    setCustomizeData((prevState) => {
      let updatedState = {
        ...prevState,
        [field]:
          field == "inventory_tracking_location" ||
          field == "when_no_item_is_available" ||
          field == "when_atleast_one_item_is_available" ||
          field == "specific_locations"
            ? value
            : Number(value),
      };

      if (field === "inventory_tracking_location") {
        const retryCount = Number(value);
        const specificLocationsArray = prevState.specific_locations || [];

        // Adjust tries_list based on the new retry_failed_payment value
        if (retryCount > specificLocationsArray.length) {
          // Add default values (e.g., 1) for new retries
          updatedState.specific_locations = [
            ...specificLocationsArray,
            ...Array(retryCount - specificLocationsArray.length).fill(1),
          ];
        } else {
          // Truncate tries_list if retries are reduced
          updatedState.specific_locations = specificLocationsArray.slice(0, retryCount);
        }
      }

      return updatedState;
    });
  }, []);

  const handleSave = async (btnLoadingKey) => {
    setBtnLoading((prev) => ({
      ...prev,
      [btnLoadingKey]: !prev[btnLoadingKey],
    }));

    try {
      let sessionToken = await getSessionToken(appBridge);
      // console.log('customizedata',customizedata)
      const response = await axios.post(
        `${apiUrl}save-inventory-setting`,
        {
          data: customizedata,
        },
        {
          headers: {
            Authorization: `Bearer ${sessionToken}`,
          },
        },
      );
      toggleToast("success", response?.data?.message);
      setToggleLoadData(true);
    } catch (error) {
      toggleToast("error", error?.response?.data?.message || "Failed to save");
      setBtnLoading(false);
    }
  };

  const pages = [
    { name: "Subscription", href: "/", current: false },
    { name: "Settings", href: "/subscription/settings", current: false },
    { name: "Inventory Settings", href: "#", current: false },
  ];

  return (
    <>
       {/*<BreadCrumbs pages={pages} />*/}
      {toasts.error && <Toast content={toasts.msg} error onDismiss={() => toggleToast("error")} />}
      {toasts.success && <Toast content={toasts.msg} onDismiss={() => toggleToast("success")} />}

      {loading ? (
        <SkeletonPage primaryAction>
          <Layout>
            <Layout.Section>
              <BlockStack gap={"400"}>
                <Card padding={"0"}>
                  <Box padding={"400"}>
                    <BlockStack gap={"400"}>
                      <BlockStack gap={"200"}>
                        <SkeletonDisplayText size="small" />
                        <SkeletonBodyText lines={1} />
                      </BlockStack>
                      <SkeletonBodyText lines={10} />
                    </BlockStack>
                  </Box>
                  <Divider />
                  <Box padding={"400"}>
                    <BlockStack gap={"400"}>
                      <BlockStack gap={"200"}>
                        <SkeletonDisplayText size="small" />
                        <SkeletonBodyText lines={1} />
                      </BlockStack>
                      <SkeletonBodyText lines={10} />
                    </BlockStack>
                  </Box>
                </Card>
              </BlockStack>
            </Layout.Section>
          </Layout>
        </SkeletonPage>
      ) : (
        <Page
          title="Inventory Settings"
          backAction={{url: '/subscription/settings'}}
          subtitle={
            <BlockStack>
              <Text as={'span'} variant={'bodyMd'}>Manage how subscription billing should be handled in case of no inventory.</Text>
              {/*<BlockStack style={{justifyContent:'start'}}>*/}
              {/*  <img style={{width:'10px'}} src={'/web/frontend/assets/userGuid.svg'} /> <Link url={'https://script-and-theory.gitbook.io/all-in-one-commerce-docs/subscription/settings/inventory-settings'}   removeUnderline={true} monochrome={'6d7175'}   external={'6d7175'} target={'_blank'}>User guide</Link>*/}
              {/*</BlockStack>*/}
            </BlockStack>
          }
          primaryAction={{
            content: "Save",
            loading: btnLoading["Save"],
            onAction: () => handleSave("Save"),
          }}
        >
          <Layout>
            <Layout.Section>
              <BlockStack gap={"400"}>
                <Card padding={"0"}>
                  <Box padding={"400"}>
                    <BlockStack gap={"200"}>
                      <BlockStack>
                        <Text as="h2" variant="headingMd">
                          Inventory tracking location for recurring orders
                        </Text>
                        <Text as="span" tone="subdued">
                          Choose any location for identifying if product is out of stock
                        </Text>
                      </BlockStack>

                      <LegacyStack vertical>
                        <RadioButton
                          label="All locations"
                          helpText="Inventory across all the locations will tracked for order processing."
                          checked={customizedata?.inventory_tracking_location === "All locations"}
                          id="disabled"
                          name="accounts"
                          onChange={(value) => handleChangeValue("All locations", "inventory_tracking_location")}
                        />
                        <RadioButton
                          label="Specific locations"
                          helpText="Inventory from selected locations will be considered  for determining available product."
                          id="optional"
                          name="accounts"
                          checked={customizedata?.inventory_tracking_location === "Specific locations"}
                          onChange={(value) => handleChangeValue("Specific locations", "inventory_tracking_location")}
                        />

                        {customizedata?.inventory_tracking_location == "Specific locations" && (
                          <>
                            <div style={{ marginLeft: "30px", marginTop: "-16px" }}>
                              {locations?.map((location) => (
                                <div>
                                  <Checkbox
                                    key={location?.id}
                                    label={location?.location_name}
                                    checked={
                                      Array.isArray(customizedata?.specific_locations) &&
                                      customizedata?.specific_locations.some(
                                        (loc) => loc.shopify_location_id === location?.shopify_location_id,
                                      )
                                    }
                                    onChange={(value) => {
                                      let updatedLocations = Array.isArray(customizedata?.specific_locations)
                                        ? [...customizedata?.specific_locations]
                                        : [];

                                      if (value) {
                                        // Add the location to specific_locations
                                        updatedLocations.push({
                                          title: location?.location_name,
                                          shopify_location_id: location?.shopify_location_id,
                                          checked: 1, // Assume checked means 1
                                        });
                                      } else {
                                        // Remove the location from specific_locations
                                        updatedLocations = updatedLocations.filter(
                                          (loc) => loc.shopify_location_id !== location?.shopify_location_id,
                                        );
                                      }

                                      handleChangeValue(updatedLocations, "specific_locations");
                                    }}
                                  />
                                </div>
                              ))}
                            </div>
                          </>
                        )}
                      </LegacyStack>
                    </BlockStack>
                  </Box>
                  <Divider />
                </Card>
                <Card padding={"0"}>
                  <Box padding={"400"}>
                    <BlockStack gap={"200"}>
                      <BlockStack>
                        <Text as="h2" variant="headingMd">
                          When at least one item is available
                        </Text>
                        <Text as="span" tone="subdued">
                          These setting will be apply when subscription order has at least one item which can be
                          fulfilled.
                        </Text>
                      </BlockStack>

                      <LegacyStack vertical>
                        <RadioButton
                          label="Allow the complete subscription order to be placed"
                          helpText="Inventory of the non-available items might become negative if allowed to continue being sold."
                          checked={customizedata?.when_atleast_one_item_is_available === "Complete subscription"}
                          id="when_atleast_one_item_is_available"
                          name="when_atleast_one_item_is_available"
                          onChange={(value) =>
                            handleChangeValue("Complete subscription", "when_atleast_one_item_is_available")
                          }
                        />
                        <RadioButton
                          label="Skip the subscription order"
                          helpText="Entire subscription order will be skipped and next order will be billed as per the subscription schedule."
                          checked={customizedata?.when_atleast_one_item_is_available === "Skip subscription"}
                          id="when_atleast_one_item_is_available_cancel"
                          name="when_atleast_one_item_is_available_cancel"
                          onChange={(value) =>
                            handleChangeValue("Skip subscription", "when_atleast_one_item_is_available")
                          }
                        />
                      </LegacyStack>
                    </BlockStack>
                  </Box>
                  <Divider />
                </Card>
                <Card padding={"0"}>
                  <Box padding={"400"}>
                    <BlockStack gap={"200"}>
                      <BlockStack>
                        <Text as="h2" variant="headingMd">
                          When no items are available
                        </Text>
                        <Text as="span" tone="subdued">
                          These settings will be apply when all items of the subscription order are not available or in
                          low inventory.
                        </Text>
                      </BlockStack>

                      <LegacyStack vertical>
                        <RadioButton
                          label="Allow the complete subscription order to be placed"
                          helpText="Inventory of the non-available items might become negative if allowed to continue being sold."
                          checked={customizedata?.when_no_item_is_available === "Complete subscription"}
                          id="when_no_item_is_available"
                          name="when_no_item_is_available"
                          onChange={(value) => handleChangeValue("Complete subscription", "when_no_item_is_available")}
                        />
                        <RadioButton
                          label="Skip the subscription order"
                          helpText="Entire subscription order will be skipped and next order will be billed as per the subscription schedule."
                          checked={customizedata?.when_no_item_is_available === "Skip subscription"}
                          id="when_no_item_is_available_cancel"
                          name="when_no_item_is_available_cancel"
                          onChange={(value) => handleChangeValue("Skip subscription", "when_no_item_is_available")}
                        />
                      </LegacyStack>
                    </BlockStack>
                  </Box>
                  <Divider />
                </Card>
              </BlockStack>
            </Layout.Section>
            <Layout.Section></Layout.Section>
          </Layout>
        </Page>
      )}
    </>
  );
}

const ColorField = ({
  field,
  value,
  handleChangeValue,
  popoverActive,
  togglePopover,
  colorPickerFunc,
  colorPicker,
}) => {
  return (
    <TextField
      label={field?.label}
      value={value || ""}
      onChange={(value) => handleChangeValue(field?.key, value)}
      autoComplete="off"
      prefix="#"
      connectedLeft={
        <Popover
          active={popoverActive}
          activator={
            <button
              onClick={togglePopover}
              type="button"
              tabIndex="0"
              style={{
                borderRadius: "3px",
                border: "none",
                padding: "0",
                margin: "0",
                display: "flex",
                cursor: "pointer",
                outline: "none",
              }}
            >
              <div
                style={{
                  borderRadius: "3px",
                  height: "2rem",
                  width: "2rem",
                  background:
                    "repeating-conic-gradient(#fff 0deg, #fff 25%, #f6f6f7 0deg, #f6f6f7 50%) center / 0.5rem 0.5rem",
                  boxShadow: "rgba(0, 0, 0, 0.19) 0px 0px 0px 1px inset",
                  flexShrink: 0,
                }}
              >
                <div
                  style={{
                    borderRadius: "inherit",
                    boxShadow: "inherit",
                    height: "100%",
                    width: "100%",
                    background: `#${value}`,
                  }}
                ></div>
              </div>
            </button>
          }
          autofocusTarget="first-node"
          onClose={togglePopover}
        >
          <ColorPicker onChange={(newColor) => colorPickerFunc(newColor, field?.key)} color={colorPicker} />
        </Popover>
      }
    />
  );
};
