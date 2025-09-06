<?php

namespace App\Http\Controllers;

use App\Models\AppSetup;
use App\Models\CancellationFlow;
use App\Models\CustomerPortal;
use App\Models\Order;
use App\Models\PaymentRetry;
use App\Models\PrivacyData;
use App\Models\ReturnNotification;
use App\Models\ReturnNotificationContent;
use App\Models\ReturnPackagingSlip;
use App\Models\SubscriptionInventorySetting;
use App\Models\SubscriptionWebNotification;
use App\Models\SubscriptionWidget;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    public $helper;
    public $trans_contr;

    function __construct()
    {
        $this->helper = new HelperController();
        $this->trans_contr = new TranslationController();
    }

    public function index(Request $request)
    {

        $session = $this->helper->getShop($request);

        $checkCurrentTheme = $this->helper->checkCurrentTheme($session->shop);

        $this->trans_contr->sync_scopes($session);

        if ($session->currency == null || $session->shopify_shop_id == null || $session->currency_symbol == null || $session->shop_owner == null || $session->shop_name == null || $session->user_email == null) {
            $session = $this->shopData($session);
        }

        $cancellationFlow = CancellationFlow::where('session_id', $session->id)->first();
        if ($cancellationFlow == null) {
            $this->createCancellationFlow($session);
        }
        $subscriptionInventorySetting = SubscriptionInventorySetting::where('session_id', $session->id)->first();
        if ($subscriptionInventorySetting == null) {
            $this->createSubscriptionInventorySetting($session);
        }
        $subscriptionPaymentRetry = PaymentRetry::where('session_id', $session->id)->first();
        if ($subscriptionPaymentRetry == null) {
            $this->createSubscriptionPaymentRetrySetting($session);
        }

        $payment_setting_controller = new PaymentSettingController();
        $subscription_widget = SubscriptionWidget::where('session_id', $session->id)->first();
        if ($subscription_widget == null) {
            $dataArray = $this->subscriptionWidgetData();
            $subscription_widget = new SubscriptionWidget();
            $subscription_widget->session_id = $session->id;
            $subscription_widget->data = json_encode($dataArray);
            $subscription_widget->save();

            $payment_setting_controller->createUpdateSubscriptionGeneralMetaFields($session);
        }

        $customer_portal = CustomerPortal::where('session_id', $session->id)->first();
        if ($customer_portal == null) {
            $dataArray = $this->customerPortalData();
            $dataArray2 = $this->customerPortalData2();
            $customer_portal = new CustomerPortal();
            $customer_portal->session_id = $session->id;
            $customer_portal->data = json_encode($dataArray);
            $customer_portal->general_data = json_encode($dataArray2);
            $customer_portal->save();

            $payment_setting_controller->createUpdateSubscriptionGeneralMetaFields($session);
        }

        if ($session->currentAppInstallationId == null) {
            $this->getAppInstalledGlobalId($session);
        }

        $dashboardItems = [
            [
                "image" => "Subscription",
                "icon" => "MoneyMinor",
                "title" => "Subscription",
                "description" => "Your all-in-one solution for growth & retention.",
                "navigateTo" => "/",
                "selected_app" => "Subscription",
                "status" => $session->subscription,
                "type" => 'subscription',
            ]
        ];

        $billing_url = null;
        unset($session['access_token']);
        $data = [
            'session' => $session,
            "checkCurrentTheme" => $checkCurrentTheme,
            'dashboardItems' => $dashboardItems,
            'billing_url' => $billing_url,
        ];
        return response()->json($data);

    }

    public function app_setup_detail(Request $request)
    {

        $session = $this->helper->getShop($request);
        $app_setup = AppSetup::where('session_id',$session->id)->first();
        $data = [
            'app_setup' => $app_setup
        ];
        return response()->json($data);

    }

    public function module_status_update(Request $request)
    {

        $session = $this->helper->getShop($request);

        if ($request->type == 'subscription') {
            if (intval($request->status) == 1) {
                try {
                    $bundleController = new SubscriptionBundleController();
                    $bundleController->createUpdateTemplate($session);
                } catch (\Exception $exception) {

                }
                try {
                    $defaultDataController = new DefaultDataController();
                    $defaultDataController->saveSubscriptionDefaultTranslationData($session);
                    $defaultDataController->saveSubscriptionDefaultPortalTemplatesData($session);
                } catch (\Exception $exception) {

                }
                try {
                    $slackController = new SlackController();
                    $slackController->createGeneralSlackNotifications($session->id);
                }catch (\Exception $exception){

                }
                try {
                    $SubscriptionNotificationController = new SubscriptionNotificationController();
                    $SubscriptionNotificationController->createDefaultGeneralWebNotifications($session);
                }catch (\Exception $exception){

                }
            }
            $session->subscription = intval($request->status);
        }

        $session->save();

        $widgetController = new WidgetController();
        $widgetController->createUpdateShopWidgetStatuses($session);

        unset($session['access_token']);
        return response()->json([
            'status' => 'success',
            'message' => 'Successfully saved!',
            'session' => $session,
        ]);
    }

    public function subscription_dashboard(Request $request)
    {

        $session = $this->helper->getShop($request);

        $location_controller = new LocationController();
        $location_controller->syncLocationCommon($session);

        $checkCurrentTheme = $this->helper->checkCurrentTheme($session->shop);

        $this->setDefaultSettings($session);


        // Determine the date range
        $date_range = null;

        if ($request->filled('search')) {
            $dateFilter = $request->input('search');
            $start_date = Carbon::parse($request->search_start_date)->startOfDay();
            $end_date = Carbon::parse($request->search_end_date)->endOfDay();

            if ($dateFilter == 'Last 7 days') {
                $date_range = [Carbon::now()->subDays(7), Carbon::now()];
            } elseif ($dateFilter == 'Today') {
                $date_range = [Carbon::now()->startOfDay(), Carbon::now()->endOfDay()];
            } elseif ($dateFilter == 'Last 30 days') {
                $date_range = [Carbon::now()->subDays(30), Carbon::now()];
            } elseif ($dateFilter == 'Last 60 days') {
                $date_range = [Carbon::now()->subDays(60), Carbon::now()];
            } elseif ($dateFilter == 'Last 90 days') {
                $date_range = [Carbon::now()->subDays(90), Carbon::now()];
            } elseif ($dateFilter == 'Custom') {
                $date_range = [$start_date, $end_date];
            }
        }

        // Base query for filtering
        $baseQuery = Order::where('session_id', $session->id);

        if ($date_range) {
            $baseQuery->whereBetween('created_at', $date_range);
        }

        // Calculate metrics for subscription orders
        $subscriptionOrders = clone $baseQuery;
        $subscriptionOrders->where('isSubscriptionOrder', 1);

        $subscriptionMetrics = [
            'sales' => round($subscriptionOrders->sum('totalReceived'), 2),
            'count' => $subscriptionOrders->count(),
        ];
        $subscriptionMetrics['aov'] = $subscriptionMetrics['count'] > 0
            ? round($subscriptionMetrics['sales'] / $subscriptionMetrics['count'], 2)
            : 0;

        // Calculate metrics for non-subscription orders
        $nonSubscriptionOrders = clone $baseQuery;
        $nonSubscriptionOrders->where('isSubscriptionOrder', '!=', 1);

        $nonSubscriptionMetrics = [
            'sales' => round($nonSubscriptionOrders->sum('totalReceived'), 2),
            'count' => $nonSubscriptionOrders->count(),
        ];
        $nonSubscriptionMetrics['aov'] = $nonSubscriptionMetrics['count'] > 0
            ? round($nonSubscriptionMetrics['sales'] / $nonSubscriptionMetrics['count'], 2)
            : 0;

        // Calculate metrics for all orders
        $totalOrderCount = $baseQuery->count();

        $allMetrics = [
            'sales' => round($baseQuery->sum('totalReceived'), 2),
            'count' => $totalOrderCount,
        ];
        $allMetrics['aov'] = $totalOrderCount > 0
            ? round($allMetrics['sales'] / $totalOrderCount, 2)
            : 0;

        // Calculate percentage contributions
        $subscriptionPercentage = $totalOrderCount > 0
            ? round(($subscriptionMetrics['count'] / $totalOrderCount) * 100, 2)
            : 0;

        $nonSubscriptionPercentage = $totalOrderCount > 0
            ? round(($nonSubscriptionMetrics['count'] / $totalOrderCount) * 100, 2)
            : 0;

        // Generate barData
        $barData = Order::selectRaw("
            DATE(created_at) as date,
            SUM(CASE WHEN isSubscriptionOrder = 1 THEN totalReceived ELSE 0 END) as Subscription,
            SUM(CASE WHEN isSubscriptionOrder != 1 THEN totalReceived ELSE 0 END) as non_subscription
        ")
            ->where('session_id', $session->id)
            ->when($date_range, function ($query) use ($date_range) {
                $query->whereBetween('created_at', $date_range);
            })
            ->groupBy('date')
            ->get()
            ->map(function ($item) {
                return [
                    'name' => $item->date,
                    'Subscription' => round($item->Subscription, 2),
                    'Non Subscription' => round($item->non_subscription, 2),
                ];
            });

        unset($session['access_token']);

        // Prepare response
        return response()->json([
            "checkCurrentTheme" => $checkCurrentTheme,
            'subscription' => [
                'metrics' => $subscriptionMetrics,
                'percentage' => round($subscriptionPercentage, 2),
            ],
            'non_subscription' => [
                'metrics' => $nonSubscriptionMetrics,
                'percentage' => round($nonSubscriptionPercentage, 2),
            ],
            'all_orders' => [
                'metrics' => $allMetrics,
            ],
            'bar_data' => $barData,
            'session' => $session,
        ]);
    }

    public function shopData($session)
    {
        $shop_data_api_res = $this->shopDataCommon($session);
        if (isset($shop_data_api_res)) {
            $shopId = intval(explode('gid://shopify/Shop/', $shop_data_api_res->id)[1]);

            $currencySymbol = isset($shop_data_api_res->currencyFormats)
                && isset($shop_data_api_res->currencyFormats->moneyFormat) ? explode('{{amount}}', $shop_data_api_res->currencyFormats->moneyFormat)[0] : null;
            $session->currency = $shop_data_api_res->currencyCode;
            $session->currency_symbol = $currencySymbol;
            $session->shop_owner = $shop_data_api_res->shopOwnerName;
            $session->shop_name = $shop_data_api_res->name;
            $session->user_email = $shop_data_api_res->email;
            $session->shopify_shop_id = isset($shopId) && $shopId != 0 ? $shopId : null;
            $session->save();
        }
        return $session;

    }

    public function shopDataCommon($session)
    {
        try {
            $shopQuery = <<<QUERY
{
  shop {
    name
    currencyCode
    currencyFormats {
      moneyFormat
    }
    contactEmail
    email
    id
    plan {
      displayName
      shopifyPlus
      partnerDevelopment
    }
    shopOwnerName
  }
}
QUERY;
            $shopRes = $this->helper->getShopLatestApi($session->shop)->graph($shopQuery);
            if ($shopRes['errors'] == false) {
                $shopRes = json_decode(json_encode($shopRes['body']['data']), false);
                if (isset($shopRes) && isset($shopRes->shop)) {
                    return $shopRes->shop;
                }
            }
            return null;
        } catch (\Exception $exception) {
            return null;
        }
    }

    public function createCancellationFlow($session)
    {
//        $data = [
//            "askCancellationReason" => true,
//            "reasons" => [
//                [
//                    "id" => 1,
//                    "reason" => "I don’t use the product",
//                    "offer" => "No offer",
//                    "suggestedFrequency" => "Closest Frequencies",
//                    "cooldownPeriod" => null,
//                    "discount" => "5",
//                    "orders" => "1",
//                    "feedbackRequest" => true
//                ],
//                [
//                    "id" => 3,
//                    "reason" => "I receive it too early or too late",
//                    "offer" => "Swap product",
//                    "suggestedFrequency" => "Closest Frequencies",
//                    "cooldownPeriod" => null,
//                    "discount" => "5",
//                    "orders" => "1",
//                    "feedbackRequest" => true
//                ],
//                [
//                    "id" => 2,
//                    "reason" => "It’s too expensive",
//                    "offer" => "No offer",
//                    "suggestedFrequency" => "Closest Frequencies",
//                    "cooldownPeriod" => null,
//                    "discount" => "5",
//                    "orders" => "1",
//                    "feedbackRequest" => true
//                ]
//            ]
//        ];
        $data = [
            "askCancellationReason" => true,
            "reasons" => [
                [
                    "reason" => "This is too expensive",
                    "cancellation_option" => ["offer_an_incentive"],
                    "offer" => ["apply_discount"],
                    "discount" => "2",
                    "orders" => "3",
                    "id" => 1
                ],
                [
                    "reason" => "This was created by accident",
                    "cancellation_option" => ["no_incentive"],
                    "offer" => ["apply_discount"],
                    "discount" => "5",
                    "orders" => "3",
                    "id" => 2
                ],
                [
                    "reason" => "I already have more than I need",
                    "cancellation_option" => ["offer_an_incentive"],
                    "offer" => ["skip_next_charge"],
                    "discount" => null,
                    "orders" => null,
                    "id" => 3
                ],
                [
                    "reason" => "I need it sooner",
                    "cancellation_option" => ["offer_an_incentive"],
                    "offer" => ["delay_subscription"],
                    "discount" => null,
                    "orders" => null,
                    "id" => 4
                ],
                [
                    "reason" => "I no longer use this product",
                    "cancellation_option" => ["offer_an_incentive"],
                    "offer" => ["apply_discount"],
                    "discount" => "10",
                    "orders" => "2",
                    "id" => 5
                ]
            ]
        ];


        $cancellation_flow = new CancellationFlow();
        $cancellation_flow->session_id = $session->id;
        $cancellation_flow->status = 1;
        $cancellation_flow->data = json_encode($data);
        $cancellation_flow->save();

    }

    public function createSubscriptionInventorySetting($session)
    {
        $data = [
            "inventory_tracking_location" => "All locations",
            "specific_locations" => [],
            "when_atleast_one_item_is_available" => "Complete subscription",
            "when_no_item_is_available" => "Complete subscription"
        ];

        $subscriptionInventorySetting = new SubscriptionInventorySetting();
        $subscriptionInventorySetting->session_id = $session->id;
        $subscriptionInventorySetting->data = json_encode($data);
        $subscriptionInventorySetting->save();

    }

    public function createSubscriptionPaymentRetrySetting($session)
    {
        $data = [
            "when_all_tries_are_done" => "paused",
            "retry_failed_payment" => 3,
            "delay_day_before_retrying_a_failed_payment" => 2,
            "configure_delay_settings" => 0,
            "tries_list" => []
        ];

        $SubscriptionPaymentRetry = new PaymentRetry();
        $SubscriptionPaymentRetry->session_id = $session->id;
        $SubscriptionPaymentRetry->data = json_encode($data);
        $SubscriptionPaymentRetry->save();

    }

    public function subscriptionWidgetData()
    {
        $array = [
            "formDataGeneral" => [
                "chooseLayout" => "Extendable Radio Buttons",
                "defaultPurchaseSelection" => "One-time Purchase",
                "oneTimePurchaseOption" => "One-time purchase",
                "fromPrice" => "From",
                "tileHeight" => "70",
                "discountSuffix" => "({{discount}} off)"
            ],
            "formDataSubscribeSave" => [
                "subscribeAndSaveType" => "Tooltip",
                "showSubscriptionPolicy" => true,
                "subscriptionPolicy" => "You're subscribing to receive this item multiple times, on a recurring basis (according to the frequency you select) with a discount on every recurring order. You may cancel or change your subscription at any time.",
                "subscriptionBenefits" => true,
                "benefits" => [
                    [
                        "id" => "1",
                        "text" => "No commitment, you can cancel or change online anytime."
                    ]
                ]
            ],
            "formDataPrepaySave" => [
                "showSummary" => true,
                "autoRenewText" => "Auto renews",
                "planExpires" => "Expires after {{maxCycles}} charges",
                "summaryText" => "Delivered every {{deliveryFrequency}}\nfor {{billingFrequency}},\n{{renewStatus}}",
                "showSubscriptionPolicy" => false,
                "subscriptionPolicy" => "By choosing to prepay, you make one upfront payment that covers multiple deliveries of this item on a recurring basis (according to the frequency you select).",
                "displaySubscriptionBenefits" => false,
                "benefits" => [
                    [
                        "id" => "1",
                        "text" => "No commitment, you can cancel or change online anytime."
                    ]
                ]
            ],
            "formDataFontColors" => [
                "font" => "Arial",
                "primaryTextSize" => "13",
                "secondaryTextSize" => "13",
                "originalPriceColor" => "060606ff",
                "discountedPriceColor" => "060606ff",
                "badgeBorderRadius" => "40",
                "primaryTextColor" => "474747",
                "secondaryTextColor" => "0042E4",
                "selectedOptionStroke" => "0042E4",
                "radioButtonColor" => "0042E4",
                "radioButtonStrokeColor" => "474747",
                "dropdownBackgroundColor" => "FFFFFF",
                "selectedOptionBorderColor" => "0042E4",
                "selectedOptionBackgroundColor" => "0042e41a",
                "unselectedOptionBackgroundColor" => "f0f0f0ff",
                "badgeBackgroundColor" => "0042E4",
                "badgeTextColor" => "FCFCFC",
                "detailsBoxBackgroundColor" => "0042E4",
                "detailsBoxTextColor" => "ffffff",
                "subscriptionDetailsTooltipSize" => "14",
                "subscriptionDetailsTooltipColor" => "000"
            ]
        ];

        return $array;

    }

    public function customerPortalData()
    {
        $array = [
            "selectedActions" => [
                "Order note",
                "Order attributes",
                "Remove discount",
                "Pause subscription",
                "Cancel subscription",
                "Edit line item properties",
                "Active subscription",
                "Apply discount",
                "Remove subscription product",
                "Edit subscription product",
                "Swap product",
                "Add product to subscription",
                "Update payment method",
                "Move address",
                "Update delivery address"
            ],
            "customizedata" => [
                "text" => "000000",
                "inputBorder" => "D9D9D9",
                "borderColor" => "d1d5db",
                "primaryButton" => "000000",
                "primaryButtonText" => "FFFFFF",
                "outlineButton" => "000000",
                "underlineButton" => "000000",
                "sidebarSeparator" => "D9D9D9",
                "sidebarItemHover" => "D1D4DB",
                "sidebarActiveItemBackground" => "E0E0E0",
                "sidebarText" => "000000",
                "sidebarBackground" => "FFFFFF",
                "subscriptionLabelExpired" => "808080",
                "subscriptionLabelExpiredText" => "000000",
                "subscriptionLabelCancelled" => "E60023",
                "subscriptionLabelCancelledText" => "ffffff",
                "subscriptionLabelActive" => "198754",
                "subscriptionLabelActiveText" => "ffffff",
                "subscriptionLabelPaused" => "FFC107",
                "subscriptionLabelPausedText" => "ffffff",
                "orderLabelPaid" => "198754",
                "orderLabelPaidText" => "ffffff",
                "orderLabelScheduled" => "198754",
                "orderLabelScheduledText" => "ffffff",
                "orderLabelFailed" => "E60023",
                "orderLabelFailedText" => "ffffff",
                "orderLabelSkipped" => "FFC107",
                "orderLabelSkippedText" => "000000",
                "orderLabelProcessing" => "FFDF95",
                "orderLabelProcessingText" => "000000"
            ]
        ];

        return $array;

    }

    public function customerPortalData2()
    {
        $array = [
            "customizedata" => [
                "text" => "000000",
                "inputBorder" => "D9D9D9",
                "borderColor" => "d1d5db",
                "primaryButton" => "000000",
                "primaryButtonText" => "FFFFFF",
                "outlineButton" => "000000",
                "underlineButton" => "000000",
                "sidebarSeparator" => "D9D9D9",
                "sidebarItemHover" => "D1D4DB",
                "sidebarActiveItemBackground" => "E0E0E0",
                "sidebarText" => "000000",
                "sidebarBackground" => "FFFFFF",
                "subscriptionLabelExpired" => "808080",
                "subscriptionLabelExpiredText" => "000000",
                "subscriptionLabelCancelled" => "E60023",
                "subscriptionLabelCancelledText" => "ffffff",
                "subscriptionLabelActive" => "198754",
                "subscriptionLabelActiveText" => "ffffff",
                "subscriptionLabelPaused" => "FFC107",
                "subscriptionLabelPausedText" => "ffffff",
                "orderLabelPaid" => "198754",
                "orderLabelPaidText" => "ffffff",
                "orderLabelScheduled" => "198754",
                "orderLabelScheduledText" => "ffffff",
                "orderLabelFailed" => "E60023",
                "orderLabelFailedText" => "ffffff",
                "orderLabelSkipped" => "FFC107",
                "orderLabelSkippedText" => "000000",
                "orderLabelProcessing" => "FFDF95",
                "orderLabelProcessingText" => "000000"
            ]
        ];

        return $array;

    }

    public function getAppInstalledGlobalId($session){
        $appInstallationQuery = <<<Query
query {
  currentAppInstallation {
    id
  }
}
Query;
        $appInstallationIdRes = $this->helper->getShopLatestApi_2025_1($session->shop)->graph($appInstallationQuery);
        if ($appInstallationIdRes['errors'] == false) {
            $res = json_decode(json_encode($appInstallationIdRes['body']['data']), false);
            if (isset($res->currentAppInstallation) && isset($res->currentAppInstallation->id)) {
                $session->currentAppInstallationId = $res->currentAppInstallation->id;
                $session->save();

                return $session;
            }
        }
        return $session;
    }

    public function setDefaultSettings($session){
        try {
            $bundleController = new SubscriptionBundleController();
            $bundleController->createUpdateTemplate($session);
        } catch (\Exception $exception) {

        }
        try {
            $defaultDataController = new DefaultDataController();
            $defaultDataController->saveSubscriptionDefaultTranslationData($session);
            $defaultDataController->saveSubscriptionDefaultPortalTemplatesData($session);
        } catch (\Exception $exception) {

        }
        try {
            $slackController = new SlackController();
            $slackController->createGeneralSlackNotifications($session->id);
        }catch (\Exception $exception){

        }
        try {
            $SubscriptionNotificationController = new SubscriptionNotificationController();
            $SubscriptionNotificationController->createDefaultGeneralWebNotifications($session);
        }catch (\Exception $exception){

        }
        $session->subscription = 1;
        $session->save();
        $widgetController = new WidgetController();
        $widgetController->createUpdateShopWidgetStatuses($session);
    }
}
