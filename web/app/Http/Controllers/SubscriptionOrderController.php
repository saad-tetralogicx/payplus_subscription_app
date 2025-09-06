<?php

namespace App\Http\Controllers;

use App\Jobs\sendgridMailJob;
use App\Jobs\sendpulseEmailJob;
use App\Jobs\slackNotificationJob;
use App\Jobs\subscriptionMailJob;
use App\Mail\subscriptionCommonMail;
use App\Models\Customer;
use App\Models\CustomerAddress;
use App\Models\ErrorMessage;
use App\Models\Order;
use App\Models\Session;
use App\Models\Setting;
use App\Models\SlackNotification;
use App\Models\SubscriptionBillingAttempt;
use App\Models\SubscriptionContract;
use App\Models\SubscriptionContractLine;
use App\Models\SubscriptionInventorySetting;
use App\Models\SubscriptionWebNotification;
use Carbon\Carbon;
use DateTime;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;

class SubscriptionOrderController extends Controller
{
    public $helper;
    public $logController;

    function __construct()
    {
        $this->helper = new HelperController();
        $this->logController = new SubscriptionCustomerActionController();
    }

    public function all_orders(Request $request)
    {

        $session = $this->helper->getShop($request);

        $orders = Order::with('line_items', 'customerData')
            ->where('session_id', $session->id)
            ->where("isSubscriptionOrder", 1)->newQuery();

        if ($request->has('search')) {
            $search = $request->input('search');
            $orders->where(function ($query) use ($search) {
                $query->where('name', 'LIKE', '%' . $search . '%')
                    ->orWhere('shopify_order_id', 'LIKE', '%' . $search . '%');
            });
        }

        $date_range = null;
        if (isset($request->orderCreatedAtFilter) && $request->orderCreatedAtFilter != "") {
            $orderCreatedAtFilter = $request->orderCreatedAtFilter;
            $start_date = Carbon::parse($request->orderCreateStartDate)->format('Y-m-d') . ' 00:00:00';
            $end_date = Carbon::parse($request->orderCreateEndDate)->format('Y-m-d') . ' 23:59:59';
            if ($orderCreatedAtFilter == 'Last 7 days') {
                $date_range = [Carbon::now()->subDays(7), Carbon::now()];
            } elseif ($orderCreatedAtFilter == 'Today') {
                $date_range = [Carbon::now()->startOfDay(), Carbon::now()->endOfDay()];
            } elseif ($orderCreatedAtFilter == 'Last 30 days') {
                $date_range = [Carbon::now()->subDays(30), Carbon::now()];
            } elseif ($orderCreatedAtFilter == 'Last 60 days') {
                $date_range = [Carbon::now()->subDays(60), Carbon::now()];
            } elseif ($orderCreatedAtFilter == 'Last 90 days') {
                $date_range = [Carbon::now()->subDays(90), Carbon::now()];
            } elseif ($orderCreatedAtFilter == 'Custom') {
                $date_range = [$start_date, $end_date];
            }
            $orders->whereBetween('created_at', $date_range);

        }

        if (isset($request->financial_status) && $request->financial_status != "") {
            $orders->where('financial_status', $request->financial_status);
        }

        $orders = $orders->orderBy('created_at', 'DESC')->paginate(20);
        return response()->json([
            'orders' => $orders,
            'search' => $request->input('search')
        ]);
    }

    public function order_detail(Request $request, $id)
    {

        $session = $this->helper->getShop($request);

        $order = Order::with([
            'line_items',
            'customerData'
        ])->where("isSubscriptionOrder", 1)->where('session_id', $session->id)
            ->where('shopify_order_id', $id)->first();


        return response()->json([
            'order' => $order
        ]);
    }

    public function all_subscription_contracts(Request $request)
    {

        $session = $this->helper->getShop($request);
        $checkCurrentTheme = $this->helper->checkCurrentTheme($session->shop);

        $search = $request->input('search'); // Fetch the input value
        $status = $request->input('status'); // Fetch the input value

        $status = isset($status) && $status != "" ? $status : null;

        $country = $request->input('country');
        $country = isset($country) && $country != "" ? $country : null;

        $city = $request->input('city');
        $city = isset($city) && $city != "" ? $city : null;

        $state = $request->input('state');
        $state = isset($state) && $state != "" ? $state : null;

        $zip = $request->input('zip');
        $zip = isset($zip) && $zip != "" ? $zip : null;

        $contracts = SubscriptionContractLine::with(
            'subscription_contract',
            'subscription_contract.customer_data',
            'subscription_contract.customer_data.customer_addresses'
        )
            ->where('session_id', $session->id)
            ->when($search, function ($query) use ($search) {
                $query->where(function ($subQuery) use ($search) {
                    $subQuery->where('shopify_customer_id', $search)
                        ->orWhere('shopify_contract_id', 'like', "%" . $search . "%")
                        ->orWhere('shopify_product_id', $search)
                        ->orWhere('shopify_variant_id', $search);
                })->orWhereHas('subscription_contract', function ($subQuery) use ($search) {
                    $subQuery->where('data->customer->email', $search);
                })->orWhereHas('subscription_contract.customer_data', function ($subQuery) use ($search) {
                    $subQuery->where('default_address->id', $search);
                });
            })
            ->when($status, function ($query) use ($status) {
                $query->whereHas('subscription_contract', function ($subQuery) use ($status) {
                    $subQuery->where('contractStatus', $status);
                });
            })->when($country, function ($query) use ($country) {
                $query->whereHas('subscription_contract', function ($subQuery) use ($country) {
                    $subQuery->where('data->deliveryMethod->address->country', 'like', '%' . $country . '%');
                });
            })->when($city, function ($query) use ($city) {
                $query->whereHas('subscription_contract', function ($subQuery) use ($city) {
                    $subQuery->where('data->deliveryMethod->address->city', 'like', '%' . $city . '%');
                });
            })->when($state, function ($query) use ($state) {
                $query->whereHas('subscription_contract', function ($subQuery) use ($state) {
                    $subQuery->where('data->deliveryMethod->address->province', 'like', '%' . $state . '%');
                });
            })->when($zip, function ($query) use ($zip) {
                $query->whereHas('subscription_contract', function ($subQuery) use ($zip) {
                    $subQuery->where('data->deliveryMethod->address->zip', 'like', '%' . $zip . '%');
                });
            })
            ->newQuery();


        $date_range = null;
        if (isset($request->orderCreatedAtFilter) && $request->orderCreatedAtFilter != "") {
            $orderCreatedAtFilter = $request->orderCreatedAtFilter;
            $start_date = Carbon::parse($request->orderCreateStartDate)->format('Y-m-d') . ' 00:00:00';
            $end_date = Carbon::parse($request->orderCreateEndDate)->format('Y-m-d') . ' 23:59:59';
            if ($orderCreatedAtFilter == 'Last 7 days') {
                $date_range = [Carbon::now()->subDays(7), Carbon::now()];
            } elseif ($orderCreatedAtFilter == 'Today') {
                $date_range = [Carbon::now()->startOfDay(), Carbon::now()->endOfDay()];
            } elseif ($orderCreatedAtFilter == 'Last 30 days') {
                $date_range = [Carbon::now()->subDays(30), Carbon::now()];
            } elseif ($orderCreatedAtFilter == 'Last 60 days') {
                $date_range = [Carbon::now()->subDays(60), Carbon::now()];
            } elseif ($orderCreatedAtFilter == 'Last 90 days') {
                $date_range = [Carbon::now()->subDays(90), Carbon::now()];
            } elseif ($orderCreatedAtFilter == 'Custom') {
                $date_range = [$start_date, $end_date];
            }
            $contracts->whereHas('subscription_contract', function ($q) use ($date_range) {
                $q->whereBetween('shopifyCreatedAt', $date_range);
            });

        }

        $contracts = $contracts->orderBy('created_at', 'DESC')->paginate(20);
        return response()->json([
            'contracts' => $contracts,
            "checkCurrentTheme" => $checkCurrentTheme,
            'search' => $request->input('search')
        ]);
    }

    public function subscription_contract_detail(Request $request, $id)
    {

        $session = $this->helper->getShop($request);
        $subscription_contract = SubscriptionContract::with([
            'customer_data', 'customer_data.customer_addresses',
            'subscription_lines',
        ])->where('shopify_contract_id', 'like', '%' . $id . '%')->first();
        unset($session['access_token']);
        return response()->json([
            'contract' => $subscription_contract,
            'session' => $session,
        ]);
    }

    public function sync_subscription_contracts(Request $request)
    {

        $session = $this->helper->getShop($request);

        $query =
            <<<QUERY
query MyQuery {
  subscriptionContracts(first: 100) {
    edges {
      cursor
      node {
        customAttributes {
          key
          value
        }
        orders(reverse: true,first: 20) {
          nodes {
          createdAt
            email
              id
              name
              customer {
                id
                displayName
              }
              shippingAddress {
                id
              }
              displayFinancialStatus
              totalPrice
              totalReceived
              totalRefunded
              totalShippingPrice
              totalTax
              cartDiscountAmount
              subtotalPrice
              currencyCode
              subtotalLineItemsQuantity
          }
        }
        originOrder {
          email
          id
          name
        }
        lines(first: 20) {
          nodes {
            id
            productId
            quantity
            requiresShipping
            sellingPlanId
            sellingPlanName
            sku
            taxable
            title
            variantId
            variantTitle
            currentPrice {
              amount
              currencyCode
            }
            customAttributes {
              key
              value
            }
            pricingPolicy {
              basePrice {
                amount
                currencyCode
              }
              cycleDiscounts {
                adjustmentType
                adjustmentValue {
                  ... on MoneyV2 {
                    __typename
                    amount
                    currencyCode
                  }
                  ... on SellingPlanPricingPolicyPercentageValue {
                    __typename
                    percentage
                  }
                }
                afterCycle
                computedPrice {
                  amount
                  currencyCode
                }
              }
            }
            variantImage {
              id
              src
            }
            lineDiscountedPrice {
              amount
              currencyCode
            }
            discountAllocations {
              amount {
                amount
                currencyCode
              }
              discount {
                ... on SubscriptionAppliedCodeDiscount {
                  id
                  redeemCode
                  rejectionReason
                }
                ... on SubscriptionManualDiscount {
                  id
                  recurringCycleLimit
                  rejectionReason
                  targetType
                  title
                  type
                  usageCount
                  value {
                    ... on SubscriptionDiscountFixedAmountValue {
                      __typename
                      appliesOnEachItem
                      amount {
                        amount
                        currencyCode
                      }
                    }
                    ... on SubscriptionDiscountPercentageValue {
                      __typename
                      percentage
                    }
                  }
                }
              }
            }
          }
        }
        appAdminUrl
        customerPaymentMethod(showRevoked: true) {
          id
          instrument {
            ... on CustomerCreditCard {
              firstDigits
              source
              brand
              expiresSoon
              expiryMonth
              expiryYear
              isRevocable
              lastDigits
              maskedNumber
              name
              virtualLastDigits
            }
            ... on CustomerPaypalBillingAgreement {
              paypalAccountEmail
              inactive
              isRevocable
            }
            ... on CustomerShopPayAgreement {
              __typename
              expiresSoon
              expiryMonth
              expiryYear
              inactive
              isRevocable
              lastDigits
              maskedNumber
              name
            }
          }
          revokedAt
          revokedReason
        }
        billingAttempts(first: 10,reverse: true) {
          nodes {
            errorMessage
              errorCode
              ready
              completedAt
              createdAt
              nextActionUrl
              order{
                id
                name
              }
              originTime
              subscriptionContract{
                id
              }
          }
        }
        billingPolicy {
          interval
          intervalCount
          maxCycles
          minCycles
          anchors {
            day
            cutoffDay
            month
            type
          }
        }
        customer {
          email
          displayName
          firstName
          id
          lastName
          note
          numberOfOrders
          paymentMethods(first: 10) {
            nodes {
              revokedReason
              revokedAt
              instrument {
                ... on CustomerCreditCard {
                  firstDigits
                  source
                  brand
                  expiresSoon
                  expiryMonth
                  expiryYear
                  isRevocable
                  lastDigits
                  maskedNumber
                  name
                  virtualLastDigits
                }
                ... on CustomerPaypalBillingAgreement {
                  paypalAccountEmail
                  inactive
                  isRevocable
                  billingAddress {
                    address1
                    city
                    country
                    countryCode
                    name
                    province
                    provinceCode
                    zip
                  }
                }
                ... on CustomerShopPayAgreement {
                  __typename
                  expiresSoon
                  expiryMonth
                  expiryYear
                  inactive
                  isRevocable
                  lastDigits
                  maskedNumber
                  name
                  billingAddress {
                    address1
                    city
                    country
                    countryCode
                    firstName
                    lastName
                    province
                    provinceCode
                    zip
                  }
                }
              }
              id
            }
          }
          phone
          productSubscriberStatus
          state
          tags
          updatedAt
          validEmailAddress
          verifiedEmail
        }
        createdAt
        currencyCode
        customerPaymentMethod(showRevoked: true) {
          id
          instrument {
            ... on CustomerCreditCard {
              firstDigits
              source
              brand
              expiresSoon
              expiryMonth
              expiryYear
              isRevocable
              lastDigits
              maskedNumber
              name
              virtualLastDigits
            }
            ... on CustomerPaypalBillingAgreement {
              paypalAccountEmail
              inactive
              isRevocable
            }
            ... on CustomerShopPayAgreement {
              __typename
              expiresSoon
              expiryMonth
              expiryYear
              inactive
              isRevocable
              lastDigits
              maskedNumber
              name
            }
          }
          revokedAt
          revokedReason
        }
        deliveryMethod {
          ... on SubscriptionDeliveryMethodLocalDelivery {
            __typename
            address {
              address1
              address2
              city
              company
              country
              countryCode
              firstName
              lastName
              name
              phone
              province
              provinceCode
              zip
            }
          }
          ... on SubscriptionDeliveryMethodPickup {
            __typename
            pickupOption {
              code
              description
              presentmentTitle
              title
            }
          }
          ... on SubscriptionDeliveryMethodShipping {
            __typename
            address {
              address1
              address2
              city
              company
              country
              countryCode
              firstName
              lastName
              name
              phone
              province
              provinceCode
              zip
            }
            shippingOption {
              code
              presentmentTitle
              description
              title
              carrierService {
                name
                id
                formattedName
              }
            }
          }
        }
        deliveryPolicy {
          interval
          intervalCount
          anchors {
            cutoffDay
            day
            month
            type
          }
        }
        deliveryPrice {
          amount
          currencyCode
        }
        discounts(first: 10) {
          nodes {
            id
            recurringCycleLimit
            rejectionReason
            targetType
            title
            type
            usageCount
            value {
              ... on SubscriptionDiscountFixedAmountValue {
                __typename
                amount {
                  amount
                  currencyCode
                }
                appliesOnEachItem
              }
              ... on SubscriptionDiscountPercentageValue {
                __typename
                percentage
              }
            }
          }
        }
        id
        lastPaymentStatus
        linesCount {
      count
      precision
    }
        nextBillingDate
        note
        status
        updatedAt
      }
    }
    pageInfo {
      endCursor
      hasNextPage
      hasPreviousPage
      startCursor
    }
  }
}
QUERY;

        $response = $this->helper->getShopLatestApi($session->shop)->graph($query);
        $contracts = null;
        if($response['errors'] == false){
            $response = json_decode(json_encode($response['body']['data']),false);
            if(isset($response) && isset($response->subscriptionContracts) && isset($response->subscriptionContracts->edges) && !empty($response->subscriptionContracts->edges)){
                $contracts = $response->subscriptionContracts->edges;

                foreach ($contracts as $contract){
                    if(isset($contract->node) && isset($contract->node->originOrder)){
                        $shopifyOrderId = intval(explode('gid://shopify/Order/',$contract->node->originOrder->id)[1]);
                        $db_order = Order::where('shopify_order_id',$shopifyOrderId)->first();
                        if(isset($db_order)){
                            $db_order->originOrder = 'checkout';
                            $db_order->save();
                        }
                    }
                }
            }
        }

        $db_orders = Order::where('session_id',$session->id)->where('isSubscriptionOrder',1)->whereNull('originOrder')->get();
        if(!empty($db_orders)){
            foreach ($db_orders as $db_order){
                $db_order->originOrder = 'recurring';
                $db_order->save();
            }
        }


        dd($contracts);

    }

    public function sync_subscription_contract(Request $request)
    {

        $session = $this->helper->getShop($request);
        $contractId = $request->contractId;

        return $this->subscriptionContractSync($contractId, $session);

    }

    public function subscriptionContractSync($contractId, $session)
    {
        $query =
            <<<QUERY
  query findContract(\$subscriptionContractId: ID!) {
    subscriptionContract(id: \$subscriptionContractId) {
      customAttributes {
          key
          value
        }
        orders(reverse: true,first: 20) {
          nodes {
          createdAt
            email
              id
              name
              customer {
                id
                displayName
              }
              shippingAddress {
                id
              }
              displayFinancialStatus
              totalPrice
              totalReceived
              totalRefunded
              totalShippingPrice
              totalTax
              cartDiscountAmount
              subtotalPrice
              currencyCode
              subtotalLineItemsQuantity
          }
        }
        originOrder {
          email
          id
          name
        }
        lines(first: 20) {
          nodes {
            id
            productId
            quantity
            requiresShipping
            sellingPlanId
            sellingPlanName
            sku
            taxable
            title
            variantId
            variantTitle
            currentPrice {
              amount
              currencyCode
            }
            customAttributes {
              key
              value
            }
            pricingPolicy {
              basePrice {
                amount
                currencyCode
              }
              cycleDiscounts {
                adjustmentType
                adjustmentValue {
                  ... on MoneyV2 {
                    __typename
                    amount
                    currencyCode
                  }
                  ... on SellingPlanPricingPolicyPercentageValue {
                    __typename
                    percentage
                  }
                }
                afterCycle
                computedPrice {
                  amount
                  currencyCode
                }
              }
            }
            variantImage {
              id
              src
            }
            lineDiscountedPrice {
              amount
              currencyCode
            }
            discountAllocations {
              amount {
                amount
                currencyCode
              }
              discount {
                ... on SubscriptionAppliedCodeDiscount {
                  id
                  redeemCode
                  rejectionReason
                }
                ... on SubscriptionManualDiscount {
                  id
                  recurringCycleLimit
                  rejectionReason
                  targetType
                  title
                  type
                  usageCount
                  value {
                    ... on SubscriptionDiscountFixedAmountValue {
                      __typename
                      appliesOnEachItem
                      amount {
                        amount
                        currencyCode
                      }
                    }
                    ... on SubscriptionDiscountPercentageValue {
                      __typename
                      percentage
                    }
                  }
                }
              }
            }
          }
        }
        appAdminUrl
        customerPaymentMethod(showRevoked: true) {
          id
          instrument {
            ... on CustomerCreditCard {
              firstDigits
              source
              brand
              expiresSoon
              expiryMonth
              expiryYear
              isRevocable
              lastDigits
              maskedNumber
              name
              virtualLastDigits
            }
            ... on CustomerPaypalBillingAgreement {
              paypalAccountEmail
              inactive
              isRevocable
            }
            ... on CustomerShopPayAgreement {
              __typename
              expiresSoon
              expiryMonth
              expiryYear
              inactive
              isRevocable
              lastDigits
              maskedNumber
              name
            }
          }
          revokedAt
          revokedReason
        }
        billingAttempts(first: 10,reverse: true) {
          nodes {
            errorMessage
              errorCode
              ready
              completedAt
              createdAt
              nextActionUrl
              order{
                id
                name
              }
              originTime
              subscriptionContract{
                id
              }
          }
        }
        billingPolicy {
          interval
          intervalCount
          maxCycles
          minCycles
          anchors {
            day
            cutoffDay
            month
            type
          }
        }
        customer {
          email
          amountSpent {
              amount
            currencyCode
          }
          displayName
          firstName
          id
          lastName
          note
          numberOfOrders
          paymentMethods(first: 10) {
            nodes {
              revokedReason
              revokedAt
              instrument {
                ... on CustomerCreditCard {
                  firstDigits
                  source
                  brand
                  expiresSoon
                  expiryMonth
                  expiryYear
                  isRevocable
                  lastDigits
                  maskedNumber
                  name
                  virtualLastDigits
                }
                ... on CustomerPaypalBillingAgreement {
                  paypalAccountEmail
                  inactive
                  isRevocable
                  billingAddress {
                    address1
                    city
                    country
                    countryCode
                    name
                    province
                    provinceCode
                    zip
                  }
                }
                ... on CustomerShopPayAgreement {
                  __typename
                  expiresSoon
                  expiryMonth
                  expiryYear
                  inactive
                  isRevocable
                  lastDigits
                  maskedNumber
                  name
                  billingAddress {
                    address1
                    city
                    country
                    countryCode
                    firstName
                    lastName
                    province
                    provinceCode
                    zip
                  }
                }
              }
              id
            }
          }
          phone
          productSubscriberStatus
          state
          tags
          updatedAt
          validEmailAddress
          verifiedEmail
        }
        createdAt
        currencyCode
        customerPaymentMethod(showRevoked: true) {
          id
          instrument {
            ... on CustomerCreditCard {
              firstDigits
              source
              brand
              expiresSoon
              expiryMonth
              expiryYear
              isRevocable
              lastDigits
              maskedNumber
              name
              virtualLastDigits
            }
            ... on CustomerPaypalBillingAgreement {
              paypalAccountEmail
              inactive
              isRevocable
            }
            ... on CustomerShopPayAgreement {
              __typename
              expiresSoon
              expiryMonth
              expiryYear
              inactive
              isRevocable
              lastDigits
              maskedNumber
              name
            }
          }
          revokedAt
          revokedReason
        }
        deliveryMethod {
          ... on SubscriptionDeliveryMethodLocalDelivery {
            __typename
            address {
              address1
              address2
              city
              company
              country
              countryCode
              firstName
              lastName
              name
              phone
              province
              provinceCode
              zip
            }
          }
          ... on SubscriptionDeliveryMethodPickup {
            __typename
            pickupOption {
              code
              description
              presentmentTitle
              title
            }
          }
          ... on SubscriptionDeliveryMethodShipping {
            __typename
            address {
              address1
              address2
              city
              company
              country
              countryCode
              firstName
              lastName
              name
              phone
              province
              provinceCode
              zip
            }
            shippingOption {
              code
              presentmentTitle
              description
              title
              carrierService {
                name
                id
                formattedName
              }
            }
          }
        }
        deliveryPolicy {
          interval
          intervalCount
          anchors {
            cutoffDay
            day
            month
            type
          }
        }
        deliveryPrice {
          amount
          currencyCode
        }
        discounts(first: 10) {
          nodes {
            id
            recurringCycleLimit
            rejectionReason
            targetType
            title
            type
            usageCount
            value {
              ... on SubscriptionDiscountFixedAmountValue {
                __typename
                amount {
                  amount
                  currencyCode
                }
                appliesOnEachItem
              }
              ... on SubscriptionDiscountPercentageValue {
                __typename
                percentage
              }
            }
          }
        }
        id
        lastPaymentStatus
        linesCount {
      count
      precision
    }
        nextBillingDate
        note
        status
        updatedAt
    }
  }
QUERY;
        $variables = [
            "subscriptionContractId" => $contractId,
        ];

        $response = $this->helper->getShopLatestApi($session->shop)->graph($query, $variables);
        if ($response['errors'] == false) {
            $response = json_decode(json_encode($response['body']['data']), false);
            if (isset($response) && isset($response->subscriptionContract)) {
                return $response->subscriptionContract;
            }
        }
        return $response;
    }

