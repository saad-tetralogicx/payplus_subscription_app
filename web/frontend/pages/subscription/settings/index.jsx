import React, { useContext, useEffect } from 'react'
import { BlockStack, Box, Button, Card,Link, Grid, Icon, InlineStack, Layout, Page, Text } from '@shopify/polaris'
import {
  InventoryMajor,
  LanguageMinor,
  NotificationMajor,
  PaymentsFilledMajor,
  RefreshMajor,
} from '@shopify/polaris-icons'
import { useNavigate } from 'react-router-dom'
import BreadCrumbs from '../../../components/BreadCrumbs'
import { AppContext } from '../../../components'

export default function Settings () {
  const navigate = useNavigate()
  const { apiUrl, selectedApp, setSelectedApp } = useContext(AppContext)

  const settings = [
    {
      id: 'cancellation-flow',
      title: 'Cancellation Flow',
      desc: 'Reduce cancellations of your subscriptions',
      icon: (
        <span className="Polaris-Icon Polaris-Icon--toneBase">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
            <path d="M13.03 6.97a.75.75 0 0 1 0 1.06l-1.97 1.97 1.97 1.97a.75.75 0 1 1-1.06 1.06l-1.97-1.97-1.97 1.97a.75.75 0 0 1-1.06-1.06l1.97-1.97-1.97-1.97a.75.75 0 0 1 1.06-1.06l1.97 1.97 1.97-1.97a.75.75 0 0 1 1.06 0Z" />
            <path
              fillRule="evenodd"
              d="M10 17a7 7 0 1 0 0-14 7 7 0 0 0 0 14Zm0-1.5a5.5 5.5 0 1 0 0-11 5.5 5.5 0 0 0 0 11Z"
            />
          </svg>
        </span>
      ),
      url: "/subscription/settings/cancellation-flow",
    },
    {
      id: "subscription-widget",
      title: "Subscription Widget",
      desc: "Control the design of the widget",
      icon: <Icon source={RefreshMajor} />,
      url: "/subscription/settings/subscription-widget",
    },
    {
      id: "copy-translation",
      title: "Copy & Translation",
      desc: "Control customer-facing texts & labels",
      icon: <Icon source={LanguageMinor} />,
      url: "/subscription/settings/translation",
    },
    {
      id: "notification ",
      title: "Notification",
      desc: "Control automated interactions with your customers",
      icon: <Icon source={NotificationMajor} />,
      url: "/subscription/settings/notification",
    },
    {
      id: "payment-recovery",
      title: "Payment Recovery",
      desc: "Handle the upcoming orders payment for customers.",
      icon: <Icon source={PaymentsFilledMajor} />,
      url: "/subscription/settings/payment-recovery",
    },
    {
      id: "inventory-management",
      title: "Inventory Settings",
      desc: "Manage how subscription billing should be handled in case of no inventory.",
      icon: <Icon source={InventoryMajor} />,
      url: "/subscription/settings/inventory-settings",
    },
  ];

  useEffect(() => {
    if (selectedApp !== "Subscription") {
      setSelectedApp("Subscription");
    }
  }, [selectedApp]);

  const pages = [
    { name: "Subscription", href: "/", current: false },
    { name: "Settings", href: "#", current: false },
  ];

  return (
    <>
      {/*<BreadCrumbs pages={pages}/>*/}
      <Page title="Settings"
            // // subtitle={
            //   // <BlockStack>
            //   //   <Link
            //   //     url={'https://script-and-theory.gitbook.io/all-in-one-commerce-docs/subscription/settings'}
            //   //       removeUnderline={true} monochrome={'6d7175'}   external={'6d7175'} target={'_blank'}>User guide</Link>
            //   // </BlockStack>
            // {/*}*/}
      >
        <Layout>
          <Layout.Section>
            <Grid gap={{ xs: '1rem', sm: '1rem', md: '1rem', lg: '1rem', xl: '1rem' }}>
              {settings.map((item, index) => (
                <Grid.Cell key={index} columnSpan={{ xs: 6, sm: 6, md: 3, lg: 4, xl: 4 }}>
                  <Card padding={'0'}>
                    <div onClick={() => navigate(item?.url)} className="cursor-pointer p-4 h-full">
                      <InlineStack wrap={false} align="start" blockAlign="start" gap={'200'}>
                        <Box
                          background="bg-fill"
                          borderColor="border"
                          borderStyle="solid"
                          borderWidth="025"
                          borderRadius="200"
                          padding={"200"}
                        >
                          {item?.icon}
                        </Box>
                        <BlockStack gap={"100"}>
                          <Button
                            variant="monochromePlain"
                            size="medium"
                            textAlign="left"
                            onClick={() => navigate(item?.url)}
                          >
                            <Text as="h2" variant="headingMd">
                              {item?.title}
                            </Text>
                          </Button>
                          <Text as="span" tone="subdued">
                            {item?.desc}
                          </Text>
                        </BlockStack>
                      </InlineStack>
                    </div>
                  </Card>
                </Grid.Cell>
              ))}
            </Grid>
          </Layout.Section>
          <Layout.Section></Layout.Section>
        </Layout>
      </Page>
    </>
  );
}
