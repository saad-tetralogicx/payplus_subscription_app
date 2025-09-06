import { React, useCallback, useContext, useEffect, useState } from "react";
import { useAppBridge } from "@shopify/app-bridge-react";
import {
  Banner,
  BlockStack,
  Box,
  Button,
  ButtonGroup,
  Card,
  Divider,
  FooterHelp,
  InlineStack,
  Layout,
  LegacyCard,
  Link,
  Page,
  SkeletonBodyText,
  SkeletonDisplayText,
  SkeletonPage,
  Text,
  Grid,
  Icon,
  Toast,
} from "@shopify/polaris";

import { useNavigate } from "react-router-dom";
import { AppContext } from "../../components";
import { getSessionToken } from "@shopify/app-bridge-utils";
import axios from "axios";
import { PlusMinor, TickMinor } from "@shopify/polaris-icons";
import { PricingCard } from "../../components/PricingCard";
import BreadCrumbs from "../../components/BreadCrumbs";

export default function Billing() {
  const navigate = useNavigate();
  const appBridge = useAppBridge();
  const { apiUrl, shop } = useContext(AppContext);
  const [loading, setLoading] = useState(true);
  const [plansData, setPlansData] = useState("");
  const [subscriptionActive, setSubscriptionActive] = useState(false);
  const [activeSubscriptionId, setActiveSubscriptionId] = useState("");
  const [subscriptionActiveAmount, setSubscriptionActiveAmount] = useState("");
  const [activeSubscriptionName, setActiveSubscriptionName] = useState("");
  const [btnLoading, setBtnLoading] = useState(null);
  const [errorToast, setErrorToast] = useState(false);
  const [successToast, setSuccessToast] = useState(false);
  const [toastMsg, setToastMsg] = useState("");
  const toggleErrorMsgActive = useCallback(() => setErrorToast((errorToast) => !errorToast), []);
  const toggleSuccessMsgActive = useCallback(() => setSuccessToast((successToast) => !successToast), []);

  const toastErrorMsg = errorToast ? <Toast content={toastMsg} error onDismiss={toggleErrorMsgActive} /> : null;

  const toastSuccessMsg = successToast ? <Toast content={toastMsg} onDismiss={toggleSuccessMsgActive} /> : null;

  const { plans,setPlans } = useState([]);

  useEffect(() => {
    setSubscriptionActive(subscription?.active);
    setActiveSubscriptionId(subscription?.plan?.id);
    setSubscriptionActiveAmount(subscription?.plan?.amount);
    setActiveSubscriptionName(subscription?.plan?.name);
  }, [subscription]);

  const parts = plansData !== "" && plansData?.activated_on?.split(/[- :]/);

  // Create a Date object
  const dateObj = new Date(parts[0], parts[1] - 1, parts[2]);

  // Format the date manually
  const formattedDate = `${dateObj.getMonth() + 1}/${dateObj.getDate()}/${dateObj.getFullYear()}`;

  const fetchData = async () => {
    try {
      const sessionToken = await getSessionToken(appBridge);
      const response = await axios.get(`${apiUrl}plans`, {
        headers: {
          Authorization: `Bearer ${sessionToken}`,
        },
      });
      if (response?.data?.charge?.status == "active") {
        setPlansData(response?.data?.charge);
      }
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const selectPlan = async (planId) => {
    setBtnLoading(planId);
    setBtnLoading(null);
  };

  return (
    <>
      {/*<BreadCrumbs pages={[{ name: "Billing", href: "#", current: false }]} />*/}
      {loading ? (
        <SkeletonPage>
          <Layout.Section variant="fullWidth">
            <Grid gap={{ xs: "1rem", sm: "1rem", md: "1rem", lg: "1rem", xl: "1rem" }}>
              {["a", "b", "c"].map((item, index) => (
                <Grid.Cell key={index} columnSpan={{ xs: 6, sm: 6, md: 3, lg: 4, xl: 4 }}>
                  <Card>
                    <BlockStack gap={"400"}>
                      <BlockStack gap={"200"}>
                        <InlineStack gap={"100"} align="space-between" blockAlign="center">
                          <Box width="100%">
                            <SkeletonDisplayText size="small" />
                          </Box>
                        </InlineStack>
                        <SkeletonBodyText lines={2} />
                      </BlockStack>
                      <BlockStack gap={"100"}>
                        <InlineStack blockAlign="center" gap={"200"}>
                          <Box width="100%">
                            <SkeletonDisplayText size="small" />
                          </Box>
                        </InlineStack>
                      </BlockStack>
                      <Box width="100%">
                        <SkeletonDisplayText maxWidth="100%" size="small" />
                      </Box>
                      <SkeletonBodyText lines={7} />
                    </BlockStack>
                  </Card>
                </Grid.Cell>
              ))}
            </Grid>
          </Layout.Section>
        </SkeletonPage>
      ) : (
        <Page title="Billing">
          <Layout>
            <Layout.Section>
              <BlockStack gap={"1000"}>
                <Grid>
                  {plans?.map((data, index) => {
                    let buttonText = "Select Plan";

                    if (subscription?.id) {
                      if (data?.amount == subscriptionActiveAmount) {
                        buttonText = "Your Current Plan";
                      } else if (activeSubscriptionName == data?.name) {
                        buttonText = "Your Current Plan";
                      } else if (subscriptionActiveAmount > data?.amount) {
                        buttonText = "Downgrade";
                      } else if (subscriptionActiveAmount < data?.amount) {
                        buttonText = "Upgrade";
                      }
                    }

                    const activeFeatures = data?.featuresOrder
                      .filter((feature) => data?.features[feature]?.value === true)
                      .map((feature) => data?.features[feature]);

                    return (
                      <Grid.Cell key={index} columnSpan={{ xs: 6, sm: 6, md: 3, lg: 4, xl: 4 }}>
                        <PricingCard
                          title={data?.name}
                          // featuredText="Most Popular"
                          description={data?.description}
                          features={activeFeatures?.map((feature) => feature.description)}
                          price={data?.total != 0 ? `$${data?.total?.toFixed(2)}` : "Free"}
                          frequency={data?.total != 0 ? "month" : ""}
                          button={{
                            content: buttonText,
                            props: {
                              variant: "primary",
                              key: data?.id,
                              loading: btnLoading === data?.id,
                              disabled:
                                subscriptionActive == true &&
                                (activeSubscriptionId == data?.id || activeSubscriptionName == data?.name),
                              onClick: () => selectPlan(data.id),
                            },
                          }}
                        />
                      </Grid.Cell>
                    );
                  })}
                </Grid>
              </BlockStack>
            </Layout.Section>
          </Layout>
          {toastErrorMsg}
          {toastSuccessMsg}
        </Page>
      )}
    </>
  );
}