    public function subscriptionDetailedContractSync($contractId, $session)
    {
        $query =
            <<<QUERY
query findContract(\$subscriptionContractId: ID!) {
  subscriptionContract(id: \$subscriptionContractId) {
    customAttributes {
      key
      value
    }
    orders(reverse: true, first: 180) {
      edges {
        cursor
        node {
          id
          name
          currentTotalPriceSet {
            presentmentMoney {
              amount
              currencyCode
            }
          }
        }
      }
      pageInfo {
        endCursor
        hasNextPage
        hasPreviousPage
        startCursor
      }
    }
    lines(first: 20) {
      nodes {
        id
        productId
        quantity
        sellingPlanId
        sellingPlanName
        sku
        title
        variantId
        variantTitle
        currentPrice {
          amount
          currencyCode
        }
        customAttributes {
          key
          value
        }
        pricingPolicy {
          basePrice {
            amount
            currencyCode
          }
          cycleDiscounts {
            adjustmentType
            adjustmentValue {
              ... on MoneyV2 {
                __typename
                amount
                currencyCode
              }
              ... on SellingPlanPricingPolicyPercentageValue {
                __typename
                percentage
              }
            }
            afterCycle
            computedPrice {
              amount
              currencyCode
            }
          }
        }
        variantImage {
          id
          src
        }
      }
    }
    customer {
      email
      displayName
      firstName
      id
      lastName
      note
      numberOfOrders
      orders(reverse: true,first: 180) {
        nodes {
          id
          name
          currentTotalPriceSet {
            presentmentMoney {
              amount
              currencyCode
            }
          }
        }
      }
      amountSpent {
        amount
        currencyCode
      }
      tags
      updatedAt
    }
    createdAt
    currencyCode
    discounts(first: 10) {
      nodes {
        id
        title
        type
      }
    }
    id
    status
    updatedAt
  }
}
QUERY;

        $variables = [
            "subscriptionContractId" => $contractId,
        ];

        $response = $this->helper->getShopLatestApi_2025_1($session->shop)->graph($query, $variables);
        if ($response['errors'] == false) {
            $response = json_decode(json_encode($response['body']['data']), false);
            if (isset($response) && isset($response->subscriptionContract)) {
                return $response->subscriptionContract;
            }
        }
        return $response;
    }

    public function sync_subscription_billing_cycles(Request $request)
    {

        $session = $this->helper->getShop($request);

        $query = <<<QUERY
  query subscriptionBillingCycles(\$contractId: ID!) {
    subscriptionBillingCycles(first: 50, contractId: \$contractId, billingCyclesIndexRangeSelector: {startIndex: 1, endIndex: 14}) {
      edges {
        node {
          billingAttemptExpectedDate
          cycleEndAt
          cycleIndex
          cycleStartAt
          edited
          skipped
          status
          sourceContract{
            id
            nextBillingDate
          }
        }
      }
      pageInfo{
        endCursor
        hasNextPage
        startCursor
        hasPreviousPage
      }
    }
  }
QUERY;
        $variables = [
            "contractId" => $request->contractId,
        ];


        $response = $this->helper->getShopLatestApi_2025_1($session->shop)->graph($query, $variables);

        dd($response);

    }

    public function sync_subscription_billing_cycle($session = null, $contractId, $nextBillingDate)
    {

        $query = <<<QUERY
  query subscriptionBillingCycle(\$contractId: ID!, \$date: DateTime!) {
    subscriptionBillingCycle(billingCycleInput: {contractId: \$contractId, selector: {date: \$date}}) {
      billingAttemptExpectedDate
      cycleEndAt
      cycleIndex
      cycleStartAt
      edited
      skipped
      status
      sourceContract{
        id
        nextBillingDate
      }
    }
  }
QUERY;

        $variables = [
            "contractId" => $contractId,
            "date" => $nextBillingDate,
        ];


        $response = $this->helper->getShopLatestApi_2025_1($session->shop)->graph($query, $variables);
        return $response;

    }

    public function subscription_swap_product(Request $request)
    {

        $session = $this->helper->getShop($request);

        $contractId = $request->contractId;
        $lineId = $request->lineId;
        $variantId = $request->variantId;
        $currentPrice = $request->currentPrice;

        return $this->subscriptionSwapProductCommon($session, $contractId, $lineId, $variantId,$currentPrice,'admin');

    }


    public function subscriptionSwapProductCommon($session, $contractId, $lineId, $variantId,$currentPrice,$source)
    {
        $query = <<<QUERY
  mutation(\$contractId: ID!, \$lineId: ID!, \$variantId: ID!, \$currentPrice: Decimal!) {
    subscriptionContractProductChange(subscriptionContractId: \$contractId, lineId: \$lineId, input: {productVariantId: \$variantId, currentPrice: \$currentPrice}) {
      contract {
        id
        updatedAt
      }
      lineUpdated {
        id
        currentPrice {
          amount
        }
        productId
        quantity
        requiresShipping
        sellingPlanId
        sellingPlanName
        sku
        taxable
        title
        variantImage{
            url
        }
        variantTitle
        variantId
        pricingPolicy {
            basePrice {
              amount
              currencyCode
            }
            cycleDiscounts {
              adjustmentType
              adjustmentValue {
                ... on MoneyV2 {
                  __typename
                  amount
                  currencyCode
                }
                ... on SellingPlanPricingPolicyPercentageValue {
                  __typename
                  percentage
                }
              }
              afterCycle
              computedPrice {
                amount
                currencyCode
              }
            }
          }
      }
      userErrors {
        field
        message
        code
      }
    }
  }
QUERY;

        $variables = [
            "contractId" => "$contractId",
            "lineId" => "$lineId",
            "variantId" => "$variantId",
            "currentPrice" => "$currentPrice",
        ];


        $response = $this->helper->getShopLatestApi_2025_1($session->shop)->graph($query, $variables);

        if ($response['errors'] == false) {
            $response = json_decode(json_encode($response['body']['data']), false);
            if (isset($response->subscriptionContractProductChange)
                && isset($response->subscriptionContractProductChange->contract)) {
                $contractResponse = $this->getSubscriptionContract($session, $response->subscriptionContractProductChange->contract->id);

                try {
                    $this->subscriptionContractUpdateInDB($session, $contractResponse);

                    $dbContract = SubscriptionContract::where('shopify_contract_id',$contractId)->first();
                    if(isset($dbContract)){
                        $this->logController->logSubscriptionAction($session->id, $dbContract->shopify_customer_id,$contractId,
                            $lineId,'Swap Product',$source,[]);
                    }

                    return response()->json([
                        'status' => 'success',
                        'message' => 'Product swapped successfully!'
                    ]);
                } catch (\Exception $e) {
                    return response()->json([
                        'status' => 'error',
                        'message' => $e->getMessage()
                    ]);
                }

            }
        }
        return response()->json([
            'status' => 'error',
            'message' => 'Error in swaping product!'
        ]);
    }

    public function subscription_edit_product(Request $request)
    {

        $session = $this->helper->getShop($request);

        $contractId = $request->contractId;
        $lineId = $request->lineId;
        $quantity = $request->quantity;
        $currentPrice = $request->recurringPrice;
        $variantId = $request->variantId;

        return $this->subscriptionEditProductCommon($contractId, $lineId, $quantity, $currentPrice, $variantId, $session);
    }


    public function subscriptionEditProductCommon($contractId, $lineId, $quantity, $currentPrice, $variantId, $session)
    {
        if (isset($contractId) && $contractId != "" &&
            isset($lineId) && $lineId != "") {
            if (isset($quantity) && $quantity != ""
                && isset($currentPrice) && $currentPrice != ""
                && isset($variantId) && $variantId != ""
            ) {

                $subscriptionContractUpdateQuery = <<<QUERY
  mutation subscriptionContractUpdate(\$contractId: ID!) {
  subscriptionContractUpdate(contractId: \$contractId) {
    draft {
      id
      status
    }
    userErrors {
      field
      message
    }
  }
}
QUERY;
                $subscriptionContractUpdateVariables = [
                    "contractId" => "$contractId",
                ];
                $subscriptionContractUpdateResponse = $this->helper->getShopLatestApi_2025_1($session->shop)->graph($subscriptionContractUpdateQuery, $subscriptionContractUpdateVariables);

                $subContractUpdateRes = json_decode(json_encode($subscriptionContractUpdateResponse['body']['data']), false);
                $draftId = null;
                if (isset($subContractUpdateRes->subscriptionContractUpdate) && isset($subContractUpdateRes->subscriptionContractUpdate->draft)) {
                    $draftId = $subContractUpdateRes->subscriptionContractUpdate->draft->id;
                }

                if (isset($draftId)) {
                    $subscriptionDraftUpdateQuery = <<<QUERY
mutation subscriptionDraftLineUpdate(\$draftId: ID!, \$input: SubscriptionLineUpdateInput!, \$lineId: ID!) {
  subscriptionDraftLineUpdate(draftId: \$draftId, input: \$input, lineId: \$lineId) {
    draft {
      id
    }
    lineUpdated {
        id
        currentPrice {
          amount
        }
        productId
        quantity
        requiresShipping
        sellingPlanId
        sellingPlanName
        sku
        taxable
        title
        variantImage{
            url
        }
        variantTitle
        variantId
        pricingPolicy {
            basePrice {
              amount
              currencyCode
            }
            cycleDiscounts {
              adjustmentType
              adjustmentValue {
                ... on MoneyV2 {
                  __typename
                  amount
                  currencyCode
                }
                ... on SellingPlanPricingPolicyPercentageValue {
                  __typename
                  percentage
                }
              }
              afterCycle
              computedPrice {
                amount
                currencyCode
              }
            }
          }
      }
    userErrors {
      field
      message
    }
  }
}
QUERY;
                    $subscriptionDraftUpdateVariable = [
                        "draftId" => "$draftId",
                        "input" => [
                            "currentPrice" => "$currentPrice",
                            "productVariantId" => "$variantId",
                            "quantity" => intval($quantity),
                        ],
                        "lineId" => "$lineId"
                    ];
                    $response = $this->helper->getShopLatestApi_2025_1($session->shop)->graph($subscriptionDraftUpdateQuery, $subscriptionDraftUpdateVariable);

                    if (isset($response['body']) && isset($response['body']['errors']) && isset($response['body']['errors'][0])) {
                        return response()->json([
                            'status' => 'error',
                            'message' => $response['body']['errors'][0]['message']
                        ]);
                    } else {
                        $response = json_decode(json_encode($response['body']['data']), false);

                        if (isset($response->subscriptionDraftLineUpdate) && isset($response->subscriptionDraftLineUpdate->draft)) {
                            $draftId = $response->subscriptionDraftLineUpdate->draft->id;
                            if (isset($draftId)) {
                                $subscriptionDraftCommitQuery = <<<QUERY
mutation subscriptionDraftCommit(\$draftId: ID!) {
  subscriptionDraftCommit(draftId: \$draftId) {
    contract {
      id
    }
    userErrors {
      field
      message
    }
  }
}
QUERY;
                                $subscriptionDraftCommitVariable = [
                                    "draftId" => $draftId
                                ];

                                $response = $this->helper->getShopLatestApi_2025_1($session->shop)->graph($subscriptionDraftCommitQuery, $subscriptionDraftCommitVariable);
                                $response = json_decode(json_encode($response['body']['data']), false);
                                if (isset($response->subscriptionDraftCommit) && isset($response->subscriptionDraftCommit->contract)) {
                                    $contractResponse = $this->getSubscriptionContract($session, $response->subscriptionDraftCommit->contract->id);
                                    try {
                                        $this->subscriptionContractUpdateInDB($session, $contractResponse);

                                        $dbContract = SubscriptionContract::where('session_id',$session->id)->where('shopify_contract_id',$contractId)->first();
                                        if(isset($dbContract)){
                                            $this->logController->logSubscriptionAction($session->id, $dbContract->shopify_customer_id,$contractId,
                                                $lineId,'Change Quantity',null,[]);
                                        }

                                        return response()->json([
                                            'status' => 'success',
                                            'message' => 'Subscription product updated!'
                                        ]);
                                    } catch (\Exception $e) {
                                        return response()->json([
                                            'status' => 'error',
                                            'message' => $e->getMessage()
                                        ]);
                                    }
                                }
                            }
                        }

                        return response()->json([
                            'status' => 'error',
                            'message' => "Subscription product not updated!"
                        ]);
                    }
                }
            } else {
                return response()->json([
                    'status' => 'error',
                    'message' => "Subscription line quantity and price required!"
                ]);
            }
        } else {
            return response()->json([
                'status' => 'error',
                'message' => "Subscription id and line id required!"
            ]);
        }
    }

    public function subscriptionContractUpdateInDB($session, $contractResponse)
    {

        if (isset($contractResponse)) {
            $contractResponse = json_decode(json_encode($contractResponse), false);
            if (isset($contractResponse->subscriptionContract)) {

                $subscription_contracts = SubscriptionContract::where('session_id', $session->id)
                    ->where('shopify_contract_id', $contractResponse->subscriptionContract->id)
                    ->get();

                foreach ($subscription_contracts as $subscription_contract) {
                    if (isset($subscription_contract)) {
                        $subscription_contract->session_id = $session->id;
                        $subscription_contract->shopify_contract_id = $contractResponse->subscriptionContract->id;
                        $subscription_contract->nextBillingDate = isset($contractResponse->subscriptionContract) && isset($contractResponse->subscriptionContract->nextBillingDate) ? Carbon::createFromTimeString($contractResponse->subscriptionContract->nextBillingDate)->format('Y-m-d H:i:s') : null;
                        $subscription_contract->shopifyCreatedAt = isset($contractResponse->subscriptionContract) && isset($contractResponse->subscriptionContract->createdAt) ? Carbon::createFromTimeString($contractResponse->subscriptionContract->createdAt)->format('Y-m-d H:i:s') : null;

                        $subscription_contract->contractStatus = isset($contractResponse->subscriptionContract) && isset($contractResponse->subscriptionContract->status) ? $contractResponse->subscriptionContract->status : null;

                        $subscription_contract->data = json_encode($contractResponse->subscriptionContract);
                        $subscription_contract->save();

                        $existing_lines = [];

                        if (isset($contractResponse->subscriptionContract->lines) && isset($contractResponse->subscriptionContract->lines->nodes)) {
                            foreach ($contractResponse->subscriptionContract->lines->nodes as $line) {
                                array_push($existing_lines, $line->id);
                                $subscription_contract_line = SubscriptionContractLine::where('session_id', $session->id)
                                    ->where('shopify_contract_id', $contractResponse->subscriptionContract->id)
                                    ->where('subscription_line_id', $line->id)
                                    ->first();
                                if ($subscription_contract_line == null) {
                                    $subscription_contract_line = new SubscriptionContractLine();
                                }
                                $subscription_contract_line->session_id = $session->id;
                                $subscription_contract_line->subscription_line_id = $line->id;
                                $subscription_contract_line->subscription_contract_id = $subscription_contract->id;
                                $subscription_contract_line->shopify_contract_id = $contractResponse->subscriptionContract->id;

//                                    $subscription_contract_line->shopify_lineitem_id = $db_lineitem->shopify_lineitem_id;
                                $productId = null;
                                if (isset($line->productId)) {
                                    $productId = "$line->productId";
                                    preg_match('/\d+$/', $productId, $matches);
                                    $productId = $matches[0];
                                }

                                $variantId = null;
                                if (isset($line->variantId)) {
                                    $variantId = "$line->variantId";
                                    preg_match('/\d+$/', $variantId, $matches);
                                    $variantId = $matches[0];
                                }

                                $subscription_contract_line->shopify_product_id = isset($productId) ? intval($productId) : null;
                                $subscription_contract_line->shopify_variant_id = isset($variantId) ? intval($variantId) : null;

                                $subscription_contract_line->selling_plan_id = isset($line->sellingPlanId) ? $line->sellingPlanId : null;
                                $subscription_contract_line->selling_plan_name = isset($line->sellingPlanName) ? $line->sellingPlanName : null;
                                $subscription_contract_line->data = json_encode($line);
                                $subscription_contract_line->save();
                            }

                            $dbExistingLines = SubscriptionContractLine::where('session_id', $session->id)
                                ->where('shopify_contract_id', $contractResponse->subscriptionContract->id)
                                ->whereNotIn('subscription_line_id', $existing_lines)
                                ->get();

                            if ($dbExistingLines->count()) {
                                foreach ($dbExistingLines as $dbExistingLine) {
                                    $dbExistingLine->delete();
                                }
                            }
                        }
                    }
                }
            }
        }

        return [
            'status' => 'success'
        ];
    }


    public function subscriptionBillingAttempt(Request $request)
    {
        $session = $this->helper->getShop($request);

        return $this->subscriptionBillingAttemptStatus($session, $request->contractId, $request->attemptBillingId);
    }

    public function subscriptionBillingAttemptStatus($session, $contractId, $attemptBillingId)
    {
        if (isset($contractId)) {
            if (isset($contractId)) {
                $requestStatus = true;

                $query = <<<QUERY
query findBillingAttempt(\$subscriptionBillingAttempt: ID!) {
  subscriptionBillingAttempt(id: \$subscriptionBillingAttempt) {
    id
    nextActionUrl
    idempotencyKey
    ready
    order {
      id
    }
    subscriptionContract {
      id
    }
    processingError {
      code
      message
    }
  }
}
QUERY;

                $variable = [
                    "subscriptionBillingAttempt" => $attemptBillingId
                ];
                $data = null;

                while ($requestStatus) {
                    sleep(3);
                    $res = $this->helper->getShopLatestApi_2025_1($session->shop)->graph($query, $variable);
                    if ($res['errors'] == false) {
                        $res = json_decode(json_encode($res['body']['data']['subscriptionBillingAttempt']), false);
                        if ($res->ready == true) {
                            $requestStatus = false;
                            $data = [
                                'status' => 'success',
                                'response' => $res,
                                'message' => isset($res->processingError) && isset($res->processingError->message) ? $res->processingError->message : null,
                            ];
                        }
                    } else {
                        $requestStatus = false;
                        $data = [
                            'status' => 'error',
                            'response' => $res,
                            'message' => 'Error in billing attempt for order processing!',
                        ];
                    }
                }
                return $data;
            }
        }
    }

    public function subscription_line_properties_edit(Request $request)
    {

        $session = $this->helper->getShop($request);

        $contractId = $request->contractId;
        $lineId = $request->lineId;
        $variantId = $request->variantId;
        $names = $request->name;
        $values = $request->value;

        return $this->subscriptionLinePropertiesEditCommon($session, $contractId, $lineId, $variantId, $names, $values);
    }

    public function subscriptionLinePropertiesEditCommon($session, $contractId, $lineId, $variantId, $names = null, $values = null)
    {
        if (isset($contractId) && $contractId != "" &&
            isset($lineId) && $lineId != "") {
            if (isset($variantId) && $variantId != "") {

                $subscriptionContractUpdateQuery = <<<QUERY
  mutation subscriptionContractUpdate(\$contractId: ID!) {
  subscriptionContractUpdate(contractId: \$contractId) {
    draft {
      id
      status
    }
    userErrors {
      field
      message
    }
  }
}
QUERY;
                $subscriptionContractUpdateVariables = [
                    "contractId" => "$contractId",
                ];
                $subscriptionContractUpdateResponse = $this->helper->getShopLatestApi_2025_1($session->shop)->graph($subscriptionContractUpdateQuery, $subscriptionContractUpdateVariables);

                $subContractUpdateRes = json_decode(json_encode($subscriptionContractUpdateResponse['body']['data']), false);
                $draftId = null;
                if (isset($subContractUpdateRes->subscriptionContractUpdate) && isset($subContractUpdateRes->subscriptionContractUpdate->draft)) {
                    $draftId = $subContractUpdateRes->subscriptionContractUpdate->draft->id;
                }

                if (isset($draftId)) {
                    $subscriptionDraftUpdateQuery = <<<QUERY
mutation subscriptionDraftLineUpdate(\$draftId: ID!, \$input: SubscriptionLineUpdateInput!, \$lineId: ID!) {
  subscriptionDraftLineUpdate(draftId: \$draftId, input: \$input, lineId: \$lineId) {
    draft {
      id
    }
    lineUpdated {
        customAttributes{
            key
            value
        }
        id
        currentPrice {
          amount
        }
        productId
        quantity
        requiresShipping
        sellingPlanId
        sellingPlanName
        sku
        taxable
        title
        variantImage{
            url
        }
        variantTitle
        variantId
        pricingPolicy {
            basePrice {
              amount
              currencyCode
            }
            cycleDiscounts {
              adjustmentType
              adjustmentValue {
                ... on MoneyV2 {
                  __typename
                  amount
                  currencyCode
                }
                ... on SellingPlanPricingPolicyPercentageValue {
                  __typename
                  percentage
                }
              }
              afterCycle
              computedPrice {
                amount
                currencyCode
              }
            }
          }
      }
    userErrors {
      field
      message
    }
  }
}
QUERY;
                    $customeAttributes = [];

                    if (isset($names) && !empty($names)
                        && isset($values) && !empty($values)) {
                        foreach ($names as $key => $value) {
                            if (isset($values) && isset($values[$key])) {
                                array_push($customeAttributes, [
                                    "key" => "$value",
                                    "value" => $values[$key]
                                ]);
                            }
                        }
                    }

                    $subscriptionDraftUpdateVariable = [
                        "draftId" => "$draftId",
                        "input" => [
                            "productVariantId" => "$variantId",
                            "customAttributes" => $customeAttributes,
                        ],
                        "lineId" => "$lineId"
                    ];
                    $response = $this->helper->getShopLatestApi_2025_1($session->shop)->graph($subscriptionDraftUpdateQuery, $subscriptionDraftUpdateVariable);
//                    dd($response);
                    if (isset($response['body']) && isset($response['body']['errors']) && isset($response['body']['errors'][0])) {
                        return response()->json([
                            'status' => 'error',
                            'message' => $response['body']['errors'][0]['message']
                        ]);
                    } else {
                        $response = json_decode(json_encode($response['body']['data']), false);

                        if (isset($response->subscriptionDraftLineUpdate) && isset($response->subscriptionDraftLineUpdate->draft)) {
                            $draftId = $response->subscriptionDraftLineUpdate->draft->id;
                            if (isset($draftId)) {
                                $subscriptionDraftCommitQuery = <<<QUERY
mutation subscriptionDraftCommit(\$draftId: ID!) {
  subscriptionDraftCommit(draftId: \$draftId) {
    contract {
      id
    }
    userErrors {
      field
      message
    }
  }
}
QUERY;
                                $subscriptionDraftCommitVariable = [
                                    "draftId" => $draftId
                                ];

                                $response = $this->helper->getShopLatestApi_2025_1($session->shop)->graph($subscriptionDraftCommitQuery, $subscriptionDraftCommitVariable);
                                $response = json_decode(json_encode($response['body']['data']), false);
                                if (isset($response->subscriptionDraftCommit) && isset($response->subscriptionDraftCommit->contract)) {
                                    $contractResponse = $this->getSubscriptionContract($session, $response->subscriptionDraftCommit->contract->id);
                                    try {
                                        $this->subscriptionContractUpdateInDB($session, $contractResponse);
                                        return response()->json([
                                            'status' => 'success',
                                            'message' => 'Subscription line properties updated!'
                                        ]);
                                    } catch (\Exception $e) {
                                        return response()->json([
                                            'status' => 'error',
                                            'message' => $e->getMessage()
                                        ]);
                                    }
                                }

                            }
                        }

                        return response()->json([
                            'status' => 'error',
                            'message' => "Subscription line properties not updated!"
                        ]);
                    }
                }
            } else {
                return response()->json([
                    'status' => 'error',
                    'message' => "Subscription line id required!"
                ]);
            }
        } else {
            return response()->json([
                'status' => 'error',
                'message' => "Subscription id and line id required!"
            ]);
        }
    }

