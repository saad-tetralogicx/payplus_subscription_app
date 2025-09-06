<?php

namespace App\Http\Controllers;


use App\Models\Customer;
use App\Models\ErrorMessage;
use App\Models\Lineitem;
use App\Models\Order;
use App\Models\Session;
use App\Models\SubscriptionContract;
use App\Models\SubscriptionContractLine;
use Carbon\Carbon;
use Illuminate\Http\Request;


class OrderController extends Controller
{
    public $helper;

    function __construct()
    {
        $this->helper = new HelperController();
    }

    public function all_orders(Request $request)
    {

        $session = $this->helper->getShop($request);

        $orders = Order::with('line_items', 'customerData')
            ->where('session_id', $session->id)
            ->where("tags", 'like', '%' . "B2B Wholesale Customer" . '%')->newQuery();

        if ($request->has('search')) {
            $orders->where('name', 'LIKE', '%' . $request->input('search') . '%');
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
        $order = Order::with('line_items', 'customerData')
            ->where("tags", 'like', '%' . "B2B Wholesale Customer" . '%')->find($id);
        return response()->json([
            'order' => $order
        ]);
    }

    public function syncStoreOrdersGraphql($session_id = null)
    {
        $session = null;
        if ($session_id == null) {
            $session = Session::first();
        }else{
            $session = Session::find($session_id);
        }

        if (isset($session)) {
            $nextPageInfo = true;
            $cursor = null;
            while ($nextPageInfo) {
                if ($cursor == null) {
                    $params = 'first: 180, reverse: true';
                } else {
                    $params = 'first: 180, reverse: true, after: "' . $cursor . '"';
                }
                $query = <<<QUERY
query MyQuery {
  orders($params) {
    pageInfo {
      hasNextPage
    }
    edges {
      cursor
      node {
        id
      }
    }
  }
}
QUERY;

                $res = $this->helper->getShopLatestApi_2025_1($session->shop)->graph($query);

                if ($res['errors'] == false) {
                    $res = json_decode(json_encode($res['body']['data']), false);
                    if (isset($res) && isset($res->orders)) {
                        if (isset($res->orders->pageInfo) && isset($res->orders->pageInfo->hasNextPage)) {
                            $nextPageInfo = $res->orders->pageInfo->hasNextPage;
                        } else {
                            $nextPageInfo = false;
                        }

                        $orders = isset($res->orders->edges) && !empty($res->orders->edges) ? $res->orders->edges : null;
                        if (isset($orders) && !empty($orders)) {
                            foreach ($orders as $order) {
                                $cursor = $order->cursor;

                                $orderId = intval(explode("gid://shopify/Order/",$order->node->id)[1]);
                                $db_order = Order::where('shopify_order_id',$orderId)->first();
                                $this->syncOrderDetails($orderId, $db_order, $session);
                            }
                        }else{
                            $nextPageInfo = false;
                        }
                    } else {
                        $nextPageInfo = false;
                    }
                }else{
                    $nextPageInfo = false;
                }
            }

            return response()->json([
                'status' => 'success',
                'message' => 'Orders will be synchronize with in some time!'
            ]);
        } else {
            return response()->json([
                'status' => 'error',
                'message' => "This shop not found!"
            ]);
        }

    }

    public function createUpdateOrder($order, $user)
    {

        try {
            $db_order = Order::where('shopify_order_id', $order->id)->first();

            if ($db_order == null) {
                $db_order = new Order();
            }

            $db_order->session_id = $user->id;
            $db_order->shopify_order_id = $order->id;
            $db_order->email = $order->email;
            $db_order->phone = $order->phone;
            $db_order->shopify_created_at = date_create($order->created_at)->format('Y-m-d h:i:s');
            $db_order->shopify_updated_at = date_create($order->updated_at)->format('Y-m-d h:i:s');
            $db_order->note = $order->note;
            $db_order->financial_status = $order->financial_status;
            $db_order->fulfillment_status = $order->fulfillment_status;
            $db_order->name = $order->name;
            $db_order->total_price = $order->total_price;
            $db_order->subtotal_price = $order->subtotal_price;
            $db_order->total_tax = $order->total_tax;
            $db_order->currency = $order->currency;
            $db_order->total_discounts = $order->total_discounts;
            $db_order->payment_terms = isset($order->payment_terms) && !empty($order->payment_terms) ? json_encode($order->payment_terms) : null;
            $db_order->note_attributes = isset($order->note_attributes) && !empty($order->note_attributes) ? json_encode($order->note_attributes) : null;
            $db_order->shipping_lines = isset($order->shipping_lines) && !empty($order->shipping_lines) ? json_encode($order->shipping_lines) : null;
            $db_order->discount_codes = isset($order->discount_codes) && !empty($order->discount_codes) ? json_encode($order->discount_codes) : null;
            $db_order->tags = $order->tags;
            if (isset($order->shipping_address)) {
                $db_order->shipping_address = json_encode($order->shipping_address);
            }
            if (isset($order->billing_address)) {
                $db_order->billing_address = json_encode($order->billing_address);
            }
            $db_order->save();

            if (isset($order->customer)) {
                $customer = Customer::where('shopify_customer_id', $order->customer->id)->first();
                if ($customer == null) {
                    $customer = new Customer();
                }
                $customer->shopify_customer_id = $order->customer->id;
                $customer->first_name = $order->customer->first_name;
                $customer->last_name = $order->customer->last_name;
                $first_name = null;
                $last_name = null;
                if (isset($order->customer) && isset($order->customer->first_name)) {
                    $first_name = $order->customer->first_name;
                }
                if (isset($order->customer) && isset($order->customer->last_name)) {
                    $last_name = $order->customer->last_name;
                }
                $customer->name = (isset($first_name) ? $first_name : null) . (isset($last_name) ? " " . $last_name : null);
                $customer->phone = $order->customer->phone;
                $customer->email = $order->customer->email;
                $customer->session_id = $user->id;
                $customer->save();

                $db_order->customer_id = $customer->id;
                $db_order->shopify_customer_id = $order->customer->id;
                $db_order->customer = json_encode($order->customer);
                $db_order->save();
            }

            foreach ($order->line_items as $item) {
                $db_lineitem = Lineitem::where('shopify_lineitem_id', $item->id)->first();
                if ($db_lineitem == null) {
                    $db_lineitem = new Lineitem();
                }
                $db_lineitem->order_id = $db_order->id;
                $db_lineitem->shopify_order_id = $order->id;
                $db_lineitem->shopify_lineitem_id = $item->id;
                $db_lineitem->shopify_product_id = $item->product_id;
                $db_lineitem->shopify_variant_id = $item->variant_id;
                $db_lineitem->title = $item->title;
                $db_lineitem->quantity = $item->quantity;
                $db_lineitem->sku = $item->sku;
                $db_lineitem->variant_title = $item->variant_title;
                $db_lineitem->vendor = $item->vendor;
                $db_lineitem->price = $item->price;
                $db_lineitem->requires_shipping = $item->requires_shipping;
                $db_lineitem->taxable = $item->taxable;
                $db_lineitem->name = $item->name;
                $db_lineitem->properties = json_encode($item->properties, true);
                $db_lineitem->fulfillable_quantity = $item->fulfillable_quantity;
                $db_lineitem->fulfillment_status = $item->fulfillment_status;

                $db_lineitem->save();
            }

            $this->syncOrderDetails($order->id, $db_order, $user);
        }catch (\Exception $exception){
            $msg = new ErrorMessage();
            $msg->message = 'error in order webhook : Line#'.$exception->getLine(). " message: ".$exception->getMessage();
            $msg->save();
        }

    }

    public function syncOrderDetails($orderId, $db_order, $user)
    {
        try {
            $subscriptionOrderController = new SubscriptionOrderController();
            $query =
                <<<QUERY
query MyQuery {
  order(id: "gid://shopify/Order/$orderId") {
    email
    paymentGatewayNames
    lineItems(first: 50) {
      nodes {
        discountedTotal
        discountedUnitPrice
        originalUnitPrice
        totalDiscount
        contract {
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
        discountAllocations {
          allocatedAmount {
            amount
            currencyCode
          }
          allocatedAmountSet {
            presentmentMoney {
              amount
              currencyCode
            }
            shopMoney {
              amount
              currencyCode
            }
          }
          discountApplication {
            index
            targetType
            value {
              ... on MoneyV2 {
                __typename
                amount
                currencyCode
              }
              ... on PricingPercentageValue {
                __typename
                percentage
              }
            }
          }
        }
        fulfillableQuantity
        id
        fulfillmentStatus
        image {
          altText
          id
          src
        }
        name
        originalTotal
        quantity
        refundableQuantity
        requiresShipping
        restockable
        sku
        title
        taxable
        variant {
          id
          barcode
          compareAtPrice
          createdAt
          inventoryPolicy
          inventoryQuantity
          legacyResourceId
          price
          selectedOptions {
            name
            value
          }
          sku
          taxCode
          taxable
          title
          sellingPlanGroupsCount {
          count
          precision
        }
          sellingPlanGroups(first: 10) {
            nodes {
              id
              description
              createdAt
              merchantCode
              name
              options
              position
              productsCount {
      count
      precision
    }
            }
          }
        }
        vendor
        variantTitle
        lineItemGroup {
          id
          quantity
          title
          variantId
          variantSku
        }
        sellingPlan {
          name
          sellingPlanId
        }
      }
    }
    totalPrice
    totalReceived
    totalRefunded
    totalShippingPrice
    totalTax
    cartDiscountAmount
    subtotalPrice
    shippingAddress {
      address1
      address2
      city
      company
      country
      countryCode
      countryCodeV2
      firstName
      id
      lastName
      longitude
      latitude
      name
      phone
      province
      provinceCode
      zip
    }
    currencyCode
    sourceIdentifier
    subtotalLineItemsQuantity
    tags
    test
    events(first: 50) {
      nodes {
        id
        message
        createdAt
        appTitle
        attributeToApp
        attributeToUser
        criticalAlert
      }
    }
  }
}
QUERY;

            $response = $this->helper->getShopLatestApi($user->shop)->graph($query);

            if ($response['errors'] == false) {
                $res = json_decode(json_encode($response['body']['data']), false);
                if (isset($res->order)) {
                    $events = null;
                    if (isset($res->order->events) && isset($res->order->events->nodes) && !empty($res->order->events->nodes)) {
                        $db_order->events = json_encode($res->order->events->nodes);
                    } else {
                        $db_order->events = null;
                    }
                    $db_order->subtotalLineItemsQuantity = $res->order->subtotalLineItemsQuantity;

                    $db_order->totalReceived = isset($res->order->totalReceived) && $res->order->totalReceived != 0 ? $res->order->totalReceived : null;
                    $db_order->totalRefunded = isset($res->order->totalRefunded) && $res->order->totalRefunded != 0 ? $res->order->totalRefunded : null;
                    $db_order->cartDiscountAmount = isset($res->order->cartDiscountAmount) && $res->order->cartDiscountAmount != 0 ? $res->order->cartDiscountAmount : null;
                    $db_order->shipping_price = isset($res->order->totalShippingPrice) && $res->order->totalShippingPrice != 0 ? $res->order->totalShippingPrice : null;

                    if(isset($res->order->shippingAddress) && isset($res->order->shippingAddress->id)){
                        if (preg_match('/(\d+)/', $res->order->shippingAddress->id, $matches)) {
                            $db_order->shopify_address_id = (int) $matches[1];
                        }
                    }else{
                        $db_order->shopify_address_id = null;
                    }

                    $isSubscriptionOrder = 0;
                    $lineitems = $res->order->lineItems->nodes;
                    if (isset($lineitems) && !empty($lineitems)) {
                        foreach ($lineitems as $lineitem) {
                            $db_lineitem = Lineitem::where('shopify_lineitem_id', intval(str_replace("gid://shopify/LineItem/", "", $lineitem->id)))->first();
                            if (isset($db_lineitem)) {
                                $db_lineitem->image = isset($lineitem) && isset($lineitem->image) && isset($lineitem->image->src) ? $lineitem->image->src : null;
                            }
                            $db_lineitem->discountedTotal = isset($lineitem->discountedTotal) ? $lineitem->discountedTotal : null;
                            $db_lineitem->discountedUnitPrice = isset($lineitem->discountedUnitPrice) ? $lineitem->discountedUnitPrice : null;
                            $db_lineitem->originalUnitPrice = isset($lineitem->originalUnitPrice) ? $lineitem->originalUnitPrice : null;
                            $db_lineitem->totalDiscount = isset($lineitem->totalDiscount) && $lineitem->totalDiscount != 0 ? $lineitem->totalDiscount : null;
                            $db_lineitem->selling_plan_id = isset($lineitem->sellingPlan) && isset($lineitem->sellingPlan->sellingPlanId) ? $lineitem->sellingPlan->sellingPlanId : null;
                            $db_lineitem->selling_plan_name = isset($lineitem->sellingPlan) && isset($lineitem->sellingPlan->name) ? $lineitem->sellingPlan->name : null;
                            $db_lineitem->isSubscriptionLineitem = isset($lineitem->sellingPlan) && isset($lineitem->sellingPlan->name) ? 1 : 0;
                            $db_lineitem->save();
                            if (isset($lineitem->sellingPlan) && !empty($lineitem->sellingPlan)) {
                                $isSubscriptionOrder = 1;
                            }
                            if (isset($lineitem->contract) && !empty($lineitem->contract)) {
                                if(isset($lineitem->contract->originOrder)){
                                    $checkoutShopifyOrderId = intval(explode('gid://shopify/Order/',$lineitem->contract->originOrder->id)[1]);
                                    if($checkoutShopifyOrderId == $db_order->shopify_order_id){
                                        $db_order->originOrder = 'checkout';
                                        $db_order->save();
                                    }else{
                                        $db_order->originOrder = 'recurring';
                                        $db_order->save();
                                    }
                                }
                                $subscription_contract = SubscriptionContract::where('session_id', $user->id)
                                    ->where('shopify_contract_id', $lineitem->contract->id)
                                    ->first();
                                if ($subscription_contract == null) {
                                    $subscription_contract = new SubscriptionContract();
                                }
                                $subscription_contract->session_id = $user->id;
                                $subscription_contract->shopify_contract_id = $lineitem->contract->id;
                                $subscription_contract->lineitem_id = $db_lineitem->id;
                                $subscription_contract->order_id = $db_lineitem->order_id;
                                $subscription_contract->shopify_order_id = $db_lineitem->shopify_order_id;
                                $subscription_contract->shopify_lineitem_id = $db_lineitem->shopify_lineitem_id;
                                $subscription_contract->shopify_product_id = $db_lineitem->shopify_product_id;
                                $subscription_contract->shopify_variant_id = $db_lineitem->shopify_variant_id;

                                $subscription_contract->nextBillingDate = isset($lineitem->contract) && isset($lineitem->contract->nextBillingDate) ? Carbon::createFromTimeString($lineitem->contract->nextBillingDate)->format('Y-m-d H:i:s') : null;
                                $subscription_contract->shopifyCreatedAt = isset($lineitem->contract) && isset($lineitem->contract->createdAt) ? Carbon::createFromTimeString($lineitem->contract->createdAt)->format('Y-m-d H:i:s') : null;

                                $subscription_contract->contractStatus = isset($lineitem->contract) && isset($lineitem->contract->status) ? $lineitem->contract->status : null;

                                $subscription_contract->customer_id = $db_order->customer_id;
                                $subscription_contract->shopify_customer_id = $db_order->shopify_customer_id;

                                $subscription_contract->selling_plan_id = isset($lineitem->sellingPlan) && isset($lineitem->sellingPlan->sellingPlanId) ? $lineitem->sellingPlan->sellingPlanId : null;
                                $subscription_contract->selling_plan_name = isset($lineitem->sellingPlan) && isset($lineitem->sellingPlan->name) ? $lineitem->sellingPlan->name : null;
                                $subscription_contract->data = json_encode($lineitem->contract);
                                $subscription_contract->save();


                                $db_lineitem->shopify_contract_id = $lineitem->contract->id;
                                $db_lineitem->save();

                                $existing_lines = [];
                                if(isset($lineitem->contract->lines) && isset($lineitem->contract->lines->nodes)){
                                    foreach ($lineitem->contract->lines->nodes as $line){
                                        array_push($existing_lines,$line->id);
                                        $subscription_contract_line = SubscriptionContractLine::where('session_id', $user->id)
                                            ->where('shopify_contract_id', $lineitem->contract->id)
                                            ->where('subscription_line_id', $line->id)
                                            ->first();
                                        if ($subscription_contract_line == null) {
                                            $subscription_contract_line = new SubscriptionContractLine();
                                        }
                                        $subscription_contract_line->session_id = $user->id;
                                        $subscription_contract_line->subscription_line_id = $line->id;
                                        $subscription_contract_line->subscription_contract_id = $subscription_contract->id;
                                        $subscription_contract_line->shopify_contract_id = $lineitem->contract->id;
                                        $subscription_contract_line->order_id = $db_lineitem->order_id;
                                        $subscription_contract_line->shopify_order_id = $db_lineitem->shopify_order_id;

                                        $productId = null;
                                        if (isset($line->productId)) {
                                            $productId = "$line->productId";
                                            preg_match('/\d+$/', $productId, $matches);
                                            if (isset($matches) && !empty($matches)) {
                                                $productId = intval($matches[0]);
                                            }
                                        }

                                        $variantId = null;
                                        if (isset($line->variantId)) {
                                            $variantId = "$line->variantId";
                                            preg_match('/\d+$/', $variantId, $matches);
                                            if (isset($matches) && !empty($matches)) {
                                                $variantId = intval($matches[0]);
                                            }
                                        }

                                        $subscription_contract_line->shopify_product_id = isset($productId) ? intval($productId) : null;
                                        $subscription_contract_line->shopify_variant_id = isset($variantId) ? intval($variantId) : null;

                                        $subscription_contract_line->selling_plan_id = isset($line->sellingPlanId) ? $line->sellingPlanId : null;
                                        $subscription_contract_line->selling_plan_name = isset($line->sellingPlanName) ? $line->sellingPlanName : null;

                                        $subscription_contract_line->customer_id = $db_order->customer_id;
                                        $subscription_contract_line->shopify_customer_id = $db_order->shopify_customer_id;

                                        $upsell_product = false;
                                        $selected_onetime_purchase_option = false;
                                        if(isset($line->customAttributes) && !empty($line->customAttributes)){
                                            foreach ($line->customAttributes as $customAttribute){
                                                if($customAttribute->key == 'Upsell product' && $customAttribute->value == 'Yes'){
                                                    $upsell_product = true;
                                                }elseif($customAttribute->key == 'Selected Purchase Option' && $customAttribute->value == 'One time'){
                                                    $selected_onetime_purchase_option = true;
                                                }
                                            }
                                        }
                                        $subscription_contract_line->data = json_encode($line);
                                        $subscription_contract_line->save();

                                        /* remove subscription line, to handle the onetime purchase plan */
                                        if($upsell_product == true && $selected_onetime_purchase_option){
                                            $subscriptionOrderController->customerSubscriptionLineRemoveCommon($user, $lineitem->contract->id,$line->id);
                                        }
                                    }

                                    $dbExistingLines = SubscriptionContractLine::where('session_id',$user->id)
                                        ->where('shopify_contract_id',$lineitem->contract->id)
                                        ->whereNotIn('subscription_line_id',$existing_lines)
                                        ->get();

                                    if($dbExistingLines->count()){
                                        foreach ($dbExistingLines as $dbExistingLine){
                                            $dbExistingLine->delete();
                                        }
                                    }

                                }
                            }
                        }
                    }

                    $db_order->isSubscriptionOrder = $isSubscriptionOrder;
                }
            }

            $db_order->save();
        }catch (\Exception $exception){
            $msg = new ErrorMessage();
            $msg->message = 'error in syncOrderDetails : Line#'.$exception->getLine(). " message: ".$exception->getMessage();
            $msg->save();
        }

    }


}
