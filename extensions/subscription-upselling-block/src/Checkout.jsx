import {
  reactExtension,
  Banner,
  BlockStack,
  Checkbox,
  Text,
  useApi,
  useApplyAttributeChange,
  useTranslate,
  Select,
  View,
  useCartLineTarget,
  useShop,
  useApplyCartLinesChange,
  InlineLayout,
  Spinner,
  SkeletonText,
} from "@shopify/ui-extensions-react/checkout";
import { useEffect, useState } from "react";

// 1. Choose an extension target
export default reactExtension("purchase.checkout.cart-line-item.render-after", () => <Extension />);

function Extension() {
  const translate = useTranslate();
  const { query } = useApi();

  const { myshopifyDomain } = useShop();
  const cartLineTarget = useCartLineTarget();
  const applyCartLinesChange = useApplyCartLinesChange();

  // staging url
  const apiUrl = "https://phpstack-1443252-5402756.cloudwaysapps.com/api/";
  const appIconUrl = "https://phpstack-1443252-5402756.cloudwaysapps.com/web/public/icons/";

  // production url
  // const apiUrl = "https://app.recurlo.app/api/";
  // const appIconUrl = "https://app.recurlo.app/web/public/icons/";

  const [shopWidget, setShopWidget] = useState("");
  const [planStatus, setPlanStatus] = useState("");
  const [moduleStatus, setModuleStatus] = useState(0);
  const [freePlanIsActive, setFreePlanIsActive] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingSellingPlan, setLoadingSellingPlan] = useState(false);
  const [sellingPlanAllocations, setSellingPlanAllocations] = useState([]);
  const [variantData, setVariantData] = useState(null);

  const fetchWidgetAndShopData = async () => {
    try {
      const response = await fetch(`${apiUrl}shop-widget-statuses-api`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          shop: myshopifyDomain,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to fetch data");
      }

      const result = await response.json();
      const { shop_widgets } = result;

      // setPlanStatus(shop_widgets?.plan_status);
      setPlanStatus(1);
      setModuleStatus(shop_widgets?.session?.subscription);
      setFreePlanIsActive(shop_widgets?.free_plan_is_active);
    } catch (error) {
      console.error("Error fetching data: ", error);
    }
  };

  useEffect(() => {
    fetchWidgetAndShopData();
  }, []);

  useEffect(() => {
    query(
      `query {
        product(id: "${cartLineTarget?.merchandise?.product?.id}") {
          id
          title
          variants(first: 100) {
            edges {
              node {
                id
                title
                price {
                  amount
                  currencyCode
                }
                sellingPlanAllocations(first: 100) {
                  edges {
                    node {
                      priceAdjustments {
                        price {
                          amount
                          currencyCode
                        }
                      }
                      sellingPlan {
                        id
                        name
                        billingPolicy {
                          ... on SellingPlanRecurringBillingPolicy {
                            __typename
                            interval
                            intervalCount
                          }
                        }
                        deliveryPolicy {
                          ... on SellingPlanRecurringDeliveryPolicy {
                            __typename
                            interval
                            intervalCount
                          }
                        }
                        description
                        priceAdjustments {
                          adjustmentValue {
                            ... on SellingPlanFixedAmountPriceAdjustment {
                              __typename
                              adjustmentAmount {
                                amount
                                currencyCode
                              }
                            }
                            ... on SellingPlanFixedPriceAdjustment {
                              __typename
                              price {
                                currencyCode
                                amount
                              }
                            }
                            ... on SellingPlanPercentagePriceAdjustment {
                              __typename
                              adjustmentPercentage
                            }
                          }
                          orderCount
                        }
                        recurringDeliveries
                        checkoutCharge {
                          type
                          value {
                            ... on MoneyV2 {
                              __typename
                              amount
                              currencyCode
                            }
                            ... on SellingPlanCheckoutChargePercentageValue {
                              __typename
                              percentage
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }`,
    )
      .then(({ data, errors }) => {
        if (errors) {
          console.error("GraphQL Errors:", errors);
          return;
        }

        const varianData = data?.product?.variants?.edges?.find((variant) => variant.node.id === cartLineTarget?.merchandise?.id);
        setSellingPlanAllocations(varianData?.node?.sellingPlanAllocations?.edges || []);
        setVariantData(varianData?.node || null);
        setLoading(false);
      })
      .catch((error) => {
        console.error("Error fetching selling plan groups:", error);
        setLoading(false);
      });
  }, [query]);

  const handleSelectChange = async (value, cartLineTarget) => {
    setLoadingSellingPlan((prev) => ({
      ...prev,
      [cartLineTarget?.merchandise?.id]: !prev[cartLineTarget?.merchandise?.id],
    }));
    const sellingPlanCartLineResult = await applyCartLinesChange({
      type: "updateCartLine",
      id: cartLineTarget?.id,
      sellingPlanId: `${value}`,
    });
    if (sellingPlanCartLineResult?.type === "success") {
      setLoadingSellingPlan(false);
    }
  };

  return (
    <>
      {loading ? (
        <View padding={["extraTight", "none", "extraTight", "none"]}>
          <View border="base" borderWidth="base" cornerRadius="base" padding="base">
            <SkeletonText inlineSize="base" />
          </View>
        </View>
      ) : planStatus == 1 &&
        moduleStatus == 1 &&
        freePlanIsActive == false &&
        !cartLineTarget?.merchandise?.sellingPlan &&
        sellingPlanAllocations?.length > 0 ? (
        <View padding={["extraTight", "none", "extraTight", "none"]}>
          <BlockStack>
            <Select
              disabled={loadingSellingPlan[cartLineTarget?.merchandise?.id]}
              label="Purchase options"
              value={cartLineTarget?.merchandise?.sellingPlan?.id}
              options={sellingPlanAllocations?.map((plan) => {
                const adjustment = plan?.node?.sellingPlan?.priceAdjustments[0]?.adjustmentValue;

                return {
                  value: plan?.node?.sellingPlan?.id,
                  label: `${plan?.node?.sellingPlan?.name} ${
                    adjustment?.__typename === "SellingPlanFixedAmountPriceAdjustment" && Number(adjustment?.adjustmentAmount?.amount) > 0
                      ? `(${Number(adjustment?.adjustmentAmount?.amount) > 0 ? Number(adjustment?.adjustmentAmount?.amount).toFixed(2) : ""}$ off)`
                      : adjustment?.__typename === "SellingPlanPercentagePriceAdjustment" && Number(adjustment?.adjustmentPercentage) > 0
                      ? `(${Number(adjustment?.adjustmentPercentage) > 0 ? Number(adjustment?.adjustmentPercentage).toFixed(2) : ""}% off)`
                      : adjustment?.__typename === "SellingPlanFixedPriceAdjustment" && Number(adjustment?.price?.amount) > 0
                      ? `(${
                          Number(variantData?.price?.amount) && Number(adjustment?.price?.amount)
                            ? (
                                ((Number(variantData?.price?.amount) - Number(adjustment?.price?.amount)) / Number(variantData?.price?.amount)) *
                                100
                              ).toFixed(2)
                            : ""
                        }% off)`
                      : ""
                  }`,
                };
              })}
              onChange={(value) => handleSelectChange(value, cartLineTarget)}
            />
          </BlockStack>
        </View>
      ) : (
        ""
      )}
    </>
  );
}