    public function subscription_move_address(Request $request)
    {

        $session = $this->helper->getShop($request);
        $contractId = $request->contractId;
        $addressId = $request->addressId;
        return $this->subscriptionMoveAddressCommon($session, $contractId, $addressId);
    }

    public function subscription_addressess_update(Request $request)
    {

        $session = $this->helper->getShop($request);
        $customer_id = $request->customer_id;
        $addresses = $request->addresses;
        return $this->subscriptionAddressesUpdateCommon($customer_id, $session, $addresses);
    }

    public function subscriptionAddressesUpdateCommon($customerId, $session, $addresses = [])
    {
        if (isset($customerId) && $customerId != "") {
            $customer = Customer::where('shopify_customer_id', $customerId)->first();
            if (isset($customer)) {
                $query =
                    <<<QUERY
mutation updateCustomerMetafields(\$input: CustomerInput!) {
  customerUpdate(input: \$input) {
    customer {
      id
      addresses{
        address1
        address2
        zip
        firstName
        lastName
        company
        city
        id
        name
        province
        provinceCode
        country
        countryCodeV2
      }
      defaultAddress{
      address1
        address2
        zip
        firstName
        lastName
        company
        city
        id
        name
        province
        provinceCode
        country
        countryCodeV2
      }
    }
    userErrors {
      message
      field
    }
  }
}
QUERY;

                $variables = [
                    "input" => [
                        "id" => "gid://shopify/Customer/$customerId",
                        "addresses" => $addresses
                    ],
                ];

                $response = $this->helper->getShopLatestApi_2025_1($session->shop)->graph($query, $variables);

                if (isset($response['body']) && isset($response['body']['errors']) && isset($response['body']['errors'][0])) {
                    return response()->json([
                        'status' => 'error',
                        'message' => $response['body']['errors'][0]['message']
                    ]);
                } else {
                    $response = json_decode(json_encode($response['body']['data']), false);
                    if (isset($response->customerUpdate) && isset($response->customerUpdate->customer)) {
                        return response()->json([
                            'status' => 'success',
                            'message' => 'Done successfully!'
                        ]);
                    } elseif (isset($response->customerUpdate)
                        && isset($response->customerUpdate->userErrors)
                        && !empty($response->customerUpdate->userErrors)
                    ) {
                        return response()->json([
                            'status' => 'error',
                            'message' => $response->customerUpdate->userErrors[0]->message
                        ]);
                    }

                    return response()->json([
                        'status' => 'error',
                        'message' => "Not done!"
                    ]);
                }

            }
        } else {
            return response()->json([
                'status' => 'error',
                'message' => "Customer address id required!"
            ]);
        }
    }

    public function setCustomerAddressDefault($session, $customerId, $addressId)
    {
        $query = <<<QUERY
mutation CustomerAddressDefault(\$addressId: ID!, \$customerId: ID!) {
  customerUpdateDefaultAddress(addressId: \$addressId, customerId: \$customerId) {
    customer {
      id
      defaultAddress {
        id
        address1
        city
      }
    }
    userErrors {
      field
      message
    }
  }
}
QUERY;

        $variable = [
            "customerId" => "gid://shopify/Customer/$customerId",
            "addressId" => "gid://shopify/MailingAddress/$addressId?model_name=CustomerAddress"
        ];
        $this->helper->getShopLatestApi_2025_1($session->shop)->graph($query, $variable);
    }

    public function subscriptionDetailUpdateCommon($customerId, $session, $firstName = null, $lastName = null, $email = null, $phone = null)
    {
        if (isset($customerId) && $customerId != "") {
            $customer = Customer::where('shopify_customer_id', $customerId)->first();
            if (isset($customer)) {
                $query =
                    <<<QUERY
mutation updateCustomerMetafields(\$input: CustomerInput!) {
  customerUpdate(input: \$input) {
    customer {
      id
      firstName
      lastName
      email
      phone
      addresses{
        address1
        address2
        zip
        firstName
        lastName
        company
        city
        id
        name
        province
        provinceCode
        country
        countryCodeV2
      }
      defaultAddress{
      address1
        address2
        zip
        firstName
        lastName
        company
        city
        id
        name
        province
        provinceCode
        country
        countryCodeV2
      }
    }
    userErrors {
      message
      field
    }
  }
}
QUERY;

                $variables = [
                    "input" => [
                        "id" => "gid://shopify/Customer/$customerId",
                        "firstName" => $firstName,
                        "lastName" => $lastName,
                        "email" => $email,
                        "phone" => $phone,
                    ],
                ];

                $response = $this->helper->getShopLatestApi_2025_1($session->shop)->graph($query, $variables);
                if (isset($response['body']) && isset($response['body']['errors']) && isset($response['body']['errors'][0])) {
                    return response()->json([
                        'status' => 'error',
                        'message' => $response['body']['errors'][0]['message']
                    ]);
                } else {
                    $response = json_decode(json_encode($response['body']['data']), false);
                    if (isset($response->customerUpdate) && isset($response->customerUpdate->customer)) {
                        return response()->json([
                            'status' => 'success',
                            'message' => 'Customer successfully updated!'
                        ]);
                    } elseif (isset($response->customerUpdate)
                        && isset($response->customerUpdate->userErrors)
                        && !empty($response->customerUpdate->userErrors)
                    ) {
                        return response()->json([
                            'status' => 'error',
                            'message' => $response->customerUpdate->userErrors[0]->message
                        ]);
                    }

                    return response()->json([
                        'status' => 'error',
                        'message' => "Customer not updated!"
                    ]);
                }

            }
        } else {
            return response()->json([
                'status' => 'error',
                'message' => "Customer address id required!"
            ]);
        }
    }

    public function subscriptionMoveAddressCommon($session, $contractId, $addressId)
    {
        if (isset($contractId) && $contractId != "") {
            if (isset($addressId) && $addressId != "") {
                $dbCustomerAddress = CustomerAddress::where('shopify_address_id', $addressId)->first();
                if (isset($dbCustomerAddress)) {
                    $dbCustomerAddress = json_decode($dbCustomerAddress->data, false);
                    $subscriptionContractUpdateQuery = <<<QUERY
  mutation subscriptionContractUpdate(\$contractId: ID!) {
  subscriptionContractUpdate(contractId: \$contractId) {
    draft {
      id
      status
    }
    userErrors {
      field
      message
    }
  }
}
QUERY;
                    $subscriptionContractUpdateVariables = [
                        "contractId" => "$contractId",
                    ];
                    $subscriptionContractUpdateResponse = $this->helper->getShopLatestApi_2025_1($session->shop)->graph($subscriptionContractUpdateQuery, $subscriptionContractUpdateVariables);

                    $subContractUpdateRes = json_decode(json_encode($subscriptionContractUpdateResponse['body']['data']), false);
                    $draftId = null;
                    if (isset($subContractUpdateRes->subscriptionContractUpdate) && isset($subContractUpdateRes->subscriptionContractUpdate->draft)) {
                        $draftId = $subContractUpdateRes->subscriptionContractUpdate->draft->id;
                    }

                    if (isset($draftId)) {
                        $subscriptionDraftUpdateQuery =
                            <<<QUERY
mutation subscriptionDraftUpdate(\$draftId: ID!, \$input: SubscriptionDraftInput!) {
  subscriptionDraftUpdate(draftId: \$draftId, input: \$input) {
    draft {
      id
      status
    }
    userErrors {
      field
      message
    }
  }
}
QUERY;
                        $subscriptionDraftUpdateVariable = [
                            "draftId" => "$draftId",
                            "input" => [
                                "deliveryMethod" => [
                                    "shipping" => [
                                        "address" => [
                                            "address1" => "$dbCustomerAddress->address1",
                                            "address2" => "$dbCustomerAddress->address2",
                                            "company" => "$dbCustomerAddress->company",
                                            "phone" => "$dbCustomerAddress->phone",
                                            "countryCode" => "$dbCustomerAddress->country_code",
                                            "zip" => "$dbCustomerAddress->zip",
                                            "city" => "$dbCustomerAddress->city",
                                            "lastName" => "$dbCustomerAddress->last_name",
                                            "firstName" => "$dbCustomerAddress->first_name",
                                            "provinceCode" => "$dbCustomerAddress->province_code",
                                            "province" => "$dbCustomerAddress->province",
                                            "country" => "$dbCustomerAddress->country",
                                        ],
                                    ]
                                ],
                            ]
                        ];

                        $response = $this->helper->getShopLatestApi_2025_1($session->shop)->graph($subscriptionDraftUpdateQuery, $subscriptionDraftUpdateVariable);
                        if (isset($response['body']) && isset($response['body']['errors']) && isset($response['body']['errors'][0])) {
                            return response()->json([
                                'status' => 'error',
                                'message' => $response['body']['errors'][0]['message']
                            ]);
                        } else {
                            $response = json_decode(json_encode($response['body']['data']), false);
                            if (isset($response->subscriptionDraftUpdate) && isset($response->subscriptionDraftUpdate->draft)) {
                                $draftId = $response->subscriptionDraftUpdate->draft->id;
                                if (isset($draftId)) {
                                    $subscriptionDraftCommitQuery = <<<QUERY
mutation subscriptionDraftCommit(\$draftId: ID!) {
  subscriptionDraftCommit(draftId: \$draftId) {
    contract {
      id
    }
    userErrors {
      field
      message
    }
  }
}
QUERY;
                                    $subscriptionDraftCommitVariable = [
                                        "draftId" => $draftId
                                    ];

                                    $response = $this->helper->getShopLatestApi_2025_1($session->shop)->graph($subscriptionDraftCommitQuery, $subscriptionDraftCommitVariable);
                                    $response = json_decode(json_encode($response['body']['data']), false);
                                    if (isset($response->subscriptionDraftCommit) && isset($response->subscriptionDraftCommit->contract)) {
                                        $contractResponse = $this->getSubscriptionContract($session, $response->subscriptionDraftCommit->contract->id);
                                        try {
                                            $this->subscriptionContractUpdateInDB($session, $contractResponse);
                                            return response()->json([
                                                'status' => 'success',
                                                'message' => 'Address successfully moved!'
                                            ]);
                                        } catch (\Exception $e) {
                                            return response()->json([
                                                'status' => 'error',
                                                'message' => $e->getMessage()
                                            ]);
                                        }
                                    }
                                }
                            } elseif (isset($response->subscriptionDraftUpdate)
                                && isset($response->subscriptionDraftUpdate->userErrors)
                                && !empty($response->subscriptionDraftUpdate->userErrors)
                            ) {
                                return response()->json([
                                    'status' => 'error',
                                    'message' => $response->subscriptionDraftUpdate->userErrors[0]->message
                                ]);
                            }

                            return response()->json([
                                'status' => 'error',
                                'message' => "Address not moved!"
                            ]);
                        }
                    }
                } else {
                    return response()->json([
                        'status' => 'error',
                        'message' => "Invalid customer!"
                    ]);
                }
            } else {
                return response()->json([
                    'status' => 'error',
                    'message' => "Customer address id required!"
                ]);
            }
        } else {
            return response()->json([
                'status' => 'error',
                'message' => "Subscription id required!"
            ]);
        }
    }

    public function subscription_discount_remove(Request $request)
    {

        $session = $this->helper->getShop($request);
        $contractId = $request->contractId;
        $discountId = $request->discountId;
        return $this->subscriptionDiscountRemoveCommon($session, $contractId, $discountId);
    }

    public function subscriptionDiscountRemoveCommon($session, $contractId, $discountId)
    {
        if (isset($contractId) && $contractId != "") {
            if (isset($discountId) && $discountId != "") {

                $subscriptionContractUpdateQuery = <<<QUERY
  mutation subscriptionContractUpdate(\$contractId: ID!) {
  subscriptionContractUpdate(contractId: \$contractId) {
    draft {
      id
      status
    }
    userErrors {
      field
      message
    }
  }
}
QUERY;
                $subscriptionContractUpdateVariables = [
                    "contractId" => "$contractId",
                ];
                $subscriptionContractUpdateResponse = $this->helper->getShopLatestApi_2025_1($session->shop)->graph($subscriptionContractUpdateQuery, $subscriptionContractUpdateVariables);

                $subContractUpdateRes = json_decode(json_encode($subscriptionContractUpdateResponse['body']['data']), false);

                $draftId = null;
                if (isset($subContractUpdateRes->subscriptionContractUpdate) && isset($subContractUpdateRes->subscriptionContractUpdate->draft)) {
                    $draftId = $subContractUpdateRes->subscriptionContractUpdate->draft->id;
                }

                if (isset($draftId)) {
                    $subscriptionDraftUpdateQuery =
                        <<<QUERY
mutation subscriptionDraftDiscountRemove(\$discountId: ID!, \$draftId: ID!) {
  subscriptionDraftDiscountRemove(discountId: \$discountId, draftId: \$draftId) {
    draft {
      id
      status
    }
    userErrors {
      field
      message
    }
  }
}
QUERY;
                    $subscriptionDraftUpdateVariable = [
                        "draftId" => "$draftId",
                        "discountId" => "$discountId"
                    ];

                    $response = $this->helper->getShopLatestApi_2025_1($session->shop)->graph($subscriptionDraftUpdateQuery, $subscriptionDraftUpdateVariable);

                    if (isset($response['body']) && isset($response['body']['errors']) && isset($response['body']['errors'][0])) {
                        return response()->json([
                            'status' => 'error',
                            'message' => $response['body']['errors'][0]['message']
                        ]);
                    } else {
                        $response = json_decode(json_encode($response['body']['data']), false);

                        if (isset($response->subscriptionDraftDiscountRemove) && isset($response->subscriptionDraftDiscountRemove->draft)) {
                            $draftId = $response->subscriptionDraftDiscountRemove->draft->id;
                            if (isset($draftId)) {
                                $subscriptionDraftCommitQuery = <<<QUERY
mutation subscriptionDraftCommit(\$draftId: ID!) {
  subscriptionDraftCommit(draftId: \$draftId) {
    contract {
      id
    }
    userErrors {
      field
      message
    }
  }
}
QUERY;
                                $subscriptionDraftCommitVariable = [
                                    "draftId" => $draftId
                                ];

                                $response = $this->helper->getShopLatestApi_2025_1($session->shop)->graph($subscriptionDraftCommitQuery, $subscriptionDraftCommitVariable);
                                $response = json_decode(json_encode($response['body']['data']), false);
                                if (isset($response->subscriptionDraftCommit) && isset($response->subscriptionDraftCommit->contract)) {
                                    $contractResponse = $this->getSubscriptionContract($session, $response->subscriptionDraftCommit->contract->id);
                                    try {
                                        $this->subscriptionContractUpdateInDB($session, $contractResponse);
                                        return response()->json([
                                            'status' => 'success',
                                            'message' => 'Discount removed successfully!'
                                        ]);
                                    } catch (\Exception $e) {
                                        return response()->json([
                                            'status' => 'error',
                                            'message' => $e->getMessage()
                                        ]);
                                    }
                                }
                            }
                        } elseif (isset($response->subscriptionDraftUpdate)
                            && isset($response->subscriptionDraftUpdate->userErrors)
                            && !empty($response->subscriptionDraftUpdate->userErrors)
                        ) {
                            return response()->json([
                                'status' => 'error',
                                'message' => $response->subscriptionDraftUpdate->userErrors[0]->message
                            ]);
                        }

                        return response()->json([
                            'status' => 'error',
                            'message' => "Discount not removed!"
                        ]);
                    }
                }


            } else {
                return response()->json([
                    'status' => 'error',
                    'message' => "Customer discount code id required!"
                ]);
            }
        } else {
            return response()->json([
                'status' => 'error',
                'message' => "Subscription id required!"
            ]);
        }
    }

    public function subscriptionDiscountApplyCommon($session, $contractId, $discountCode)
    {
        if (isset($contractId) && $contractId != "") {
            if (isset($discountCode) && $discountCode != "") {

                $subscriptionContractUpdateQuery = <<<QUERY
  mutation subscriptionContractUpdate(\$contractId: ID!) {
  subscriptionContractUpdate(contractId: \$contractId) {
    draft {
      id
      status
    }
    userErrors {
      field
      message
    }
  }
}
QUERY;
                $subscriptionContractUpdateVariables = [
                    "contractId" => "$contractId",
                ];
                $subscriptionContractUpdateResponse = $this->helper->getShopLatestApi_2025_1($session->shop)->graph($subscriptionContractUpdateQuery, $subscriptionContractUpdateVariables);

                $subContractUpdateRes = json_decode(json_encode($subscriptionContractUpdateResponse['body']['data']), false);

                $draftId = null;
                if (isset($subContractUpdateRes->subscriptionContractUpdate) && isset($subContractUpdateRes->subscriptionContractUpdate->draft)) {
                    $draftId = $subContractUpdateRes->subscriptionContractUpdate->draft->id;
                }

                if (isset($draftId)) {
                    $subscriptionDraftUpdateQuery =
                        <<<QUERY
mutation subscriptionDraftDiscountCodeApply(\$draftId: ID!, \$redeemCode: String!) {
  subscriptionDraftDiscountCodeApply(draftId: \$draftId, redeemCode: \$redeemCode) {
    appliedDiscount {
      id
      redeemCode
      rejectionReason
    }
    draft {
      id
      status
    }
    userErrors {
      field
      message
    }
  }
}
QUERY;
                    $subscriptionDraftUpdateVariable = [
                        "draftId" => "$draftId",
                        "redeemCode" => "$discountCode"
                    ];

                    $response = $this->helper->getShopLatestApi_2025_1($session->shop)->graph($subscriptionDraftUpdateQuery, $subscriptionDraftUpdateVariable);

                    if (isset($response['body']) && isset($response['body']['errors']) && isset($response['body']['errors'][0])) {
                        return response()->json([
                            'status' => 'error',
                            'message' => $response['body']['errors'][0]['message']
                        ]);
                    } else {
                        $response = json_decode(json_encode($response['body']['data']), false);

                        if (isset($response->subscriptionDraftDiscountCodeApply) && isset($response->subscriptionDraftDiscountCodeApply->draft)) {
                            $draftId = $response->subscriptionDraftDiscountCodeApply->draft->id;
                            if (isset($draftId)) {
                                $subscriptionDraftCommitQuery = <<<QUERY
mutation subscriptionDraftCommit(\$draftId: ID!) {
  subscriptionDraftCommit(draftId: \$draftId) {
    contract {
      id
    }
    userErrors {
      field
      message
    }
  }
}
QUERY;
                                $subscriptionDraftCommitVariable = [
                                    "draftId" => $draftId
                                ];

                                $response = $this->helper->getShopLatestApi_2025_1($session->shop)->graph($subscriptionDraftCommitQuery, $subscriptionDraftCommitVariable);
                                $response = json_decode(json_encode($response['body']['data']), false);
                                if (isset($response->subscriptionDraftCommit) && isset($response->subscriptionDraftCommit->contract)) {
                                    $contractResponse = $this->getSubscriptionContract($session, $response->subscriptionDraftCommit->contract->id);
                                    try {
                                        $this->subscriptionContractUpdateInDB($session, $contractResponse);

                                        $dbContract = SubscriptionContract::where('shopify_contract_id',$contractId)->first();
                                        if(isset($dbContract)){
                                            $this->logController->logSubscriptionAction($session->id, $dbContract->shopify_customer_id,$contractId,
                                                null,'Apply Discount',null,[]);
                                        }

                                        return response()->json([
                                            'status' => 'success',
                                            'message' => 'Discount applied successfully!'
                                        ]);
                                    } catch (\Exception $e) {
                                        return response()->json([
                                            'status' => 'error',
                                            'message' => $e->getMessage()
                                        ]);
                                    }
                                }
                            }
                        } elseif (isset($response->subscriptionDraftUpdate)
                            && isset($response->subscriptionDraftUpdate->userErrors)
                            && !empty($response->subscriptionDraftUpdate->userErrors)
                        ) {
                            return response()->json([
                                'status' => 'error',
                                'message' => $response->subscriptionDraftUpdate->userErrors[0]->message
                            ]);
                        }

                        return response()->json([
                            'status' => 'error',
                            'message' => "Discount not applied!",
                            'response' => $response
                        ]);
                    }
                }


            } else {
                return response()->json([
                    'status' => 'error',
                    'message' => "Customer discount code required!"
                ]);
            }
        } else {
            return response()->json([
                'status' => 'error',
                'message' => "Subscription id required!"
            ]);
        }
    }

