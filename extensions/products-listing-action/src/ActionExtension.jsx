import { useEffect, useState } from 'react'
import {
  AdminAction,
  BlockStack,
  Box,
  Button,
  Checkbox,
  ChoiceList,
  InlineStack,
  NumberField,
  Pressable,
  reactExtension,
  Select,
  TextField,
  useApi,
} from '@shopify/ui-extensions-react/admin'
import { Icon } from '@shopify/ui-extensions/admin'

// The target used here must match the target used in the extension's toml file (./shopify.extension.toml)
const TARGET = 'admin.product-index.selection-action.render'

function getInitialErrors (deliveryOptions) {
  return {
    planName: '',
    merchantCode: '',
    deliveryOptions: deliveryOptions.map(() => ({
      frequency: '',
      timeType: '',
      discount: '',
      frequencyUnique: '',
    })),
  }
}


export default reactExtension(TARGET, () => <App/>)


function App () {
  // The useApi hook provides access to several useful APIs like i18n, close, and data.
  const { i18n, close, data, auth } = useApi(TARGET)
  console.log('product-index data', { data })
  const [productTitle, setProductTitle] = useState('')
  // Use direct API calls to fetch data from Shopify.
  // See https://shopify.dev/docs/api/admin-graphql for more information about Shopify's GraphQL API
  // useEffect(() => {
  //   (async function getProductInfo() {
  //     const getProductQuery = {
  //       query: `query Product($id: ID!) {
  //         product(id: $id) {
  //           title
  //         }
  //       }`,
  //       variables: {id: data.selected[0].id},
  //     };
  //
  //     const res = await fetch("shopify:admin/api/graphql.json", {
  //       method: "POST",
  //       body: JSON.stringify(getProductQuery),
  //     });
  //
  //     if (!res.ok) {
  //       console.error('Network error');
  //     }
  //
  //     const productData = await res.json();
  //     setProductTitle(productData.data.product.title);
  //   })();
  // }, [data.selected]);

  // staging url
  // const apiUrl = "https://phpstack-1443252-5402756.cloudwaysapps.com/api/";
  // const appIconUrl = "https://phpstack-1443252-5402756.cloudwaysapps.com/web/public/icons/";

  //   production url
  const apiUrl = 'https://app.recurlo.app/api/'
  const appIconUrl = 'https://app.recurlo.app/web/public/icons/'
  const extensionData = useApi(TARGET)
  const [merchantCode, setMerchantCode] = useState('')
  const [planName, setPlanName] = useState('')
  const [subscriptionType, setSubscriptionType] = useState('recurring') // 'recurring' or 'prepaid'
  const [billingIntervals, setBillingIntervals] = useState([2]) // default for each delivery option
  const [offerDiscountStatus, setOfferDiscountStatus] = useState(true)
  const [discountType, setDiscountType] = useState('percentageOff')
  useEffect(() => {
    console.log('subscriptionType changed:', subscriptionType)
    console.log('discountType changed:', discountType)
  }, [subscriptionType, discountType])
  const [deliveryOptions, setDeliveryOptions] = useState([
    {
      frequency: 0,
      timeType: 'week',
      discount: 0,
      sellingPlanId: null,
    },
  ])
  // Track original sellingPlanIds from API
  const [originalSellingPlanIds, setOriginalSellingPlanIds] = useState([])
  // Track deleted deliveryOption sellingPlanIds (only non-null)
  const [deletedDeliveryOption, setDeletedDeliveryOption] = useState([])
  const [formErrors, setFormErrors] = useState(
    getInitialErrors([
      {
        frequency: 0,
        timeType: 'week',
        discount: 0,
      },
    ]),
  )
  // New state for loading status
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const productId = data?.selected?.[0]?.id
    const sellingPlanGroupId = data?.selected?.[0]?.sellingPlanId

    if (!productId || !sellingPlanGroupId) return

    setLoading(true)
    const payload = {
      productId,
      sellingPlanGroupId,
    }

    fetch(`${apiUrl}getSellingProductFromAdmin`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    })
      .then((response) => response.json())
      .then((result) => {
        const group = result.sellingPlanGroup
        if (!group) return
        setPlanName(group.name || '')
        setMerchantCode(group.description || '')
        // Determine subscription type from sellingPlans nodes
        let detectedType = 'recurring'
        if ((group.sellingPlans?.nodes || []).some(plan => plan.category === 'PRE_ORDER')) {
          detectedType = 'prepaid'
        }

        console.log('detectedType', detectedType)
        setSubscriptionType(detectedType)
        // Map deliveryOptions from sellingPlans, include sellingPlanId
        const options = (group.sellingPlans?.nodes || []).map((plan) => ({
          frequency: plan.deliveryPolicy?.intervalCount || 0,
          timeType: plan.deliveryPolicy?.interval?.toLowerCase() || 'month',
          discount: plan.pricingPolicies?.[0]?.adjustmentValue?.percentage ?? plan.pricingPolicies?.[0]?.adjustmentValue?.amount ?? 0,
          sellingPlanId: plan.id || null,
        }))
        setDeliveryOptions(
          options.length
            ? options
            : [
              {
                frequency: 0,
                timeType: 'week',
                discount: 0,
                sellingPlanId: null,
              },
            ],
        )
        // Track original sellingPlanIds for deletion logic
        setOriginalSellingPlanIds((group.sellingPlans?.nodes || []).map((plan) => plan.id))
        // Set billing intervals if prepaid
        setBillingIntervals((group.sellingPlans?.nodes || []).map((plan) => plan.billingPolicy?.intervalCount || 2))
        // Set discount type and status
        if (group.sellingPlans?.nodes?.length) {
          const pricingPolicy = group.sellingPlans.nodes[0].pricingPolicies?.[0]
          if (pricingPolicy) {
            setDiscountType(
              pricingPolicy.adjustmentType === 'PERCENTAGE' ? 'percentageOff' : pricingPolicy.adjustmentType === 'FIXED_AMOUNT' ? 'amountOff' : 'flatRate',
            )
            setOfferDiscountStatus(true)
          } else {
            setOfferDiscountStatus(false)
          }
        } else {
          setOfferDiscountStatus(false)
        }
        setLoading(false)
      })
      .catch((error) => {
        setLoading(false)
        console.error('Error calling custom endpoint:', error)
      })
  }, [data?.selected?.[0]?.id, data?.selected?.[0]?.sellingPlanId])

  useEffect(() => {
    console.log('deletedDeliveryOption', deletedDeliveryOption)
  }, [deletedDeliveryOption])

  const updateDeliveryOption = (index, field, value) => {
    setDeliveryOptions((prevOptions) => {
      const updated = prevOptions.map((option, i) => (i === index ? { ...option, [field]: value } : option))
      // log data object on every change
      logDataObject({
        planName,
        merchantCode,
        offerDiscountStatus,
        discountType,
        deliveryOptions: getDiscountedOptions(updated, offerDiscountStatus),
        subscriptionType,
        billingIntervals,
      })
      // clear error for this field
      setFormErrors((prev) => {
        const newErrors = { ...prev }
        newErrors.deliveryOptions = newErrors.deliveryOptions.map((err, i) =>
          i === index ? { ...err, [field]: '', frequencyUnique: '', billingInterval: '' } : err,
        )
        return newErrors
      })
      return updated
    })
  }

  const updateBillingInterval = (index, value) => {
    setBillingIntervals((prev) => {
      const updated = [...prev]
      updated[index] = value
      return updated
    })
    setFormErrors((prev) => {
      const newErrors = { ...prev }
      newErrors.deliveryOptions = newErrors.deliveryOptions.map((err, i) => (i === index ? {
        ...err,
        billingInterval: ''
      } : err))
      return newErrors
    })
  }

  const handleAddPurchaseOption = () => {
    setDeliveryOptions((prevOptions) => {
      const updated = [
        ...prevOptions,
        {
          frequency: 0,
          timeType: 'week',
          discount: 0,
          sellingPlanId: null, // Mark new options as new
        },
      ]
      setFormErrors((prev) => ({
        ...prev,
        deliveryOptions: [...prev.deliveryOptions, {
          frequency: '',
          timeType: '',
          discount: '',
          frequencyUnique: '',
          billingInterval: ''
        }],
      }))
      setBillingIntervals((prev) => [...prev, 2])
      // log data object on add
      logDataObject({
        planName,
        merchantCode,
        offerDiscountStatus,
        discountType,
        deliveryOptions: getDiscountedOptions(updated, offerDiscountStatus),
        subscriptionType,
        billingIntervals: [...billingIntervals, 2],
      })
      return updated
    })
  }

  const handleRemoveOption = (index) => {
    setDeliveryOptions((prevOptions) => {
      const removed = prevOptions[index]
      let newDeleted = [...deletedDeliveryOption]
      if (removed && removed.sellingPlanId) {
        newDeleted = [...deletedDeliveryOption, removed.sellingPlanId]
        setDeletedDeliveryOption((prev) => {
          const updated = [...prev, removed.sellingPlanId]
          console.log('deletedDeliveryOption after removal:', updated)
          return updated
        })
      }
      const updated = prevOptions.filter((_, i) => i !== index)
      setFormErrors((prev) => ({
        ...prev,
        deliveryOptions: prev.deliveryOptions.filter((_, i) => i !== index),
      }))
      setBillingIntervals((prev) => prev.filter((_, i) => i !== index))
      // log data object on remove, now including deletedDeliveryOption
      logDataObject({
        planName,
        merchantCode,
        offerDiscountStatus,
        discountType,
        deliveryOptions: getDiscountedOptions(updated, offerDiscountStatus),
        subscriptionType,
        billingIntervals: billingIntervals.filter((_, i) => i !== index)
      })
      return updated
    })
  }

  const handleSave = async () => {
    // console.log("extensionData",extensionData)
    // Validate all fields required
    let hasError = false
    const errors = {
      planName: '',
      merchantCode: '',
      deliveryOptions: deliveryOptions.map(() => ({
        frequency: '',
        timeType: '',
        discount: '',
        frequencyUnique: '',
        billingInterval: ''
      })),
    }
    if (!planName) {
      errors.planName = 'Title is required'
      hasError = true
    }
    // if (!merchantCode) {
    //   errors.merchantCode = "Internal description is required";
    //   hasError = true;
    // }
    // Validate each delivery option
    deliveryOptions.forEach((opt, idx) => {
      if (opt.frequency === undefined || opt.frequency === null || opt.frequency === '') {
        errors.deliveryOptions[idx].frequency = 'Frequency is required'
        hasError = true
      } else if (Number(opt.frequency) <= 0) {
        errors.deliveryOptions[idx].frequency = 'Frequency must be greater than 0'
        hasError = true
      }
      if (!opt.timeType) {
        errors.deliveryOptions[idx].timeType = 'Interval is required'
        hasError = true
      }
      if (offerDiscountStatus && (opt.discount === '' || opt.discount === null || typeof opt.discount === 'undefined')) {
        errors.deliveryOptions[idx].discount = 'Discount is required'
        hasError = true
      }
      // Prepaid validation
      if (subscriptionType === 'prepaid') {
        const billingInterval = billingIntervals[idx]
        const deliveryFrequency = opt.frequency
        if (billingInterval === undefined || billingInterval === null || billingInterval === '') {
          errors.deliveryOptions[idx].billingInterval = 'Billing Interval is required'
          hasError = true
        } else if (Number(billingInterval) <= 0) {
          errors.deliveryOptions[idx].billingInterval = 'Billing Interval must be greater than 0'
          hasError = true
        } else if (billingInterval < 1 || billingInterval > 52) {
          errors.deliveryOptions[idx].billingInterval = 'Billing Interval should be between 1 and 52'
          hasError = true
        } else if (deliveryFrequency > 0 && billingInterval % deliveryFrequency !== 0) {
          errors.deliveryOptions[idx].billingInterval = `Billing Interval must be a multiple of Delivery frequency (${deliveryFrequency})`
          hasError = true
        }
      }
    })
    // Check for unique frequencies
    const freqMap = {}
    deliveryOptions.forEach((opt, idx) => {
      if (freqMap[opt.frequency]) {
        errors.deliveryOptions[idx].frequencyUnique = 'Frequency must be unique'
        // Also mark the first occurrence
        const firstIdx = deliveryOptions.findIndex((o) => o.frequency === opt.frequency)
        errors.deliveryOptions[firstIdx].frequencyUnique = 'Frequency must be unique'
        hasError = true
      } else {
        freqMap[opt.frequency] = true
      }
    })
    setFormErrors(errors)
    if (hasError) return
    // This is where you can use the sellingPlanGroupsCreate and sellingPlanGroupsUpdate mutations

    // Find which original sellingPlanIds are now missing (deleted)
    // const currentIds = deliveryOptions.map((opt) => opt.sellingPlanId).filter(Boolean);
    // const deletedIds = originalSellingPlanIds.filter((id) => !currentIds.includes(id));

    // Add autoDescription to each deliveryOption for the API payload
    const deliveryOptionsWithDescription = getDiscountedOptions(deliveryOptions, offerDiscountStatus).map((opt, idx) => ({
      ...opt,
      autoDescription: getAutoDescription(opt, idx),
    }))
    const dataObj = {
      productIds: data.selected,
      extensionData: extensionData,
      productId: data?.selected[0]?.id,
      sellingPlanGroupId: data?.selected[0]?.sellingPlanId,
      planName: planName,
      merchantCode: merchantCode,
      offerDiscountStatus: offerDiscountStatus,
      discountType: discountType,
      deliveryOptions: deliveryOptionsWithDescription,
      subscriptionType: subscriptionType,
      billingIntervals: subscriptionType === 'prepaid' ? billingIntervals : undefined,
      deletedDeliveryOptionArray: deletedDeliveryOption,
    }
    console.log('saving', dataObj)

    const response = await fetch(`${apiUrl}createSellingProductFromAdmin`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(dataObj),
    })
      .then((response) => response.json())
      .then((data) => {
        if (data.status == 'success') {
          close()
        }
      })
      .catch((error) => {
        console.error('Error saving', error)
      })
  }

  function handleOfferDiscountStatus () {
    setOfferDiscountStatus((prev) => {
      const newStatus = !prev
      // log data object on offer discount change
      logDataObject({
        planName,
        merchantCode,
        offerDiscountStatus: newStatus,
        discountType,
        deliveryOptions: getDiscountedOptions(deliveryOptions, newStatus),
      })
      return newStatus
    })
  }

  function getDiscountLabel (discountType) {
    switch (discountType) {
      case 'percentageOff':
        return 'Percentage off'
      case 'amountOff':
        return 'Amount off'
      case 'flatRate':
        return 'Flat rate'
    }
  }

  // Utility: get delivery options with discount=0 if offerDiscountStatus is false
  function getDiscountedOptions (options, offerStatus) {
    return options.map((opt) => ({
      ...opt,
      discount: offerStatus ? opt.discount : 0,
    }))
  }

  // Utility: log data object
  function logDataObject (data) {
    console.log('Current Data:', data)
  }

  function getAutoDescription (option, idx) {
    const freq = option.frequency
    const interval = option.timeType || 'week'
    // Example: Add these fields to your deliveryOptions if available
    const totalPrice = option.totalPrice || 0 // total price for prepaid
    const unitPrice = option.unitPrice || 0   // price per unit
    const pricePerDelivery = freq ? (totalPrice / (billingIntervals[idx] / freq)).toFixed(2) : 0

    if (subscriptionType === 'prepaid') {
      const billingInterval = billingIntervals[idx] || 2
      const deliveriesPerBilling = billingInterval && freq ? billingInterval / freq : 1
      return `Prepaid: Customer pays for ${deliveriesPerBilling} deliveries over ${billingInterval} ${interval}${billingInterval > 1 ? 's' : ''}. Price per delivery: $${pricePerDelivery}. Unit price: $${unitPrice}. (Length: ${billingInterval} ${interval}${billingInterval > 1 ? 's' : ''})`
    } else {
      // recurring
      return `Recurring: Customer is charged every ${freq} ${interval}${freq > 1 ? 's' : ''}. Price per delivery: $${unitPrice}.`
    }
  }

  // Utility: get auto description for delivery option
