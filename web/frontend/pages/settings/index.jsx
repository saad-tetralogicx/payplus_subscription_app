import {
  ActionList,
  BlockStack,
  Box,
  Button,
  Card,
  Grid,
  Icon,
  InlineStack,
  Layout,Link,
  LegacyStack,
  Page,
  Text,
} from "@shopify/polaris";
import {
  ChevronRightMinor,
  LanguageMinor,
  LocationMajor,
  MoneyMinor,
  PasskeyMajor,
  SettingsMajor,
  StatusActiveMajor,
} from "@shopify/polaris-icons";
import React from "react";
import { useNavigate } from "react-router-dom";
import BreadCrumbs from "../../components/BreadCrumbs";

export default function Settings() {
  const navigate = useNavigate();

  const settings = [
    {
      id: "general-settings",
      title: "General settings",
      desc: "View and update your settings",
      icon: <Icon source={SettingsMajor} />,
      url: "/settings/general",
    },
    {
      id: "subscription-widget",
      title: "Data & privacy",
      desc: "View and update your data privacy settings",
      icon: <Icon source={PasskeyMajor} />,
      url: "/settings/data-privacy",
    },
    {
      id: "copy-translation",
      title: "Translations",
      desc: "Change customer facing copy",
      icon: <Icon source={LanguageMinor} />,
      url: "/settings/translations",
    },
    {
      id: "notification ",
      title: "Billing",
      desc: "View and update your subscription plan",
      icon: <Icon source={MoneyMinor} />,
      url: "/settings/billing",
    },
  ];

  const pages = [
    { name: "Checkout Blocks", href: "/blocks", current: false },
    { name: "Settings", href: "#", current: false },
  ];
  return (
    <>
       {/*<BreadCrumbs pages={pages} />*/}

      <Page title="Settings"
            // subtitle={
              // <BlockStack style={{justifyContent:'start'}}>
              // <img style={{width:'10px'}} src={'/web/frontend/assets/userGuid.svg'} /> <Link url={'https://script-and-theory.gitbook.io/all-in-one-commerce-docs/checkout-blocks/settings'}   removeUnderline={true} monochrome={'6d7175'}   external={'6d7175'} target={'_blank'}>User guide</Link>
              // </BlockStack>
            // }
      >
        <Layout>
          <Layout.Section variant="fullWidth">
            <Grid gap={{ xs: "1rem", sm: "1rem", md: "1rem", lg: "1rem", xl: "1rem" }}>
              {settings.map((item, index) => (
                <Grid.Cell key={index} columnSpan={{ xs: 6, sm: 6, md: 3, lg: 4, xl: 4 }}>
                  <Card>
                    <InlineStack wrap={false} align="start" blockAlign="start" gap={"200"}>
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
                  </Card>
                </Grid.Cell>
              ))}
            </Grid>
            {/* <Card>
              <BlockStack gap={400}>
                <Box
                  background="bg-fill"
                  borderColor="border"
                  borderRadius="200"
                  borderWidth="025"
                  borderStyle="solid"
                  overflowX="hidden"
                  overflowY="hidden"
                >
                  <Box
                    background="bg-surface-secondary"
                    borderColor="border"
                    borderStartStartRadius="150"
                    borderStartEndRadius="150"
                    borderWidth="025"
                    borderStyle="solid"
                    padding={300}
                  >
                    <Text as="p" variant="headingSm">
                      App settings
                    </Text>
                  </Box>
                  <Box background="bg-fill">
                    <Box>
                      <ActionList
                        actionRole="menuitem"
                        items={[
                          {
                            content: (
                              <InlineStack blockAlign="center" wrap={false} gap={300}>
                                <InlineStack>
                                  <Box padding="300">
                                    <span class="Polaris-Icon Polaris-Icon--toneBase">
                                      <svg
                                        viewBox="0 0 20 20"
                                        class="Polaris-Icon__Svg"
                                        focusable="false"
                                        aria-hidden="true"
                                      >
                                        <path
                                          fillRule="evenodd"
                                          d="M5.5 6.5c0-1.933 1.567-3.5 3.5-3.5s3.5 1.567 3.5 3.5-1.567 3.5-3.5 3.5-3.5-1.567-3.5-3.5Zm3.5-2c-1.105 0-2 .895-2 2s.895 2 2 2 2-.895 2-2-.895-2-2-2Z"
                                        ></path>
                                        <path d="M9 12.5c-1.734 0-3.33.94-4.173 2.455l-.302.545h5.725c.414 0 .75.336.75.75s-.336.75-.75.75h-6.001c-1.02 0-1.665-1.096-1.17-1.987l.437-.786c1.106-1.992 3.206-3.227 5.484-3.227.414 0 .75.336.75.75s-.336.75-.75.75Z"></path>
                                        <path d="M15.5 11.375c0 .483-.392.875-.875.875s-.875-.392-.875-.875.392-.875.875-.875.875.392.875.875Z"></path>
                                        <path
                                          fillRule="evenodd"
                                          d="M11.25 11.376c0-1.865 1.511-3.376 3.376-3.376 1.864 0 3.376 1.511 3.376 3.376v.726c0 .731-.365 1.377-.923 1.766.05.353-.002.713-.145 1.036.295.752.117 1.65-.542 2.226l-.397.347c-.915.798-2.324.604-2.989-.412l-.326-.498c-.213-.325-.326-.706-.326-1.095v-1.492c-.659-.367-1.104-1.07-1.104-1.879v-.725Zm2.41 1.457c-.074-.051-.163-.081-.26-.081-.359 0-.65-.291-.65-.65v-.726c0-1.036.84-1.876 1.876-1.876s1.876.84 1.876 1.876v.726c0 .359-.291.65-.65.65h-.247c-.106 0-.205.034-.285.092-.114.082-.19.212-.201.361l-.001.015v.02c0 .112.038.222.11.309l.282.345c.164.2.087.502-.153.6l-.003.001c-.193.08-.274.288-.22.466.02.07.062.135.125.187l.133.109c.014.01.026.021.038.033.196.196.19.523-.025.71l-.397.347c-.16.14-.383.158-.559.067-.01-.005-.021-.011-.031-.018l-.005-.002c-.034-.022-.065-.047-.094-.077l-.006-.007c-.019-.02-.036-.042-.052-.066l-.326-.498c-.053-.082-.082-.177-.082-.274v-2.267c0-.154-.076-.29-.194-.372Z"
                                        ></path>
                                      </svg>
                                    </span>
                                  </Box>
                                </InlineStack>
                                <LegacyStack.Item fill>
                                  <BlockStack>
                                    <Text as="p" variant="headingSm">
                                      General settings
                                    </Text>
                                    <Text as="p" tone="subdued">
                                      View and update your settings
                                    </Text>
                                  </BlockStack>
                                </LegacyStack.Item>
                                <Icon source={ChevronRightMinor} tone="subdued" />
                              </InlineStack>
                            ),
                            onAction: () => navigate("/settings/general"),
                          },
                          {
                            content: (
                              <InlineStack blockAlign="center" wrap={false} gap={300}>
                                <InlineStack>
                                  <Box padding="300">
                                    <span class="Polaris-Icon Polaris-Icon--toneBase">
                                      <svg
                                        viewBox="0 0 20 20"
                                        class="Polaris-Icon__Svg"
                                        focusable="false"
                                        aria-hidden="true"
                                      >
                                        <path
                                          fillRule="evenodd"
                                          d="M5.5 6.5c0-1.933 1.567-3.5 3.5-3.5s3.5 1.567 3.5 3.5-1.567 3.5-3.5 3.5-3.5-1.567-3.5-3.5Zm3.5-2c-1.105 0-2 .895-2 2s.895 2 2 2 2-.895 2-2-.895-2-2-2Z"
                                        ></path>
                                        <path d="M9 12.5c-1.734 0-3.33.94-4.173 2.455l-.302.545h5.725c.414 0 .75.336.75.75s-.336.75-.75.75h-6.001c-1.02 0-1.665-1.096-1.17-1.987l.437-.786c1.106-1.992 3.206-3.227 5.484-3.227.414 0 .75.336.75.75s-.336.75-.75.75Z"></path>
                                        <path d="M15.5 11.375c0 .483-.392.875-.875.875s-.875-.392-.875-.875.392-.875.875-.875.875.392.875.875Z"></path>
                                        <path
                                          fillRule="evenodd"
                                          d="M11.25 11.376c0-1.865 1.511-3.376 3.376-3.376 1.864 0 3.376 1.511 3.376 3.376v.726c0 .731-.365 1.377-.923 1.766.05.353-.002.713-.145 1.036.295.752.117 1.65-.542 2.226l-.397.347c-.915.798-2.324.604-2.989-.412l-.326-.498c-.213-.325-.326-.706-.326-1.095v-1.492c-.659-.367-1.104-1.07-1.104-1.879v-.725Zm2.41 1.457c-.074-.051-.163-.081-.26-.081-.359 0-.65-.291-.65-.65v-.726c0-1.036.84-1.876 1.876-1.876s1.876.84 1.876 1.876v.726c0 .359-.291.65-.65.65h-.247c-.106 0-.205.034-.285.092-.114.082-.19.212-.201.361l-.001.015v.02c0 .112.038.222.11.309l.282.345c.164.2.087.502-.153.6l-.003.001c-.193.08-.274.288-.22.466.02.07.062.135.125.187l.133.109c.014.01.026.021.038.033.196.196.19.523-.025.71l-.397.347c-.16.14-.383.158-.559.067-.01-.005-.021-.011-.031-.018l-.005-.002c-.034-.022-.065-.047-.094-.077l-.006-.007c-.019-.02-.036-.042-.052-.066l-.326-.498c-.053-.082-.082-.177-.082-.274v-2.267c0-.154-.076-.29-.194-.372Z"
                                        ></path>
                                      </svg>
                                    </span>
                                  </Box>
                                </InlineStack>
                                <LegacyStack.Item fill>
                                  <BlockStack>
                                    <Text as="p" variant="headingSm">
                                      Data & privacy
                                    </Text>
                                    <Text as="p" tone="subdued">
                                      View and update your data privacy settings
                                    </Text>
                                  </BlockStack>
                                </LegacyStack.Item>
                                <Icon source={ChevronRightMinor} tone="subdued" />
                              </InlineStack>
                            ),
                            onAction: () => navigate("/settings/data-privacy"),
                          },
                          {
                            content: (
                              <InlineStack blockAlign="center" wrap={false} gap={300}>
                                <InlineStack>
                                  <Box padding="300">
                                    <span class="Polaris-Icon Polaris-Icon--toneBase">
                                      <svg
                                        viewBox="0 0 20 20"
                                        class="Polaris-Icon__Svg"
                                        focusable="false"
                                        aria-hidden="true"
                                      >
                                        <path
                                          fillRule="evenodd"
                                          d="M7.705 5.494a.75.75 0 0 0-1.41 0l-2 5.5a.75.75 0 1 0 1.41.512l.187-.514a.743.743 0 0 0 .108.008h2.111l.184.506a.75.75 0 1 0 1.41-.512l-2-5.5Zm-.705 2.45.566 1.556h-1.132l.566-1.555Z"
                                        ></path>
                                        <path
                                          fillRule="evenodd"
                                          d="M15.25 8.25h-.1a6.831 6.831 0 0 1-.495 1.84 5.808 5.808 0 0 1-.795 1.334c.295.164.631.3 1.016.4a.75.75 0 0 1-.377 1.452 5.665 5.665 0 0 1-1.78-.793 5.666 5.666 0 0 1-1.78.793.75.75 0 1 1-.377-1.452c.385-.1.721-.236 1.016-.4a5.808 5.808 0 0 1-.794-1.334 6.831 6.831 0 0 1-.496-1.84h-.038a.75.75 0 1 1 0-1.5h1.75v-.75a.75.75 0 0 1 1.5 0v.75h1.75a.75.75 0 0 1 0 1.5Zm-3.447 0c.053.331.157.779.359 1.248.136.318.316.644.557.952.24-.308.42-.634.557-.952a5.38 5.38 0 0 0 .359-1.248h-1.832Z"
                                        ></path>
                                        <path
                                          fillRule="evenodd"
                                          d="M14.5 15.75h-3.879l-1.56 1.56a1.5 1.5 0 0 1-2.561-1.06v-.5h-1a3.5 3.5 0 0 1-3.5-3.5v-6a3.5 3.5 0 0 1 3.5-3.5h9a3.5 3.5 0 0 1 3.5 3.5v6a3.5 3.5 0 0 1-3.5 3.5Zm-6.5.5 2-2h4.5a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2h-9a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2.5v2Z"
                                        ></path>
                                      </svg>
                                    </span>{" "}
                                  </Box>
                                </InlineStack>
                                <LegacyStack.Item fill>
                                  <BlockStack>
                                    <Text as="p" variant="headingSm">
                                      Translations
                                    </Text>
                                    <Text as="p" tone="subdued">
                                      Change customer facing copy
                                    </Text>
                                  </BlockStack>
                                </LegacyStack.Item>
                                <Icon source={ChevronRightMinor} tone="subdued" />
                              </InlineStack>
                            ),
                            onAction: () => navigate("/settings/translations"),
                          },
                        ]}
                      />
                    </Box>
                  </Box>
                </Box>
                <Box
                  background="bg-fill"
                  borderColor="border"
                  borderRadius="200"
                  borderWidth="025"
                  borderStyle="solid"
                  overflowX="hidden"
                  overflowY="hidden"
                >
                  <Box background="bg-fill">
                    <Box>
                      <ActionList
                        actionRole="menuitem"
                        items={[
                          {
                            content: (
                              <InlineStack blockAlign="center" wrap={false} gap={300}>
                                <InlineStack>
                                  <Box padding="300">
                                    <span class="Polaris-Icon Polaris-Icon--toneBase">
                                      <svg
                                        viewBox="0 0 20 20"
                                        class="Polaris-Icon__Svg"
                                        focusable="false"
                                        aria-hidden="true"
                                      >
                                        <path
                                          fillRule="evenodd"
                                          d="M4.963 17.4a1.5 1.5 0 0 1-.963-1.4v-11a2.5 2.5 0 0 1 2.5-2.5h7a2.5 2.5 0 0 1 2.5 2.5v11a1.5 1.5 0 0 1-2.615 1.003l-1.135-1.26-1.135 1.26a1.5 1.5 0 0 1-2.23 0l-1.135-1.26-1.135 1.26a1.5 1.5 0 0 1-1.652.397Zm7.388-3.4h-.203a.995.995 0 0 0-.641.326l-1.507 1.674-1.507-1.674a.995.995 0 0 0-.641-.326h-.204a.995.995 0 0 0-.641.326l-1.507 1.674v-11a1 1 0 0 1 1-1h7a1 1 0 0 1 1 1v11l-1.507-1.674a.995.995 0 0 0-.642-.326Z"
                                        ></path>
                                        <path d="M10.25 5a.75.75 0 0 0-.75.75v.25a2 2 0 1 0 0 4h1a.5.5 0 0 1 0 1h-2.25a.75.75 0 0 0 0 1.5h.75v.25a.75.75 0 0 0 1.5 0v-.25a2 2 0 1 0 0-4h-1a.5.5 0 0 1 0-1h2.25a.75.75 0 0 0 0-1.5h-.75v-.25a.75.75 0 0 0-.75-.75Z"></path>
                                      </svg>
                                    </span>
                                  </Box>
                                </InlineStack>
                                <LegacyStack.Item fill>
                                  <BlockStack>
                                    <Text as="p" variant="headingSm">
                                      Billing
                                    </Text>
                                    <Text as="p" tone="subdued">
                                      View and update your subscription plan
                                    </Text>
                                  </BlockStack>
                                </LegacyStack.Item>
                                <Icon source={ChevronRightMinor} tone="subdued" />
                              </InlineStack>
                            ),
                            onAction: () => navigate("/settings/billing"),
                          },
                        ]}
                      />
                    </Box>
                  </Box>
                </Box>
              </BlockStack>
            </Card> */}
          </Layout.Section>
          <Layout.Section></Layout.Section>
        </Layout>
      </Page>
    </>
  );
}