    public function customerSubscriptionLineRemoveCommon($session, $contractId, $lineId = null)
    {
        if (isset($contractId) && $contractId != "") {
            if (isset($lineId) && $lineId != "") {
                $subscriptionContractUpdateQuery = <<<QUERY
  mutation subscriptionContractUpdate(\$contractId: ID!) {
  subscriptionContractUpdate(contractId: \$contractId) {
    draft {
      id
      status
    }
    userErrors {
      field
      message
    }
  }
}
QUERY;
                $subscriptionContractUpdateVariables = [
                    "contractId" => "$contractId",
                ];
                $subscriptionContractUpdateResponse = $this->helper->getShopLatestApi_2025_1($session->shop)->graph($subscriptionContractUpdateQuery, $subscriptionContractUpdateVariables);

                $subContractUpdateRes = json_decode(json_encode($subscriptionContractUpdateResponse['body']['data']), false);

                $draftId = null;
                if (isset($subContractUpdateRes->subscriptionContractUpdate) && isset($subContractUpdateRes->subscriptionContractUpdate->draft)) {
                    $draftId = $subContractUpdateRes->subscriptionContractUpdate->draft->id;
                }

                if (isset($draftId)) {
                    $subscriptionDraftUpdateQuery =
                        <<<QUERY
mutation subscriptionDraftLineRemove(\$draftId: ID!, \$lineId: ID!) {
  subscriptionDraftLineRemove(draftId: \$draftId, lineId: \$lineId) {
    draft {
      id
    }
    userErrors {
      field
      message
    }
  }
}
QUERY;
                    $subscriptionDraftUpdateVariable = [
                        "draftId" => "$draftId",
                        "lineId" => "$lineId"
                    ];

                    $response = $this->helper->getShopLatestApi_2025_1($session->shop)->graph($subscriptionDraftUpdateQuery, $subscriptionDraftUpdateVariable);

                    if (isset($response['body']) && isset($response['body']['errors']) && isset($response['body']['errors'][0])) {
                        return response()->json([
                            'status' => 'error',
                            'message' => $response['body']['errors'][0]['message']
                        ]);
                    } else {
                        $response = json_decode(json_encode($response['body']['data']), false);

                        if (isset($response->subscriptionDraftLineRemove) && isset($response->subscriptionDraftLineRemove->draft)) {
                            $draftId = $response->subscriptionDraftLineRemove->draft->id;

                            if (isset($draftId)) {
                                $subscriptionDraftCommitQuery = <<<QUERY
mutation subscriptionDraftCommit(\$draftId: ID!) {
  subscriptionDraftCommit(draftId: \$draftId) {
    contract {
      id
    }
    userErrors {
      field
      message
    }
  }
}
QUERY;
                                $subscriptionDraftCommitVariable = [
                                    "draftId" => $draftId
                                ];

                                $response = $this->helper->getShopLatestApi_2025_1($session->shop)->graph($subscriptionDraftCommitQuery, $subscriptionDraftCommitVariable);
                                $response = json_decode(json_encode($response['body']['data']), false);
                                if (isset($response->subscriptionDraftCommit) && isset($response->subscriptionDraftCommit->contract)) {
                                    $contractResponse = $this->getSubscriptionContract($session, $response->subscriptionDraftCommit->contract->id);
                                    try {
                                        $this->subscriptionContractUpdateInDB($session, $contractResponse);

                                        $dbContract = SubscriptionContract::where('session_id',$session->id)->where('shopify_contract_id',$contractId)->first();
                                        if(isset($dbContract)){
                                            $this->logController->logSubscriptionAction($session->id, $dbContract->shopify_customer_id,$contractId,
                                                $lineId,'Remove Subscription Product',null,[]);
                                        }

                                        return response()->json([
                                            'status' => 'success',
                                            'message' => 'Subscription line item removed successfully!'
                                        ]);
                                    } catch (\Exception $e) {
                                        return response()->json([
                                            'status' => 'error',
                                            'message' => $e->getMessage()
                                        ]);
                                    }
                                } elseif (isset($response->subscriptionDraftCommit)
                                    && isset($response->subscriptionDraftCommit->userErrors)
                                    && !empty($response->subscriptionDraftCommit->userErrors)
                                ) {
                                    return response()->json([
                                        'status' => 'error',
                                        'message' => $response->subscriptionDraftCommit->userErrors[0]->message
                                    ]);
                                }
                            }
                        } elseif (isset($response->subscriptionDraftUpdate)
                            && isset($response->subscriptionDraftUpdate->userErrors)
                            && !empty($response->subscriptionDraftUpdate->userErrors)
                        ) {
                            return response()->json([
                                'status' => 'error',
                                'message' => $response->subscriptionDraftUpdate->userErrors[0]->message
                            ]);
                        }

                        return response()->json([
                            'status' => 'error',
                            'message' => "Subscription lineitem id is invalid!",
                            'response' => $response
                        ]);
                    }
                }
            } else {
                return response()->json([
                    'status' => 'error',
                    'message' => "Subscription lineitem id required!"
                ]);
            }

        } else {
            return response()->json([
                'status' => 'error',
                'message' => "Subscription id required!"
            ]);
        }
    }

    public function subscriptionAddLineCommon($session, $contractId, $price = null, $qty = null, $variantId = null)
    {
        if (isset($contractId) && $contractId != "") {
            $subscriptionContractUpdateQuery = <<<QUERY
  mutation subscriptionContractUpdate(\$contractId: ID!) {
  subscriptionContractUpdate(contractId: \$contractId) {
    draft {
      id
      status
    }
    userErrors {
      field
      message
    }
  }
}
QUERY;
            $subscriptionContractUpdateVariables = [
                "contractId" => "$contractId",
            ];
            $subscriptionContractUpdateResponse = $this->helper->getShopLatestApi_2025_1($session->shop)->graph($subscriptionContractUpdateQuery, $subscriptionContractUpdateVariables);

            $subContractUpdateRes = json_decode(json_encode($subscriptionContractUpdateResponse['body']['data']), false);

            $draftId = null;
            if (isset($subContractUpdateRes->subscriptionContractUpdate) && isset($subContractUpdateRes->subscriptionContractUpdate->draft)) {
                $draftId = $subContractUpdateRes->subscriptionContractUpdate->draft->id;
            }

            if (isset($draftId)) {
                $subscriptionDraftUpdateQuery =
                    <<<QUERY
mutation subscriptionDraftLineAdd(\$draftId: ID!, \$input: SubscriptionLineInput!) {
  subscriptionDraftLineAdd(draftId: \$draftId, input: \$input) {
    draft {
      id
    }
    lineAdded {
      id
      lineDiscountedPrice{
              amount
              currencyCode
            }
      currentPrice{
        amount
        currencyCode
      }
      productId
      title
      variantId
      variantImage{
        url
      }
      variantTitle
      quantity
      sellingPlanId
      sku
      sellingPlanName
    }
    userErrors {
      field
      message
    }
  }
}
QUERY;

                $subscriptionDraftUpdateVariable = [
                    "draftId" => "$draftId",
                    "input" => [
                        "currentPrice" => "$price",
                        "pricingPolicy" => [
                            "basePrice" => intval($price),
                            "cycleDiscounts" => [
                                "adjustmentType" => "PERCENTAGE",
                                "adjustmentValue" => [
                                    "percentage" => 0
                                ],
                                "afterCycle" => 0,
                                "computedPrice" => intval($price)
                            ]
                        ],
                        "productVariantId" => $variantId,
                        "quantity" => intval($qty),
//                                            "sellingPlanId" => "gid://shopify/<objectName>/10079785100",
//                                            "sellingPlanName" => "<your-sellingPlanName>"
                    ]
                ];

                $response = $this->helper->getShopLatestApi_2025_1($session->shop)->graph($subscriptionDraftUpdateQuery, $subscriptionDraftUpdateVariable);

                if (isset($response['body']) && isset($response['body']['errors']) && isset($response['body']['errors'][0])) {
                    return response()->json([
                        'status' => 'error',
                        'message' => $response['body']['errors'][0]['message']
                    ]);
                } else {
                    $response = json_decode(json_encode($response['body']['data']), false);

                    if (isset($response->subscriptionDraftLineAdd) && isset($response->subscriptionDraftLineAdd->draft)) {
                        $draftId = $response->subscriptionDraftLineAdd->draft->id;

                        if (isset($draftId)) {
                            $subscriptionDraftCommitQuery = <<<QUERY
mutation subscriptionDraftCommit(\$draftId: ID!) {
  subscriptionDraftCommit(draftId: \$draftId) {
    contract {
      id
    }
    userErrors {
      field
      message
    }
  }
}
QUERY;
                            $subscriptionDraftCommitVariable = [
                                "draftId" => $draftId
                            ];

                            $response = $this->helper->getShopLatestApi_2025_1($session->shop)->graph($subscriptionDraftCommitQuery, $subscriptionDraftCommitVariable);

                            $response = json_decode(json_encode($response['body']['data']), false);

                            if (isset($response->subscriptionDraftCommit) && isset($response->subscriptionDraftCommit->contract)) {
                                $contractResponse = $this->getSubscriptionContract($session, $response->subscriptionDraftCommit->contract->id);

                                try {
                                    $this->subscriptionContractUpdateInDB($session, $contractResponse);
                                    return response()->json([
                                        'status' => 'success',
                                        'message' => 'Subscription line item added successfully!'
                                    ]);
                                } catch (\Exception $e) {
                                    return response()->json([
                                        'status' => 'error',
                                        'message' => $e->getMessage()
                                    ]);
                                }
                            } elseif (isset($response->subscriptionDraftLineAdd)
                                && isset($response->subscriptionDraftLineAdd->userErrors)
                                && !empty($response->subscriptionDraftLineAdd->userErrors)
                            ) {
                                return response()->json([
                                    'status' => 'error',
                                    'message' => $response->subscriptionDraftLineAdd->userErrors[0]->message
                                ]);
                            }
                        }
                    } elseif (isset($response->subscriptionDraftLineAdd)
                        && isset($response->subscriptionDraftLineAdd->userErrors)
                        && !empty($response->subscriptionDraftLineAdd->userErrors)
                    ) {
                        return response()->json([
                            'status' => 'error',
                            'message' => $response->subscriptionDraftLineAdd->userErrors[0]->message
                        ]);
                    }

                    return response()->json([
                        'status' => 'error',
                        'message' => "Subscription lineitem not added!",
                        'response' => $response
                    ]);
                }
            }

        } else {
            return response()->json([
                'status' => 'error',
                'message' => "Subscription id required!"
            ]);
        }
    }


    public function subscriptionUpsellAddLineCommon($session, $contractId, $params = [])
    {
        if (empty($params)) {
            return response()->json([
                'status' => 'error',
                'message' => "Some data is missing!"
            ]);
        }

        if (isset($contractId) && $contractId != "") {
            $subscriptionContractUpdateQuery = <<<QUERY
  mutation subscriptionContractUpdate(\$contractId: ID!) {
  subscriptionContractUpdate(contractId: \$contractId) {
    draft {
      id
      status
    }
    userErrors {
      field
      message
    }
  }
}
QUERY;
            $subscriptionContractUpdateVariables = [
                "contractId" => "$contractId",
            ];
            $subscriptionContractUpdateResponse = $this->helper->getShopLatestApi_2025_1($session->shop)->graph($subscriptionContractUpdateQuery, $subscriptionContractUpdateVariables);

            $subContractUpdateRes = json_decode(json_encode($subscriptionContractUpdateResponse['body']['data']), false);

            $draftId = null;
            if (isset($subContractUpdateRes->subscriptionContractUpdate) && isset($subContractUpdateRes->subscriptionContractUpdate->draft)) {
                $draftId = $subContractUpdateRes->subscriptionContractUpdate->draft->id;
            }

            if (isset($draftId)) {
                $subscriptionDraftUpdateQuery =
                    <<<QUERY
mutation subscriptionDraftLineAdd(\$draftId: ID!, \$input: SubscriptionLineInput!) {
  subscriptionDraftLineAdd(draftId: \$draftId, input: \$input) {
    draft {
      id
    }
    lineAdded {
      id
      lineDiscountedPrice{
              amount
              currencyCode
            }
      currentPrice{
        amount
        currencyCode
      }
      productId
      title
      variantId
      variantImage{
        url
      }
      variantTitle
      quantity
      sellingPlanId
      sku
      sellingPlanName
    }
    userErrors {
      field
      message
    }
  }
}
QUERY;

                $subscriptionDraftUpdateVariable = [
                    "draftId" => "$draftId",
                    "input" => [
                        "currentPrice" => $params['price'],
                        "pricingPolicy" => [
                            "basePrice" => floatval($params['price']),
                        ],
                        "productVariantId" => $params['variantId'],
                        "quantity" => intval($params['qty']),
                    ]
                ];

                if ($params['selected_purchase_option'] == 'subscription') {
                    $subscriptionDraftUpdateVariable['input']['sellingPlanId'] = $params['sellingPlanId'];
                    $subscriptionDraftUpdateVariable['input']['sellingPlanName'] = $params['sellingPlanName'];
                    $subscriptionDraftUpdateVariable['input']['customAttributes'] = [
                        [
                            "key" => "Selected Purchase Option",
                            "value" => "Subscription",
                        ],
                        [
                            "key" => "Upsell product",
                            "value" => "Yes",
                        ],
                    ];

                    $price = floatval($params['price']);

                    if (isset($params['subscription_discount_key'])
                        && isset($params['subscription_discount_value'])
                    ) {
                        if ($params['subscription_discount_key'] == 'percentage') {

                            $totalDiscountPercentage = floatval($params['subscription_discount_value']) / 100;
                            $subtotal = floatval($params['price']) * $params['qty'];
                            $discountedTotal = $subtotal - ($subtotal * $totalDiscountPercentage);
                            $computedPrice = $discountedTotal / $params['qty'];

                            $subscriptionDraftUpdateVariable['input']['pricingPolicy'] = [
                                "basePrice" => floatval($params['price']),
                                "cycleDiscounts" => [
                                    [
                                        "adjustmentType" => "PERCENTAGE",
                                        "adjustmentValue" => [
                                            "percentage" => floatval($params['subscription_discount_value'])
                                        ],
                                        "afterCycle" => 0,
                                        "computedPrice" => floatval($computedPrice)
                                    ]
                                ]
                            ];
                        } elseif ($params['subscription_discount_key'] == 'fixed') {
                            $computedPrice = 0;
                            $subtotal = floatval($params['price']) * $params['qty'];
                            if (floatval($params['subscription_discount_value']) <= $subtotal) {
                                $discountedTotal = $subtotal - floatval($params['subscription_discount_value']);
                                $computedPrice = $discountedTotal / $params['qty'];
                            }

                            $subscriptionDraftUpdateVariable['input']['pricingPolicy'] = [
                                "basePrice" => floatval($params['price']),
                                "cycleDiscounts" => [
                                    [
                                        "adjustmentType" => "FIXED_AMOUNT",
                                        'adjustmentValue' => [
                                            'fixedValue' => floatval($params['subscription_discount_value']),
                                        ],
                                        'afterCycle' => 0,
                                        "computedPrice" => floatval($computedPrice)
                                    ]
                                ]
                            ];
                        } else {
                            $lineData = null;
                            $subscriptionDetail = $this->subscriptionContractSync($contractId, $session);
                            if(isset($subscriptionDetail) && isset($subscriptionDetail->lines->nodes)
                                && isset($subscriptionDetail->lines->nodes)
                            ){
                                $searchId = $params['sellingLineId'];
                                $matchedNode = array_values(array_filter($subscriptionDetail->lines->nodes, function ($node) use ($searchId) {
                                    return $node->id === $searchId;
                                }));
                                if(!empty($matchedNode)){
                                    $lineData = $matchedNode[0];
                                }
                            }

                            if(isset($lineData)){
                                $cycleDiscounts = [];
                                if(isset($lineData->pricingPolicy) && isset($lineData->pricingPolicy->basePrice)){

                                    if(isset($lineData->pricingPolicy->cycleDiscounts) && !empty($lineData->pricingPolicy->cycleDiscounts)){
                                        foreach ($lineData->pricingPolicy->cycleDiscounts as $cycleDiscount){
                                            if($cycleDiscount->adjustmentType == 'fixedValue'){
                                                array_push($cycleDiscounts,[
                                                    "adjustmentType" => $cycleDiscount->adjustmentType,
                                                    "adjustmentValue" => [
                                                        "fixedValue" => isset($cycleDiscount->adjustmentValue) && isset($cycleDiscount->adjustmentValue->fixedValue) ? floatval($cycleDiscount->adjustmentValue->fixedValue) : 0
                                                    ],
                                                    "afterCycle" => isset($cycleDiscount->afterCycle) ? intval($cycleDiscount->afterCycle) : 0,
                                                    "computedPrice" => isset($cycleDiscount->computedPrice) && isset($cycleDiscount->computedPrice->amount) ? floatval($cycleDiscount->computedPrice->amount) : 0
                                                ]);
                                            }else{
                                                array_push($cycleDiscounts,[
                                                    "adjustmentType" => 'PERCENTAGE',
                                                    "adjustmentValue" => [
                                                        "percentage" => isset($cycleDiscount->adjustmentValue) && isset($cycleDiscount->adjustmentValue->percentage) ? floatval($cycleDiscount->adjustmentValue->percentage) : 0
                                                    ],
                                                    "afterCycle" => isset($cycleDiscount->afterCycle) ? intval($cycleDiscount->afterCycle) : 0,
                                                    "computedPrice" => isset($cycleDiscount->computedPrice) && isset($cycleDiscount->computedPrice->amount) ? floatval($cycleDiscount->computedPrice->amount) : 0
                                                ]);
                                            }

                                        }
                                        $subscriptionDraftUpdateVariable['input']['pricingPolicy'] = [
                                            "basePrice" => floatval($lineData->pricingPolicy->basePrice->amount),
                                            "cycleDiscounts" => $cycleDiscounts
                                        ];
                                    }else{
                                        $subscriptionDraftUpdateVariable['input']['pricingPolicy'] = [
                                            "basePrice" => floatval($params['price']),
                                            "cycleDiscounts" => [
                                                [
                                                    "adjustmentType" => "PERCENTAGE",
                                                    "adjustmentValue" => [
                                                        "percentage" => 0
                                                    ],
                                                    "afterCycle" => 0,
                                                    "computedPrice" => $params['price']
                                                ]]
                                        ];
                                    }
                                }else{
                                    $subscriptionDraftUpdateVariable['input']['pricingPolicy'] = [
                                        "basePrice" => floatval($params['price']),
                                        "cycleDiscounts" => [
                                            [
                                                "adjustmentType" => "PERCENTAGE",
                                                "adjustmentValue" => [
                                                    "percentage" => 0
                                                ],
                                                "afterCycle" => 0,
                                                "computedPrice" => $params['price']
                                            ]]
                                    ];
                                }
                            }else{
                                $subscriptionDraftUpdateVariable['input']['pricingPolicy'] = [
                                    "basePrice" => floatval($params['price']),
                                    "cycleDiscounts" => [
                                        [
                                            "adjustmentType" => "PERCENTAGE",
                                            "adjustmentValue" => [
                                                "percentage" => 0
                                            ],
                                            "afterCycle" => 0,
                                            "computedPrice" => $params['price']
                                        ]]
                                ];
                            }
                        }
                    } else {
                        $subscriptionDraftUpdateVariable['input']['pricingPolicy'] = [
                            "basePrice" => floatval($params['price']),
                            "cycleDiscounts" => [
                                [
                                    "adjustmentType" => "PERCENTAGE",
                                    "adjustmentValue" => [
                                        "percentage" => 0
                                    ],
                                    "afterCycle" => 0,
                                    "computedPrice" => $params['price']
                                ]]
                        ];
                    }

                }

                if ($params['selected_purchase_option'] == 'one-time') {
                    $subscriptionDraftUpdateVariable['input']['sellingPlanId'] = $params['sellingPlanId'];
                    $subscriptionDraftUpdateVariable['input']['sellingPlanName'] = $params['sellingPlanName'];
                    $subscriptionDraftUpdateVariable['input']['customAttributes'] = [
                        [
                            "key" => "Selected Purchase Option",
                            "value" => "One time",
                        ],
                        [
                            "key" => "Upsell product",
                            "value" => "Yes",
                        ],
                    ];
                    if (isset($params['one_time_discount_key'])
                        && isset($params['one_time_discount_value'])) {
                        if ($params['one_time_discount_key'] == 'percentage') {
                            $totalDiscountPercentage = floatval($params['one_time_discount_value']) / 100;
                            $subtotal = floatval($params['price']) * $params['qty'];
                            $discountedTotal = $subtotal - ($subtotal * $totalDiscountPercentage);
                            $computedPrice = $discountedTotal / $params['qty'];

                            $subscriptionDraftUpdateVariable['input']['pricingPolicy'] = [
                                "basePrice" => floatval($params['price']),
                                "cycleDiscounts" => [
                                    [
                                        "adjustmentType" => "PERCENTAGE",
                                        "adjustmentValue" => [
                                            "percentage" => floatval($params['one_time_discount_value'])
                                        ],
                                        "afterCycle" => 0,
                                        "computedPrice" => floatval($computedPrice)
                                    ]]
                            ];
                        } elseif ($params['one_time_discount_key'] == 'fixed') {
                            $price = 0;
                            $computedPrice = 0;
                            $subtotal = floatval($params['price']) * $params['qty'];
                            if (floatval($params['one_time_discount_value']) <= $subtotal) {
                                $discountedTotal = $subtotal - floatval($params['one_time_discount_value']);
                                $computedPrice = $discountedTotal / $params['qty'];
                            }

                            $subscriptionDraftUpdateVariable['input']['pricingPolicy'] = [
                                "basePrice" => floatval($params['price']),
                                "cycleDiscounts" => [
                                    [
                                        "adjustmentType" => "FIXED_AMOUNT",
                                        'adjustmentValue' => [
                                            'fixedValue' => floatval($params['one_time_discount_value']),
                                        ],
                                        'afterCycle' => 0,
                                        "computedPrice" => floatval($computedPrice)
                                    ]]
                            ];
                        } else {
                            $subscriptionDraftUpdateVariable['input']['pricingPolicy'] = [
                                "basePrice" => floatval($params['price']),
                                "cycleDiscounts" => [
                                    [
                                        "adjustmentType" => "PERCENTAGE",
                                        "adjustmentValue" => [
                                            "percentage" => 0
                                        ],
                                        "afterCycle" => 0,
                                        "computedPrice" => $params['price']
                                    ]]
                            ];
                        }
                    } else {
                        $subscriptionDraftUpdateVariable['input']['pricingPolicy'] = [
                            "basePrice" => floatval($params['price']),
                            "cycleDiscounts" => [
                                [
                                    "adjustmentType" => "PERCENTAGE",
                                    "adjustmentValue" => [
                                        "percentage" => 0
                                    ],
                                    "afterCycle" => 0,
                                    "computedPrice" => $params['price']
                                ]]
                        ];
                    }
                }
                $response = $this->helper->getShopLatestApi_2025_1($session->shop)->graph($subscriptionDraftUpdateQuery, $subscriptionDraftUpdateVariable);

                if (isset($response['body']) && isset($response['body']['errors']) && isset($response['body']['errors'][0])) {
                    return response()->json([
                        'status' => 'error',
                        'message' => $response['body']['errors'][0]['message']
                    ]);
                } else {
                    $response = json_decode(json_encode($response['body']['data']), false);

                    if (isset($response->subscriptionDraftLineAdd) && isset($response->subscriptionDraftLineAdd->draft)) {
                        $draftId = $response->subscriptionDraftLineAdd->draft->id;

                        if (isset($draftId)) {
                            $subscriptionDraftCommitQuery = <<<QUERY
mutation subscriptionDraftCommit(\$draftId: ID!) {
  subscriptionDraftCommit(draftId: \$draftId) {
    contract {
      id
    }
    userErrors {
      field
      message
    }
  }
}
QUERY;
                            $subscriptionDraftCommitVariable = [
                                "draftId" => $draftId
                            ];

                            $response = $this->helper->getShopLatestApi_2025_1($session->shop)->graph($subscriptionDraftCommitQuery, $subscriptionDraftCommitVariable);

                            $response = json_decode(json_encode($response['body']['data']), false);

                            if (isset($response->subscriptionDraftCommit) && isset($response->subscriptionDraftCommit->contract)) {
                                $contractResponse = $this->getSubscriptionContract($session, $response->subscriptionDraftCommit->contract->id);

                                try {
                                    $res = $this->subscriptionContractUpdateInDB($session, $contractResponse);
                                    if($res['status'] == 'success'){
                                        return response()->json([
                                            'status' => 'success',
                                            'message' => 'Subscription line item added successfully!',
                                            'response' => $response
                                        ]);
                                    }
                                    return response()->json([
                                        'status' => 'error',
                                        'message' => "Error: Some thing went wrong!"
                                    ]);
                                } catch (\Exception $e) {
                                    return response()->json([
                                        'status' => 'error',
                                        'message' => $e->getMessage()
                                    ]);
                                }
                            } elseif (isset($response->subscriptionDraftLineAdd)
                                && isset($response->subscriptionDraftLineAdd->userErrors)
                                && !empty($response->subscriptionDraftLineAdd->userErrors)
                            ) {
                                return response()->json([
                                    'status' => 'error',
                                    'message' => $response->subscriptionDraftLineAdd->userErrors[0]->message
                                ]);
                            }
                        }
                    } elseif (isset($response->subscriptionDraftLineAdd)
                        && isset($response->subscriptionDraftLineAdd->userErrors)
                        && !empty($response->subscriptionDraftLineAdd->userErrors)
                    ) {
                        return response()->json([
                            'status' => 'error',
                            'message' => $response->subscriptionDraftLineAdd->userErrors[0]->message
                        ]);
                    }

                    return response()->json([
                        'status' => 'error',
                        'message' => "Subscription lineitem not added!",
                        'response' => $response
                    ]);
                }
            }

        } else {
            return response()->json([
                'status' => 'error',
                'message' => "Subscription id required!"
            ]);
        }
    }


