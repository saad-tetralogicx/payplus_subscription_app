<?php

namespace App\Http\Controllers;

use App\Models\AdvancedCustomerPortal;
use App\Models\CancellationFlow;
use App\Models\Customer;
use App\Models\CustomerAddress;
use App\Models\CustomerPortal;
use App\Models\CustomerPortalUpsell;
use App\Models\CustomerPortalUpsellProfile;
use App\Models\LanguageSubscriptionTranslation;
use App\Models\Order;
use App\Models\PaymentSetting;
use App\Models\PortalTemplate;
use App\Models\Product;
use App\Models\Session;
use App\Models\SubscriptionContract;
use App\Models\SubscriptionContractLine;
use App\Models\SubscriptionTranslation;
use App\Models\SubscriptionWidget;
use Carbon\Carbon;
use DateTime;
use Illuminate\Http\Request;

class StoreFrontController extends Controller
{
    public $helper;

    function __construct()
    {
        $this->helper = new HelperController();
    }

    public function subscriptionCustomerOrderStoreFront(Request $request)
    {
        if (isset($request->shop) && $request->shop != '') {
            $session = Session::where('shop', $request->shop)->first();

            if ($session == null) {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid Shop Source.",
                ]);
            }

            if ($request->customer_id == null || $request->customer_id == '') {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid customer.",
                ]);
            }

            $upcomingOrders = null;
            $previousOrders = null;
            $customer = null;

            if (isset($session->subscription) && $session->subscription == 1) {
                $customer = Customer::with([
                    'customer_addresses'
                ])
                    ->where('session_id', $session->id)
                    ->where('shopify_customer_id', $request->customer_id)->first();

                if (isset($customer)) {

                    $upcomingOrders = SubscriptionContract::with(
                        'subscription_lines'
                    )->where('session_id', $session->id)
                        ->where('shopify_customer_id', $customer->shopify_customer_id)
                        ->orderBy('created_at', 'desc')
                        ->get();

                    $previousOrders = Order::with('line_items')->where('session_id', $session->id)
                        ->where('isSubscriptionOrder', 1)
                        ->where('shopify_customer_id', $customer->shopify_customer_id)
                        ->orderBy('created_at', 'desc')->get();

                }


            } elseif (isset($session->b2b_wholesale) && $session->b2b_wholesale == 1) {
                $customer = Customer::with([
                    'customer_addresses',
                    'orders' => function ($q) {
                        $q->orderBy('created_at', 'desc');
                    },
                    'orders.line_items'
                ])
                    ->where('session_id', $session->id)
                    ->where('shopify_customer_id', $request->customer_id)
                    ->first();

            }

            $data = [
                'customer' => $customer,
                'upcomingOrders' => $upcomingOrders,
                'previousOrders' => $previousOrders,
                'status' => 'success'
            ];
            return response()->json($data);
        } else {
            $data = [
                'status' => 'error',
                'message' => 'Invalid Shop Source'
            ];
        }
        return response()->json($data);

    }

    public function subscriptionCustomerOrderDetailStoreFront(Request $request, $shopify_order_id)
    {
        if (isset($request->shop) && $request->shop != '') {
            $session = Session::where('shop', $request->shop)->first();

            if ($session == null) {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid Shop Source.",
                ]);
            }

            if ($request->customer_id == null || $request->customer_id == '') {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid customer.",
                ]);
            }

            $customer = Customer::with([
                'customer_addresses'
            ])
                ->where('session_id', $session->id)
                ->where('shopify_customer_id', $request->customer_id)->first();

            if ($customer == null) {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid customer.",
                ]);
            }

            $order = Order::with('line_items', 'customerData', 'customerData.customer_addresses')
                ->where('session_id', $session->id)
                ->where('shopify_customer_id', $request->customer_id)
                ->where('shopify_order_id', $shopify_order_id)
                ->first();

            return response()->json([
                'order' => $order,
                'customer' => $customer,
                'status' => 'success'
            ]);
        } else {
            $data = [
                'status' => 'error',
                'message' => 'Invalid Shop Source'
            ];
        }
        return response()->json($data);

    }

    public function customerSubscriptionsStoreFront(Request $request)
    {
        if (isset($request->shop) && $request->shop != '') {
            $session = Session::where('shop', $request->shop)->first();

            if ($session == null) {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid Shop Source.",
                ]);
            }

            if ($request->customer_id == null || $request->customer_id == '') {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid customer.",
                ]);
            }

            $activeSubscriptions = null;
            $inActiveSubscriptions = null;
            $customer = null;

            if (isset($session->subscription) && $session->subscription == 1) {
                $customer = Customer::with([
                    'customer_addresses',
                ])
                    ->where('session_id', $session->id)
                    ->where('shopify_customer_id', $request->customer_id)->first();

                if (isset($customer)) {

                    $activeSubscriptions = SubscriptionContractLine::with(
                        'subscription_contract'
                    )->where('session_id', $session->id)->whereHas('subscription_contract', function ($p) use ($customer) {
                        $p->where('contractStatus', 'ACTIVE')
                            ->where('shopify_customer_id', $customer->shopify_customer_id);
                    })->orderBy('created_at', 'desc')->get();
                    $inActiveSubscriptions = SubscriptionContractLine::with(
                        'subscription_contract'
                    )->where('session_id', $session->id)->whereHas('subscription_contract', function ($p) use ($customer) {
                        $p->where('contractStatus', '!=', 'ACTIVE')
                            ->where('shopify_customer_id', $customer->shopify_customer_id);
                    })->orderBy('created_at', 'desc')->get();

                }
            } elseif (isset($session->b2b_wholesale) && $session->b2b_wholesale == 1) {
                $customer = Customer::with([
                    'customer_addresses',
                    'orders',
                    'orders.line_items'
                ])
                    ->where('session_id', $session->id)
                    ->where('shopify_customer_id', $request->customer_id)->first();
            }


            $data = [
                'customer' => $customer,
                'activeSubscriptions' => $activeSubscriptions,
                'inActiveSubscriptions' => $inActiveSubscriptions,
                'status' => 'success'
            ];
            return response()->json($data);
        } else {
            $data = [
                'status' => 'error',
                'message' => 'Invalid Shop Source'
            ];
        }
        return response()->json($data);

    }

    public function customerAdvancedAccountSubscriptions(Request $request)
    {
        if (isset($request->customer_id) && $request->customer_id != '') {

            $customer = Customer::with([
                'customer_addresses',
            ])->where('shopify_customer_id', $request->customer_id)->first();
            if(isset($customer)){
                $customer_id = $request->customer_id;
                $session = Session::find($customer->session_id);

                if ($session == null) {
                    return response()->json([
                        'status' => 'error',
                        'message' => "Invalid Shop Source.",
                    ]);
                }

                if ($request->customer_id == null || $request->customer_id == '') {
                    return response()->json([
                        'status' => 'error',
                        'message' => "Invalid customer.",
                    ]);
                }

                $subscriptions = null;

                if (isset($session->subscription) && $session->subscription == 1) {


                    if (isset($customer)) {
                        $subscriptions = SubscriptionContract::with(['subscription_lines'])
                            ->withCount('subscription_lines')
                            ->where('shopify_customer_id', $customer_id)
                            ->orderBy('created_at','desc')->get();
                    }
                }

                $data = [
                    'customer' => $customer,
                    'subscriptions' => $subscriptions,
                    'status' => 'success'
                ];
                return response()->json($data);
            }else{
                return response()->json([
                    'status' => 'error',
                    'message' => 'Customer not found in app!'
                ]);
            }
        } else {
            $data = [
                'status' => 'error',
                'message' => 'Customer id not found!'
            ];
        }
        return response()->json($data);

    }

    public function customerAdvancedAccountSubscriptionDetail(Request $request)
    {
        if (isset($request->customer_id) && $request->customer_id != '') {

            $customer = Customer::with([
                'customer_addresses',
            ])->where('shopify_customer_id', $request->customer_id)->first();
            if(isset($customer)){
                $customer_id = $request->customer_id;
                $session = Session::find($customer->session_id);

                if ($session == null) {
                    return response()->json([
                        'status' => 'error',
                        'message' => "Invalid Shop Source.",
                    ]);
                }

                if ($request->customer_id == null || $request->customer_id == '') {
                    return response()->json([
                        'status' => 'error',
                        'message' => "Invalid customer.",
                    ]);
                }

                $subscription_contract = null;
                $subscriptionId = $request->subscriptionId;
                if (isset($session->subscription) && $session->subscription == 1 && isset($subscriptionId)
                    && $subscriptionId != "") {
                    if (isset($customer)) {
                        $subscription_contract = SubscriptionContract::with([
                            'customer_data', 'customer_data.customer_addresses',
                            'subscription_lines',
                        ])->where('shopify_contract_id', 'like', '%' . $subscriptionId . '%')->first();
                    }
                }
                unset($session['access_token']);

                $data = [
                    'contract' => $subscription_contract,
                    'session' => $session,
                    'status' => 'success',
                ];
                return response()->json($data);
            }else{
                return response()->json([
                    'status' => 'error',
                    'message' => 'Customer not found in app!'
                ]);
            }
        } else {
            $data = [
                'status' => 'error',
                'message' => 'Customer id not found!'
            ];
        }
        return response()->json($data);

    }

    public function customerAdvancedAccountOrderSubcription(Request $request)
    {
        if (isset($request->customer_id) && $request->customer_id != '') {

            $customer = Customer::with([
                'customer_addresses',
            ])->where('shopify_customer_id', $request->customer_id)->first();
            if(isset($customer)){
                $customer_id = $request->customer_id;
                $session = Session::find($customer->session_id);

                if ($session == null) {
                    return response()->json([
                        'status' => 'error',
                        'message' => "Invalid Shop Source.",
                    ]);
                }

                if ($request->customer_id == null || $request->customer_id == '') {
                    return response()->json([
                        'status' => 'error',
                        'message' => "Invalid customer.",
                    ]);
                }

                $orderWithContracts = null;
                $orderId = $request->order_id;
                if (isset($session->subscription) && $session->subscription == 1 && isset($orderId)
                    && $orderId != "") {
                    if (isset($customer)) {
                        $orderWithContracts = Order::with(['line_items' => function ($q) {
                            $q->whereNotNull('shopify_contract_id');
                        }])
                            ->whereHas('line_items', function ($q) {
                                $q->whereNotNull('shopify_contract_id');
                            })
                            ->where('shopify_order_id', $orderId)
                            ->first();
                    }
                }
                unset($session['access_token']);
                $data = [
                    'orderWithContracts' => $orderWithContracts,
                    'session' => $session,
                    'status' => 'success',
                ];
                return response()->json($data);
            }else{
                return response()->json([
                    'status' => 'error',
                    'message' => 'Customer not found in app!'
                ]);
            }
        } else {
            $data = [
                'status' => 'error',
                'message' => 'Customer id not found!'
            ];
        }
        return response()->json($data);

    }

    public function customerAddressesStoreFront(Request $request)
    {
        if (isset($request->shop) && $request->shop != '') {
            $session = Session::where('shop', $request->shop)->first();

            if ($session == null) {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid Shop Source.",
                ]);
            }

            if ($request->customer_id == null || $request->customer_id == '') {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid customer.",
                ]);
            }

            $customer = Customer::with([
                'customer_addresses',
            ])
                ->where('session_id', $session->id)
                ->where('shopify_customer_id', $request->customer_id)->first();

            $data = [
                'customer' => $customer,
                'status' => 'success'
            ];
            return response()->json($data);
        } else {
            $data = [
                'status' => 'error',
                'message' => 'Invalid Shop Source'
            ];
        }
        return response()->json($data);

    }

    public function customerOrderProcessNowStoreFront(Request $request)
    {
        if (isset($request->shop) && $request->shop != '') {
            $session = Session::where('shop', $request->shop)->first();

            if ($session == null) {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid Shop Source.",
                ]);
            }

            if ($request->customer_id == null || $request->customer_id == '') {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid customer.",
                ]);
            }

            $customer = Customer::with([
                'customer_addresses',
            ])
                ->where('session_id', $session->id)
                ->where('shopify_customer_id', $request->customer_id)->first();

            if ($customer == null) {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid customer.",
                ]);
            }


            $date = $request->date;

            $contractId = $request->contractId;
            $customerId = $request->customer_id;

            $subscription_contract = SubscriptionContract::where('session_id', $session->id)
                ->where('shopify_contract_id', $contractId)
                ->where('shopify_customer_id', $customerId)
                ->first();

            if (isset($subscription_contract)) {
                $subscriptionOrderController = new SubscriptionOrderController();

                /*Check subscriptions order according to subscription inventory settings start*/
                $subscriptionInventory = $subscriptionOrderController->subscriptionAccordingToInventorySettingCommon($session, $contractId);
                /*Check subscriptions order according to subscription inventory settings end*/

                if (isset($subscriptionInventory['anyOutOfStock']) && $subscriptionInventory['anyOutOfStock'] == true) {
                    if ($subscriptionInventory['atLeastOneItemOutOfStockAction'] == 'Complete subscription') {

                    } else {
                        $response = $subscriptionOrderController->subscriptionOrderSkipCommon($session, $contractId);
                        $responseData = $response->getData(true); // Convert JSON response to an array.
                        if ($responseData['status'] == 'success') {
                            return response()->json([
                                'status' => 'success',
                                'message' => 'The order items are out of stock, so this order is skipped!'
                            ]);
                        } else {
                            return $response;
                        }
                    }
                } elseif (isset($allOutOfStock) && $allOutOfStock == true) {
                    if ($subscriptionInventory['allOutOfStockAction'] == 'Complete subscription') {

                    } else {
                        $response = $subscriptionOrderController->subscriptionOrderSkipCommon($session, $contractId);
                        $responseData = $response->getData(true); // Convert JSON response to an array.
                        if ($responseData['status'] == 'success') {
                            return response()->json([
                                'status' => 'success',
                                'message' => 'The order items are out of stock, so this order is skipped!'
                            ]);
                        } else {
                            return $response;
                        }
                    }
                }

                return $subscriptionOrderController->subscriptionOrderProcessCommon($session, $contractId, $date);
            } else {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid customer!"
                ]);
            }


        } else {
            $data = [
                'status' => 'error',
                'message' => 'Invalid Shop Source'
            ];
        }
        return response()->json($data);

    }

    public function customerOrderRescheduleStoreFront(Request $request)
    {
        if (isset($request->shop) && $request->shop != '') {
            $session = Session::where('shop', $request->shop)->first();

            if ($session == null) {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid Shop Source.",
                ]);
            }

            if ($request->customer_id == null || $request->customer_id == '') {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid customer.",
                ]);
            }

            $customer = Customer::with([
                'customer_addresses',
            ])
                ->where('session_id', $session->id)
                ->where('shopify_customer_id', $request->customer_id)->first();

            if ($customer == null) {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid customer.",
                ]);
            }

            $date = $request->date;

            $contractId = $request->contractId;
            $customerId = $request->customer_id;

            $subscription_contract = SubscriptionContract::where('session_id', $session->id)
                ->where('shopify_contract_id', $contractId)
                ->where('shopify_customer_id', $customerId)
                ->first();

            if (isset($subscription_contract)) {
                $subscriptionOrderController = new SubscriptionOrderController();
                return $subscriptionOrderController->subscriptionRescheduleOrderCommon($session, $contractId, $date);
            } else {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid customer!"
                ]);
            }


        } else {
            $data = [
                'status' => 'error',
                'message' => 'Invalid Shop Source'
            ];
        }
        return response()->json($data);

    }

    public function customerDelaySubscriptionStoreFront(Request $request)
    {
        if (isset($request->shop) && $request->shop != '') {
            $session = Session::where('shop', $request->shop)->first();

            if ($session == null) {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid Shop Source.",
                ]);
            }

            if ($request->customer_id == null || $request->customer_id == '') {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid customer.",
                ]);
            }

            $customer = Customer::with([
                'customer_addresses',
            ])
                ->where('session_id', $session->id)
                ->where('shopify_customer_id', $request->customer_id)->first();

            if ($customer == null) {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid customer.",
                ]);
            }

            $date = $request->delay;
            $type = $request->type; // week,day,month,year

            $contractId = $request->contractId;
            $customerId = $request->customer_id;

            $subscription_contract = SubscriptionContract::where('session_id', $session->id)
                ->where('shopify_contract_id', $contractId)
                ->where('shopify_customer_id', $customerId)
                ->first();
            $subscriptionOrderController = new SubscriptionOrderController();
            if (isset($subscription_contract) && isset($subscription_contract->nextBillingDate)) {
                if (isset($date) && $date != "") {
                    if (isset($type) && $type != "") {
                        $contractResponse = $subscriptionOrderController->getSubscriptionContract($session, $contractId);

                        $latestOrderCreatedDate = null;
                        if (isset($contractResponse)) {
                            $contractResponse = json_decode(json_encode($contractResponse), false);
                            if (isset($contractResponse->subscriptionContract)) {
                                $latestOrderCreatedDate = isset($contractResponse->subscriptionContract->orders)
                                && isset($contractResponse->subscriptionContract->orders->nodes)
                                && isset($contractResponse->subscriptionContract->orders->nodes[0])
                                    ? $contractResponse->subscriptionContract->orders->nodes[0]->createdAt :
                                    null;
                                if (isset($latestOrderCreatedDate)) {
                                    $latestOrderCreatedDate = Carbon::parse($latestOrderCreatedDate);
                                }
                            }
                        }
                        if (isset($latestOrderCreatedDate)) {
                            // Create a DateTime instance
                            $newNextBillingDate = new DateTime($latestOrderCreatedDate);

// Adjust based on type
                            switch ($type) {
                                case 'day':
                                    $newNextBillingDate->modify("+$date days");
                                    break;
                                case 'week':
                                    $newNextBillingDate->modify("+" . ($date * 7) . " days");
                                    break;
                                case 'month':
                                    $newNextBillingDate->modify("+$date months");
                                    break;
                                case 'year':
                                    $newNextBillingDate->modify("+$date years");
                                    break;
                                default:
                                    return response()->json([
                                        'status' => 'error',
                                        'message' => "Delay not added to subscription!"
                                    ]);
                            }

                            if (isset($newNextBillingDate)) {
                                $newNextBillingDate = $newNextBillingDate->format('Y-m-d');

                                $subscriptionOrderController = new SubscriptionOrderController();
                                return $subscriptionOrderController->subscriptionDelayCommon($session, $contractId, $newNextBillingDate);
                            }
                        }

                        return response()->json([
                            'status' => 'error',
                            'message' => "Error to add the delay into subscription!"
                        ]);
                    } else {
                        return response()->json([
                            'status' => 'error',
                            'message' => "Delay date required!"
                        ]);
                    }
                } else {
                    return response()->json([
                        'status' => 'error',
                        'message' => "Delay date required!"
                    ]);
                }

            } else {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid customer!"
                ]);
            }


        } else {
            $data = [
                'status' => 'error',
                'message' => 'Invalid Shop Source'
            ];
        }
        return response()->json($data);

    }

    public function customerOrderSkipStoreFront(Request $request)
    {
        if ((isset($request->shop) && $request->shop != '') || (isset($request->customer_id) && $request->customer_id != '')) {
            $customer = Customer::with([
                'customer_addresses',
            ])
                ->where('shopify_customer_id', $request->customer_id)->first();

            if ($customer == null) {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid customer.",
                ]);
            }

            $session = Session::find($customer->session_id);

            if ($session == null) {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid Shop Source.",
                ]);
            }

            if ($request->customer_id == null || $request->customer_id == '') {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid customer.",
                ]);
            }

            if ($customer == null) {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid customer.",
                ]);
            }

            $contractId = $request->contractId;
            $customerId = $request->customer_id;

            $subscription_contract = SubscriptionContract::where('session_id', $session->id)
                ->where('shopify_contract_id', $contractId)
                ->where('shopify_customer_id', $customerId)
                ->first();

            if (isset($subscription_contract)) {
                $subscriptionOrderController = new SubscriptionOrderController();
                return $subscriptionOrderController->subscriptionOrderSkipCommon($session, $contractId);
            } else {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid customer!"
                ]);
            }

        } else {
            $data = [
                'status' => 'error',
                'message' => 'Invalid Shop Source'
            ];
        }
        return response()->json($data);

    }


    public function customerSubscriptionMoveAddress(Request $request)
    {
        if (isset($request->shop) && $request->shop != '') {
            $session = Session::where('shop', $request->shop)->first();

            if ($session == null) {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid Shop Source.",
                ]);
            }

            if ($request->customer_id == null || $request->customer_id == '') {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid customer.",
                ]);
            }

            $customer = Customer::with([
                'customer_addresses',
            ])
                ->where('session_id', $session->id)
                ->where('shopify_customer_id', $request->customer_id)->first();

            if ($customer == null) {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid customer.",
                ]);
            }

            $contractId = $request->contractId;
            $addressId = $request->addressId;
            $customerId = $request->customer_id;

            if (isset($addressId) && $addressId != "") {
                $dbCustomerAddress = CustomerAddress::where('shopify_address_id', $addressId)
                    ->where('shopify_customer_id', $customerId)->first();

                if (isset($dbCustomerAddress)) {
                    $subscriptionOrderController = new SubscriptionOrderController();
                    return $subscriptionOrderController->subscriptionMoveAddressCommon($session, $contractId, $addressId);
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
            $data = [
                'status' => 'error',
                'message' => 'Invalid Shop Source'
            ];
        }
        return response()->json($data);

    }

    public function subscriptionLinePropertiesEdit(Request $request)
    {
        if (isset($request->shop) && $request->shop != '') {
            $session = Session::where('shop', $request->shop)->first();

            if ($session == null) {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid Shop Source.",
                ]);
            }

            if ($request->customer_id == null || $request->customer_id == '') {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid customer.",
                ]);
            }

            $customer = Customer::with([
                'customer_addresses',
            ])
                ->where('session_id', $session->id)
                ->where('shopify_customer_id', $request->customer_id)->first();

            if ($customer == null) {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid customer.",
                ]);
            }


            $lineId = $request->lineId;
            $variantId = $request->variantId;
            $names = $request->name;
            $values = $request->value;

            $contractId = $request->contractId;
            $customerId = $request->customer_id;

            $subscription_contract = SubscriptionContract::where('session_id', $session->id)
                ->where('shopify_contract_id', $contractId)
                ->where('shopify_customer_id', $customerId)
                ->first();

            if (isset($subscription_contract)) {
                $subscriptionOrderController = new SubscriptionOrderController();
                return $subscriptionOrderController->subscriptionLinePropertiesEditCommon($session, $contractId, $lineId, $variantId, $names, $values);
            } else {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid customer!"
                ]);
            }

        } else {
            $data = [
                'status' => 'error',
                'message' => 'Invalid Shop Source'
            ];
        }
        return response()->json($data);

    }

    public function subscriptionNoteAttributes(Request $request)
    {
        if (isset($request->shop) && $request->shop != '') {
            $session = Session::where('shop', $request->shop)->first();

            if ($session == null) {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid Shop Source.",
                ]);
            }

            if ($request->customer_id == null || $request->customer_id == '') {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid customer.",
                ]);
            }

            $customer = Customer::with([
                'customer_addresses',
            ])
                ->where('session_id', $session->id)
                ->where('shopify_customer_id', $request->customer_id)->first();

            if ($customer == null) {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid customer.",
                ]);
            }


            $names = $request->name;
            $values = $request->value;

            $contractId = $request->contractId;
            $customerId = $request->customer_id;

            $subscription_contract = SubscriptionContract::where('session_id', $session->id)
                ->where('shopify_contract_id', $contractId)
                ->where('shopify_customer_id', $customerId)
                ->first();

            if (isset($subscription_contract)) {
                $subscriptionOrderController = new SubscriptionOrderController();
                return $subscriptionOrderController->subscriptionNoteAttributesCommon($session, $contractId, $names, $values);
            } else {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid customer!"
                ]);
            }

        } else {
            $data = [
                'status' => 'error',
                'message' => 'Invalid Shop Source'
            ];
        }
        return response()->json($data);

    }

    public function subscriptionNotes(Request $request)
    {
        if (isset($request->shop) && $request->shop != '') {
            $session = Session::where('shop', $request->shop)->first();

            if ($session == null) {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid Shop Source.",
                ]);
            }

            if ($request->customer_id == null || $request->customer_id == '') {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid customer.",
                ]);
            }

            $customer = Customer::with([
                'customer_addresses',
            ])
                ->where('session_id', $session->id)
                ->where('shopify_customer_id', $request->customer_id)->first();

            if ($customer == null) {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid customer.",
                ]);
            }


            $notes = $request->notes;

            $contractId = $request->contractId;
            $customerId = $request->customer_id;

            $subscription_contract = SubscriptionContract::where('session_id', $session->id)
                ->where('shopify_contract_id', $contractId)
                ->where('shopify_customer_id', $customerId)
                ->first();

            if (isset($subscription_contract)) {
                $subscriptionOrderController = new SubscriptionOrderController();
                return $subscriptionOrderController->subscriptionNotesCommon($session, $contractId, $notes);
            } else {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid customer!"
                ]);
            }

        } else {
            $data = [
                'status' => 'error',
                'message' => 'Invalid Shop Source'
            ];
        }
        return response()->json($data);

    }

    public function customerPaymentMethodUpdateStoreFront(Request $request)
    {
        if ((isset($request->shop) && $request->shop != '') || (isset($request->customer_id) && $request->customer_id != '')) {
            $customer = Customer::with([
                'customer_addresses',
            ])
                ->where('shopify_customer_id', $request->customer_id)->first();

            if ($customer == null) {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid customer.",
                ]);
            }

            $session = Session::find($customer->session_id);

            if ($session == null) {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid Shop Source.",
                ]);
            }

            if ($request->customer_id == null || $request->customer_id == '') {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid customer.",
                ]);
            }

            if ($customer == null) {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid customer.",
                ]);
            }

            $paymentMethodId = $request->paymentMethodId;

            $contractId = $request->contractId;
            $customerId = $request->customer_id;

            $subscription_contract = SubscriptionContract::where('session_id', $session->id)
                ->where('shopify_contract_id', $contractId)
                ->where('shopify_customer_id', $customerId)
                ->first();

            if (isset($subscription_contract)) {
                $subscriptionOrderController = new SubscriptionOrderController();
                return $subscriptionOrderController->subscriptionPaymentApi($session, $contractId, $paymentMethodId);
            } else {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid customer!"
                ]);
            }


        } else {
            $data = [
                'status' => 'error',
                'message' => 'Invalid Shop Source'
            ];
        }
        return response()->json($data);

    }

    public function customerDiscountRemoveStoreFront(Request $request)
    {
        if (isset($request->shop) && $request->shop != '') {
            $session = Session::where('shop', $request->shop)->first();

            if ($session == null) {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid Shop Source.",
                ]);
            }

            if ($request->customer_id == null || $request->customer_id == '') {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid customer.",
                ]);
            }

            $customer = Customer::with([
                'customer_addresses',
            ])
                ->where('session_id', $session->id)
                ->where('shopify_customer_id', $request->customer_id)->first();

            if ($customer == null) {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid customer.",
                ]);
            }


            $discountId = $request->discountId;

            $contractId = $request->contractId;
            $customerId = $request->customer_id;

            $subscription_contract = SubscriptionContract::where('session_id', $session->id)
                ->where('shopify_contract_id', $contractId)
                ->where('shopify_customer_id', $customerId)
                ->first();

            if (isset($subscription_contract)) {
                $subscriptionOrderController = new SubscriptionOrderController();
                return $subscriptionOrderController->subscriptionDiscountRemoveCommon($session, $contractId, $discountId);
            } else {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid customer!"
                ]);
            }

        } else {
            $data = [
                'status' => 'error',
                'message' => 'Invalid Shop Source'
            ];
        }
        return response()->json($data);

    }

    public function customerDiscountApplyStoreFront(Request $request)
    {
        if (isset($request->shop) && $request->shop != '') {
            $session = Session::where('shop', $request->shop)->first();

            if ($session == null) {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid Shop Source.",
                ]);
            }

            if ($request->customer_id == null || $request->customer_id == '') {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid customer.",
                ]);
            }

            $customer = Customer::with([
                'customer_addresses',
            ])
                ->where('session_id', $session->id)
                ->where('shopify_customer_id', $request->customer_id)->first();

            if ($customer == null) {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid customer.",
                ]);
            }


            $contractId = $request->contractId;
            $customerId = $request->customer_id;
            $discountCode = $request->discountCode;

            $subscription_contract = SubscriptionContract::where('session_id', $session->id)
                ->where('shopify_contract_id', $contractId)
                ->where('shopify_customer_id', $customerId)
                ->first();

            if (isset($subscription_contract)) {
                $exists = false;
                if (isset($subscription_contract->data)) {
                    $data = json_decode($subscription_contract->data);
                    if (isset($data->discounts) && isset($data->discounts->nodes) && !empty($data->discounts->nodes)) {
                        $exists = !empty(array_filter($data->discounts->nodes, function ($node) use ($discountCode) {
                            return isset($node->title) && $node->title === $discountCode;
                        }));
                    }
                }

                if ($exists == true) {
                    return response()->json([
                        'status' => 'error',
                        'message' => "Already this discount code is using for this subscription!"
                    ]);
                }


                $subscriptionOrderController = new SubscriptionOrderController();
                return $subscriptionOrderController->subscriptionDiscountApplyCommon($session, $contractId, $discountCode);
            } else {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid customer!"
                ]);
            }

        } else {
            $data = [
                'status' => 'error',
                'message' => 'Invalid Shop Source'
            ];
        }
        return response()->json($data);

    }

    public function customerApplyDiscountToCancellationFlowStoreFront(Request $request)
    {
        if (isset($request->shop) && $request->shop != '') {
            $session = Session::where('shop', $request->shop)->first();

            if ($session == null) {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid Shop Source.",
                ]);
            }

            if ($request->customer_id == null || $request->customer_id == '') {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid customer.",
                ]);
            }

            $customer = Customer::with([
                'customer_addresses',
            ])
                ->where('session_id', $session->id)
                ->where('shopify_customer_id', $request->customer_id)->first();

            if ($customer == null) {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid customer.",
                ]);
            }


            $contractId = $request->contractId;
            $customerId = $request->customer_id;
            $discountCode = $request->discountCode;
            $discountValue = intval($request->discount);

            $subscription_contract = SubscriptionContract::where('session_id', $session->id)
                ->where('shopify_contract_id', $contractId)
                ->where('shopify_customer_id', $customerId)
                ->first();
            $subscriptionOrderController = new SubscriptionOrderController();

            if (isset($subscription_contract)) {

                $exists = false;
                if (isset($subscription_contract->cancellation_discount_code_id)) {

//                     check existing assigned discount code detail
                    $discountCode = $subscriptionOrderController->createDiscountCodeDetailCommon($session, $subscription_contract->cancellation_discount_code_id);

                    $data = json_decode($subscription_contract->data);
                    if (isset($data->discounts) && isset($data->discounts->nodes) && !empty($data->discounts->nodes)) {
                        $exists = !empty(array_filter($data->discounts->nodes, function ($node) use ($discountCode) {
                            return isset($node->title) && $node->title === $discountCode;
                        }));
                    }
                }

                if ($exists == true) {
                    return response()->json([
                        'status' => 'error',
                        'message' => "Already the discount applied on this subscription!"
                    ]);
                }

                $createDiscount = $subscriptionOrderController->createDiscountForCancellationFlowCommon($session, $customerId, $discountValue);
                if (isset($createDiscount) && $createDiscount['status'] == 'success') {
                    $discountCode = $createDiscount['code'];
                    $response = $subscriptionOrderController->subscriptionDiscountApplyCommon($session, $contractId, $discountCode);
                    $response = json_decode($response->getContent(), true);
                    if (isset($response['status']) && $response['status'] == 'success') {
                        $subscription_contract->cancellation_discount_code_id = $createDiscount['discountId'];
                        $subscription_contract->save();
                    }
                    return response()->json([
                        'status' => $response['status'],
                        'message' => $response['message']
                    ]);
                }


            } else {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid customer!"
                ]);
            }

        } else {
            $data = [
                'status' => 'error',
                'message' => 'Invalid Shop Source'
            ];
        }
        return response()->json($data);

    }

    public function customerSubscriptionLineRemove(Request $request)
    {
        if (isset($request->shop) && $request->shop != '') {
            $session = Session::where('shop', $request->shop)->first();

            if ($session == null) {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid Shop Source.",
                ]);
            }

            if ($request->customer_id == null || $request->customer_id == '') {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid customer.",
                ]);
            }

            $customer = Customer::with([
                'customer_addresses',
            ])
                ->where('session_id', $session->id)
                ->where('shopify_customer_id', $request->customer_id)->first();

            if ($customer == null) {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid customer.",
                ]);
            }


            $lineId = $request->lineId;

            $contractId = $request->contractId;
            $customerId = $request->customer_id;

            $subscription_contract = SubscriptionContract::where('session_id', $session->id)
                ->where('shopify_contract_id', $contractId)
                ->where('shopify_customer_id', $customerId)
                ->first();

            if (isset($subscription_contract)) {
                $subscriptionOrderController = new SubscriptionOrderController();
                return $subscriptionOrderController->customerSubscriptionLineRemoveCommon($session, $contractId, $lineId);
            } else {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid customer!"
                ]);
            }

        } else {
            $data = [
                'status' => 'error',
                'message' => 'Invalid Shop Source'
            ];
        }
        return response()->json($data);

    }

    public function subscriptionAddLine(Request $request)
    {
        if (isset($request->shop) && $request->shop != '') {
            $session = Session::where('shop', $request->shop)->first();

            if ($session == null) {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid Shop Source.",
                ]);
            }

            if ($request->customer_id == null || $request->customer_id == '') {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid customer.",
                ]);
            }

            $customer = Customer::with([
                'customer_addresses',
            ])
                ->where('session_id', $session->id)
                ->where('shopify_customer_id', $request->customer_id)->first();

            if ($customer == null) {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid customer.",
                ]);
            }

            $price = $request->price;
            $qty = $request->qty;
            $variantId = $request->variantId;

            $contractId = $request->contractId;
            $customerId = $request->customer_id;

            $subscription_contract = SubscriptionContract::where('session_id', $session->id)
                ->where('shopify_contract_id', $contractId)
                ->where('shopify_customer_id', $customerId)
                ->first();

            if (isset($subscription_contract)) {
                $subscriptionOrderController = new SubscriptionOrderController();
                return $subscriptionOrderController->subscriptionAddLineCommon($session, $contractId, $price, $qty, $variantId);
            } else {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid customer!"
                ]);
            }

        } else {
            $data = [
                'status' => 'error',
                'message' => 'Invalid Shop Source'
            ];
        }
        return response()->json($data);

    }

    public function subscription_add_upsell_product(Request $request)
    {
        if (isset($request->shop) && $request->shop != '') {
            $session = Session::where('shop', $request->shop)->first();

            if ($session == null) {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid Shop Source.",
                ]);
            }

            if ($request->customer_id == null || $request->customer_id == '') {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid customer.",
                ]);
            }

            $customer = Customer::with([
                'customer_addresses',
            ])
                ->where('session_id', $session->id)
                ->where('shopify_customer_id', $request->customer_id)->first();

            if ($customer == null) {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid customer.",
                ]);
            }


            $purchase_option = $request->purchase_option; // one-time-subscription, one-time, subscription
            $selected_purchase_option = $request->selected_purchase_option; // one-time, subscription
            $sellingPlanId = $request->sellingPlanId;
            $sellingPlanName = $request->sellingPlanName;
            $sellingLineId = $request->sellingLineId;
            $one_time_discount_key = $request->one_time_discount_key;
            $one_time_discount_value = $request->one_time_discount_value;
            $subscription_discount_key = $request->subscription_discount_key;
            $subscription_discount_value = $request->subscription_discount_value;

            $price = $request->price;
            $qty = $request->qty;
            $variantId = $request->variantId;

            $contractId = $request->contractId;
            $customerId = $request->customer_id;

            if ($purchase_option == null) {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid purchase option.",
                ]);
            }

            $subscription_contract = SubscriptionContract::where('session_id', $session->id)
                ->where('shopify_contract_id', $contractId)
                ->where('shopify_customer_id', $customerId)
                ->first();

            if (isset($subscription_contract)) {

                if ($selected_purchase_option == 'one-time') {

                }

                $params = [
                    'price' => $price,
                    'qty' => $qty,
                    'variantId' => $variantId,
                    'selected_purchase_option' => $selected_purchase_option,
                    'sellingPlanId' => $sellingPlanId,
                    'sellingPlanName' => $sellingPlanName,
                    'sellingLineId' => $sellingLineId,
                    'one_time_discount_key' => $one_time_discount_key,
                    'one_time_discount_value' => $one_time_discount_value,
                    'subscription_discount_key' => $subscription_discount_key,
                    'subscription_discount_value' => $subscription_discount_value,
                ];

//                dump([
//                    'request' => $request->all(),
//                    'params' => $params,
//                ]);

                $subscriptionOrderController = new SubscriptionOrderController();

                $res = $subscriptionOrderController->subscriptionUpsellAddLineCommon($session, $contractId, $params);
                $res = json_decode($res->getContent(), true);
                if($res['status'] == 'success'){
                    return response()->json([
                        'status' => 'success',
                        'message' => "Product added successfully to the subscription!"
                    ]);
                }else{
                    return response()->json([
                        'status' => 'error',
                        'message' => $res['message']
                    ]);
                }

            } else {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid customer!"
                ]);
            }

        } else {
            $data = [
                'status' => 'error',
                'message' => 'Invalid Shop Source'
            ];
        }
        return response()->json($data);

    }

    public function subscriptionSwapLine(Request $request)
    {
        if (isset($request->shop) && $request->shop != '') {
            $session = Session::where('shop', $request->shop)->first();

            if ($session == null) {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid Shop Source.",
                ]);
            }

            if ($request->customer_id == null || $request->customer_id == '') {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid customer.",
                ]);
            }

            $customer = Customer::with([
                'customer_addresses',
            ])
                ->where('session_id', $session->id)
                ->where('shopify_customer_id', $request->customer_id)->first();

            if ($customer == null) {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid customer.",
                ]);
            }

            $lineId = $request->lineId;
            $variantId = $request->variantId;

            $contractId = $request->contractId;
            $customerId = $request->customer_id;
            $currentPrice = $request->currentPrice;

            $subscription_contract = SubscriptionContract::where('session_id', $session->id)
                ->where('shopify_contract_id', $contractId)
                ->where('shopify_customer_id', $customerId)
                ->first();

            if (isset($subscription_contract)) {
                $subscriptionOrderController = new SubscriptionOrderController();
                return $subscriptionOrderController->subscriptionSwapProductCommon($session, $contractId, $lineId, $variantId,$currentPrice,'customer');
            } else {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid customer!"
                ]);
            }

        } else {
            $data = [
                'status' => 'error',
                'message' => 'Invalid Shop Source'
            ];
        }
        return response()->json($data);

    }

    public function subscriptionEditAddress(Request $request)
    {
        if (isset($request->shop) && $request->shop != '') {
            $session = Session::where('shop', $request->shop)->first();

            if ($session == null) {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid Shop Source.",
                ]);
            }

            if ($request->customer_id == null || $request->customer_id == '') {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid customer.",
                ]);
            }

            $customer = Customer::with([
                'customer_addresses',
            ])
                ->where('session_id', $session->id)
                ->where('shopify_customer_id', $request->customer_id)->first();

            if ($customer == null) {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid customer.",
                ]);
            }


            $contractId = $request->contractId;
            $customerId = $request->customer_id;

            $subscription_contract = SubscriptionContract::where('session_id', $session->id)
                ->where('shopify_contract_id', $contractId)
                ->where('shopify_customer_id', $customerId)
                ->first();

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

            if (isset($subscription_contract)) {
                $subscriptionOrderController = new SubscriptionOrderController();
                return $subscriptionOrderController->subscriptionEditAddressCommon($session, $contractId, $addresses);
            } else {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid customer!"
                ]);
            }

        } else {
            $data = [
                'status' => 'error',
                'message' => 'Invalid Shop Source'
            ];
        }
        return response()->json($data);

    }

    public function customerProductEditQuantityStoreFront(Request $request)
    {
        if (isset($request->shop) && $request->shop != '') {
            $session = Session::where('shop', $request->shop)->first();

            if ($session == null) {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid Shop Source.",
                ]);
            }

            if ($request->customer_id == null || $request->customer_id == '') {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid customer.",
                ]);
            }

            $customer = Customer::with([
                'customer_addresses',
            ])
                ->where('session_id', $session->id)
                ->where('shopify_customer_id', $request->customer_id)->first();

            if ($customer == null) {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid customer.",
                ]);
            }


            $lineId = $request->lineId;
            $quantity = $request->quantity;
            $currentPrice = $request->recurringPrice;
            $variantId = $request->variantId;


            $contractId = $request->contractId;
            $customerId = $request->customer_id;

            $subscription_contract = SubscriptionContract::where('session_id', $session->id)
                ->where('shopify_contract_id', $contractId)
                ->where('shopify_customer_id', $customerId)
                ->first();

            if (isset($subscription_contract)) {
                $subscriptionOrderController = new SubscriptionOrderController();
                return $subscriptionOrderController->subscriptionEditProductCommon($contractId, $lineId, $quantity, $currentPrice, $variantId, $session);
            } else {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid customer!"
                ]);
            }

        } else {
            $data = [
                'status' => 'error',
                'message' => 'Invalid Shop Source'
            ];
        }
        return response()->json($data);

    }

    public function customerAddressesCreateStoreFront(Request $request)
    {
        if (isset($request->shop) && $request->shop != '') {
            $session = Session::where('shop', $request->shop)->first();

            if ($session == null) {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid Shop Source.",
                ]);
            }

            if ($request->customer_id == null || $request->customer_id == '') {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid customer.",
                ]);
            }

            $customer = Customer::with([
                'customer_addresses',
            ])
                ->where('session_id', $session->id)
                ->where('shopify_customer_id', $request->customer_id)->first();

            if ($customer == null) {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid customer.",
                ]);
            }

            $customerId = $customer->shopify_customer_id;

            $addresses_array =
                [
                    'address' => [
                        'address1' => $request->address1,
                        'address2' => isset($request->address2) ? $request->address2 : null,
                        'city' => isset($request->city) ? $request->city : null,
                        'company' => isset($request->company) ? $request->company : null,
                        'country_code' => isset($request->country_code) ? $request->country_code : null,
                        'first_name' => isset($request->first_name) ? $request->first_name : null,
                        'last_name' => isset($request->last_name) ? $request->last_name : null,
                        'phone' => isset($request->phone) ? $request->phone : null,
                        'province_code' => isset($request->province_code) ? $request->province_code : null,
                        'province' => isset($request->province) ? $request->province : null,
                        'country' => isset($request->country) ? $request->country : null,
                        'zip' => isset($request->zip) ? $request->zip : null,
                        'default' => isset($request->default) ? $request->default : false,
                    ]
                ];

        } else {
            $data = [
                'status' => 'error',
                'message' => 'Invalid Shop Source'
            ];
        }
        return response()->json($data);

    }

    public function customerAddressesUpdateStoreFront(Request $request)
    {
        if (isset($request->shop) && $request->shop != '') {
            $session = Session::where('shop', $request->shop)->first();

            if ($session == null) {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid Shop Source.",
                ]);
            }

            if ($request->customer_id == null || $request->customer_id == '') {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid customer.",
                ]);
            }

            $shopifyAddressId = $request->shopify_address_id;

            if ($shopifyAddressId == null || $shopifyAddressId == '') {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid address id.",
                ]);
            }

            $customer = Customer::with([
                'customer_addresses',
            ])->whereHas('customer_addresses', function ($p) use ($shopifyAddressId) {
                $p->where('shopify_address_id', $shopifyAddressId);
            })
                ->where('session_id', $session->id)
                ->where('shopify_customer_id', $request->customer_id)->first();

            if ($customer == null) {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid customer.",
                ]);
            }

            $customerId = $customer->shopify_customer_id;

            $addresses_array =
                [
                    'address' => [
                        'address1' => $request->address1,
                        'address2' => isset($request->address2) ? $request->address2 : null,
                        'city' => isset($request->city) ? $request->city : null,
                        'company' => isset($request->company) ? $request->company : null,
                        'country_code' => isset($request->country_code) ? $request->country_code : null,
                        'first_name' => isset($request->first_name) ? $request->first_name : null,
                        'last_name' => isset($request->last_name) ? $request->last_name : null,
                        'phone' => isset($request->phone) ? $request->phone : null,
                        'province_code' => isset($request->province_code) ? $request->province_code : null,
                        'province' => isset($request->province) ? $request->province : null,
                        'country' => isset($request->country) ? $request->country : null,
                        'zip' => isset($request->zip) ? $request->zip : null,
                        'default' => isset($request->default) ? $request->default : false,
                    ]
                ];

        } else {
            $data = [
                'status' => 'error',
                'message' => 'Invalid Shop Source'
            ];
        }
        return response()->json($data);

    }

    public function customerAddressesDeleteStoreFront(Request $request)
    {
        if (isset($request->shop) && $request->shop != '') {
            $session = Session::where('shop', $request->shop)->first();

            if ($session == null) {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid Shop Source.",
                ]);
            }

            if ($request->customer_id == null || $request->customer_id == '') {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid customer.",
                ]);
            }

            $shopifyAddressId = $request->shopify_address_id;

            if ($shopifyAddressId == null || $shopifyAddressId == '') {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid address id.",
                ]);
            }

            $customer = Customer::with([
                'customer_addresses',
            ])->whereHas('customer_addresses', function ($p) use ($shopifyAddressId) {
                $p->where('shopify_address_id', $shopifyAddressId);
            })
                ->where('session_id', $session->id)
                ->where('shopify_customer_id', $request->customer_id)->first();

            if ($customer == null) {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid customer.",
                ]);
            }

            $customerId = $customer->shopify_customer_id;

            $customer_address = CustomerAddress::where('session_id', $session->id)
                ->where('shopify_address_id', $shopifyAddressId)
                ->where('shopify_customer_id', $customerId)
                ->first();

        } else {
            $data = [
                'status' => 'error',
                'message' => 'Invalid Shop Source'
            ];
        }
        return response()->json($data);

    }

    public function customerDetailUpdateStoreFront(Request $request)
    {
        if (isset($request->shop) && $request->shop != '') {
            $session = Session::where('shop', $request->shop)->first();

            if ($session == null) {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid Shop Source.",
                ]);
            }

            if ($request->customer_id == null || $request->customer_id == '') {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid customer.",
                ]);
            }

            $customer = Customer::with([
                'customer_addresses',
            ])
                ->where('session_id', $session->id)
                ->where('shopify_customer_id', $request->customer_id)->first();

            if ($customer == null) {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid customer.",
                ]);
            }

            $customerId = $customer->shopify_customer_id;
            $firstName = $request->firstName;
            $lastName = $request->lastName;
            $email = $request->email;
            $phone = $request->phone;

            $subscriptionOrderController = new SubscriptionOrderController();
            return $subscriptionOrderController->subscriptionDetailUpdateCommon($customerId, $session, $firstName, $lastName, $email, $phone);

        } else {
            $data = [
                'status' => 'error',
                'message' => 'Invalid Shop Source'
            ];
        }
        return response()->json($data);

    }

    public function customerCancelSubscriptionStoreFront(Request $request)
    {
        if ((isset($request->shop) && $request->shop != '') || (isset($request->customer_id) && $request->customer_id != '')) {
            $customer = Customer::with([
                'customer_addresses',
            ])
                ->where('shopify_customer_id', $request->customer_id)->first();

            if ($customer == null) {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid customer.",
                ]);
            }

            $session = Session::find($customer->session_id);

            if ($session == null) {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid Shop Source.",
                ]);
            }

            if ($request->customer_id == null || $request->customer_id == '') {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid customer.",
                ]);
            }

            if ($customer == null) {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid customer.",
                ]);
            }

            $contractId = $request->contractId;
            $customerId = $request->customer_id;

            $cancel_reason = $request->cancel_reason;


            $subscription_contract = SubscriptionContract::where('session_id', $session->id)
                ->where('shopify_contract_id', $contractId)
                ->where('shopify_customer_id', $customerId)
                ->first();

            if (isset($subscription_contract)) {
                $subscriptionOrderController = new SubscriptionOrderController();
                return $subscriptionOrderController->subscriptionCancelCommon($contractId, $session, $cancel_reason);
            } else {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid customer!"
                ]);
            }


        } else {
            $data = [
                'status' => 'error',
                'message' => 'Invalid Shop Source'
            ];
        }
        return response()->json($data);

    }

    public function customerActiveSubscriptionStoreFront(Request $request)
    {
        if ((isset($request->shop) && $request->shop != '') || (isset($request->customer_id) && $request->customer_id != '')) {
            $customer = Customer::with([
                'customer_addresses',
            ])
                ->where('shopify_customer_id', $request->customer_id)->first();

            if ($customer == null) {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid customer.",
                ]);
            }

            $session = Session::find($customer->session_id);

            if ($session == null) {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid Shop Source.",
                ]);
            }

            if ($request->customer_id == null || $request->customer_id == '') {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid customer.",
                ]);
            }

            if ($customer == null) {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid customer.",
                ]);
            }

            $contractId = $request->contractId;
            $customerId = $request->customer_id;


            $subscription_contract = SubscriptionContract::where('session_id', $session->id)
                ->where('shopify_contract_id', $contractId)
                ->where('shopify_customer_id', $customerId)
                ->first();

            if (isset($subscription_contract)) {
                $subscriptionOrderController = new SubscriptionOrderController();
                return $subscriptionOrderController->subscriptionActiveCommon($contractId, $session);
            } else {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid customer!"
                ]);
            }


        } else {
            $data = [
                'status' => 'error',
                'message' => 'Invalid Shop Source'
            ];
        }
        return response()->json($data);

    }

    public function customerPauseSubscriptionStoreFront(Request $request)
    {
        if ((isset($request->shop) && $request->shop != '') || (isset($request->customer_id) && $request->customer_id != '')) {
            $customer = Customer::with([
                'customer_addresses',
            ])
                ->where('shopify_customer_id', $request->customer_id)->first();

            if ($customer == null) {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid customer.",
                ]);
            }

            $session = Session::find($customer->session_id);

            if ($session == null) {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid Shop Source.",
                ]);
            }

            if ($request->customer_id == null || $request->customer_id == '') {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid customer.",
                ]);
            }

            if ($customer == null) {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid customer.",
                ]);
            }

            $contractId = $request->contractId;
            $customerId = $request->customer_id;


            $subscription_contract = SubscriptionContract::where('session_id', $session->id)
                ->where('shopify_contract_id', $contractId)
                ->where('shopify_customer_id', $customerId)
                ->first();

            if (isset($subscription_contract)) {
                $subscriptionOrderController = new SubscriptionOrderController();
                return $subscriptionOrderController->subscriptionPauseCommon($contractId, $session);
            } else {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid customer!"
                ]);
            }


        } else {
            $data = [
                'status' => 'error',
                'message' => 'Invalid Shop Source'
            ];
        }
        return response()->json($data);

    }

    public function customer_subscription_customer_portal(Request $request)
    {
        if ((isset($request->shop) && $request->shop != '') || (isset($request->customer_id) && $request->customer_id != '')) {
            $customer = Customer::with([
                'customer_addresses',
            ])
                ->where('shopify_customer_id', $request->customer_id)->first();

            if ($customer == null) {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid customer.",
                ]);
            }

            $session = Session::find($customer->session_id);

            if ($session == null) {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid Shop Source.",
                ]);
            }

            if ($request->customer_id == null || $request->customer_id == '') {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid customer.",
                ]);
            }

            $cancellation_flow = CancellationFlow::where('session_id', $session->id)->first();
            $customer_portal = CustomerPortal::where('session_id', $session->id)->first();
            $payment_setting = PaymentSetting::where('session_id', $session->id)->first();
            $subscription_widget = SubscriptionWidget::where('session_id', $session->id)->first();
            $advanced_customer_portal = AdvancedCustomerPortal::where('session_id', $session->id)->first();

            $subscription_translation = SubscriptionTranslation::where('session_id', $session->id)->first();
            $language_subscription_translation = LanguageSubscriptionTranslation::where('session_id', $session->id)
                ->get();
            $portal_templates = PortalTemplate::where('session_id', $session->id)
                ->get();

            $data = [
                'advanced_customer_portal' => $advanced_customer_portal,
                'payment_setting' => $payment_setting,
                'portal_templates' => $portal_templates,
                'cancellation_flow' => $cancellation_flow,
                'subscription_widget' => $subscription_widget,
                'customer_portal' => $customer_portal,
                'subscription_translation' => $subscription_translation,
                'language_subscription_translation' => $language_subscription_translation,
                'customer' => $customer
            ];


        } else {
            $data = [
                'status' => 'error',
                'message' => 'Invalid Shop Source'
            ];
        }
        return response()->json($data);

    }

    public function customer_subscription_upsell(Request $request)
    {
        if (isset($request->shop) && $request->shop != '') {
            $session = Session::where('shop', $request->shop)->first();

            if ($session == null) {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid Shop Source.",
                ]);
            }

            if ($request->customer_id == null || $request->customer_id == '') {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid customer.",
                ]);
            }

            if ($request->contractId == null || $request->contractId == '') {
                return response()->json([
                    'status' => 'error',
                    'message' => "Subscription contract id required!",
                ]);
            }

            $customer = Customer::with([
                'customer_addresses',
            ])
                ->where('session_id', $session->id)
                ->where('shopify_customer_id', $request->customer_id)->first();

            if ($customer == null) {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid customer.",
                ]);
            }
            $contractId = "gid://shopify/SubscriptionContract/$request->contractId";

            $subscriptionOrderController = new SubscriptionOrderController();
            $subscription_detail = $subscriptionOrderController->subscriptionDetailedContractSync($contractId, $session);

            $upsell_profiles = CustomerPortalUpsellProfile::where('session_id', $session->id)->orderBy('priority','asc')->get();
            $general_upsell_profile = CustomerPortalUpsell::where('session_id', $session->id)->first();

            $data = [
                'subscription_detail' => $subscription_detail,
                'upsell_profiles' => $upsell_profiles,
                'general_upsell_profile' => $general_upsell_profile,
            ];

            return response()->json($data);

            if(isset($general_upsell_profile)){
                $customerPermissions = isset($general_upsell_profile->customer_permissions) ? json_decode($general_upsell_profile->customer_permissions) : null;
                $generalUpsellProfileData = isset($general_upsell_profile->general_upsell_profile_data) ? json_decode($general_upsell_profile->general_upsell_profile_data) : null;

                $oneTimePurchase = false;
                $addProductsToSubscription = false;

                $filteredProducts = false;

                if(isset($customerPermissions) && !empty($customerPermissions)){
                    $oneTimePurchase = in_array('oneTimePurchase',$customerPermissions);
                    $addProductsToSubscription = in_array('addProductsToSubscription',$customerPermissions);
                }
                if( ($oneTimePurchase == true || $addProductsToSubscription == true)
                    && isset($generalUpsellProfileData) && !empty($generalUpsellProfileData) )
                {
                    $excludedProducts = isset($generalUpsellProfileData->excludedProducts) ? $generalUpsellProfileData->excludedProducts : null;
                    $recommendedProducts = isset($generalUpsellProfileData->recommendedProducts) ? $generalUpsellProfileData->recommendedProducts : null;
                    if(isset($excludedProducts) && !empty($excludedProducts)
                        && isset($recommendedProducts) && !empty($recommendedProducts)
                    ){
                        // Assuming the provided data structure is stored in $data
                        $recommendedProducts = collect($recommendedProducts);
                        $excludedProducts = collect($excludedProducts);

// Flatten the excluded variants for easier comparison
                        $excludedVariants = $excludedProducts->flatMap(function ($product) {
                            return collect($product->product_variants)->map(function ($variant) use ($product) {
                                return [
                                    'shopify_product_id' => $product->shopify_product_id,
                                    'shopify_variant_id' => $variant->shopify_variant_id,
                                ];
                            });
                        });

// Filter out excluded variants from recommended products
                        $filteredProducts = $recommendedProducts->map(function ($product) use ($excludedVariants) {
                            $product->product_variants = collect($product->product_variants)->reject(function ($variant) use ($product, $excludedVariants) {
                                return $excludedVariants->contains(function ($excludedVariant) use ($product, $variant) {
                                    return $excludedVariant['shopify_product_id'] == $product->shopify_product_id &&
                                        $excludedVariant['shopify_variant_id'] == $variant->shopify_variant_id;
                                });
                            })->values(); // Reindex after filtering

                            return $product;
                        })->filter(function ($product) {
                            // Remove products with no variants left after filtering
                            return count($product->product_variants) > 0;
                        })->values(); // Reindex after filtering


                    }


                }

                dd($customerPermissions,$generalUpsellProfileData,$general_upsell_profile);

                $data = [
                    'subscription_detail' => $subscription_detail,
                    'upsell_profiles' => $upsell_profiles,
                    'general_upsell_profile' => $general_upsell_profile,
                ];
            }else{
                $data = [
                    'status'=>'error',
                    'message'=>'Subscription upsell permission denied!'
                ];
            }


        } else {
            $data = [
                'status' => 'error',
                'message' => 'Invalid Shop Source'
            ];
        }
        return response()->json($data);

    }

    public function customer_subscription_product_variants(Request $request)
    {
        if (isset($request->shop) && $request->shop != '') {
            $session = Session::where('shop', $request->shop)->first();

            if ($session == null) {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid Shop Source.",
                ]);
            }

            if ($request->customer_id == null || $request->customer_id == '') {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid customer.",
                ]);
            }

            $customer = Customer::with([
                'customer_addresses',
            ])
                ->where('session_id', $session->id)
                ->where('shopify_customer_id', $request->customer_id)->first();

            if ($customer == null) {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid customer.",
                ]);
            }

            $products = Product::with('variants')->whereNull('session_service_id')
                ->where('session_id', $session->id)->newQuery();

            if (isset($request->product_id)) {
                $products->where('shopify_product_id', $request->product_id);
            }

            if (isset($request->search) && $request->search != "") {
                $products->where('title', 'like', '%' . $request->search . '%');
            }
            $products = $products->orderBy('title', 'asc')->paginate(30);
            return response()->json([
                'products' => $products,
                'search' => $request->search
            ]);


        } else {
            $data = [
                'status' => 'error',
                'message' => 'Invalid Shop Source'
            ];
        }
        return response()->json($data);

    }

    public function globoProductOptionSets(Request $request)
    {
        if (isset($request->shop) && $request->shop != '') {
            $session = Session::where('shop', $request->shop)->first();

            if ($session == null) {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid Shop Source.",
                ]);
            }
            $productId = $request->product_id;

            if ($productId == null || $productId == '') {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid product id.",
                ]);
            }

            $product = Product::with('variants')->where('session_id', $session->id)
                ->where('shopify_product_id', $productId)->first();

            if ($product == null) {
                return response()->json([
                    'status' => 'error',
                    'message' => "Invalid product.",
                ]);
            }

            return response()->json([
                'product' => $product,
                'search' => $request->search
            ]);
        } else {
            $data = [
                'status' => 'error',
                'message' => 'Invalid Shop Source'
            ];
        }
        return response()->json($data);
    }
}