//   function getAutoDescription(option, idx) {
//     const freq = option.frequency;
//     const interval = option.timeType || 'week';
//     if (subscriptionType === 'prepaid') {
//       const billingInterval = billingIntervals[idx] || 2;
//       // Calculate how many deliveries are included in each billing cycle
//       const deliveriesPerBilling = billingInterval && freq ? billingInterval / freq : 1;
//       return `Customer will pay for ${deliveriesPerBilling} deliver${deliveriesPerBilling === 1 ? 'y' : 'ies'} every ${billingInterval} ${interval}${billingInterval > 1 ? '(s)' : ''}, which you will deliver every ${freq} ${interval}${freq > 1 ? '(s)' : ''}.`;
//     } else {
//       // recurring
//       return `Customer order will be placed every ${freq} ${interval}${freq > 1 ? '(s)' : ''}, and delivery every ${freq} ${interval}${freq > 1 ? '(s)' : ''}.`;
//     }
//   }

  // Utility: handle planName and merchantCode changes with logging and error clear
  const handlePlanNameChange = (value) => {
    setPlanName(value)
    setFormErrors((prev) => ({ ...prev, planName: '' }))
    logDataObject({
      planName: value,
      merchantCode,
      offerDiscountStatus,
      discountType,
      deliveryOptions: getDiscountedOptions(deliveryOptions, offerDiscountStatus),
    })
  }
  const handleMerchantCodeChange = (value) => {
    setMerchantCode(value)
    setFormErrors((prev) => ({ ...prev, merchantCode: '' }))
    logDataObject({
      planName,
      merchantCode: value,
      offerDiscountStatus,
      discountType,
      deliveryOptions: getDiscountedOptions(deliveryOptions, offerDiscountStatus),
    })
  }

  return (
    <AdminAction
      primaryAction={<Button onPress={handleSave}>Save</Button>}
      secondaryAction={
        <Button
          onPress={() => {
            console.log('closing')
            close()
          }}
        >
          Cancel
        </Button>
      }
      loading={loading}
    >
      <BlockStack gap="large">
        {loading && <Box>Loading selling plan group...</Box>}
        <TextField
          label="Title"
          placeholder="Subscribe and save"
          value={planName}
          onChange={handlePlanNameChange}
          error={formErrors.planName || undefined}
        />
        {/*<TextField*/}
        {/*  label="Internal description"*/}
        {/*  value={merchantCode}*/}
        {/*  onChange={handleMerchantCodeChange}*/}
        {/*  error={formErrors.merchantCode || undefined}*/}
        {/*/>*/}
        <Box>
          <ChoiceList
            key={subscriptionType}
            name="subscriptionType"
            title="Subscription Type"
            choices={[
              { label: 'Recurring subscription', id: 'recurring' },
              { label: 'Prepaid subscription', id: 'prepaid' },
            ]}
            value={[subscriptionType]} // should be ["prepaid"] after API
            onChange={(e) => setSubscriptionType(Array.isArray(e) ? e[0] : e)}
          />
        </Box>
        <Box>
          <Checkbox checked={offerDiscountStatus} onChange={() => handleOfferDiscountStatus()} id="offer_discount"
                    name="offer_discount">
            Offer discount
          </Checkbox>
        </Box>
        {offerDiscountStatus && (
          <Box>
            <ChoiceList
              key={discountType}
              name="discountType"
              choices={[
                {
                  label: 'Percentage off',
                  id: 'percentageOff',
                },
                {
                  label: 'Amount off',
                  id: 'amountOff',
                },
                {
                  label: 'Flat rate',
                  id: 'flatRate',
                },
              ]}
              defaultValue={['percentageOff']}
              value={[discountType]}
              onChange={(e) => setDiscountType(typeof e === 'string' ? e : e[0])}
            />
          </Box>
        )}

        <BlockStack gap="base">
          {deliveryOptions.map((option, idx) => (
            <Box key={idx}>
              <InlineStack gap inlineAlignment="end" blockAlignment="center">
                <InlineStack gap inlineAlignment="end" blockAlignment="start">
                  <NumberField
                    label="Delivery frequency"
                    value={option.frequency}
                    min={1}
                    onChange={(value) => updateDeliveryOption(idx, 'frequency', value)}
                    error={formErrors.deliveryOptions[idx]?.frequency || formErrors.deliveryOptions[idx]?.frequencyUnique || undefined}
                  />
                  <Select
                    label="Delivery interval"
                    value={option.timeType}
                    onChange={(value) => updateDeliveryOption(idx, 'timeType', value)}
                    options={[
                      { value: 'week', label: 'Weeks' },
                      { value: 'month', label: 'Months' },
                      { value: 'year', label: 'Years' },
                    ]}
                    error={formErrors.deliveryOptions[idx]?.timeType || undefined}
                  />
                  {subscriptionType === 'prepaid' && (
                    <NumberField
                      label="Billing Interval"
                      value={billingIntervals[idx] || 2}
                      min={1}
                      onChange={(value) => updateBillingInterval(idx, value)}
                      error={formErrors.deliveryOptions[idx]?.billingInterval || undefined}
                    />
                  )}
                  {offerDiscountStatus === true && (
                    <NumberField
                      label={getDiscountLabel(discountType)}
                      value={option.discount}
                      onChange={(value) => updateDeliveryOption(idx, 'discount', value)}
                      error={formErrors.deliveryOptions[idx]?.discount || undefined}
                    />
                  )}
                </InlineStack>

                {deliveryOptions.length > 1 && (
                  <Pressable padding="base" onPress={() => handleRemoveOption(idx)}>
                    <Icon name="DeleteMajor"/>
                  </Pressable>
                )}
              </InlineStack>
            </Box>
          ))}
        </BlockStack>

        <Box>
          <Button onPress={() => handleAddPurchaseOption()}>Add Option</Button>
        </Box>
      </BlockStack>
    </AdminAction>
  )
}