    public function subscription_edit_address(Request $request)
    {

        $session = $this->helper->getShop($request);

        $contractId = $request->contractId;

        $address1 = isset($request->address1) && $request->address1 != "" ? $request->address1 : null;
        $address2 = isset($request->address2) && $request->address2 != "" ? $request->address2 : null;
        $country_code = isset($request->country_code) && $request->country_code != "" ? $request->country_code : null;
        $zip = isset($request->zip) && $request->zip != "" ? $request->zip : null;
        $city = isset($request->city) && $request->city != "" ? $request->city : null;
        $first_name = isset($request->first_name) && $request->first_name != "" ? $request->first_name : null;
        $last_name = isset($request->last_name) && $request->last_name != "" ? $request->last_name : null;
        $province_code = isset($request->province_code) && $request->province_code != "" ? $request->province_code : null;
        $company = isset($request->company) && $request->company != "" ? $request->company : null;
        $phone = isset($request->phone) && $request->phone != "" ? $request->phone : null;
        $addresses = [
            'address1' => $address1,
            'address2' => $address2,
            'country_code' => $country_code,
            'zip' => $zip,
            'city' => $city,
            'first_name' => $first_name,
            'last_name' => $last_name,
            'province_code' => $province_code,
            'company' => $company,
            'phone' => $phone,
        ];
        return $this->subscriptionEditAddressCommon($session, $contractId, $addresses);

    }

    public function subscriptionEditAddressCommon($session, $contractId, $addresses = [])
    {
        if (isset($contractId) && $contractId != "") {
            $subscriptionContractUpdateQuery = <<<QUERY
  mutation subscriptionContractUpdate(\$contractId: ID!) {
  subscriptionContractUpdate(contractId: \$contractId) {
    draft {
      id
      status
    }
    userErrors {
      field
      message
    }
  }
}
QUERY;
            $subscriptionContractUpdateVariables = [
                "contractId" => "$contractId",
            ];
            $subscriptionContractUpdateResponse = $this->helper->getShopLatestApi_2025_1($session->shop)->graph($subscriptionContractUpdateQuery, $subscriptionContractUpdateVariables);

            $subContractUpdateRes = json_decode(json_encode($subscriptionContractUpdateResponse['body']['data']), false);
            $draftId = null;
            if (isset($subContractUpdateRes->subscriptionContractUpdate) && isset($subContractUpdateRes->subscriptionContractUpdate->draft)) {
                $draftId = $subContractUpdateRes->subscriptionContractUpdate->draft->id;
            }

            if (isset($draftId)) {
                $subscriptionDraftUpdateQuery =
                    <<<QUERY
mutation subscriptionDraftUpdate(\$draftId: ID!, \$input: SubscriptionDraftInput!) {
  subscriptionDraftUpdate(draftId: \$draftId, input: \$input) {
    draft {
      id
      status
    }
    userErrors {
      field
      message
    }
  }
}
QUERY;
                $subscriptionDraftUpdateVariable = [
                    "draftId" => "$draftId",
                    "input" => [
                        "deliveryMethod" => [
                            "shipping" => [
                                "address" => [
                                    "address1" => $addresses['address1'],
                                    "address2" => $addresses['address2'],
                                    "countryCode" => $addresses['country_code'],
                                    "zip" => $addresses['zip'],
                                    "city" => $addresses['city'],
                                    "firstName" => $addresses['first_name'],
                                    "lastName" => $addresses['last_name'],
                                    "provinceCode" => $addresses['province_code'],
                                    "company" => $addresses['company'],
                                    "phone" => $addresses['phone'],
                                ]
                            ]
                        ],
                    ]
                ];

                $response = $this->helper->getShopLatestApi_2025_1($session->shop)->graph($subscriptionDraftUpdateQuery, $subscriptionDraftUpdateVariable);

                if (isset($response['body']) && isset($response['body']['errors']) && isset($response['body']['errors'][0])) {
                    return response()->json([
                        'status' => 'error',
                        'message' => $response['body']['errors'][0]['message']
                    ]);
                } else {
                    $response = json_decode(json_encode($response['body']['data']), false);

                    if (isset($response->subscriptionDraftUpdate) && isset($response->subscriptionDraftUpdate->draft)) {
                        $draftId = $response->subscriptionDraftUpdate->draft->id;
                        if (isset($draftId)) {
                            $subscriptionDraftCommitQuery = <<<QUERY
mutation subscriptionDraftCommit(\$draftId: ID!) {
  subscriptionDraftCommit(draftId: \$draftId) {
    contract {
      id
    }
    userErrors {
      field
      message
    }
  }
}
QUERY;
                            $subscriptionDraftCommitVariable = [
                                "draftId" => $draftId
                            ];

                            $response = $this->helper->getShopLatestApi_2025_1($session->shop)->graph($subscriptionDraftCommitQuery, $subscriptionDraftCommitVariable);
                            $response = json_decode(json_encode($response['body']['data']), false);
                            if (isset($response->subscriptionDraftCommit) && isset($response->subscriptionDraftCommit->contract)) {
                                $contractResponse = $this->getSubscriptionContract($session, $response->subscriptionDraftCommit->contract->id);
                                try {
                                    $this->subscriptionContractUpdateInDB($session, $contractResponse);
                                    return response()->json([
                                        'status' => 'success',
                                        'message' => 'Address updated successfully!'
                                    ]);
                                } catch (\Exception $e) {
                                    return response()->json([
                                        'status' => 'error',
                                        'message' => $e->getMessage()
                                    ]);
                                }
                            }
                        }
                    } elseif (isset($response->subscriptionDraftUpdate)
                        && isset($response->subscriptionDraftUpdate->userErrors)
                        && !empty($response->subscriptionDraftUpdate->userErrors)
                    ) {
                        return response()->json([
                            'status' => 'error',
                            'message' => $response->subscriptionDraftUpdate->userErrors[0]->message
                        ]);
                    }

                    return response()->json([
                        'status' => 'error',
                        'message' => "Address not updated!"
                    ]);
                }
            }
        } else {
            return response()->json([
                'status' => 'error',
                'message' => "Subscription id required!"
            ]);
        }
    }

    public function subscription_edit_frequency(Request $request)
    {

        $session = $this->helper->getShop($request);

        if (isset($request->contractId) && $request->contractId != "") {
            if (isset($request->intervalCount) && $request->intervalCount != "" && isset($request->interval) && $request->interval != "") {

                $subscriptionContractUpdateQuery = <<<QUERY
  mutation subscriptionContractUpdate(\$contractId: ID!) {
  subscriptionContractUpdate(contractId: \$contractId) {
    draft {
      id
      status
    }
    userErrors {
      field
      message
    }
  }
}
QUERY;
                $subscriptionContractUpdateVariables = [
                    "contractId" => "$request->contractId",
                ];
                $subscriptionContractUpdateResponse = $this->helper->getShopLatestApi_2025_1($session->shop)->graph($subscriptionContractUpdateQuery, $subscriptionContractUpdateVariables);

                $subContractUpdateRes = json_decode(json_encode($subscriptionContractUpdateResponse['body']['data']), false);
                $draftId = null;
                if (isset($subContractUpdateRes->subscriptionContractUpdate) && isset($subContractUpdateRes->subscriptionContractUpdate->draft)) {
                    $draftId = $subContractUpdateRes->subscriptionContractUpdate->draft->id;
                }

                if (isset($draftId)) {
                    $subscriptionDraftUpdateQuery =
                        <<<QUERY
mutation subscriptionDraftUpdate(\$draftId: ID!, \$input: SubscriptionDraftInput!) {
  subscriptionDraftUpdate(draftId: \$draftId, input: \$input) {
    draft {
      id
      status
    }
    userErrors {
      field
      message
    }
  }
}
QUERY;
                    $intervalCount = intval($request->intervalCount);
                    $interval = $request->interval;
                    $day = $request->anchorDay;
                    $month = $request->anchorMonth;
                    $isPrepaid = $request->isPrepaid;
                    $chargeEvery = null;
                    $isExpire = $request->isExpire;
                    $numberOfCharges = null;

                    if (isset($isPrepaid) && $isPrepaid == 1) {
                        $chargeEvery = intval($request->chargeEvery);
                    }

                    if (isset($isExpire) && $isExpire == 1 && isset($request->numberOfCharges) && $request->numberOfCharges != '') {
                        $numberOfCharges = intval($request->numberOfCharges);
                    }

                    $anchors = [];
                    if ($interval == 'DAY') {

                    } elseif ($interval == 'MONTH') {
                        if (isset($day) && $day != "") {
                            $anchors = [ // The specific anchor dates upon which the delivery interval calculations should be made.
                                [
                                    "cutoffDay" => null,
                                    "day" => intval($day),
                                    "month" => null,
                                    "type" => "MONTHDAY"
                                ]
                            ];
                        }
                    } elseif ($interval == 'WEEK') {
                        if (isset($day) && $day != "") {
                            $sellingPlanController = new SellingPlanController();
                            $day = $sellingPlanController->getDayNumber($day);
                            $anchors = [ // The specific anchor dates upon which the delivery interval calculations should be made.
                                [
                                    "cutoffDay" => null,
                                    "day" => $day,
                                    "month" => null,
                                    "type" => "WEEKDAY"
                                ]
                            ];
                        }
                    } elseif ($interval == 'YEAR') {
                        if (isset($day) && $day != "" && isset($month) && $month != "") {
                            $anchors = [ // The specific anchor dates upon which the delivery interval calculations should be made.
                                [
                                    "cutoffDay" => null,
                                    "day" => intval($day),
                                    "month" => intval($month),
                                    "type" => "YEARDAY"
                                ]
                            ];
                        }
                    }

                    $subscriptionDraftUpdateVariable = [
                        "draftId" => "$draftId",
                        "input" => [
                            "billingPolicy" => [
                                "anchors" => $anchors,
                                "interval" => $interval,
                                "intervalCount" => $chargeEvery ? $chargeEvery : $intervalCount,
                                "maxCycles" => $numberOfCharges
                            ],
                            "deliveryPolicy" => [
                                "anchors" => $anchors,
                                "interval" => $interval,// DAY,MONTH,WEEK,YEAR
                                "intervalCount" => $intervalCount // The number of billing intervals between invoices.
                            ],
                        ]
                    ];
                    $response = $this->helper->getShopLatestApi_2025_1($session->shop)->graph($subscriptionDraftUpdateQuery, $subscriptionDraftUpdateVariable);

                    if (isset($response['body']) && isset($response['body']['errors']) && isset($response['body']['errors'][0])) {
                        return response()->json([
                            'status' => 'error',
                            'message' => $response['body']['errors'][0]['message']
                        ]);
                    } else {
                        $response = json_decode(json_encode($response['body']['data']), false);

                        if (isset($response->subscriptionDraftUpdate) && isset($response->subscriptionDraftUpdate->draft)) {
                            $draftId = $response->subscriptionDraftUpdate->draft->id;
                            if (isset($draftId)) {
                                $subscriptionDraftCommitQuery = <<<QUERY
mutation subscriptionDraftCommit(\$draftId: ID!) {
  subscriptionDraftCommit(draftId: \$draftId) {
    contract {
      id
    }
    userErrors {
      field
      message
    }
  }
}
QUERY;
                                $subscriptionDraftCommitVariable = [
                                    "draftId" => $draftId
                                ];

                                $response = $this->helper->getShopLatestApi_2025_1($session->shop)->graph($subscriptionDraftCommitQuery, $subscriptionDraftCommitVariable);
                                $response = json_decode(json_encode($response['body']['data']), false);
                                if (isset($response->subscriptionDraftCommit) && isset($response->subscriptionDraftCommit->contract)) {
                                    $contractResponse = $this->getSubscriptionContract($session, $response->subscriptionDraftCommit->contract->id);
                                    try {
                                        $this->subscriptionContractUpdateInDB($session, $contractResponse);

                                        $dbContract = SubscriptionContract::where('shopify_contract_id',$request->contractId)->first();
                                        if(isset($dbContract)){
                                            $this->logController->logSubscriptionAction($session->id, $dbContract->shopify_customer_id,$request->contractId,
                                                null,'Change Frequency',null,[]);
                                        }

                                        if (isset($contractResponse)) {
                                            $contractResponse = json_decode(json_encode($contractResponse), false);

                                            if (isset($contractResponse->subscriptionContract)) {
                                                $latestOrderCreatedDate = isset($contractResponse->subscriptionContract->orders)
                                                && isset($contractResponse->subscriptionContract->orders->nodes)
                                                && isset($contractResponse->subscriptionContract->orders->nodes[0])
                                                    ? $contractResponse->subscriptionContract->orders->nodes[0]->createdAt :
                                                    null;
                                                if(isset($latestOrderCreatedDate)){
                                                    $nextSubscriptionCalculateBillingDate = $this->subscriptionCalculateBillingDate($session,
                                                        $contractResponse->subscriptionContract->id,$latestOrderCreatedDate,
                                                        $interval, $intervalCount, $anchors);
                                                    if(isset($nextSubscriptionCalculateBillingDate)){
                                                        $this->subscriptionRescheduleOrderCommon($session, $contractResponse->subscriptionContract->id, $nextSubscriptionCalculateBillingDate);
                                                    }
                                                }

                                            }
                                        }

                                        return response()->json([
                                            'status' => 'success',
                                            'message' => 'Subscription frequency updated!',
                                            'nextSubscriptionCalculateBillingDate' => $nextSubscriptionCalculateBillingDate
                                        ]);
                                    } catch (\Exception $e) {
                                        return response()->json([
                                            'status' => 'error',
                                            'message' => $e->getMessage()
                                        ]);
                                    }
                                }
                            }
                        }

                        return response()->json([
                            'status' => 'error',
                            'message' => "Subscription frequency not updated!"
                        ]);
                    }
                }
            } else {
                return response()->json([
                    'status' => 'error',
                    'message' => "Shipping interval and interval type required!"
                ]);
            }
        } else {
            return response()->json([
                'status' => 'error',
                'message' => "Subscription id required!"
            ]);
        }
    }

    public function subscriptionCalculateBillingDate($session, $contractId,$latestOrderCreatedDate, $interval, $intervalCount, $anchors)
    {
        try {
            $subscription_contract = SubscriptionContract::where('session_id', $session->id)
                ->where('shopify_contract_id', $contractId)->first();
            if (isset($subscription_contract)) {
                $oldNextBillingDate = new DateTime($latestOrderCreatedDate); // Assuming the old date comes from the request
                $newNextBillingDate = clone $oldNextBillingDate;

// Update the next billing date based on the new frequency
                switch ($interval) {
                    case 'DAY':
                        $newNextBillingDate->modify("+$intervalCount day");
                        break;
                    case 'WEEK':
                        $newNextBillingDate->modify("+$intervalCount week");
                        break;
                    case 'MONTH':
                        $newNextBillingDate->modify("+$intervalCount month");
                        break;
                    case 'YEAR':
                        $newNextBillingDate->modify("+$intervalCount year");
                        break;
                    default:
                        break;
                }

                if (!empty($anchors)) {
                    $anchor = $anchors[0]; // Assume single anchor for simplicity
                    $type = $anchor['type'];

                    switch ($type) {
                        case 'MONTHDAY':
                            $newNextBillingDate->setDate(
                                $newNextBillingDate->format('Y'),
                                $newNextBillingDate->format('m'),
                                $anchor['day']
                            );
                            break;
                        case 'WEEKDAY':
                            $newNextBillingDate->modify("next " . $this->getWeekdayName($anchor['day']));
                            break;
                        case 'YEARDAY':
                            $newNextBillingDate->setDate(
                                $newNextBillingDate->format('Y'),
                                $anchor['month'],
                                $anchor['day']
                            );
                            break;
                        default:
                            break;
                    }
                }

                $nextBillingDate = $newNextBillingDate->format('Y-m-d');

                return $nextBillingDate;
            }
            return null;
        }catch (\Exception $exception){
            return $exception->getMessage();
        }

    }

    public function subscription_note_attributes(Request $request)
    {

        $session = $this->helper->getShop($request);
        $contractId = $request->contractId;
        $names = $request->name;
        $values = $request->value;

        return $this->subscriptionNoteAttributesCommon($session, $contractId, $names, $values);
    }

    public function subscriptionNoteAttributesCommon($session, $contractId, $names = null, $values = null)
    {
        if (isset($contractId) && $contractId != "") {
            $subscriptionContractUpdateQuery = <<<QUERY
  mutation subscriptionContractUpdate(\$contractId: ID!) {
  subscriptionContractUpdate(contractId: \$contractId) {
    draft {
      id
      status
    }
    userErrors {
      field
      message
    }
  }
}
QUERY;
            $subscriptionContractUpdateVariables = [
                "contractId" => "$contractId",
            ];
            $subscriptionContractUpdateResponse = $this->helper->getShopLatestApi_2025_1($session->shop)->graph($subscriptionContractUpdateQuery, $subscriptionContractUpdateVariables);

            $subContractUpdateRes = json_decode(json_encode($subscriptionContractUpdateResponse['body']['data']), false);
            $draftId = null;
            if (isset($subContractUpdateRes->subscriptionContractUpdate) &&
                isset($subContractUpdateRes->subscriptionContractUpdate->draft)) {
                $draftId = $subContractUpdateRes->subscriptionContractUpdate->draft->id;
            }

            if (isset($draftId)) {
                $subscriptionDraftUpdateQuery =
                    <<<QUERY
mutation subscriptionDraftUpdate(\$draftId: ID!, \$input: SubscriptionDraftInput!) {
  subscriptionDraftUpdate(draftId: \$draftId, input: \$input) {
    draft {
      id
      status
    }
    userErrors {
      field
      message
    }
  }
}
QUERY;
                $customeAttributes = [];

                if (isset($names) && !empty($names)
                    && isset($values) && !empty($values)) {
                    foreach ($names as $key => $value) {
                        if (isset($values) && isset($values[$key])) {
                            array_push($customeAttributes, [
                                "key" => "$value",
                                "value" => $values[$key]
                            ]);
                        }
                    }
                }

                $subscriptionDraftUpdateVariable = [
                    "draftId" => "$draftId",
                    "input" => [
                        "customAttributes" => $customeAttributes,
                    ]
                ];

                $response = $this->helper->getShopLatestApi_2025_1($session->shop)->graph($subscriptionDraftUpdateQuery, $subscriptionDraftUpdateVariable);
                $response = json_decode(json_encode($response['body']['data']), false);
                if (isset($response->subscriptionDraftUpdate) && isset($response->subscriptionDraftUpdate->draft)) {
                    $draftId = $response->subscriptionDraftUpdate->draft->id;
                    if (isset($draftId)) {
                        $subscriptionDraftCommitQuery = <<<QUERY
mutation subscriptionDraftCommit(\$draftId: ID!) {
  subscriptionDraftCommit(draftId: \$draftId) {
    contract {
      id
    }
    userErrors {
      field
      message
    }
  }
}
QUERY;
                        $subscriptionDraftCommitVariable = [
                            "draftId" => $draftId
                        ];

                        $response = $this->helper->getShopLatestApi_2025_1($session->shop)->graph($subscriptionDraftCommitQuery, $subscriptionDraftCommitVariable);
                        $response = json_decode(json_encode($response['body']['data']), false);

                        if (isset($response->subscriptionDraftCommit) && isset($response->subscriptionDraftCommit->contract)) {
                            $contractResponse = $this->getSubscriptionContract($session, $response->subscriptionDraftCommit->contract->id);
                            try {
                                $this->subscriptionContractUpdateInDB($session, $contractResponse);
                                return response()->json([
                                    'status' => 'success',
                                    'message' => 'Subscription note attributes added successfully!'
                                ]);
                            } catch (\Exception $e) {
                                return response()->json([
                                    'status' => 'error',
                                    'message' => $e->getMessage()
                                ]);
                            }
                        }
                    }
                }

                return response()->json([
                    'status' => 'error',
                    'message' => "Subscription note attributes not added!"
                ]);
            }
        } else {
            return response()->json([
                'status' => 'error',
                'message' => "Subscription id required!"
            ]);
        }
    }

    public function subscription_notes(Request $request)
    {
        $session = $this->helper->getShop($request);
        $contractId = $request->contractId;
        $notes = $request->notes;

        return $this->subscriptionNotesCommon($session, $contractId, $notes);
    }

