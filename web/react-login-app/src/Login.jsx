import React, { useState } from 'react'
import {
  Page,
  Card,
  FormLayout,
  TextField,
  Button,
  Text,
  Link,
  Box, Form,
  LegacyStack,
  AppProvider
} from '@shopify/polaris';
import '@shopify/polaris/build/esm/styles.css';
import logo from '../all_in_one_commerce_app_icon.jpg'

const LoginPage = () => {

  const [shopDomain, setShopDomain] = useState('')
  const [error, setError] = useState('')

  const appUrl = import.meta.env.VITE_APP_URL
  console.log('appUrl URL:', appUrl)
  const CLIENT_ID = import.meta.env.VITE_CLIENT_ID // Replace with your Shopify App's Client ID
  const REDIRECT_URI = appUrl + '/auth/callback' // Replace with your backend URL
  const SCOPES = import.meta.env.VITE_SCOPES

  const handleLogin = () => {
    if (!shopDomain.trim()) {
      setError('Store domain is required')
      return
    }

    if (!shopDomain.includes('.myshopify.com')) {
      setError('Store domain must contain ".myshopify.com"')
      return
    }

    setError('')
    window.location.href = `https://${shopDomain}/admin/oauth/authorize?client_id=${CLIENT_ID}&scope=${SCOPES}&redirect_uri=${encodeURIComponent(REDIRECT_URI)}`

  }

  const [storeAddress, setStoreAddress] = useState('myshop.myshopify.com')

  const handleStoreAddressChange = (value) => {
    setStoreAddress(value)
  }

  return (
    <AppProvider i18n={{}}>
      <Page fullWidth>
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '80vh',
        }}>
          <Box width="450px">
            <Card>
              <Box>
                <LegacyStack vertical spacing="tight">
                  {/* Logo */}
                  <Box paddingBottom="4">
                    <LegacyStack alignment={'center'}>
                      <img
                        src={logo}
                        alt="Shopify"
                        width="60"
                      />
                      <Text as={'h1'} variant={'headingLg'}>Recurlo - Subscriptions App</Text>
                    </LegacyStack>
                  </Box>

                  {/* Title */}
                  {/*<Box paddingBottom="1">*/}
                  {/*  <Text variant="headingLg" as="h1" fontWeight="bold">*/}
                  {/*    Recurlo - Subscriptions App*/}
                  {/*  </Text>*/}
                  {/*</Box>*/}

                  {/* Subtitle */}
                  <Box paddingBottom="4">
                    <Text variant="headingSm" as="h6" color="subdued">
                      Continue to your store app
                    </Text>
                  </Box>

                  {/* Form */}
                  <Form onSubmit={handleLogin}>
                    <FormLayout>
                      {/*<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>*/}
                      {/*  <Text variant="bodyMd" as="p">Store Domain</Text>*/}
                      {/*  /!*<Link url="#">Forgot store?</Link>*!/*/}
                      {/*</div>*/}

                      <TextField
                        label={'Store Domain'}
                        value={shopDomain}
                        onChange={(value) => setShopDomain(value)}
                        placeholder="example.myshopify.com"
                        error={error}
                        autoComplete="off"
                      />

                      <Box paddingTop="2">
                        <Button submit variant={'primary'} size="large" fullWidth>
                          Login
                        </Button>
                      </Box>
                    </FormLayout>
                  </Form>

                  {/* Footer */}
                  {/*<Box paddingTop="4">*/}
                  {/*  <Text variant="bodyMd" as="p">*/}
                  {/*    New to Shopify? <Link url="#">Get started</Link>*/}
                  {/*  </Text>*/}
                  {/*</Box>*/}
                </LegacyStack>
              </Box>
            </Card>
          </Box>
        </div>
      </Page>
    </AppProvider>
  )
}

export default LoginPage
