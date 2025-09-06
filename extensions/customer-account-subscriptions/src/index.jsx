import {
  Badge,
  Banner,
  BlockStack,
  Button,
  Card,
  Grid,
  Heading,
  Image,
  ImageGroup,
  InlineLayout,
  InlineSpacer,
  InlineStack,
  Modal,
  Page,
  reactExtension,
  ResourceItem,
  SkeletonImage,
  SkeletonTextBlock,
  Style,
  Text,
  TextBlock,
  useApi,
  useExtensionApi,
  useNavigationCurrentEntry,
  View
} from '@shopify/ui-extensions-react/customer-account'
import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { Choice, ChoiceList, Divider, GridItem, Link, ProductThumbnail } from '@shopify/ui-extensions-react/checkout'

export const SKIP_NEXT_ORDER_MODAL_ID = 'skip-next-order-modal'
export const PAUSE_MODAL_ID = 'pause-subscription-modal'
export const ACTIVE_MODAL_ID = 'resume-subscription-modal';
export const CANCEL_MODAL_ID = 'cancel-subscription-modal';

export default reactExtension(
  'customer-account.page.render',
  () => <App/>,
)

function App () {
  // console.log('customer account working ....')
  const currentEntry = useNavigationCurrentEntry()

  // const { myshopifyDomain } = useShop()
  const { i18n ,
    ui: {overlay}} = useExtensionApi()

  const url = new URL(currentEntry.url)
  const parts = url.pathname.split('/')
  const subscriptionsTextIndex = parts.lastIndexOf('subscriptions')
  const pageId = parts[subscriptionsTextIndex + 1]

  // console.log('pageId', pageId)
  // console.log('url.pathname', url.pathname.includes('subscriptions'))


  // staging url
  const apiUrl = "https://phpstack-1443252-5402756.cloudwaysapps.com/api/";
  const appIconUrl = "https://phpstack-1443252-5402756.cloudwaysapps.com/web/public/icons/";

  //   production url
  // const apiUrl = 'https://app.recurlo.app/api/'
  // const appIconUrl = 'https://app.recurlo.app/web/public/icons/'

  const [subscriptionPageId, setSubscriptionPageId] = useState('')
  const [subscriptions, setSubscriptions] = useState([])
  const [subscriptionDetail, setSubscriptionDetail] = useState([])
  const [currentaddress, setCurrentAddress] = useState('')
  const [session, setSession] = useState('')
  const { authenticatedAccount } = useApi('customer-account.page.render')
  const customerId = authenticatedAccount?.customer?.current?.id
  const [formData, setFormData] = useState({
    rescheduleSelectedDate: '',
    productQuantity: '',
    orderNote: '',
    selectedReason: '',
    selectedReasonOtherText: '',
    upcomingOrderRescheduleDate: '',
    discountCode: '',
    selectedSubscriptionAddress: '',
    selectedDelay: '',
    selectedPaymentMethod: ''
  })

  const [pageTitle, setPageTitle] = useState('')
  const [loading, setLoading] = useState(true)
  const [skipLoading, setSkipLoading] = useState(false)
  const [updatePaymentLoading, setUpdatePaymentLoading] = useState(false)
  const [pauseLoading, setPauseLoading] = useState(false)
  const [activeLoading, setActiveLoading] = useState(false)
  const [cancelLoading, setCancelLoading] = useState(false)

  const [cancellationFlowData, setCancellationFlowData] = useState(null)
  const [reasons, setReasons] = useState([])
  const [customerData, setCustomerData] = useState(null)
  const [customerPortalData, setCustomerPortalData] = useState(null)
  const [error, setError] = useState(null)
  const [contractData, setContractData] = useState('')
  const [discountsState, setDiscountsState] = useState({})
  const [errorMessage, setErrorMessage] = useState()

  const [btnLoading, setBtnLoading] = useState(false)

  const fetchSubscrriptionCustomerPortal = async () => {
    try {
      const response = await fetch(`${apiUrl}customer-subscription-customer-portal`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          customer_id: customerId,
        }),
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const {
        cancellation_flow,
        customer,
        customer_portal,
        payment_setting,
        subscription_widget
      } = await response.json()
      const cancellationFlowData = JSON.parse(cancellation_flow?.data)
      setCancellationFlowData(cancellationFlowData || null)
      setReasons(cancellationFlowData?.reasons || [])
      setCustomerData(customer || null)
      setCustomerPortalData(JSON.parse(customer_portal?.data) || null)

    } catch (err) {
      setError(err.message)
    }
  }

  useEffect(() => {
    fetchSubscrriptionCustomerPortal()
  }, [])

  async function fetchSubscriptions () {
    setLoading(true)
    const response = await fetch(
      `${apiUrl}customer-advanced-account-subscriptions?customer_id=${customerId}`,
    )
    const subscriptionsResponse = await response.json()
    console.log('subscriptions data:', subscriptionsResponse)
    setLoading(false)
    setSubscriptions(subscriptionsResponse?.subscriptions || [])
  }

  useEffect(() => {
    setSubscriptions([])
    if (pageId == '') {
      fetchSubscriptions()
    }
  }, [pageId])

  async function fetchSubscriptionDetail (subscriptionId) {
    setLoading(true)
    const response = await fetch(
      `${apiUrl}customer-advanced-account-subscription-detail?customer_id=${customerId}&subscriptionId=${subscriptionId}`,
    )
    const subscriptionDetailResponse = await response.json()
    console.log('subscription detail data:', subscriptionDetailResponse)
    setLoading(false)
    setSubscriptionDetail(subscriptionDetailResponse?.contract || [])
    const data = JSON.parse(subscriptionDetailResponse?.contract?.data)
    setContractData(data || '')
    setCurrentAddress(data?.deliveryMethod?.address || '')
    setSession(subscriptionDetailResponse?.session || [])
    setFormData((prevData) => ({
      ...prevData,
      ['selectedPaymentMethod']: data?.customerPaymentMethod?.id,
    }))
  }

  useEffect(() => {

    if (pageId != '') {
      fetchSubscriptionDetail(pageId)
    }
  }, [pageId])

  const processDiscounts = useCallback(() => {
    // Early return if no contract lines exist
    if (!contractData?.lines?.nodes) return

    // Create a new object to store processed discounts
    const updatedDiscounts = {}

    // Track processed line IDs to prevent duplicate processing
    const processedLineIds = new Set()

    // Iterate through each line item in the contract
    contractData.lines.nodes.forEach((item) => {
      // Skip if this line has already been processed
      if (processedLineIds.has(item.id)) return

      // Check if the item has discount allocations
      item?.discountAllocations?.forEach((allocation) => {
        const discountId = allocation.discount.id
        const discountAmount = parseFloat(allocation.amount.amount)

        // Add the discount amount
        updatedDiscounts[discountId] = (updatedDiscounts[discountId] || 0) + discountAmount
      })

      // Mark this line as processed
      processedLineIds.add(item.id)
    })

    // Only update state if there are changes
    if (Object.keys(updatedDiscounts).length > 0) {
      setDiscountsState((prevState) => {
        // Compare new discounts with previous state
        const hasChanged = Object.keys(updatedDiscounts).some((key) => prevState[key] !== updatedDiscounts[key])

        return hasChanged ? updatedDiscounts : prevState
      })
    }
  }, [contractData])

  useEffect(() => {
    processDiscounts()
  }, [processDiscounts])

  const getTotalLineItemDiscount = useMemo(() => {
    return Object.values(discountsState).reduce((total, discount) => {
      return total + parseFloat(discount);
    }, 0);
  }, [discountsState]);

  useEffect(() => {
    console.log('subscription Detail', subscriptionDetail)
    console.log('contractData', contractData)
    console.log('currrent shipping address', currentaddress)
    console.log('customerPortalData', customerPortalData)
    console.log('formData', formData)
    if (pageId !== '') {
      const title =
        subscriptionDetail?.contractStatus === 'CANCELLED'
          ? i18n.translate('subscriptionDetails')
          : i18n.translate('manageSubscription')
      setPageTitle(title)
    }
  }, [subscriptionDetail, contractData, currentaddress, customerPortalData, formData])

  const [showBanner, setShowBanner] = useState(true);

  const formatDate = (dateString) => {
    // Replace the space with 'T' for Safari compatibility
    const isoDateString = dateString.replace(' ', 'T')

    const date = new Date(isoDateString)

    // Validate if the date is valid
    if (isNaN(date.getTime())) {
      throw new Error('Invalid date string')
    }

    // Using Intl.DateTimeFormat for formatting
    const formatter = new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
    })

    const [{ value: month }, , { value: day }, , { value: year }] = formatter.formatToParts(date)

    return `${month}, ${day} ${year}`
  }

  async function handleSkipNextOrder () {
    console.log('contractData?.shopify_contract_id', pageId)
    setSkipLoading(true)
    try {
      const response = await fetch(`${apiUrl}customer-order-skip`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contractId: contractData?.id,
          customer_id: Number(customerId),
        }),
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      const data = await response.json()
      if (data?.status === 'success') {
        fetchSubscriptionDetail(pageId)
        clearErrorState()
        setSkipLoading(false)
        overlay.close(SKIP_NEXT_ORDER_MODAL_ID)
      } else {
        setSkipLoading(false)
        setError(true);
        if (data?.message) {
          setErrorMessage(
            data?.message,
          )
        }
      }
    } catch (error) {
      setSkipLoading(false)
    }
  }

  const handleInputChange = (id) => {
    console.log("sleect id: ",id)
    setFormData((prevData) => ({
      ...prevData,
      ['selectedPaymentMethod']: id,
    }))
  }

  async function handleUpdatePaymentMethod () {
    console.log('formData?.selectedPaymentMethod', formData?.selectedPaymentMethod)
    setUpdatePaymentLoading(true)
    try {
      const response = await fetch(`${apiUrl}customer-payment-method-update`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          customer_id: Number(customerId),
          contractId: contractData?.id,
          paymentMethodId: formData?.selectedPaymentMethod
        }),
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      const data = await response.json()
      if (data?.status === 'success') {
        fetchSubscriptionDetail(pageId)
        clearErrorState()
        setUpdatePaymentLoading(false)
        overlay.close('my-modal')
      } else {
        setUpdatePaymentLoading(false)
        setError(true);
        if (data?.message) {
          setErrorMessage(
            data?.message,
          );
        }
      }
    } catch (error) {
      setSkipLoading(false)
    }
  }

  async function handlePauseSubscription (contractId, requestType) {
    console.log('pause subscription: ', contractId)
    setPauseLoading(true)
    try {
      const response = await fetch(`${apiUrl}customer-pause-subscription`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contractId: contractId,
          customer_id: Number(customerId),
        }),
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      const data = await response.json()
      if (data?.status === 'success') {
        if(requestType == 'detail'){
          fetchSubscriptionDetail(pageId)
        }else{
          fetchSubscriptions()
        }
        clearErrorState()
        setPauseLoading(false)
        overlay.close(PAUSE_MODAL_ID)
      } else {
        setPauseLoading(false)
        setError(true);
        if (data?.message) {
          setErrorMessage(
            data?.message,
          );
        }
      }
    } catch (error) {
      setPauseLoading(false)
    }
  }

  async function handleActiveSubscription (contractId,requestType) {
    console.log('active subscription: ', contractId)
    setActiveLoading(true)
    try {
      const response = await fetch(`${apiUrl}customer-active-subscription`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contractId: contractId,
          customer_id: Number(customerId),
        }),
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      const data = await response.json()
      console.log('data?.status',data?.status)
      if (data?.status === 'success') {
        if(requestType == 'detail'){
          fetchSubscriptionDetail(pageId)
        }else{
          fetchSubscriptions()
        }
        clearErrorState()
        setActiveLoading(false)
        overlay.close(ACTIVE_MODAL_ID)
      } else {
        setActiveLoading(false)
        setError(true);
        if (data?.message) {
          setErrorMessage(
            data?.message,
          );
        }
      }
    } catch (error) {
      setActiveLoading(false)
    }
  }

  async function handleCancelSubscription (contractId,requestType) {
    console.log('cancel subscription: ', contractId)
    console.log('cancel subscription requestType: ', requestType)
    setCancelLoading(true)
    try {
      const response = await fetch(`${apiUrl}customer-cancel-subscription`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contractId: contractId,
          customer_id: Number(customerId),
        }),
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      const data = await response.json()
      console.log('data?.status',data?.status)
      if (data?.status === 'success') {
        if(requestType == 'detail'){
          fetchSubscriptionDetail(pageId)
        }else{
          fetchSubscriptions()
        }

        clearErrorState()
        setCancelLoading(false)
        overlay.close(ACTIVE_MODAL_ID)
      } else {
        setCancelLoading(false)
        setError(true);
        if (data?.message) {
          setErrorMessage(
            data?.message,
          );
        }
      }
    } catch (error) {
      setCancelLoading(false)
    }
  }

  if (pageId != '' && loading) {
    return <SubscriptionDetailsSkeleton/>
  }

  if (pageId == '' && loading) {
    return <SubscriptionListLoadingState/>
  }

  return (
    pageId !== '' ?
      <Page title={pageTitle}
            secondaryAction={
              <Button
                to="extension:customer-account-subscriptions/"
                accessibilityLabel="Go back to subscription list"
              />
            }
            primaryActionLabel="Manage"
            primaryAction={
              <>
                {
                  (customerPortalData?.selectedActions?.includes('Pause subscription')
                    && subscriptionDetail?.contractStatus === 'ACTIVE') ? (
                    <Button
                      overlay={
                        <Modal
                          padding
                          title={i18n.translate('pauseSubscriptionModal.title')}
                          onClose={clearErrorState}
                          id={PAUSE_MODAL_ID}
                        >
                          <BlockStack spacing="loose">
                            {error ? (
                              <Banner
                                status="critical"
                                title={i18n.translate('pauseSubscriptionModal.errorBannerTitle')}
                              >
                                {errorMessage}
                              </Banner>
                            ) : null}
                            <TextBlock>
                              {i18n.translate('pauseSubscriptionModal.description')}
                            </TextBlock>
                            <InlineLayout spacing="loose" columns={['fill', 'auto', 'auto']}>
                              <InlineSpacer/>
                              <Button onPress={() => overlay.close(PAUSE_MODAL_ID)} kind="plain">
                                {i18n.translate('pauseSubscriptionModal.close')}
                              </Button>
                              <Button onPress={() => handlePauseSubscription(subscriptionDetail?.shopify_contract_id,'detail')} loading={pauseLoading}>
                                {i18n.translate('pauseSubscriptionModal.action')}
                              </Button>
                            </InlineLayout>
                          </BlockStack>
                        </Modal>
                      }
                    >
                      <Text>{i18n.translate('subscriptionActions.pause')}</Text>
                    </Button>
                  ) : null}
                {
                  ((customerPortalData?.selectedActions?.includes('Active subscription'))
                    && (subscriptionDetail?.contractStatus === 'PAUSED' || subscriptionDetail?.contractStatus === 'CANCELLED')) ? (
                    <Button
                      overlay={
                        <Modal
                          padding
                          title={i18n.translate('resumeSubscriptionModal.title')}
                          onClose={clearErrorState}
                          id={ACTIVE_MODAL_ID}
                        >
                          <BlockStack spacing="loose">
                            {error ? (
                              <Banner
                                status="critical"
                                title={i18n.translate('resumeSubscriptionModal.errorBannerTitle')}
                              >
                                {errorMessage}
                              </Banner>
                            ) : null}
                            <TextBlock>
                              {i18n.translate('resumeSubscriptionModal.description')}
                            </TextBlock>
                          <InlineLayout spacing="loose" columns={['fill', 'auto', 'auto']}>
                            <InlineSpacer/>
                            <Button onPress={() => overlay.close(ACTIVE_MODAL_ID)} kind="plain">
                              {i18n.translate('resumeSubscriptionModal.close')}
                            </Button>
                            <Button onPress={() => handleActiveSubscription(subscriptionDetail?.shopify_contract_id,'detail')} loading={activeLoading}>
                              {i18n.translate('resumeSubscriptionModal.continue')}
                            </Button>
                          </InlineLayout>
                          </BlockStack>
                        </Modal>
                      }
                    >
                      <Text>Active</Text>
                    </Button>
                  ) : null}
                {
                  ((customerPortalData?.selectedActions?.includes('Cancel subscription'))
                    && (subscriptionDetail?.contractStatus === 'PAUSED' || subscriptionDetail?.contractStatus === 'ACTIVE'))
                  &&
                  <Button
                    overlay={
                      <Modal
                        padding
                        title={i18n.translate('cancelSubscriptionModal.title')}
                        onClose={clearErrorState}
                        id={CANCEL_MODAL_ID}
                      >
                        <BlockStack spacing="loose">
                          {error ? (
                            <Banner
                              status="critical"
                              title={i18n.translate('cancelSubscriptionModal.errorBannerTitle')}
                            >
                              {errorMessage}
                            </Banner>
                          ) : null}
                          <TextBlock>
                            {i18n.translate('cancelSubscriptionModal.description')}
                          </TextBlock>
                          <InlineLayout spacing="loose" columns={['fill', 'auto', 'auto']}>
                            <InlineSpacer/>
                            <Button onPress={() => overlay.close(CANCEL_MODAL_ID)} kind="plain">
                              {i18n.translate('skipNextOrder.close')}
                            </Button>
                            <Button
                              appearance="critical"
                              onPress={() => handleCancelSubscription(subscriptionDetail?.shopify_contract_id,'detail')}
                              loading={cancelLoading}
                            >
                              {i18n.translate('cancelSubscriptionModal.action')}
                            </Button>
                          </InlineLayout>
                        </BlockStack>
                      </Modal>
                    }
                  >
                    <Text>{i18n.translate('subscriptionActions.cancel')}</Text>
                  </Button>
                }
              </>
            }
      >
        <Grid
          columns={Style.default(['fill'])
            .when({ viewportInlineSize: { min: 'medium' } }, ['fill', 'fill'])
            .when({ viewportInlineSize: { min: 'large' } }, [
              'fill',
              'fill',
              'fill',
              'fill',
              'fill',
              'fill',
              'fill',
              'fill',
              'fill',
              'fill',
              'fill',
              'fill',
            ])}
          rows="auto"
          spacing={['loose', 'loose']}
        >
          <GridItem
            columnSpan={Style.default(1).when(
              { viewportInlineSize: { min: 'large' } },
              7,
            )}
          >
            <BlockStack spacing="loose">

              {subscriptionDetail?.contractStatus === 'ACTIVE' ? (
                // UpcomingOrderCard
                <Card padding>
                  <BlockStack spacing="base">
                    <Grid columns={['3fr', '1fr']}>
                      <BlockStack spacing="tight">
                        <Heading level={2}>{i18n.translate('upcomingOrder')}</Heading>
                        <Text
                          appearance="subdued">{subscriptionDetail?.nextBillingDate ? formatDate(subscriptionDetail?.nextBillingDate) : '-'}</Text>
                      </BlockStack>
                      {
                        customerPortalData?.selectedActions?.includes('Skip order')
                        &&
                        <Button
                          kind="secondary"
                          overlay={
                            <Modal
                              padding
                              title={i18n.translate('skipNextOrder.text')}
                              onClose={clearErrorState}
                              id={SKIP_NEXT_ORDER_MODAL_ID}
                            >
                              <Text>Are you sure you want to skip this Shopify order?</Text>
                              <InlineLayout spacing="loose" columns={['fill', 'auto', 'auto']}>
                                <InlineSpacer/>
                                <Button
                                  onPress={() => overlay.close(SKIP_NEXT_ORDER_MODAL_ID)}
                                  kind="plain"
                                >
                                  {i18n.translate('skipNextOrder.close')}
                                </Button>
                                <Button onPress={() => handleSkipNextOrder()} loading={skipLoading}>
                                  {i18n.translate('skip')}
                                </Button>
                              </InlineLayout>
                            </Modal>
                          }

                        >
                          {i18n.translate('skip')}
                        </Button>
                      }
                    </Grid>

                    {/*<InlineStack>*/}
                    {/*  <Button*/}
                    {/*    kind="plain"*/}
                    {/*    // overlay={*/}
                    {/*    // <UpcomingOrdersModal*/}
                    {/*    //   contractId={contractId}*/}
                    {/*    //   refetchSubscriptionContract={refetchSubscriptionContract}*/}
                    {/*    //   refetchLoading={refetchLoading}*/}
                    {/*    //   upcomingBillingCycles={upcomingBillingCycles}*/}
                    {/*    // /> }*/}
                    {/*  >*/}
                    {/*    {i18n.translate('showUpcomingOrders')}*/}
                    {/*  </Button>*/}
                    {/*</InlineStack>*/}
                  </BlockStack>
                </Card>
              ) : null}
              <View
                display={Style.default('none').when(
                  { viewportInlineSize: { min: 'medium' } },
                  'auto',
                )}
              >
                <Card padding>
                  <BlockStack spacing="loose">
                    <Grid
                      columns={Style.default(['fill']).when(
                        { viewportInlineSize: { min: 'small' } },
                        ['1fr', '1fr'],
                      )}
                      rows={Style.default(['auto', 'auto', 'auto', 'auto']).when(
                        { viewportInlineSize: { min: 'small' } },
                        ['auto', 'auto'],
                      )}
                      spacing="loose"
                      blockAlignment="start"
                    >
                      <BlockStack spacing="tight">
                        <View>
                          <Text emphasis="bold">
                            {i18n.translate('overviewCard.deliveryFrequency')}
                          </Text>
                        </View>
                        <Text>
                          Ships {contractData?.deliveryPolicy?.intervalCount}{' '}
                          {`${contractData?.deliveryPolicy?.interval.toLowerCase()}${
                            Number(contractData?.deliveryPolicy?.intervalCount) > 1 ? 's' : ''
                          }`}
                          , Charges {contractData?.billingPolicy?.intervalCount}{' '}
                          {`${contractData?.billingPolicy?.interval.toLowerCase()}${
                            Number(contractData?.billingPolicy?.intervalCount) > 1 ? 's' : ''
                          }`}
                        </Text>
                      </BlockStack>
                      <BlockStack padding={'none'} spacing="none">
                        <Grid columns={['fill', 'auto']}>
                          <Text
                            as="span"
                            variant="bodyMd"
                            tone={true ? 'subdued' : undefined}
                          >
                            <Text emphasis="bold">
                              Payment
                            </Text>
                          </Text>
                          <Link
                            overlay={
                              <Modal
                                id="my-modal"
                                padding
                                title="Update payment method"
                              >
                                <InlineStack>
                                  <ChoiceList
                                    variant="group"
                                    value={formData?.selectedPaymentMethod}
                                    name="selectedPaymentMethod"
                                    onChange={(value)=>handleInputChange(value)}
                                  >
                                    {contractData?.customer?.paymentMethods?.nodes?.map((method) => (

                                      <Choice
                                        id={method?.id}
                                      >
                                        <Text
                                          as="paragraph"
                                          variant="bodyMd">{method?.instrument?.name }{` Credit card ${method?.instrument?.maskedNumber} • Expires ${method?.instrument?.expiryMonth}/${method?.instrument?.expiryYear}`}</Text>
                                      </Choice>

                                    ))}
                                  </ChoiceList>
                                </InlineStack>

                                <InlineLayout spacing="loose" columns={['fill', 'auto', 'auto']}>
                                  <InlineSpacer/>
                                  <Button
                                    onPress={() => overlay.close('my-modal')}
                                    kind="plain"
                                  >
                                    {i18n.translate('skipNextOrder.close')}
                                  </Button>
                                  <Button onPress={() => handleUpdatePaymentMethod()} loading={updatePaymentLoading}>
                                    Update
                                  </Button>
                                </InlineLayout>
                              </Modal>
                            }
                          >
                            Update
                          </Link>
                        </Grid>
                        <BlockStack padding={'none'} spacing="none">

                          <Text as="span" variant="bodyLg">
                            {contractData?.customerPaymentMethod?.instrument?.name}
                          </Text>
                          <InlineStack gap={'100'} wrap={false}>
                            <Text as="span" variant="bodyMd">
                              Credit card
                            </Text>
                            <Text as="span" variant="bodyMd">
                              {contractData?.customerPaymentMethod?.instrument?.maskedNumber}
                            </Text>
                          </InlineStack>
                          <InlineStack gap={'100'} wrap={false}>
                            <Text as="span" variant="bodyMd">
                              Expires
                            </Text>
                            <Text as="span" variant="bodyMd">
                              {contractData?.customerPaymentMethod?.instrument?.expiryMonth}/
                              {contractData?.customerPaymentMethod?.instrument?.expiryYear}
                            </Text>
                          </InlineStack>
                        </BlockStack>
                      </BlockStack>
                      <BlockStack padding={'none'} spacing="none">
                        <Text emphasis="bold">
                          {i18n.translate('overviewCard.shippingAddress')}
                        </Text>
                        <BlockStack padding={'none'} spacing="none">
                          {currentaddress?.name && (
                            <Text as="span" variant="bodyMd">
                              {currentaddress.name}
                            </Text>
                          )}

                          {currentaddress?.address1 && (
                            <Text as="span" variant="bodyMd">
                              {currentaddress.address1}
                            </Text>
                          )}

                          {currentaddress?.address2 && (
                            <Text as="span" variant="bodyMd">
                              {currentaddress.address2}
                            </Text>
                          )}

                          {(currentaddress?.city || currentaddress?.province || currentaddress?.zip) && (
                            <Text as="span" variant="bodyMd">
                              {[currentaddress.city, currentaddress.province, currentaddress.zip].filter(Boolean).join(', ')}
                            </Text>
                          )}

                          {currentaddress?.country && (
                            <Text as="span" variant="bodyMd">
                              {currentaddress.country}
                            </Text>
                          )}

                          {currentaddress?.phone && (
                            <Text as="span" variant="bodyMd">
                              {currentaddress.phone}
                            </Text>
                          )}
                        </BlockStack>

                      </BlockStack>

                      {
                        contractData?.deliveryMethod?.shippingOption?.title &&
                        <BlockStack padding={'none'} spacing="none">
                          <Text emphasis="bold">
                            Shipping method
                          </Text>
                          <BlockStack padding={'none'} spacing="none">
                            <Text as="span" variant="bodyMd">
                              {contractData?.deliveryMethod?.shippingOption?.title}
                            </Text>
                          </BlockStack>
                        </BlockStack>
                      }
                    </Grid>
                  </BlockStack>
                </Card>
              </View>
            </BlockStack>
          </GridItem>
          <GridItem
            columnSpan={Style.default(1).when(
              { viewportInlineSize: { min: 'large' } },
              5,
            )}
          >
            <BlockStack spacing="loose">
              <Card padding>
                <BlockStack spacing="loose">
                  <BlockStack spacing="tight">
                    {
                      subscriptionDetail?.subscription_lines?.length > 0
                        ? subscriptionDetail.subscription_lines.map((subscriptionItem, index) => {
                          const subscriptionItemData = subscriptionItem?.data ? JSON.parse(subscriptionItem.data) : null;
                          const subscriptionIntegerId = parseInt(subscriptionDetail?.shopify_contract_id.split('/').pop(), 10)
                          const productId = parseInt(subscriptionItemData?.productId.split('/').pop(), 10)
                          // console.log("subscriptionIntegerId", subscriptionIntegerId);
                          console.log("subscriptionItem", subscriptionItem);
                          console.log("subscriptionItemData", subscriptionItemData);

                          const imageSrc = subscriptionItemData?.variantImage?.src;
                          // console.log('imageSrc', imageSrc);

                          return (
                            <>

                              <InlineStack
                                gap={{ xs: '800', sm: '200', md: '200', lg: '200', xl: '200' }}
                                align="space-between"
                                blockAlign="start"
                                wrap={false}
                              >
                                <View>
                                  <InlineStack gap="100" wrap={true} align="space-between">
                                    <View padding="0">
                                      <ProductThumbnail
                                        source={imageSrc}
                                        badge={subscriptionItemData?.quantity}
                                      />
                                    </View>
                                    <View style={{ flexGrow: 1 }}>
                                      <BlockStack padding={'none'} spacing="none">
                                        <Text as="p" variant="bodyMd" fontWeight="medium">
                                          {subscriptionItemData?.title}
                                        </Text>
                                        {
                                          subscriptionItemData?.variantTitle && <View padding="0">
                                            <Text as="span" variant="bodySm">
                                              <Badge size="small">{subscriptionItemData?.variantTitle}</Badge>
                                            </Text>
                                          </View>
                                        }

                                        <View>
                                          <InlineStack wrap={false} align="space-between" gap="1200">
                                            <InlineStack gap="200" wrap={false}>
                                              <Text as="span" tone="subdued">
                                                {session?.currency_symbol}{subscriptionItemData?.currentPrice.amount}
                                              </Text>
                                              <Text as="span">x</Text>
                                              <Text as="span">{subscriptionItemData?.quantity}</Text>
                                            </InlineStack>
                                            <Text as="span">
                                              {session?.currency_symbol}{subscriptionItemData?.quantity * subscriptionItemData?.currentPrice.amount}
                                            </Text>
                                          </InlineStack>
                                        </View>
                                      </BlockStack>
                                    </View>
                                  </InlineStack>
                                </View>
                              </InlineStack>

                            </>
                          );
                        })
                        : null
                    }
                  </BlockStack>
                  <BlockStack spacing="tight">
                    <Grid columns={['fill', 'auto']}>
                      <Text>{i18n.translate('priceSummary.subtotal')}</Text>
                      <Text as="span" variant="bodyMd" fontWeight="regular">
                        {session?.currency_symbol}
                        {contractData?.lines?.nodes
                          .reduce(
                            (total, node) => total + node.quantity * parseFloat(node.currentPrice.amount),
                            0,
                          )
                          .toFixed(2)}
                      </Text>
                    </Grid>

                    {contractData?.discounts?.nodes?.length &&
                    contractData?.discounts?.nodes.filter((discount) => {
                      return (
                        discount?.recurringCycleLimit === null ||
                        Number(discount?.recurringCycleLimit) > Number(discount?.usageCount)
                      )
                    })?.length ? (
                      <View>
                        <Grid columns={['fill', 'auto']}>
                          <Text>
                            Discount
                          </Text>
                          <BlockStack gap={'200'}>
                            {contractData?.discounts?.nodes?.length &&
                              contractData?.discounts?.nodes
                                .filter((discount) => {
                                  return (
                                    discount?.recurringCycleLimit === null ||
                                    Number(discount?.recurringCycleLimit) > Number(discount?.usageCount)
                                  )
                                })
                                ?.map((discount, index) => {
                                  return (
                                    <BlockStack gap={'200'} key={index}>
                                      <GridItem columns={{ xs: '1fr auto' }} gap={'200'}>
                                        <InlineStack
                                          align="space-between"
                                          blockAlign="center"
                                          wrap={false}
                                          gap={'200'}
                                        >
                                          <Text as="span" variant="bodyMd" fontWeight="regular"></Text>
                                          {discount?.value?.amount && (
                                            <Text as="span" variant="bodyMd" fontWeight="regular">
                                              -{session?.currency_symbol}{Number(discount?.value?.amount?.amount)?.toFixed(2)}
                                            </Text>
                                          )}
                                          {discount?.value?.percentage && (
                                            <Text as="span" variant="bodyMd" fontWeight="regular">
                                              {discount?.targetType === 'SHIPPING_LINE'
                                                ? `-${session?.currency_symbol}${(
                                                  (parseFloat(contractData?.deliveryPrice?.amount) *
                                                    discount?.value?.percentage) /
                                                  100
                                                )?.toFixed(2)}`
                                                : `-${session?.currency_symbol}${Number(discountsState[discount?.id])?.toFixed(2)}`}
                                            </Text>
                                          )}
                                        </InlineStack>
                                      </GridItem>
                                    </BlockStack>
                                  )
                                })}
                          </BlockStack>
                        </Grid>
                      </View>
                    ) : (
                      ''
                    )}
                    <Grid columns={['fill', 'auto']}>
                      <Text>Shipping</Text>
                      <Text variant="bodyMd" fontWeight="regular">
                        {session?.currency_symbol}{Number(contractData?.deliveryPrice?.amount)?.toFixed(2)}
                      </Text>
                    </Grid>

                    {/*<Grid columns={['fill', 'auto']}>*/}
                    {/*  <Text>{i18n.translate('priceSummary.taxes')}</Text>*/}
                    {/*  <Text>*/}
                    {/*    $0.00*/}
                    {/*  </Text>*/}
                    {/*</Grid>*/}

                  </BlockStack>
                  <Grid columns={['fill', 'auto']}>
                    <Text emphasis="bold" size="large">
                      {i18n.translate('priceSummary.total')}
                    </Text>
                    <InlineStack blockAlignment="baseline" spacing="tight">
                      <Text size="small" appearance="subdued">
                        {session?.currency}
                      </Text>
                      <Text emphasis="bold" size="large">
                        {session?.currency_symbol}
                        {contractData?.discounts?.nodes?.find(
                          (discount) => discount?.targetType === "SHIPPING_LINE",
                        )
                          ? (
                            contractData?.lines?.nodes.reduce(
                              (subtotal, node) =>
                                subtotal + node.quantity * parseFloat(node.currentPrice.amount),
                              0,
                            ) -
                            getTotalLineItemDiscount +
                            parseFloat(contractData?.deliveryPrice?.amount) -
                            (parseFloat(contractData?.deliveryPrice?.amount) *
                              contractData?.discounts?.nodes?.find(
                                (discount) => discount?.targetType === "SHIPPING_LINE",
                              )?.value?.percentage) /
                            100
                          ).toFixed(2)
                          : (
                            contractData?.lines?.nodes.reduce(
                              (subtotal, node) =>
                                subtotal + node.quantity * parseFloat(node.currentPrice.amount),
                              0,
                            ) -
                            getTotalLineItemDiscount +
                            parseFloat(contractData?.deliveryPrice?.amount)
                          ).toFixed(2)}
                      </Text>
                    </InlineStack>
                  </Grid>
                </BlockStack>
              </Card>
              <Card padding>
                <BlockStack gap="200">
                  <Heading level={2}>Past Orders</Heading>
                  {contractData?.orders?.nodes?.map((order, index) => {
                    const orderKey = order?.id?.split('/').pop() || ''
                    const orderId = parseInt(order?.id.split('/').pop(), 10)
                    return (
                      <>
                        <Grid columns={['fill', 'auto']}>
                          <Text
                            as="span"
                            variant="bodyMd"
                            tone={true ? 'subdued' : undefined}
                          >
                            {formatDate(
                              order?.createdAt
                            ) + ' '}
                            <Badge tone={'subdued'}>{order?.name}</Badge>
                          </Text>
                          <Link
                            to={`shopify:customer-account/orders/${orderId}`}
                          >
                            View Order
                          </Link>
                        </Grid>
                        {index === contractData?.orders?.nodes?.length - 1 ? null : <Divider/>}
                      </>
                    )
                  })
                  }
                </BlockStack>
              </Card>
            </BlockStack>
          </GridItem>
        </Grid>
      </Page>
      :
      <Page title="Subscriptions">
        <Grid
          columns={['1fr', '1fr', '1fr']} // 3 equal columns
          rows={['1fr']}           // 2 equal rows
          spacing="base"
        >
          {subscriptions?.map((subscriptionDetail) => {
            const subscriptionContractData = subscriptionDetail?.data ? JSON.parse(subscriptionDetail?.data) : null
            const subscriptionItems = subscriptionDetail?.subscription_lines ? subscriptionDetail?.subscription_lines : null
            console.log('subscriptionContractData', subscriptionContractData)
            const subscriptionIntegerId = parseInt(subscriptionDetail?.shopify_contract_id.split('/').pop(), 10);
            return (
              <View border="none" padding="none" key={subscriptionIntegerId}>
                <ResourceItem
                  to={`extension:customer-account-subscriptions/subscriptions/${subscriptionIntegerId}`}
                  key={subscriptionIntegerId}
                >
                  <BlockStack>
                    <View maxInlineSize={300}>
                      <ImageGroup variant={'grid'}>
                        {
                          subscriptionItems?.length > 0 ? (
                            subscriptionItems.map((item, index) => {
                              const itemData = item?.data ? JSON.parse(item?.data) : null
                              const imageSrc = itemData?.variantImage?.src
                              return imageSrc ? (
                                <Image
                                  source={imageSrc}
                                />
                              ) : null // skip rendering if no valid image
                            })
                          ) : (
                            <Image
                              source={'https://app.recurlo.app/web/react-login-app/dist/assets/all_in_one_commerce_app_icon-BMc1_JMD.jpg'}
                            />
                          )
                        }
                      </ImageGroup>
                    </View>
                    <BlockStack spacing={'none'} inlineAlignment="left">
                      <Text emphasis={'bold'} size="base">Next
                        Billing: {subscriptionDetail?.nextBillingDate ? formatDate(subscriptionDetail?.nextBillingDate) : '-'}</Text>
                      <Text appearance={'subdued'}
                            size="small"><Text>{subscriptionDetail?.subscription_lines_count ? subscriptionDetail?.subscription_lines_count : '0'} item(s)</Text></Text>
                      <Text emphasis={'bold'}
                            size="base">Ships {subscriptionContractData?.deliveryPolicy?.intervalCount}{' '}
                        {`${subscriptionContractData?.deliveryPolicy?.interval.toLowerCase()}${
                          Number(subscriptionContractData?.deliveryPolicy?.intervalCount) > 1 ? 's' : ''
                        }`}
                        , Charges {subscriptionContractData?.billingPolicy?.intervalCount}{' '}
                        {`${subscriptionContractData?.billingPolicy?.interval.toLowerCase()}${
                          Number(subscriptionContractData?.billingPolicy?.intervalCount) > 1 ? 's' : ''
                        }`}</Text>
                    </BlockStack>
                    <BlockStack
                      spacing="none"
                      inlineAlignment="start"
                    >
                      <Badge size={'small'} tone="subdued">{subscriptionContractData?.status}</Badge>
                    </BlockStack>
                    <View border="none" padding="none">
                      <ResourceItem
                        accessibilityLabel="Resource Item"
                        onPress={() => {}}
                        actionLabel="Manage"
                        action={
                          <>
                            <Button
                              kind="primary"
                              to={`extension:customer-account-subscriptions/subscriptions/${subscriptionIntegerId}`}
                            >
                              View Detail
                            </Button>
                            <>
                              {
                                (customerPortalData?.selectedActions?.includes('Pause subscription')
                                  && subscriptionDetail?.contractStatus === 'ACTIVE') ? (
                                  <Button
                                    overlay={
                                      <Modal
                                        padding
                                        title={i18n.translate('pauseSubscriptionModal.title')}
                                        onClose={clearErrorState}
                                        id={PAUSE_MODAL_ID}
                                      >
                                        <BlockStack spacing="loose">
                                          {error ? (
                                            <Banner
                                              status="critical"
                                              title={i18n.translate('pauseSubscriptionModal.errorBannerTitle')}
                                            >
                                              {errorMessage}
                                            </Banner>
                                          ) : null}
                                          <TextBlock>
                                            {i18n.translate('pauseSubscriptionModal.description')}
                                          </TextBlock>
                                          <InlineLayout spacing="loose" columns={['fill', 'auto', 'auto']}>
                                            <InlineSpacer/>
                                            <Button onPress={() => overlay.close(PAUSE_MODAL_ID)} kind="plain">
                                              {i18n.translate('pauseSubscriptionModal.close')}
                                            </Button>
                                            <Button onPress={() => handlePauseSubscription(subscriptionDetail?.shopify_contract_id,'subscriptions')} loading={pauseLoading}>
                                              {i18n.translate('pauseSubscriptionModal.action')}
                                            </Button>
                                          </InlineLayout>
                                        </BlockStack>
                                      </Modal>
                                    }
                                  >
                                    <Text>{i18n.translate('subscriptionActions.pause')}</Text>
                                  </Button>
                                ) : null}
                              {
                                ((customerPortalData?.selectedActions?.includes('Active subscription'))
                                  && (subscriptionDetail?.contractStatus === 'PAUSED' || subscriptionDetail?.contractStatus === 'CANCELLED')) ? (
                                  <Button
                                    overlay={
                                      <Modal
                                        padding
                                        title={i18n.translate('resumeSubscriptionModal.title')}
                                        onClose={clearErrorState}
                                        id={ACTIVE_MODAL_ID}
                                      >
                                        <BlockStack spacing="loose">
                                          {error ? (
                                            <Banner
                                              status="critical"
                                              title={i18n.translate('resumeSubscriptionModal.errorBannerTitle')}
                                            >
                                              {errorMessage}
                                            </Banner>
                                          ) : null}
                                          <TextBlock>
                                            {i18n.translate('resumeSubscriptionModal.description')}
                                          </TextBlock>
                                          <InlineLayout spacing="loose" columns={['fill', 'auto', 'auto']}>
                                            <InlineSpacer/>
                                            <Button onPress={() => overlay.close(ACTIVE_MODAL_ID)} kind="plain">
                                              {i18n.translate('resumeSubscriptionModal.close')}
                                            </Button>
                                            <Button onPress={() => handleActiveSubscription(subscriptionDetail?.shopify_contract_id,'subscriptions')} loading={activeLoading}>
                                              {i18n.translate('resumeSubscriptionModal.continue')}
                                            </Button>
                                          </InlineLayout>
                                        </BlockStack>
                                      </Modal>
                                    }
                                  >
                                    <Text>Active</Text>
                                  </Button>
                                ) : null}
                              {
                                ((customerPortalData?.selectedActions?.includes('Cancel subscription'))
                                && (subscriptionDetail?.contractStatus === 'PAUSED' || subscriptionDetail?.contractStatus === 'ACTIVE'))
                                &&
                                <Button
                                  overlay={
                                    <Modal
                                      padding
                                      title={i18n.translate('cancelSubscriptionModal.title')}
                                      onClose={clearErrorState}
                                      id={CANCEL_MODAL_ID}
                                    >
                                      <BlockStack spacing="loose">
                                        {error ? (
                                          <Banner
                                            status="critical"
                                            title={i18n.translate('cancelSubscriptionModal.errorBannerTitle')}
                                          >
                                            {errorMessage}
                                          </Banner>
                                        ) : null}
                                        <TextBlock>
                                          {i18n.translate('cancelSubscriptionModal.description')}
                                        </TextBlock>
                                        <InlineLayout spacing="loose" columns={['fill', 'auto', 'auto']}>
                                          <InlineSpacer/>
                                          <Button onPress={() => overlay.close(CANCEL_MODAL_ID)} kind="plain">
                                            {i18n.translate('skipNextOrder.close')}
                                          </Button>
                                          <Button
                                            appearance="critical"
                                            onPress={() => handleCancelSubscription(subscriptionDetail?.shopify_contract_id,'subscriptions')}
                                            loading={cancelLoading}
                                          >
                                            {i18n.translate('cancelSubscriptionModal.action')}
                                          </Button>
                                        </InlineLayout>
                                      </BlockStack>
                                    </Modal>
                                  }
                                >
                                  <Text>{i18n.translate('subscriptionActions.cancel')}</Text>
                                </Button>
                              }
                            </>
                          </>
                        }
                      >
                      </ResourceItem>
                    </View>
                  </BlockStack>
                </ResourceItem>
              </View>
            )
          })}
        </Grid>
      </Page>
  )

  function SubscriptionDetailsSkeleton () {
    return (<Page title="" loading secondaryAction={<Button to="loading"/>}>
      <Grid
        columns={Style.default(['fill'])
          .when({ viewportInlineSize: { min: 'medium' } }, ['fill', 'fill'])
          .when({ viewportInlineSize: { min: 'large' } }, [
            'fill',
            'fill',
            'fill',
            'fill',
            'fill',
            'fill',
            'fill',
            'fill',
            'fill',
            'fill',
            'fill',
            'fill',
          ])}
        spacing={['loose', 'loose']}
      >
        <GridItem
          columnSpan={Style.default(1).when(
            { viewportInlineSize: { min: 'large' } },
            7,
          )}
        >
          <BlockStack spacing="loose">
            <Card padding>
              <View>
                <SkeletonTextBlock/>
              </View>
            </Card>
            <Card padding>
              <View>
                <SkeletonTextBlock/>
                <SkeletonTextBlock/>
                <SkeletonTextBlock/>
              </View>
            </Card>
          </BlockStack>
        </GridItem>
        <GridItem
          columnSpan={Style.default(1).when(
            { viewportInlineSize: { min: 'large' } },
            5,
          )}
        >
          <BlockStack spacing="loose">
            <Card padding>
              <View>
                <SkeletonTextBlock/>
                <SkeletonTextBlock/>
              </View>
            </Card>
            <Card padding>
              <View>
                <SkeletonTextBlock/>
                <SkeletonTextBlock/>
              </View>
            </Card>
          </BlockStack>
        </GridItem>
      </Grid>
    </Page>)
  }

  function SubscriptionListLoadingState () {
    return (
      <Page title={i18n.translate('subscriptions')} loading>
        <Grid
          columns={Style.default(['fill'])
            .when({ viewportInlineSize: { min: 'small' } }, ['fill', 'fill'])
            .when({ viewportInlineSize: { min: 'medium' } }, [
              'fill',
              'fill',
              'fill',
            ])}
          spacing="loose"
        >
          <View data-testid="loading-state">
            <Card padding>
              <BlockStack>
                <SkeletonTextBlock lines={2} size="extraLarge"/>
                <SkeletonImage inlineSize="fill" blockSize={380}/>
                <SkeletonTextBlock lines={3}/>
                <SkeletonTextBlock lines={1} emphasis="bold" size="extraLarge"/>
              </BlockStack>
            </Card>
          </View>
        </Grid>
      </Page>
    )
  }

  function clearErrorState () {
    setError(false)
    setErrorMessage(undefined)
  }

}