    public function subscriptionNotesCommon($session, $contractId, $notes = null)
    {
        if (isset($contractId) && $contractId != "") {
            $subscriptionContractUpdateQuery = <<<QUERY
  mutation subscriptionContractUpdate(\$contractId: ID!) {
  subscriptionContractUpdate(contractId: \$contractId) {
    draft {
      id
      status
    }
    userErrors {
      field
      message
    }
  }
}
QUERY;
            $subscriptionContractUpdateVariables = [
                "contractId" => "$contractId",
            ];
            $subscriptionContractUpdateResponse = $this->helper->getShopLatestApi_2025_1($session->shop)->graph($subscriptionContractUpdateQuery, $subscriptionContractUpdateVariables);

            $subContractUpdateRes = json_decode(json_encode($subscriptionContractUpdateResponse['body']['data']), false);
            $draftId = null;
            if (isset($subContractUpdateRes->subscriptionContractUpdate) && isset($subContractUpdateRes->subscriptionContractUpdate->draft)) {
                $draftId = $subContractUpdateRes->subscriptionContractUpdate->draft->id;
            }

            if (isset($draftId)) {
                $subscriptionDraftUpdateQuery =
                    <<<QUERY
mutation subscriptionDraftUpdate(\$draftId: ID!, \$input: SubscriptionDraftInput!) {
  subscriptionDraftUpdate(draftId: \$draftId, input: \$input) {
    draft {
      id
      status
    }
    userErrors {
      field
      message
    }
  }
}
QUERY;

                $subscriptionDraftUpdateVariable = [
                    "draftId" => "$draftId",
                    "input" => [
                        "note" => isset($notes) && $notes != "" ? $notes : null,
                    ]
                ];

                $response = $this->helper->getShopLatestApi_2025_1($session->shop)->graph($subscriptionDraftUpdateQuery, $subscriptionDraftUpdateVariable);
                if (isset($response['body']) && isset($response['body']['errors']) && isset($response['body']['errors'][0])) {
                    return response()->json([
                        'status' => 'error',
                        'message' => $response['body']['errors'][0]['message']
                    ]);
                } else {
                    $response = json_decode(json_encode($response['body']['data']), false);
                    if (isset($response->subscriptionDraftUpdate) && isset($response->subscriptionDraftUpdate->draft)) {
                        $draftId = $response->subscriptionDraftUpdate->draft->id;
                        if (isset($draftId)) {
                            $subscriptionDraftCommitQuery = <<<QUERY
mutation subscriptionDraftCommit(\$draftId: ID!) {
  subscriptionDraftCommit(draftId: \$draftId) {
    contract {
      id
    }
    userErrors {
      field
      message
    }
  }
}
QUERY;
                            $subscriptionDraftCommitVariable = [
                                "draftId" => $draftId
                            ];

                            $response = $this->helper->getShopLatestApi_2025_1($session->shop)->graph($subscriptionDraftCommitQuery, $subscriptionDraftCommitVariable);
                            $response = json_decode(json_encode($response['body']['data']), false);

                            if (isset($response->subscriptionDraftCommit) && isset($response->subscriptionDraftCommit->contract)) {
                                $contractResponse = $this->getSubscriptionContract($session, $response->subscriptionDraftCommit->contract->id);
                                try {
                                    $this->subscriptionContractUpdateInDB($session, $contractResponse);
                                    return response()->json([
                                        'status' => 'success',
                                        'message' => 'Subscription notes updated successfully!'
                                    ]);
                                } catch (\Exception $e) {
                                    return response()->json([
                                        'status' => 'error',
                                        'message' => $e->getMessage()
                                    ]);
                                }
                            }
                        }
                    }

                    return response()->json([
                        'status' => 'error',
                        'message' => "Subscription notes not updated!"
                    ]);
                }
            }
        } else {
            return response()->json([
                'status' => 'error',
                'message' => "Subscription id required!"
            ]);
        }
    }

    public function subscription_payment_api(Request $request)
    {
        $session = $this->helper->getShop($request);
        $contractId = $request->contractId;
        $paymentMethodId = $request->paymentMethodId;

        return $this->subscriptionPaymentApi($session, $contractId, $paymentMethodId);
    }

    public function subscriptionPaymentApi($session, $contractId, $paymentMethodId)
    {
        if (isset($contractId) && $contractId != "") {
            if (isset($paymentMethodId) && $paymentMethodId != "") {
                $subscriptionContractUpdateQuery = <<<QUERY
  mutation subscriptionContractUpdate(\$contractId: ID!) {
  subscriptionContractUpdate(contractId: \$contractId) {
    draft {
      id
      status
    }
    userErrors {
      field
      message
    }
  }
}
QUERY;
                $subscriptionContractUpdateVariables = [
                    "contractId" => "$contractId",
                ];
                $subscriptionContractUpdateResponse = $this->helper->getShopLatestApi_2025_1($session->shop)->graph($subscriptionContractUpdateQuery, $subscriptionContractUpdateVariables);

                $subContractUpdateRes = json_decode(json_encode($subscriptionContractUpdateResponse['body']['data']), false);
                $draftId = null;
                if (isset($subContractUpdateRes->subscriptionContractUpdate) && isset($subContractUpdateRes->subscriptionContractUpdate->draft)) {
                    $draftId = $subContractUpdateRes->subscriptionContractUpdate->draft->id;
                }

                if (isset($draftId)) {
                    $subscriptionDraftUpdateQuery =
                        <<<QUERY
mutation subscriptionDraftUpdate(\$draftId: ID!, \$input: SubscriptionDraftInput!) {
  subscriptionDraftUpdate(draftId: \$draftId, input: \$input) {
    draft {
      id
      status
    }
    userErrors {
      field
      message
    }
  }
}
QUERY;
                    $subscriptionDraftUpdateVariable = [
                        "draftId" => "$draftId",
                        "input" => [
                            "paymentMethodId" => $paymentMethodId,
                        ]
                    ];

                    $response = $this->helper->getShopLatestApi_2025_1($session->shop)->graph($subscriptionDraftUpdateQuery, $subscriptionDraftUpdateVariable);
                    if (isset($response['body']) && isset($response['body']['errors']) && isset($response['body']['errors'][0])) {
                        return response()->json([
                            'status' => 'error',
                            'message' => $response['body']['errors'][0]['message']
                        ]);
                    } else {
                        $response = json_decode(json_encode($response['body']['data']), false);
                        if (isset($response->subscriptionDraftUpdate) && isset($response->subscriptionDraftUpdate->draft)) {
                            $draftId = $response->subscriptionDraftUpdate->draft->id;
                            if (isset($draftId)) {
                                $subscriptionDraftCommitQuery = <<<QUERY
mutation subscriptionDraftCommit(\$draftId: ID!) {
  subscriptionDraftCommit(draftId: \$draftId) {
    contract {
      id
    }
    userErrors {
      field
      message
    }
  }
}
QUERY;
                                $subscriptionDraftCommitVariable = [
                                    "draftId" => $draftId
                                ];

                                $response = $this->helper->getShopLatestApi_2025_1($session->shop)->graph($subscriptionDraftCommitQuery, $subscriptionDraftCommitVariable);
                                $response = json_decode(json_encode($response['body']['data']), false);

                                if (isset($response->subscriptionDraftCommit) && isset($response->subscriptionDraftCommit->contract)) {
                                    $contractResponse = $this->getSubscriptionContract($session, $response->subscriptionDraftCommit->contract->id);
                                    try {
                                        $this->subscriptionContractUpdateInDB($session, $contractResponse);
                                        return response()->json([
                                            'status' => 'success',
                                            'message' => 'Payment method updated successfully!'
                                        ]);
                                    } catch (\Exception $e) {
                                        return response()->json([
                                            'status' => 'error',
                                            'message' => $e->getMessage()
                                        ]);
                                    }
                                }
                            }
                        }

                        return response()->json([
                            'status' => 'error',
                            'message' => "Payment method not updated!"
                        ]);
                    }
                }
            } else {
                return response()->json([
                    'status' => 'error',
                    'message' => "Payment method id required!"
                ]);
            }

        } else {
            return response()->json([
                'status' => 'error',
                'message' => "Subscription id required!"
            ]);
        }
    }

    public function subscription_order_process(Request $request)
    {
        $session = $this->helper->getShop($request);
        $contractId = $request->contractId;
        $date = $request->date;

        /*Check subscriptions order according to subscription inventory settings start*/
        $subscriptionInventory = $this->subscriptionAccordingToInventorySettingCommon($session,$contractId);
        /*Check subscriptions order according to subscription inventory settings end*/

        if (isset($subscriptionInventory['anyOutOfStock']) && $subscriptionInventory['anyOutOfStock'] == true) {
            if ($subscriptionInventory['atLeastOneItemOutOfStockAction'] == 'Complete subscription') {

            } else {
                $response = $this->subscriptionOrderSkipCommon($session, $contractId);
                $responseData = $response->getData(true); // Convert JSON response to an array.
                if($responseData['status'] == 'success'){
                    return response()->json([
                        'status'=>'success',
                        'message' => 'The order items are out of stock, so this order is skipped!'
                    ]);
                }else{
                    return $response;
                }
            }
        } elseif (isset($allOutOfStock) && $allOutOfStock == true) {
            if ($subscriptionInventory['allOutOfStockAction'] == 'Complete subscription') {

            } else {
                $response = $this->subscriptionOrderSkipCommon($session, $contractId);
                $responseData = $response->getData(true); // Convert JSON response to an array.
                if($responseData['status'] == 'success'){
                    return response()->json([
                        'status'=>'success',
                        'message' => 'The order items are out of stock, so this order is skipped!'
                    ]);
                }else{
                    return $response;
                }
            }
        }

        return $this->subscriptionOrderProcessCommon($session, $contractId, $date);
    }

    public function subscriptionOrderProcessCommon($session, $contractId = null, $date = null)
    {
        if (isset($contractId) && $contractId != "") {
            /*2024-11-13T14:00:00Z*/
            $subscriptionBillingAttemptQuery = <<<QUERY
mutation subscriptionBillingAttemptCreate(\$contractId: ID!, \$index: Int!, \$idempotencyKey: String!, \$originTime: DateTime!) {
  subscriptionBillingAttemptCreate(subscriptionContractId: \$contractId, subscriptionBillingAttemptInput: {billingCycleSelector: {index: \$index}, idempotencyKey: \$idempotencyKey, originTime: \$originTime}) {
    subscriptionBillingAttempt {
          errorMessage
          errorCode
          ready
          completedAt
          createdAt
          nextActionUrl
          order{
            id
            name
          }
          originTime
          subscriptionContract{
            id
          }
          id
    }
    userErrors {
      field
      message
    }
  }
}
QUERY;
            $originTime = $date;

            $subscriptionBillingCycle = $this->sync_subscription_billing_cycle($session, $contractId, $originTime);

            $index = null;
            if ($subscriptionBillingCycle['errors'] == false) {
                $res3 = json_decode(json_encode($subscriptionBillingCycle['body']['data']));
                if (isset($res3->subscriptionBillingCycle) && isset($res3->subscriptionBillingCycle->cycleIndex)) {
                    $index = $res3->subscriptionBillingCycle->cycleIndex;
                }
            }

            if (isset($index)) {
                $subscriptionBillingAttemptVariable = [
                    "contractId" => "$contractId",
                    "index" => $index,
                    "idempotencyKey" => uniqid(),
                    "originTime" => $originTime,
                ];

                $response = $this->helper->getShopLatestApi_2025_1($session->shop)->graph($subscriptionBillingAttemptQuery, $subscriptionBillingAttemptVariable);

                if (isset($response['body']) && isset($response['body']['errors']) && isset($response['body']['errors'][0])) {
                    return response()->json([
                        'status' => 'error',
                        'message' => $response['body']['errors'][0]['message']
                    ]);
                } else {
                    $response = json_decode(json_encode($response['body']['data']), false);
                    if (isset($response->subscriptionBillingAttemptCreate) && isset($response->subscriptionBillingAttemptCreate->subscriptionBillingAttempt) && isset($response->subscriptionBillingAttemptCreate->subscriptionBillingAttempt->subscriptionContract)) {
                        sleep(3);
                        $contractResponse = $this->getSubscriptionContract($session, $response->subscriptionBillingAttemptCreate->subscriptionBillingAttempt->subscriptionContract->id);

                        try {
                            $this->subscriptionContractUpdateInDB($session, $contractResponse);
                            $attemptedBilling = $response->subscriptionBillingAttemptCreate->subscriptionBillingAttempt;

                            $billingAttemptStatus = $this->subscriptionBillingAttemptStatus($session, $attemptedBilling->subscriptionContract->id, $attemptedBilling->id);

                            if ($billingAttemptStatus['status'] == 'success') {
                                if ($billingAttemptStatus['message'] == null) {
                                    return response()->json([
                                        'status' => 'success',
                                        'message' => 'Order proceed successfully!',
                                        'response' => $response,
                                        'billingAttemptStatus' => $billingAttemptStatus,
                                    ]);
                                } else {
                                    return response()->json([
                                        'status' => 'error',
                                        'message' => 'Order failed to process because of ' . strtolower($billingAttemptStatus['message']),
                                        'response' => $response,
                                        'billingAttemptStatus' => $billingAttemptStatus,
                                    ]);
                                }
                            } else {
                                return response()->json([
                                    'status' => 'error',
                                    'message' => $billingAttemptStatus['message'],
                                    'response' => $response,
                                    'billingAttemptStatus' => $billingAttemptStatus,
                                ]);
                            }


                        } catch (\Exception $e) {
                            return response()->json([
                                'status' => 'error',
                                'message' => $e->getMessage()
                            ]);
                        }

                    } elseif (isset($response->subscriptionBillingAttemptCreate) && isset($response->subscriptionBillingAttemptCreate->userErrors)) {
                        return response()->json([
                            'status' => 'error',
                            'message' => $response->subscriptionBillingAttemptCreate->userErrors[0]->message
                        ]);
                    }

                    return response()->json([
                        'status' => 'error',
                        'message' => "Order proceed failed!"
                    ]);
                }
            } else {
                return response()->json([
                    'status' => 'error',
                    'message' => "Order proceed failed, because billing attempt is not found!"
                ]);
            }
        } else {
            return response()->json([
                'status' => 'error',
                'message' => "Subscription id required!"
            ]);
        }
    }

    public function subscription_reschedule_order(Request $request, $automateData = [])
    {

        if (!empty($automateData)) {
            $session = $automateData['session'];
            $contractId = $automateData['contractId'];
            $date = $automateData['nextBillingDate'];
        } else {

            $session = $this->helper->getShop($request);
            $contractId = $request->contractId;
            $date = $request->date;
        }

        return $this->subscriptionRescheduleOrderCommon($session, $contractId, $date);
    }

    public function subscriptionRescheduleOrderCommon($session, $contractId, $date)
    {
        if (isset($contractId) && $contractId != "") {
            if (isset($date) && $date != "") {
                $query = <<<QUERY
      mutation subscriptionContractSetNextBillingDate(\$contractId: ID!, \$date: DateTime!) {
      subscriptionContractSetNextBillingDate(contractId: \$contractId, date: \$date) {
        contract {
          id
          nextBillingDate
          status
          updatedAt
        }
        userErrors {
          field
          message
        }
      }
    }
QUERY;
                $variables = [
                    "contractId" => "$contractId",
                    "date" => "$date",
                    //                "date" => "2024-12-27T07:00:00-05:00",
                ];

                $response = $this->helper->getShopLatestApi_2025_1($session->shop)->graph($query, $variables);

                if (isset($response['body']) && isset($response['body']['errors']) && isset($response['body']['errors'][0])) {
                    return response()->json([
                        'status' => 'error',
                        'message' => $response['body']['errors'][0]['message']
                    ]);
                } else {
                    $responseRes = json_decode(json_encode($response['body']['data']), false);

                    if (isset($responseRes->subscriptionContractSetNextBillingDate)
                        && isset($responseRes->subscriptionContractSetNextBillingDate->contract)) {

                        $contractResponse = $this->getSubscriptionContract($session, $responseRes->subscriptionContractSetNextBillingDate->contract->id);

                        try {
                            $this->subscriptionContractUpdateInDB($session, $contractResponse);

                            $subscription_contract = SubscriptionContract::where('session_id', $session->id)
                                ->where('shopify_contract_id', $contractId)->first();
                            if (isset($subscription_contract)) {
                                $dbContract = SubscriptionContract::where('shopify_contract_id',$contractId)->first();
                                if(isset($dbContract)){
                                    $this->logController->logSubscriptionAction($session->id, $dbContract->shopify_customer_id,$contractId,
                                        null,'Change Order Date',null,[]);
                                }

                                try {
                                    //            trigger mail admin
                                    $mail_title = 'Subscription rescheduled';
                                    $subscriptionWebNotification = SubscriptionWebNotification::where('session_id', $session->id)
                                        ->where('title', $mail_title)->first();
                                    if (isset($subscription_contract) && isset($subscription_contract->customer_data)) {
                                        $email = optional($session)->user_email;
                                        if (isset($subscriptionWebNotification) && $subscriptionWebNotification->active_status == 1) {
                                            $orderId = $subscription_contract->shopify_order_id;
                                            try {
                                                if (isset($contractId) && isset($email)) {
                                                    dispatch(new subscriptionMailJob($session, $email, $orderId, $contractId,
                                                        $subscriptionWebNotification, $mail_title))
                                                        ->onConnection('database')->onQueue('high');
                                                }
                                            } catch (\Exception $exception) {
                                            }

                                            try {
                                                if (isset($contractId) && isset($email)) {
                                                    //                                                trigger sendgrid mail
                                                    dispatch(new sendgridMailJob($session, $email, $orderId, $contractId,
                                                        $subscriptionWebNotification, $mail_title))
                                                        ->onConnection('database')->onQueue('high');
                                                }
                                            } catch (\Exception $ex) {

                                            }

                                            //            trigger sendpulse mail (app integration)
                                            try {
                                                if (isset($contractId) && isset($email)) {
                                                    dispatch(new sendpulseEmailJob($session, $email, $orderId, $contractId, $subscriptionWebNotification, $mail_title))
                                                        ->onConnection('database')->onQueue('high');
                                                    //            trigger brevo mail (app integration)
                                                    dispatch(new \App\Jobs\brevoEmailJob($session,$email, $orderId, $contractId, $subscriptionWebNotification, $mail_title))
                                                        ->onConnection('database')->onQueue('high');
                                                }
                                            } catch (\Exception $exception) {
                                            }
                                        }
                                    }
                                } catch (\Exception $exception) {

                                }

                                //           slack send message
                                $mail_title = 'Subscription rescheduled';
                                $slackNotification = SlackNotification::where('session_id', $session->id)
                                    ->where('title', $mail_title)->where('active_status', 1)->first();
                                if (isset($slackNotification)) {
                                    $orderId = $subscription_contract->shopify_order_id;
                                    dispatch(new slackNotificationJob($session, $orderId,
                                        $contractId, $slackNotification, $mail_title))
                                        ->onConnection('database')->onQueue('high');
                                }

                                //           zendesk ticket created
                                $mail_title = 'Subscription rescheduled';
                                $zendeskNotification = SlackNotification::where('session_id', $session->id)
                                    ->where('title', $mail_title)->first();
                                if(isset($zendeskNotification)){
                                    $orderId = $subscription_contract->shopify_order_id;
                                    dispatch(new \App\Jobs\zendeskTicketJob($session, $orderId, $contractId, $zendeskNotification, $mail_title))
                                        ->onConnection('database')->onQueue('high');
                                }

                                //          trigger shopify flow
                                $mail_title = 'Subscription rescheduled';
                                $shopifyFlowSetting = Setting::where('session_id', $session->id)->where('shopify_flow_status',1)->first();
                                if(isset($shopifyFlowSetting)){
                                    $contractId = $subscription_contract->shopify_order_id;
                                    dispatch(new \App\Jobs\shopifyFlowJob($session, $contractId, $mail_title))
                                        ->onConnection('database')->onQueue('high');
                                }
                            }


                            return response()->json([
                                'status' => 'success',
                                'message' => 'Next order schedule date updated successfully!'
                            ]);
                        } catch (\Exception $e) {
                            return response()->json([
                                'status' => 'error',
                                'message' => $e->getMessage()
                            ]);
                        }
                    } elseif (isset($responseRes->subscriptionContractSetNextBillingDate)
                        && isset($responseRes->subscriptionContractSetNextBillingDate->userErrors)
                        && !empty($responseRes->subscriptionContractSetNextBillingDate->userErrors)
                    ) {
                        return response()->json([
                            'status' => 'error',
                            'message' => $responseRes->subscriptionContractSetNextBillingDate->userErrors[0]->message
                        ]);
                    }
                }
            } else {
                return response()->json([
                    'status' => 'error',
                    'message' => "Date field required!"
                ]);
            }
        } else {
            return response()->json([
                'status' => 'error',
                'message' => "Subscription id required!"
            ]);
        }
    }

    public function subscriptionDelayCommon($session, $contractId, $date)
    {
        if (isset($contractId) && $contractId != "") {
            if (isset($date) && $date != "") {
                $query = <<<QUERY
      mutation subscriptionContractSetNextBillingDate(\$contractId: ID!, \$date: DateTime!) {
      subscriptionContractSetNextBillingDate(contractId: \$contractId, date: \$date) {
        contract {
          id
          nextBillingDate
          status
          updatedAt
        }
        userErrors {
          field
          message
        }
      }
    }
QUERY;
                $variables = [
                    "contractId" => "$contractId",
                    "date" => "$date",
                ];

                $response = $this->helper->getShopLatestApi_2025_1($session->shop)->graph($query, $variables);

                if (isset($response['body']) && isset($response['body']['errors']) && isset($response['body']['errors'][0])) {
                    return response()->json([
                        'status' => 'error',
                        'message' => $response['body']['errors'][0]['message']
                    ]);
                } else {
                    $responseRes = json_decode(json_encode($response['body']['data']), false);

                    if (isset($responseRes->subscriptionContractSetNextBillingDate)
                        && isset($responseRes->subscriptionContractSetNextBillingDate->contract)) {

                        $contractResponse = $this->getSubscriptionContract($session, $responseRes->subscriptionContractSetNextBillingDate->contract->id);

                        try {
                            $this->subscriptionContractUpdateInDB($session, $contractResponse);

                            return response()->json([
                                'status' => 'success',
                                'message' => 'Subscription delay added successfully!'
                            ]);
                        } catch (\Exception $e) {
                            return response()->json([
                                'status' => 'error',
                                'message' => $e->getMessage()
                            ]);
                        }
                    } elseif (isset($responseRes->subscriptionContractSetNextBillingDate)
                        && isset($responseRes->subscriptionContractSetNextBillingDate->userErrors)
                        && !empty($responseRes->subscriptionContractSetNextBillingDate->userErrors)
                    ) {
                        return response()->json([
                            'status' => 'error',
                            'message' => $responseRes->subscriptionContractSetNextBillingDate->userErrors[0]->message
                        ]);
                    }
                }
            } else {
                return response()->json([
                    'status' => 'error',
                    'message' => "Date field required!"
                ]);
            }
        } else {
            return response()->json([
                'status' => 'error',
                'message' => "Subscription id required!"
            ]);
        }
    }

    public function subscription_skip_order(Request $request)
    {


        $session = $this->helper->getShop($request);

        $contractId = $request->contractId;

        return $this->subscriptionOrderSkipCommon($session, $contractId);
    }

    public function subscriptionOrderSkipCommon($session, $contractId)
    {
        if (isset($contractId) && $contractId != "") {
            $subscription_contract = SubscriptionContract::where('session_id', $session->id)
                ->where('shopify_contract_id', $contractId)->first();

            if (isset($subscription_contract)) {
                $data = json_decode($subscription_contract->data);
                $billingPolicy = isset($data->billingPolicy) && !empty($data->billingPolicy) ? $data->billingPolicy : null;

                $currentBillingDate = Carbon::parse($subscription_contract->nextBillingDate); // Example start date
                $nextBillingDate = $this->calculateNextBillingDate($billingPolicy, $currentBillingDate);

                $nextBillingDate = $nextBillingDate->setTimezone('UTC')->toIso8601String();

                $subscriptionBillingCycle = $this->sync_subscription_billing_cycle($session, $contractId, $nextBillingDate);

                $index = null;
                if ($subscriptionBillingCycle['errors'] == false) {
                    $res3 = json_decode(json_encode($subscriptionBillingCycle['body']['data']));
                    if (isset($res3->subscriptionBillingCycle) && isset($res3->subscriptionBillingCycle->cycleIndex)) {
                        $index = $res3->subscriptionBillingCycle->cycleIndex;
                    }
                }

                if (isset($index) && isset($nextBillingDate)) {
                    $date = $nextBillingDate;
                    $query = <<<QUERY
      mutation subscriptionContractSetNextBillingDate(\$contractId: ID!, \$date: DateTime!) {
      subscriptionContractSetNextBillingDate(contractId: \$contractId, date: \$date) {
        contract {
          id
          nextBillingDate
          status
          updatedAt
        }
        userErrors {
          field
          message
        }
      }
    }
QUERY;
                    $variables = [
                        "contractId" => "$contractId",
                        "date" => "$date",
                        //                "date" => "2024-12-27T07:00:00-05:00",
                    ];

                    $response = $this->helper->getShopLatestApi_2025_1($session->shop)->graph($query, $variables);

                    if (isset($response['body']) && isset($response['body']['errors']) && isset($response['body']['errors'][0])) {
                        return response()->json([
                            'status' => 'error',
                            'message' => $response['body']['errors'][0]['message']
                        ]);
                    } else {
                        $responseRes = json_decode(json_encode($response['body']['data']), false);

                        if (isset($responseRes->subscriptionContractSetNextBillingDate)
                            && isset($responseRes->subscriptionContractSetNextBillingDate->contract)) {

                            $contractResponse = $this->getSubscriptionContract($session, $responseRes->subscriptionContractSetNextBillingDate->contract->id);

                            $dbContract = SubscriptionContract::where('shopify_contract_id',$contractId)->first();
                            if(isset($dbContract)){
                                $this->logController->logSubscriptionAction($session->id, $dbContract->shopify_customer_id,$contractId,
                                    null,'Skip Order',null,[]);
                            }

                            try {
                                $this->subscriptionContractUpdateInDB($session, $contractResponse);

                                try {
                                    //            trigger mail admin
                                    $mail_title = 'Order skipped';
                                    $subscriptionWebNotification = SubscriptionWebNotification::where('session_id', $session->id)
                                        ->where('title', $mail_title)->first();
                                    if (isset($subscription_contract) && isset($subscription_contract->customer_data)) {
                                        $email = optional($session)->user_email;
                                        if (isset($subscriptionWebNotification) && $subscriptionWebNotification->active_status == 1) {
                                            $orderId = $subscription_contract->shopify_order_id;
                                            try {
                                                if (isset($contractId) && isset($email)) {
                                                    dispatch(new subscriptionMailJob($session, $email,$orderId, $contractId,
                                                        $subscriptionWebNotification, $mail_title))
                                                        ->onConnection('database')->onQueue('high');
                                                }
                                            } catch (\Exception $exception) {
                                            }

                                            //                                                trigger sendgrid mail
                                            try {
                                                if (isset($contractId) && isset($email)) {
                                                    dispatch(new sendgridMailJob($session, $email, $orderId, $contractId,
                                                        $subscriptionWebNotification, $mail_title))
                                                        ->onConnection('database')->onQueue('high');
                                                }
                                            } catch (\Exception $exception) {
                                            }

                                            //            trigger sendpulse mail (app integration)
                                            try {
                                                if (isset($contractId) && isset($email)) {
                                                    dispatch(new sendpulseEmailJob($session, $email, $orderId, $contractId, $subscriptionWebNotification, $mail_title))
                                                        ->onConnection('database')->onQueue('high');
                                                    //            trigger brevo mail (app integration)
                                                    dispatch(new \App\Jobs\brevoEmailJob($session,$email, $orderId, $contractId, $subscriptionWebNotification, $mail_title))
                                                        ->onConnection('database')->onQueue('high');
                                                }
                                            } catch (\Exception $exception) {
                                            }
                                        }
                                    }
                                } catch (\Exception $exception) {

                                }

                                //           slack send message
                                $mail_title = 'Order skipped';
                                $slackNotification = SlackNotification::where('session_id', $session->id)
                                    ->where('title', $mail_title)->where('active_status', 1)->first();
                                if (isset($slackNotification)) {
                                    $orderId = $subscription_contract->shopify_order_id;
                                    dispatch(new slackNotificationJob($session, $orderId,
                                        $contractId, $slackNotification, $mail_title))
                                        ->onConnection('database')->onQueue('high');
                                }

                                //           zendesk ticket created
                                $mail_title = 'Order skipped';
                                $zendeskNotification = SlackNotification::where('session_id', $session->id)
                                    ->where('title', $mail_title)->first();
                                if(isset($zendeskNotification)){
                                    $orderId = $subscription_contract->shopify_order_id;
                                    dispatch(new \App\Jobs\zendeskTicketJob($session, $orderId, $contractId, $zendeskNotification, $mail_title))
                                        ->onConnection('database')->onQueue('high');
                                }

                                //          trigger shopify flow
                                $mail_title = 'Order skipped';
                                $shopifyFlowSetting = Setting::where('session_id', $session->id)->where('shopify_flow_status',1)->first();
                                if(isset($shopifyFlowSetting)){
                                    dispatch(new \App\Jobs\shopifyFlowJob($session, $contractId, $mail_title))
                                        ->onConnection('database')->onQueue('high');
                                }

                                return response()->json([
                                    'status' => 'success',
                                    'message' => 'Order skipped successfully!'
                                ]);
                            } catch (\Exception $e) {
                                return response()->json([
                                    'status' => 'error',
                                    'message' => $e->getMessage()
                                ]);
                            }
                        } elseif (isset($responseRes->subscriptionContractSetNextBillingDate)
                            && isset($responseRes->subscriptionContractSetNextBillingDate->userErrors)
                            && !empty($responseRes->subscriptionContractSetNextBillingDate->userErrors)
                        ) {
                            return response()->json([
                                'status' => 'error',
                                'message' => $responseRes->subscriptionContractSetNextBillingDate->userErrors[0]->message
                            ]);
                        }
                    }
                } else {
                    return response()->json([
                        'status' => 'success',
                        'message' => 'Order skipped failed!'
                    ]);
                }

            } else {
                return response()->json([
                    'status' => 'error',
                    'message' => "This id subscription not found!"
                ]);
            }

        } else {
            return response()->json([
                'status' => 'error',
                'message' => "Subscription id required!"
            ]);
        }
    }

    public function subscription_cancel(Request $request)
    {
        $session = $this->helper->getShop($request);
        $contractId = $request->contractId;
        $cancel_reason = $request->cancel_reason;

        return $this->subscriptionCancelCommon($contractId, $session, $cancel_reason);

    }

    public function subscriptionCancelCommon($contractId, $session, $cancel_reason = null)
    {
        if (isset($contractId) && $contractId != "") {

            $query = <<<QUERY
 mutation subscriptionContractCancel(\$subscriptionContractId: ID!) {
  subscriptionContractCancel(subscriptionContractId: \$subscriptionContractId) {
    contract {
      id
      nextBillingDate
      status
      updatedAt
    }
    userErrors {
      field
      message
    }
  }
}
QUERY;
            $variables = [
                "subscriptionContractId" => "$contractId",
            ];

            $response = $this->helper->getShopLatestApi_2025_1($session->shop)->graph($query, $variables);

            if (isset($response['body']) && isset($response['body']['errors']) && isset($response['body']['errors'][0])) {
                return response()->json([
                    'status' => 'error',
                    'message' => $response['body']['errors'][0]['message']
                ]);
            } else {
                $responseRes = json_decode(json_encode($response['body']['data']), false);

                if (isset($responseRes->subscriptionContractCancel) && isset($responseRes->subscriptionContractCancel->contract)) {
                    $contractResponse = $this->getSubscriptionContract($session, $responseRes->subscriptionContractCancel->contract->id);

                    try {
                        $this->subscriptionContractUpdateInDB($session, $contractResponse);

                        $subscription_contract = SubscriptionContract::where('session_id', $session->id)
                            ->where('shopify_contract_id', $contractId)->first();
                        if (isset($subscription_contract)) {
                            $subscription_contract->cancel_reason = isset($cancel_reason) && !empty($cancel_reason) ? $cancel_reason : null;
                            $subscription_contract->save();
                        }

                        $dbContract = SubscriptionContract::where('shopify_contract_id',$contractId)->first();
                        if(isset($dbContract)){
                            $this->logController->logSubscriptionAction($session->id, $dbContract->shopify_customer_id,$contractId,
                                null,'Cancel Subscription',null,[]);
                        }

                        return response()->json([
                            'status' => 'success',
                            'message' => 'Your scheduled order is cancelled!'
                        ]);
                    } catch (\Exception $e) {
                        return response()->json([
                            'status' => 'error',
                            'message' => $e->getMessage()
                        ]);
                    }
                } elseif (isset($responseRes->subscriptionContractCancel)
                    && isset($responseRes->subscriptionContractCancel->userErrors)
                    && !empty($responseRes->subscriptionContractCancel->userErrors)
                ) {
                    return response()->json([
                        'status' => 'error',
                        'message' => $responseRes->subscriptionContractCancel->userErrors[0]->message
                    ]);
                }
            }
        } else {
            return response()->json([
                'status' => 'error',
                'message' => "Subscription id required!"
            ]);
        }
    }

    public function subscription_activate(Request $request)
    {

        $session = $this->helper->getShop($request);
        $contractId = $request->contractId;

        return $this->subscriptionActiveCommon($contractId, $session);
    }

    public function subscriptionActiveCommon($contractId, $session)
    {
        if (isset($contractId) && $contractId != "") {
            $subscriptionContractUpdateQuery = <<<QUERY
  mutation subscriptionContractUpdate(\$contractId: ID!) {
  subscriptionContractUpdate(contractId: \$contractId) {
    draft {
      id
      status
    }
    userErrors {
      field
      message
    }
  }
}
QUERY;
            $subscriptionContractUpdateVariables = [
                "contractId" => "$contractId",
            ];
            $subscriptionContractUpdateResponse = $this->helper->getShopLatestApi_2025_1($session->shop)->graph($subscriptionContractUpdateQuery, $subscriptionContractUpdateVariables);

            $subContractUpdateRes = json_decode(json_encode($subscriptionContractUpdateResponse['body']['data']), false);
            $draftId = null;
            if (isset($subContractUpdateRes->subscriptionContractUpdate) && isset($subContractUpdateRes->subscriptionContractUpdate->draft)) {
                $draftId = $subContractUpdateRes->subscriptionContractUpdate->draft->id;
            }

            if (isset($draftId)) {
                $subscriptionDraftUpdateQuery =
                    <<<QUERY
mutation subscriptionDraftUpdate(\$draftId: ID!, \$input: SubscriptionDraftInput!) {
  subscriptionDraftUpdate(draftId: \$draftId, input: \$input) {
    draft {
      id
      status
    }
    userErrors {
      field
      message
    }
  }
}
QUERY;
                $subscriptionDraftUpdateVariable = [
                    "draftId" => "$draftId",
                    "input" => [
                        "status" => 'ACTIVE'
                    ]
                ];

                $response = $this->helper->getShopLatestApi_2025_1($session->shop)->graph($subscriptionDraftUpdateQuery, $subscriptionDraftUpdateVariable);
                $response = json_decode(json_encode($response['body']['data']), false);
                if (isset($response->subscriptionDraftUpdate) && isset($response->subscriptionDraftUpdate->draft)) {
                    $draftId = $response->subscriptionDraftUpdate->draft->id;
                    if (isset($draftId)) {
                        $subscriptionDraftCommitQuery = <<<QUERY
mutation subscriptionDraftCommit(\$draftId: ID!) {
  subscriptionDraftCommit(draftId: \$draftId) {
    contract {
      id
    }
    userErrors {
      field
      message
    }
  }
}
QUERY;
                        $subscriptionDraftCommitVariable = [
                            "draftId" => $draftId
                        ];

                        $response = $this->helper->getShopLatestApi_2025_1($session->shop)->graph($subscriptionDraftCommitQuery, $subscriptionDraftCommitVariable);
                        $response = json_decode(json_encode($response['body']['data']), false);

                        if (isset($response->subscriptionDraftCommit) && isset($response->subscriptionDraftCommit->contract)) {
                            $contractResponse = $this->getSubscriptionContract($session, $response->subscriptionDraftCommit->contract->id);
                            try {
                                $this->subscriptionContractUpdateInDB($session, $contractResponse);

                                $dbContract = SubscriptionContract::where('shopify_contract_id',$contractId)->first();
                                if(isset($dbContract)){
                                    $this->logController->logSubscriptionAction($session->id, $dbContract->shopify_customer_id,$contractId,
                                        null,'Active Subscription',null,[]);
                                }

                                return response()->json([
                                    'status' => 'success',
                                    'message' => 'Subscription activate successfully!'
                                ]);
                            } catch (\Exception $e) {
                                return response()->json([
                                    'status' => 'error',
                                    'message' => $e->getMessage()
                                ]);
                            }
                        }
                    }
                }

                return response()->json([
                    'status' => 'error',
                    'message' => "Subscription failed to activate!"
                ]);
            }

        } else {
            return response()->json([
                'status' => 'error',
                'message' => "Subscription id required!"
            ]);
        }
    }

    public function subscription_paused(Request $request)
    {

        $session = $this->helper->getShop($request);
        $contractId = $request->contractId;

        return $this->subscriptionPauseCommon($contractId, $session);
    }

    public function subscriptionPauseCommon($contractId, $session)
    {
        if (isset($contractId) && $contractId != "") {
            $subscriptionContractUpdateQuery = <<<QUERY
  mutation subscriptionContractUpdate(\$contractId: ID!) {
  subscriptionContractUpdate(contractId: \$contractId) {
    draft {
      id
      status
    }
    userErrors {
      field
      message
    }
  }
}
QUERY;
            $subscriptionContractUpdateVariables = [
                "contractId" => "$contractId",
            ];
            $subscriptionContractUpdateResponse = $this->helper->getShopLatestApi_2025_1($session->shop)->graph($subscriptionContractUpdateQuery, $subscriptionContractUpdateVariables);

            $subContractUpdateRes = json_decode(json_encode($subscriptionContractUpdateResponse['body']['data']), false);
            $draftId = null;
            if (isset($subContractUpdateRes->subscriptionContractUpdate) && isset($subContractUpdateRes->subscriptionContractUpdate->draft)) {
                $draftId = $subContractUpdateRes->subscriptionContractUpdate->draft->id;
            }

            if (isset($draftId)) {
                $subscriptionDraftUpdateQuery =
                    <<<QUERY
mutation subscriptionDraftUpdate(\$draftId: ID!, \$input: SubscriptionDraftInput!) {
  subscriptionDraftUpdate(draftId: \$draftId, input: \$input) {
    draft {
      id
      status
    }
    userErrors {
      field
      message
    }
  }
}
QUERY;
                $subscriptionDraftUpdateVariable = [
                    "draftId" => "$draftId",
                    "input" => [
                        "status" => 'PAUSED'
                    ]
                ];

                $response = $this->helper->getShopLatestApi_2025_1($session->shop)->graph($subscriptionDraftUpdateQuery, $subscriptionDraftUpdateVariable);
                $response = json_decode(json_encode($response['body']['data']), false);
                if (isset($response->subscriptionDraftUpdate) && isset($response->subscriptionDraftUpdate->draft)) {
                    $draftId = $response->subscriptionDraftUpdate->draft->id;
                    if (isset($draftId)) {
                        $subscriptionDraftCommitQuery = <<<QUERY
mutation subscriptionDraftCommit(\$draftId: ID!) {
  subscriptionDraftCommit(draftId: \$draftId) {
    contract {
      id
    }
    userErrors {
      field
      message
    }
  }
}
QUERY;
                        $subscriptionDraftCommitVariable = [
                            "draftId" => $draftId
                        ];

                        $response = $this->helper->getShopLatestApi_2025_1($session->shop)->graph($subscriptionDraftCommitQuery, $subscriptionDraftCommitVariable);
                        $response = json_decode(json_encode($response['body']['data']), false);

                        if (isset($response->subscriptionDraftCommit) && isset($response->subscriptionDraftCommit->contract)) {
                            $contractResponse = $this->getSubscriptionContract($session, $response->subscriptionDraftCommit->contract->id);
                            try {
                                $this->subscriptionContractUpdateInDB($session, $contractResponse);

                                $dbContract = SubscriptionContract::where('shopify_contract_id',$contractId)->first();
                                if(isset($dbContract)){
                                    $this->logController->logSubscriptionAction($session->id, $dbContract->shopify_customer_id,$contractId,
                                        null,'Paused Subscription',null,[]);
                                }

                                return response()->json([
                                    'status' => 'success',
                                    'message' => 'Subscription paused successfully!'
                                ]);
                            } catch (\Exception $e) {
                                return response()->json([
                                    'status' => 'error',
                                    'message' => $e->getMessage()
                                ]);
                            }
                        }
                    }
                }

                return response()->json([
                    'status' => 'error',
                    'message' => "Subscription not failed to paused!"
                ]);
            }

        } else {
            return response()->json([
                'status' => 'error',
                'message' => "Subscription id required!"
            ]);
        }
    }

    public function getSubscriptionContract($session, $subscriptionContractId)
    {
        $query =
            <<<QUERY
query findContract(\$subscriptionContractId: ID!) {
  subscriptionContract(id: \$subscriptionContractId) {
    customAttributes {
      key
      value
    }
    orders(reverse: true,first: 20) {
      nodes {
        email
        id
        name
        customer {
          id
          displayName
        }
        shippingAddress {
          id
        }
        displayFinancialStatus
        totalPrice
        totalReceived
        totalRefunded
        totalShippingPrice
        totalTax
        cartDiscountAmount
        subtotalPrice
        currencyCode
        subtotalLineItemsQuantity
        createdAt
      }
    }
    originOrder {
      email
      id
      name
    }
    lines(first: 20) {
      nodes {
        id
        productId
        quantity
        requiresShipping
        sellingPlanId
        sellingPlanName
        sku
        taxable
        title
        variantId
        variantTitle
        currentPrice {
          amount
          currencyCode
        }
        customAttributes {
          key
          value
        }
        pricingPolicy {
          basePrice {
            amount
            currencyCode
          }
          cycleDiscounts {
            adjustmentType
            adjustmentValue {
              ... on MoneyV2 {
                __typename
                amount
                currencyCode
              }
              ... on SellingPlanPricingPolicyPercentageValue {
                __typename
                percentage
              }
            }
            afterCycle
            computedPrice {
              amount
              currencyCode
            }
          }
        }
        variantImage {
          id
          src
        }
        lineDiscountedPrice {
          amount
          currencyCode
        }
        discountAllocations {
          amount {
            amount
            currencyCode
          }
          discount {
            ... on SubscriptionAppliedCodeDiscount {
              id
              redeemCode
              rejectionReason
            }
            ... on SubscriptionManualDiscount {
              id
              recurringCycleLimit
              rejectionReason
              targetType
              title
              type
              usageCount
              value {
                ... on SubscriptionDiscountFixedAmountValue {
                  __typename
                  appliesOnEachItem
                  amount {
                    amount
                    currencyCode
                  }
                }
                ... on SubscriptionDiscountPercentageValue {
                  __typename
                  percentage
                }
              }
            }
          }
        }
      }
    }
    appAdminUrl
    customerPaymentMethod(showRevoked: true) {
      id
      instrument {
        ... on CustomerCreditCard {
          firstDigits
          source
          brand
          expiresSoon
          expiryMonth
          expiryYear
          isRevocable
          lastDigits
          maskedNumber
          name
          virtualLastDigits
        }
        ... on CustomerPaypalBillingAgreement {
          paypalAccountEmail
          inactive
          isRevocable
        }
        ... on CustomerShopPayAgreement {
          __typename
          expiresSoon
          expiryMonth
          expiryYear
          inactive
          isRevocable
          lastDigits
          maskedNumber
          name
        }
      }
      revokedAt
      revokedReason
    }
    billingAttempts(first: 10,reverse: true) {
      nodes {
        errorMessage
        errorCode
        ready
        completedAt
        createdAt
        nextActionUrl
        order {
          id
          name
        }
        originTime
        subscriptionContract {
          id
        }
      }
    }
    billingPolicy {
      interval
      intervalCount
      maxCycles
      minCycles
      anchors {
        day
        cutoffDay
        month
        type
      }
    }
    customer {
      email
      displayName
      firstName
      id
      lastName
      note
      numberOfOrders
      paymentMethods(first: 10) {
        nodes {
          revokedReason
          revokedAt
          instrument {
            ... on CustomerCreditCard {
              firstDigits
              source
              brand
              expiresSoon
              expiryMonth
              expiryYear
              isRevocable
              lastDigits
              maskedNumber
              name
              virtualLastDigits
            }
            ... on CustomerPaypalBillingAgreement {
              paypalAccountEmail
              inactive
              isRevocable
              billingAddress {
                address1
                city
                country
                countryCode
                name
                province
                provinceCode
                zip
              }
            }
            ... on CustomerShopPayAgreement {
              __typename
              expiresSoon
              expiryMonth
              expiryYear
              inactive
              isRevocable
              lastDigits
              maskedNumber
              name
              billingAddress {
                address1
                city
                country
                countryCode
                firstName
                lastName
                province
                provinceCode
                zip
              }
            }
          }
          id
        }
      }
      phone
      productSubscriberStatus
      state
      tags
      updatedAt
      validEmailAddress
      verifiedEmail
    }
    currencyCode
    customerPaymentMethod(showRevoked: true) {
      id
      instrument {
        ... on CustomerCreditCard {
          firstDigits
          source
          brand
          expiresSoon
          expiryMonth
          expiryYear
          isRevocable
          lastDigits
          maskedNumber
          name
          virtualLastDigits
        }
        ... on CustomerPaypalBillingAgreement {
          paypalAccountEmail
          inactive
          isRevocable
        }
        ... on CustomerShopPayAgreement {
          __typename
          expiresSoon
          expiryMonth
          expiryYear
          inactive
          isRevocable
          lastDigits
          maskedNumber
          name
        }
      }
      revokedAt
      revokedReason
    }
    deliveryMethod {
      ... on SubscriptionDeliveryMethodLocalDelivery {
        __typename
        address {
          address1
          address2
          city
          company
          country
          countryCode
          firstName
          lastName
          name
          phone
          province
          provinceCode
          zip
        }
      }
      ... on SubscriptionDeliveryMethodPickup {
        __typename
        pickupOption {
          code
          description
          presentmentTitle
          title
        }
      }
      ... on SubscriptionDeliveryMethodShipping {
        __typename
        address {
          address1
          address2
          city
          company
          country
          countryCode
          firstName
          lastName
          name
          phone
          province
          provinceCode
          zip
        }
        shippingOption {
          code
          presentmentTitle
          description
          title
          carrierService {
            name
            id
            formattedName
          }
        }
      }
    }
    deliveryPolicy {
      interval
      intervalCount
      anchors {
        cutoffDay
        day
        month
        type
      }
    }
    deliveryPrice {
      amount
      currencyCode
    }
    discounts(first: 10) {
      nodes {
        id
        recurringCycleLimit
        rejectionReason
        targetType
        title
        type
        usageCount
        value {
          ... on SubscriptionDiscountFixedAmountValue {
            __typename
            amount {
              amount
              currencyCode
            }
            appliesOnEachItem
          }
          ... on SubscriptionDiscountPercentageValue {
            __typename
            percentage
          }
        }
      }
    }
    id
    lastPaymentStatus
    linesCount {
      count
      precision
    }
    nextBillingDate
    note
    status
    updatedAt
    createdAt
  }
}
QUERY;

        $variables = [
            "subscriptionContractId" => $subscriptionContractId,
        ];

        $response = $this->helper->getShopLatestApi($session->shop)->graph($query, $variables);

        return isset($response['body']) && isset($response['body']['data']) ? $response['body']['data'] : null;

    }

    public function subscription_check_upcoming_order(Request $request = null, $requestType = null, $session = null)
    {
        $currentBillingDate = null;
        if (isset($requestType) && $requestType == 'cron job') {
            $subscription_contracts = SubscriptionContract::where('session_id', $session->id)
                ->where('contractStatus', 'ACTIVE')
                ->whereDate('nextBillingDate', '<=', Carbon::today())
                ->get();
        } else {
            $session = $this->helper->getShop($request);
            $currentBillingDate = '2025-12-02';

            $subscription_contracts = SubscriptionContract::where('session_id', $session->id)->where('contractStatus', 'ACTIVE')
                ->whereDate('nextBillingDate', $currentBillingDate)->get();
        }

        if ($subscription_contracts->count()) {
            foreach ($subscription_contracts as $subscription_contract) {

                $this->subscriptionBillingDiscountAfterCycle($subscription_contract, $session);

                if (isset($requestType) && $requestType == 'cron job') {
                    $currentBillingDate = $subscription_contract->nextBillingDate;
                }

                $currentBillingDate = Carbon::parse($currentBillingDate); // Example start date
//                check subscription order cycle limit validations
                $this->checkOrderCycles($subscription_contract, $session);

                $contractId = $subscription_contract->shopify_contract_id;
                $date = $currentBillingDate->setTimezone('UTC')->toIso8601String();

                /*Check subscriptions order according to subscription inventory settings start*/
                $subscriptionInventory = $this->subscriptionAccordingToInventorySettingCommon($session,$contractId);
                /*Check subscriptions order according to subscription inventory settings end*/

                if (isset($subscriptionInventory['anyOutOfStock']) && $subscriptionInventory['anyOutOfStock'] == true) {
                    if ($subscriptionInventory['atLeastOneItemOutOfStockAction'] == 'Complete subscription') {
                        $response =  $this->subscriptionOrderProcessCommon($session, $contractId, $date);
                    } else {
                        $response = $this->subscriptionOrderSkipCommon($session, $contractId);
                    }
                } elseif (isset($allOutOfStock) && $allOutOfStock == true) {
                    if ($subscriptionInventory['allOutOfStockAction'] == 'Complete subscription') {
                        $response = $this->subscriptionOrderProcessCommon($session, $contractId, $date);
                    } else {
                        $response = $this->subscriptionOrderSkipCommon($session, $contractId);
                    }
                } else {
                    $response = $this->subscriptionOrderProcessCommon($session, $contractId, $date);
                }

            }
        }

    }

    public function subscriptionAccordingToInventorySettingCommon($session,$contractId){
        $subscription_contract = SubscriptionContract::where('shopify_contract_id',$contractId)->first();
        $selectedLocationId = null;
        $selectedLocationType = 'All locations';
        $atLeastOneItemOutOfStockAction = null;
        $allOutOfStockAction = null;

        if(isset($subscription_contract)){
            $inventorySetting = SubscriptionInventorySetting::where('session_id', $session->id)->first();
            $inventorySettingData = isset($inventorySetting) && isset($inventorySetting->data) ? json_decode($inventorySetting->data) : null;

            if (isset($inventorySettingData)) {
                $atLeastOneItemOutOfStockAction = isset($inventorySettingData->when_atleast_one_item_is_available)
                    ? $inventorySettingData->when_atleast_one_item_is_available : null;
                $allOutOfStockAction = isset($inventorySettingData->when_no_item_is_available)
                    ? $inventorySettingData->when_no_item_is_available : null;

                if (isset($inventorySettingData->inventory_tracking_location)
                    && $inventorySettingData->inventory_tracking_location == 'Specific locations') { // or All locations
                    $selectedLocationType = $inventorySettingData->inventory_tracking_location;
                    if (isset($inventorySettingData->specific_locations)
                        && !empty($inventorySettingData->specific_locations)) {
                        foreach ($inventorySettingData->specific_locations as $specific_location) {
                            if ($specific_location->checked == 1) {
                                $selectedLocationId = $specific_location->shopify_location_id;
                                break;
                            }
                        }
                    }
                }
            }

            $subLines = $subscription_contract->subscription_lines;
            $inventoryStockStatusArray = [];

            if (!empty($subLines)) {
                foreach ($subLines as $subLine) {
                    $subLineData = json_decode($subLine->data);
                    if (isset($subLineData->variantId)) {
                        $variantId = intval(explode('gid://shopify/ProductVariant/', $subLineData->variantId)[1]);
                        if (isset($variantId) && $variantId != 0) {
                            $variantStockDetail = $this->productVariantStockDetail($session, $variantId, isset($selectedLocationId) ? $selectedLocationId : 123123);
                            if (isset($variantStockDetail)) {
                                if ($selectedLocationType == 'Specific locations') {
                                    if ($variantStockDetail->inventoryPolicy == 'DENY' && isset($variantStockDetail->inventoryItem) && $variantStockDetail->inventoryItem->tracked == true) {
                                        if (isset($variantStockDetail->inventoryItem->inventoryLevel) && isset($variantStockDetail->inventoryItem->inventoryLevel->quantities)) {
                                            $quantities = $variantStockDetail->inventoryItem->inventoryLevel->quantities;
                                            if (isset($quantities) && !empty($quantities) && isset($quantities[0]->quantity) && $quantities[0]->quantity >= 1) {
                                                $inventoryStock = true;
                                                array_push($inventoryStockStatusArray, $inventoryStock);
                                            } else {
                                                $inventoryStock = false;
                                                array_push($inventoryStockStatusArray, $inventoryStock);
                                            }
                                        } else {
                                            $inventoryStock = false;
                                            array_push($inventoryStockStatusArray, $inventoryStock);
                                        }
                                    } else {
                                        $inventoryStock = true;
                                        array_push($inventoryStockStatusArray, $inventoryStock);
                                    }
                                } elseif ($selectedLocationType == 'All locations') {
                                    if ($variantStockDetail->inventoryPolicy == 'DENY' && isset($variantStockDetail->inventoryItem) && $variantStockDetail->inventoryItem->tracked == true) {
                                        $inventoryStock = isset($variantStockDetail->inventoryQuantity) && $variantStockDetail->inventoryQuantity >= 1 ? true : false;
                                        array_push($inventoryStockStatusArray, $inventoryStock);
                                    } else {
                                        $inventoryStock = true;
                                        array_push($inventoryStockStatusArray, $inventoryStock);
                                    }
                                }
                            }
                        }
                    }
                }
            }

            $allOutOfStock = false;
            $anyOutOfStock = false;
            if (!empty($inventoryStockStatusArray)) {
// Check if all values are false
                $allOutOfStock = array_reduce($inventoryStockStatusArray, fn($carry, $item) => $carry && $item === false, true);

// Check if any value is false
                $anyOutOfStock = in_array(false, $inventoryStockStatusArray, true);
            }

            return [
                'allOutOfStock' => $allOutOfStock,
                'anyOutOfStock' => $anyOutOfStock,
                'atLeastOneItemOutOfStockAction' => $atLeastOneItemOutOfStockAction,
                'allOutOfStockAction' => $allOutOfStockAction,
            ];

        }

    }


    public function subscriptionBillingDiscountAfterCycle($subscription_contract, $session)
    {
        try {

            $data = json_decode($subscription_contract->data,false);

            $lines = isset($data->lines) && isset($data->lines->nodes) && !empty($data->lines->nodes) ? $data->lines->nodes : null;
            $ordersCount = isset($data->orders->nodes) && is_array($data->orders->nodes) ? count($data->orders->nodes) : 0;

            if (isset($lines) && !empty($lines)) {
                foreach ($lines as $line) {
                    $match = null;
                    $computedAmount = null;

                    $currentPrice = $line->currentPrice->amount ?? null;

                    if (isset($line->pricingPolicy) && !empty($line->pricingPolicy->cycleDiscounts)) {
                        $cycleDiscounts = $line->pricingPolicy->cycleDiscounts;

                        // Initialize variables to store the best match
                        $bestMatch = null;
                        $bestMatchAmount = null;

                        foreach ($cycleDiscounts as $item) {
                            // Check if 'afterCycle' exists
                            if (isset($item->afterCycle) && $ordersCount >= $item->afterCycle) {
                                // Check if 'computedPrice' exists and 'amount' is present
                                if (isset($item->computedPrice->amount)) {
                                    $computedPrice = $item->computedPrice->amount;

                                    // Update the best match if this is the highest applicable 'afterCycle'
                                    if ($bestMatch === null || $item->afterCycle > $bestMatch) {
                                        $bestMatch = $item->afterCycle;
                                        $bestMatchAmount = $computedPrice;
                                    }
                                }
                            }
                        }

                        // If a best match is found, perform the comparison
                        if ($bestMatch !== null) {
                            $computedAmount = $bestMatchAmount;

                            if ($computedAmount == $currentPrice) {
                                $match = true;
                            } else {
                                $match = false;
                            }
                        }
                    }

                    if (isset($match) && $match === false && isset($computedAmount) && $computedAmount != "") {
                        $contractId = $subscription_contract->shopify_contract_id;
                        $lineId = $line->id;
                        $quantity = $line->quantity;
                        $currentPrice = $computedAmount;
                        $variantId = $line->variantId;

                        $this->subscriptionEditProductCommon($contractId, $lineId, $quantity, $currentPrice, $variantId, $session);
                    }
                }
            }

        }catch (\Exception $exception){
            $logs = new ErrorMessage();
            $logs->message = 'error2:  ' . $exception->getMessage();
            $logs->save();

        }

    }

    public function checkOrderCycles($subscription_contract, $session)
    {
        try {
            $data = json_decode($subscription_contract->data);
            $ordersCount = isset($data->orders->nodes) && is_array($data->orders->nodes) ? count($data->orders->nodes) : 0;

            if (isset($data->billingPolicy) && !empty($data->billingPolicy)) {
                $billingPolicy = json_decode(json_encode($data->billingPolicy), true);
                $maxCycle = $billingPolicy['maxCycles'] ?? null;
                $minCycle = $billingPolicy['minCycles'] ?? null;

                $cancelSubscription = false;

                // Check maxCycle: Cancel if maxCycles is defined and the count is reached
                if ($maxCycle !== null && $ordersCount >= $maxCycle) {
                    $cancelSubscription = true;
                }

                // Check minCycle: Prevent cancellation by the customer if minCycles are not reached
                if ($minCycle !== null && $ordersCount < $minCycle) {
                    return; // Exit without cancellation as minCycle is not reached
                }

                // Cancel the subscription if needed
                if ($cancelSubscription) {
                    $this->subscriptionCancelCommon($subscription_contract->shopify_contract_id, $session);
                }

            }
        }catch (\Exception $exception){
            $logs = new ErrorMessage();
            $logs->message = 'error1:  ' . $exception->getMessage();
            $logs->save();

        }

    }

    public function calculateNextBillingDate($billingPolicy, Carbon $startDate)
    {
        try {
            $billingPolicy = json_decode(json_encode($billingPolicy), true);
            // Extract the interval and interval count
            $interval = strtolower($billingPolicy['interval']); // 'week', 'month', 'day', or 'year'
            $intervalCount = $billingPolicy['intervalCount'];

            // Calculate base billing date
            $nextBillingDate = $startDate->copy()->add($intervalCount, $interval);

            // Check for anchors
            if (!empty($billingPolicy['anchors'])) {
                foreach ($billingPolicy['anchors'] as $anchor) {
                    $anchorType = strtolower($anchor['type']); // 'weekday', 'monthday', or 'yearday'
                    $anchorDay = $anchor['day'] ?? null;
                    $anchorMonth = $anchor['month'] ?? null;

                    if ($anchorType === 'weekday' && $anchorDay !== null) {
                        // Adjust to the anchor day of the week (e.g., Thursday = 4)
                        $nextBillingDate->subDays($nextBillingDate->dayOfWeek - $anchorDay);
                    }

                    if ($anchorType === 'monthday' && $anchorDay !== null) {
                        // Adjust to the anchor day of the month
                        $nextBillingDate->day($anchorDay);

                        // Handle cases where day adjustment exceeds the month's last day
                        if ($nextBillingDate->day !== $anchorDay) {
                            $nextBillingDate->subMonthNoOverflow()->endOfMonth();
                        }
                    }

                    if ($anchorType === 'yearday' && $anchorDay !== null && $anchorMonth !== null) {
                        // Adjust to the specific day and month of the year
                        $nextBillingDate->month($anchorMonth)->day($anchorDay);

                        // Handle cases where day adjustment exceeds the month's last day
                        if ($nextBillingDate->month !== $anchorMonth || $nextBillingDate->day !== $anchorDay) {
                            // Move to the previous year and adjust to the last valid date
                            $nextBillingDate->subYear()->month($anchorMonth)->endOfMonth();
                        }
                    }
                }
            }

            return $nextBillingDate;
        }catch (\Exception $exception){
            $logs = new ErrorMessage();
            $logs->message = 'error3:  ' . $exception->getMessage();
            $logs->save();
            return null;
        }

    }

    public function subscriptionBillingAttemptLogs($session, $data)
    {
        try {
            $subscriptionBillingAttempt = SubscriptionBillingAttempt::where('session_id', $session->id)
                ->where('idempotency_key', $data->idempotency_key)->where('shopify_billing_attempt_id', $data->id)->first();
            if ($subscriptionBillingAttempt == null) {
                $subscriptionBillingAttempt = new subscriptionBillingAttempt();
            }
            $subscriptionBillingAttempt->session_id = $session->id;
            $subscriptionBillingAttempt->shopify_billing_attempt_id = isset($data->id) ? $data->id : null;
            $subscriptionBillingAttempt->shopify_contract_id = isset($data->admin_graphql_api_subscription_contract_id) ? $data->admin_graphql_api_subscription_contract_id : null;
            $subscriptionBillingAttempt->shopify_order_id = isset($data->order_id) ? $data->order_id : null;
            $subscriptionBillingAttempt->idempotency_key = $data->idempotency_key;
            $subscriptionBillingAttempt->error_message = isset($data->error_message) ? $data->error_message : null;
            $subscriptionBillingAttempt->error_code = isset($data->error_code) ? $data->error_code : null;
            $subscriptionBillingAttempt->ready = isset($data->ready) && $data->ready == true ? 1 : 0;
            $subscriptionBillingAttempt->data = json_encode($data);
            $subscriptionBillingAttempt->save();
        } catch (\Exception $exception) {
            $error_log = new ErrorMessage();
            $error_log->message = 'subscriptionBillingAttempt error:' . json_encode($exception->getMessage());
            $error_log->save();
        }

    }

    public function productVariantStockDetail($session, $variantId, $locationId = 1235681723)
    {
        $query = <<<QUERY
query MyQuery {
  productVariant(id: "gid://shopify/ProductVariant/$variantId") {
    id
    inventoryQuantity
    inventoryPolicy
    inventoryItem {
      tracked
      inventoryLevel(locationId: "gid://shopify/Location/$locationId") {    
        quantities(names: "available") {
          quantity
        }
      }
    }
  }
}
QUERY;

        $res = $this->helper->getShopLatestApi($session->shop)->graph($query);
        if ($res['errors'] == false && isset($res['body']) && isset($res['body']['data'])) {
            $res = json_decode(json_encode($res['body']['data']), false);
            if (isset($res->productVariant)) {
                return $res->productVariant;
            }
        }
        return null;
    }

    public function test_getDiscountCodeDetail(Request $request){
        $this->getDiscountCodeDetailCommon(null,$request->discountCodeId);
    }

    public function test_createDiscountCodeDetail(Request $request){

        $session = $this->helper->getShop($request);

        $discountValue = $request->discountValue;

        $this->createDiscountForCancellationFlowCommon($session,$discountValue);

    }

    public function createDiscountForCancellationFlowCommon($session = null,$customerId = null,$discountValue = null){
        $bundle_con = new SubscriptionBundleController();

        $discountValue = $discountValue;
        $customerId = $customerId;
        $title = "Cancellation Flow Discount";

        $combinesWith = [
            "orderDiscounts" => true,
            "shippingDiscounts" => true,
            "productDiscounts" => true,
        ];

        $appliesOnSubscription = true;
        $appliesOnOneTimePurchase = false;

        $value = [
            "percentage" => floatval($discountValue) / 100,
        ];

        $variables = [
            "basicCodeDiscount" => [
                "title" => $title,
                "code" => null,
                "customerGets" => [
                    "appliesOnSubscription" => $appliesOnSubscription,
                    "appliesOnOneTimePurchase" => $appliesOnOneTimePurchase,
                    "value" => $value,
                    "items" => [
                        "all" => true,
                    ],
                ],
                "combinesWith" => $combinesWith,
                "startsAt" => "2022-06-21T00:00:00Z",
                "endsAt" => null,
                "customerSelection" => [
                    "customers" => [
                        "add" => ["gid://shopify/Customer/$customerId"]
                    ]
                ],
                "recurringCycleLimit" => 0,
            ],
        ];
        $variables['basicCodeDiscount']['minimumRequirement']['subtotal']['greaterThanOrEqualToSubtotal'] = null;
        $variables['basicCodeDiscount']['minimumRequirement']['quantity']['greaterThanOrEqualToQuantity'] = null;


        $code = $bundle_con->randomText10();

        $variables['basicCodeDiscount']['code'] = $code;
        $res = $bundle_con->createBundleDiscountCommon($session, $variables);
        if ($res['errors'] == false) {
            $res = json_decode(json_encode($res['body']['data']), false);
            if (isset($res) && isset($res->discountCodeBasicCreate) && isset($res->discountCodeBasicCreate->codeDiscountNode)) {
                $discountCodeId = $res->discountCodeBasicCreate->codeDiscountNode->id;
                $discountId = intval(explode('gid://shopify/DiscountCodeNode/', $discountCodeId)[1]);
                $codeDiscountNode = $res->discountCodeBasicCreate->codeDiscountNode;
                $code = null;
                if (isset($discountId) && $discountId != 0) {
                    if(isset($codeDiscountNode->codeDiscount)
                        && isset($codeDiscountNode->codeDiscount->codes)
                        && isset($codeDiscountNode->codeDiscount->codes->nodes)
                        && isset($codeDiscountNode->codeDiscount->codes->nodes[0])
                        && isset($codeDiscountNode->codeDiscount->codes->nodes[0]->code)
                    ){
                        $code = $codeDiscountNode->codeDiscount->codes->nodes[0]->code;
                    }
                    return [
                        'status' => 'success',
                        'discountId' => $discountId,
                        'codeDiscountNode' => $codeDiscountNode,
                        'code' => $code,
                    ];
                }
            }
        }

        return [
            'status' => 'error',
            'variables' => $variables,
        ];

    }

    public function getDiscountCodeDetailCommon($session = null,$discountCodeId = null){
        if($session == null){
            $session = Session::first();
        }
        if($discountCodeId == null || $discountCodeId == ""
            || $session == null
        ){
            return null;
        }
        $query = <<<QUERY
query MyQuery {
  codeDiscountNode(id: "gid://shopify/DiscountCodeNode/1361562206270") {
    id
    codeDiscount {
      ... on DiscountCodeBasic {
        endsAt
        recurringCycleLimit
        title
        totalSales {
          amount
          currencyCode
        }
        usageLimit
        status
        startsAt
        minimumRequirement {
          ... on DiscountMinimumQuantity {
            __typename
            greaterThanOrEqualToQuantity
          }
          ... on DiscountMinimumSubtotal {
            __typename
            greaterThanOrEqualToSubtotal {
              amount
              currencyCode
            }
          }
        }
        discountClass
        customerSelection {
          ... on DiscountCustomers {
            __typename
            customers {
              id
              displayName
              email
              numberOfOrders
            }
          }
        }
        codes(first: 10) {
          nodes {
            id
            code
            asyncUsageCount
          }
        }
        codesCount {
          count
          precision
        }
        combinesWith {
          shippingDiscounts
          productDiscounts
          orderDiscounts
        }
        createdAt
        customerGets {
          appliesOnOneTimePurchase
          appliesOnSubscription
        }
      }
    }
  }
}
QUERY;
        $res = $this->helper->getShopLatestApi($session->shop)->graph($query);
        dd($res);
    }

    public function createDiscountCodeDetailCommon($session = null,$discountId = null){

        $query = <<<QUERY
query MyQuery {
  codeDiscountNode(id: "gid://shopify/DiscountCodeNode/$discountId") {
    id
    codeDiscount {
      ... on DiscountCodeBasic {
        endsAt
        recurringCycleLimit
        title
        totalSales {
          amount
          currencyCode
        }
        usageLimit
        status
        startsAt
        minimumRequirement {
          ... on DiscountMinimumQuantity {
            __typename
            greaterThanOrEqualToQuantity
          }
          ... on DiscountMinimumSubtotal {
            __typename
            greaterThanOrEqualToSubtotal {
              amount
              currencyCode
            }
          }
        }
        discountClass
        customerSelection {
          ... on DiscountCustomers {
            __typename
            customers {
              id
              displayName
              email
              numberOfOrders
            }
          }
        }
        codes(first: 10) {
          nodes {
            id
            code
            asyncUsageCount
          }
        }
        codesCount {
          count
          precision
        }
        combinesWith {
          shippingDiscounts
          productDiscounts
          orderDiscounts
        }
        createdAt
        customerGets {
          appliesOnOneTimePurchase
          appliesOnSubscription
        }
      }
    }
  }
}
QUERY;
        $res = $this->helper->getShopLatestApi_2025_1($session->shop)->graph($query);
        $code = null;
        if($res['errors'] == false){
            $res = json_decode(json_encode($res['body']['data']),false);
            if(isset($res->codeDiscountNode)
                && isset($res->codeDiscountNode->codeDiscount)
                && isset($res->codeDiscountNode->codeDiscount->codes)
                && isset($res->codeDiscountNode->codeDiscount->codes->nodes)
                && isset($res->codeDiscountNode->codeDiscount->codes->nodes[0])
                && isset($res->codeDiscounstNode->codeDiscount->codes->nodes[0]->code)
            ){
                $code = $res->codeDiscountNode->codeDiscount->codes->nodes[0]->code;
            }
        }
        return $code;
    }

    public function getWeekdayName($dayNumber)
    {
        $days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        return $days[$dayNumber % 7];
    }


}
