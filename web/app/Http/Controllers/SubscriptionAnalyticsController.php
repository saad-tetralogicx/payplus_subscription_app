<?php

namespace App\Http\Controllers;

use App\Models\Customer;
use App\Models\Lineitem;
use App\Models\Order;
use App\Models\SubscriptionContract;
use App\Models\SubscriptionCustomerAction;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class SubscriptionAnalyticsController extends Controller
{
    public $helper;

    function __construct()
    {
        $this->helper = new HelperController();
    }

    public function subscription_checkout_analytics(Request $request)
    {
        $session = $this->helper->getShop($request);

        // Define default grouping format
        $groupByFormat = '%Y-%m-%d'; // Default: Daily
        $phpDateFormat = 'Y-m-d';    // PHP equivalent

        // Determine date range & format
        $dateFilter = $request->query('date_filter');
        if ($dateFilter == 'Today') {
            $date_range = [Carbon::now()->startOfDay(), Carbon::now()->endOfDay()];
            $groupByFormat = '%H:00'; // Hourly grouping
            $phpDateFormat = 'H:00';
        } elseif ($dateFilter == 'Last 7 days') {
            $date_range = [Carbon::now()->subDays(7), Carbon::now()];
        } elseif ($dateFilter == 'Last 30 days') {
            $date_range = [Carbon::now()->subDays(30), Carbon::now()];
        } elseif ($dateFilter == 'Last 60 days') {
            $date_range = [Carbon::now()->subDays(60), Carbon::now()];
        } elseif ($dateFilter == 'Last 90 days') {
            $date_range = [Carbon::now()->subDays(90), Carbon::now()];
        } elseif ($dateFilter == 'Custom') {
            $date_range = [
                Carbon::parse($request->search_start_date)->startOfDay(),
                Carbon::parse($request->search_end_date)->endOfDay()
            ];
        } else {
            $date_range = [Carbon::now()->subDays(30), Carbon::now()]; // Default: Last 7 days
        }

        // Generate all periods (Ensures no missing periods)
        $allPeriods = [];
        $current = clone $date_range[0];
        while ($current <= $date_range[1]) {
            $allPeriods[$current->format($phpDateFormat)] = [
                'period' => $current->format($phpDateFormat),
                'total_orders' => 0,
                'subscription_orders' => 0,
                'percentageOfOrdersWithSubscription' => 0
            ];
            if ($dateFilter == 'Today') {
                $current->addHour(); // Hourly increment
            } else {
                $current->addDay(); // Daily increment
            }
        }

        // **Time-Based Query: Fetch Total & Subscription Orders by Period**
        $orders = Order::where('session_id', $session->id)
            ->whereBetween('shopify_created_at', $date_range)
            ->selectRaw("
            DATE_FORMAT(shopify_created_at, '$groupByFormat') as period,
            COUNT(*) as total_orders,
            SUM(CASE WHEN EXISTS (SELECT 1 FROM subscription_contracts WHERE subscription_contracts.order_id = orders.id) THEN 1 ELSE 0 END) as subscription_orders
        ")
            ->groupBy('period')
            ->orderBy('period', 'ASC')
            ->get()
            ->keyBy('period');

        // **Overall Totals Query**
        $overall = Order::where('session_id', $session->id)
            ->whereBetween('shopify_created_at', $date_range)
            ->selectRaw("
            COUNT(*) as total_orders,
            SUM(CASE WHEN EXISTS (SELECT 1 FROM subscription_contracts WHERE subscription_contracts.order_id = orders.id) THEN 1 ELSE 0 END) as subscription_orders
        ")
            ->first();

        $overall_total_orders = $overall->total_orders ?? 0;
        $overall_subscription_orders = $overall->subscription_orders ?? 0;
        $overall_percentage = $overall_total_orders > 0
            ? ($overall_subscription_orders / $overall_total_orders) * 100
            : 0;

        // Merge into complete period list
        foreach ($allPeriods as $period => &$data) {
            $totalOrders = $orders[$period]->total_orders ?? 0;
            $subscriptionCount = $orders[$period]->subscription_orders ?? 0;
            $percentageOfOrdersWithSubscription = $totalOrders > 0
                ? ($subscriptionCount / $totalOrders) * 100
                : 0;

            $data['total_orders'] = $totalOrders;
            $data['subscription_orders'] = $subscriptionCount;
            $data['percentageOfOrdersWithSubscription'] = number_format($percentageOfOrdersWithSubscription, 2);
        }


        $checkoutUnitSoldsData = \App\Models\Order::where('session_id', $session->id)->newQuery()
            ->join('lineitems', 'orders.shopify_order_id', '=', 'lineitems.shopify_order_id')
            ->whereBetween('orders.shopify_created_at', $date_range)
            ->selectRaw("
        DATE_FORMAT(orders.shopify_created_at, ?) as date_group,
        SUM(lineitems.quantity) as total_units,
        SUM(CASE WHEN lineitems.isSubscriptionLineitem = 1 THEN lineitems.quantity ELSE 0 END) as subscription_units,
        SUM(CASE WHEN lineitems.isSubscriptionLineitem = 0 THEN lineitems.quantity ELSE 0 END) as non_subscription_units
    ", [$groupByFormat])
            ->groupBy('date_group')
            ->orderBy('date_group', 'DESC')
            ->get();

        // Overall totals (ignoring grouping)
        $overallTotalsCheckoutUnitSolds = \App\Models\Order::where('session_id', $session->id)->newQuery()
            ->join('lineitems', 'orders.shopify_order_id', '=', 'lineitems.shopify_order_id')
            ->whereBetween('orders.shopify_created_at', $date_range)
            ->selectRaw("
        CAST(SUM(lineitems.quantity) AS SIGNED) as total_units,
        CAST(SUM(CASE WHEN lineitems.isSubscriptionLineitem = 1 THEN lineitems.quantity ELSE 0 END) AS SIGNED) as subscription_units,
        CAST(SUM(CASE WHEN lineitems.isSubscriptionLineitem = 0 THEN lineitems.quantity ELSE 0 END) AS SIGNED) as non_subscription_units
    ")
            ->first();

        // Calculate percentages
        $totalCheckoutUnitSolds = $overallTotalsCheckoutUnitSolds->total_units ?: 1; // Prevent division by zero
        $subscriptionPercentage = ($overallTotalsCheckoutUnitSolds->subscription_units / $totalCheckoutUnitSolds) * 100;
        $nonSubscriptionPercentage = ($overallTotalsCheckoutUnitSolds->non_subscription_units / $totalCheckoutUnitSolds) * 100;

// Add percentages to the response
        $overallTotalsCheckoutUnitSolds->subscription_percentage = round($subscriptionPercentage, 2);
        $overallTotalsCheckoutUnitSolds->non_subscription_percentage = round($nonSubscriptionPercentage, 2);


// Customer type
        $customerTypeData = Customer::where('session_id', $session->id)
            ->with([
                'orders' => function ($query) use ($date_range) {
                    $query->whereBetween('shopify_created_at', $date_range)
                        ->selectRaw('shopify_customer_id, DATE_FORMAT(shopify_created_at, "%Y-%m-%d") as period, COUNT(DISTINCT id) as orders_count')
                        ->groupBy('shopify_customer_id', 'period');
                },
                'has_subscriptions' => function ($query) {
                    $query->selectRaw('shopify_customer_id, 
            SUM(CASE WHEN contractStatus = "ACTIVE" THEN 1 ELSE 0 END) as active_subscriptions, 
            SUM(CASE WHEN contractStatus = "CANCELLED" THEN 1 ELSE 0 END) as past_subscriptions')
                        ->groupBy('shopify_customer_id');
                }
            ])->get();

// Process results
        $results = [];

        $CheckoutOrdersByCustomerTypeOverallStats = [
            'all' => [
                'first_time_customer' => 0,
                'returning_customer' => 0,
                'active_subscriber' => 0,
                'churned_subscriber' => 0,
                'no_order_placed' => 0,
                'total_orders' => 0
            ],
            'subscription' => [
                'first_time_customer' => 0,
                'returning_customer' => 0,
                'active_subscriber' => 0,
                'churned_subscriber' => 0,
                'no_order_placed' => 0,
                'total_orders' => 0
            ],
            'non_subscription' => [
                'first_time_customer' => 0,
                'returning_customer' => 0,
                'active_subscriber' => 0,
                'churned_subscriber' => 0,
                'no_order_placed' => 0,
                'total_orders' => 0
            ]
        ];

        foreach ($customerTypeData as $customer) {
            foreach ($customer->orders as $order) {
                $subscriptions = $customer->has_subscriptions->first();

                // Fetch active and past subscription counts
                $activeSubscriptions = $subscriptions->active_subscriptions ?? 0;
                $pastSubscriptions = $subscriptions->past_subscriptions ?? 0;

                // Determine customer type
                if ($order->orders_count == 0) {
                    $type = "no_order_placed";
                } elseif ($order->orders_count == 1) {
                    $type = "first_time_customer";
                } elseif ($order->orders_count > 1 && $activeSubscriptions == 0 && $pastSubscriptions == 0) {
                    $type = "returning_customer";
                } elseif ($activeSubscriptions > 0) {
                    $type = "active_subscriber";
                } elseif ($pastSubscriptions > 0 && $activeSubscriptions == 0) {
                    $type = "churned_subscriber";
                }

                // Check if the customer has subscriptions or not
                $isSubscription = $activeSubscriptions > 0 || $pastSubscriptions > 0;

                // Initialize result array if not set for the given period
                $found = false;

                // Search for an existing entry for the period
                foreach ($results as &$result) {
                    if ($result['period'] === $order->period) {
                        $found = true;
                        break;
                    }
                }

                // If not found, create a new entry
                if (!$found) {
                    $results[] = [
                        'period' => $order->period,
                        'all' => [
                            'first_time_customer' => 0,
                            'returning_customer' => 0,
                            'active_subscriber' => 0,
                            'churned_subscriber' => 0,
                            'no_order_placed' => 0,
                            'total_orders' => 0
                        ],
                        'subscription' => [
                            'first_time_customer' => 0,
                            'returning_customer' => 0,
                            'active_subscriber' => 0,
                            'churned_subscriber' => 0,
                            'no_order_placed' => 0,
                            'total_orders' => 0
                        ],
                        'non_subscription' => [
                            'first_time_customer' => 0,
                            'returning_customer' => 0,
                            'active_subscriber' => 0,
                            'churned_subscriber' => 0,
                            'no_order_placed' => 0,
                            'total_orders' => 0
                        ]
                    ];
                }

                // Increment order counts
                $results[array_search($order->period, array_column($results, 'period'))]['all'][$type] += $order->orders_count;
                $results[array_search($order->period, array_column($results, 'period'))]['all']['total_orders'] += $order->orders_count;

                // Update subscription or non-subscription counts
                if ($isSubscription) {
                    $results[array_search($order->period, array_column($results, 'period'))]['subscription'][$type] += $order->orders_count;
                    $results[array_search($order->period, array_column($results, 'period'))]['subscription']['total_orders'] += $order->orders_count;
                } else {
                    $results[array_search($order->period, array_column($results, 'period'))]['non_subscription'][$type] += $order->orders_count;
                    $results[array_search($order->period, array_column($results, 'period'))]['non_subscription']['total_orders'] += $order->orders_count;
                }

                // Update overall stats
                $CheckoutOrdersByCustomerTypeOverallStats['all'][$type] += $order->orders_count;
                $CheckoutOrdersByCustomerTypeOverallStats['all']['total_orders'] += $order->orders_count;

                if ($isSubscription) {
                    $CheckoutOrdersByCustomerTypeOverallStats['subscription'][$type] += $order->orders_count;
                    $CheckoutOrdersByCustomerTypeOverallStats['subscription']['total_orders'] += $order->orders_count;
                } else {
                    $CheckoutOrdersByCustomerTypeOverallStats['non_subscription'][$type] += $order->orders_count;
                    $CheckoutOrdersByCustomerTypeOverallStats['non_subscription']['total_orders'] += $order->orders_count;
                }
            }
        }

        // Calculate percentage for each customer type
        foreach (['all', 'subscription', 'non_subscription'] as $category) {
            $totalOrders = $CheckoutOrdersByCustomerTypeOverallStats[$category]['total_orders'];

            foreach ($CheckoutOrdersByCustomerTypeOverallStats[$category] as $type => $count) {
                if ($type !== 'total_orders') {
                    $percentage = $totalOrders > 0 ? ($count / $totalOrders) * 100 : 0;
                    $CheckoutOrdersByCustomerTypeOverallStats[$category][$type . '_percentage'] = round($percentage, 2); // Adding percentage field for each type
                }
            }

        }

        return response()->json([
            'checkout_orders_by_customer_type_overall' => $CheckoutOrdersByCustomerTypeOverallStats,
            'checkout_orders_by_customer_type' => $results,
            'overall_totals_checkout_unit_solds' => $overallTotalsCheckoutUnitSolds,
            'overall' => [ // Overall totals
                'total_orders' => intval($overall_total_orders),
                'subscription_orders' => intval($overall_subscription_orders),
                'percentageOfOrdersWithSubscription' => floatval(number_format($overall_percentage, 2))
            ],
            'checkout_unit_solds_data' => $checkoutUnitSoldsData,
            'time_based_data' => array_values($allPeriods), // Time-based data
        ]);
    }

    public function subscription_lifetime_revenue(Request $request)
    {
        $session = $this->helper->getShop($request);

        // Determine date range & format
        $dateFilter = $request->query('date_filter');
        if ($dateFilter == 'Last 3 months') {
            $date_range = [Carbon::now()->subMonths(3)->startOfDay(), Carbon::now()->endOfDay()];
        } elseif ($dateFilter == 'Last 6 months') {
            $date_range = [Carbon::now()->subMonths(6)->startOfDay(), Carbon::now()->endOfDay()];
        } elseif ($dateFilter == 'Last 12 months') {
            $date_range = [Carbon::now()->subMonths(12)->startOfDay(), Carbon::now()->endOfDay()];
        } elseif ($dateFilter == 'Last 24 months') {
            $date_range = [Carbon::now()->subMonths(24)->startOfDay(), Carbon::now()->endOfDay()];
        } elseif ($dateFilter == 'Last 36 months') {
            $date_range = [Carbon::now()->subMonths(36)->startOfDay(), Carbon::now()->endOfDay()];
        } elseif ($dateFilter == 'Custom') {
            $date_range = [
                Carbon::parse($request->search_start_date)->startOfDay(),
                Carbon::parse($request->search_end_date)->endOfDay()
            ];
        } else {
            $date_range = [Carbon::now()->subMonths(3)->startOfDay(), Carbon::now()->endOfDay()]; // Default: Last 3 months
        }

        // Total Revenue & Order Counts by Subscription Status
        $revenue = Order::leftJoin('subscription_contracts', 'subscription_contracts.shopify_order_id', '=', 'orders.shopify_order_id')
            ->where('orders.session_id', $session->id)
            ->whereBetween('orders.shopify_created_at', $date_range)
            ->selectRaw("
            SUM(CASE WHEN subscription_contracts.shopify_order_id IS NOT NULL THEN orders.totalReceived ELSE 0 END) as subscriber_revenue,
            SUM(CASE WHEN subscription_contracts.shopify_order_id IS NULL THEN orders.totalReceived ELSE 0 END) as non_subscriber_revenue,
            COUNT(CASE WHEN subscription_contracts.shopify_order_id IS NOT NULL THEN 1 ELSE NULL END) as subscriber_order_counts,
            COUNT(CASE WHEN subscription_contracts.shopify_order_id IS NULL THEN 1 ELSE NULL END) as non_subscriber_order_counts
        ")
            ->first();

        // Access the results
        $subscriberRevenue = number_format($revenue->subscriber_revenue, 2);
        $nonSubscriberRevenue = number_format($revenue->non_subscriber_revenue, 2);
        $subscriber_order_counts = $revenue->subscriber_order_counts;
        $non_subscriber_order_counts = $revenue->non_subscriber_order_counts;

        // Revenue & Order Count by Monthly Periods
        $revenueByPeriod = Order::leftJoin('subscription_contracts', 'subscription_contracts.shopify_order_id', '=', 'orders.shopify_order_id')
            ->where('orders.session_id', $session->id)
            ->whereBetween('orders.shopify_created_at', $date_range)
            ->selectRaw("
            YEAR(orders.shopify_created_at) AS year,
            MONTH(orders.shopify_created_at) AS month,
            SUM(CASE WHEN subscription_contracts.shopify_order_id IS NOT NULL THEN orders.totalReceived ELSE 0 END) as subscriber_revenue,
            SUM(CASE WHEN subscription_contracts.shopify_order_id IS NULL THEN orders.totalReceived ELSE 0 END) as non_subscriber_revenue,
            COUNT(CASE WHEN subscription_contracts.shopify_order_id IS NOT NULL THEN 1 ELSE NULL END) as subscriber_order_counts,
            COUNT(CASE WHEN subscription_contracts.shopify_order_id IS NULL THEN 1 ELSE NULL END) as non_subscriber_order_counts
        ")
            ->groupBy('year', 'month')
            ->orderBy('year', 'asc')
            ->orderBy('month', 'asc')
            ->get();

        // Generate a list of all months in the date range
        $startDate = Carbon::parse($date_range[0])->startOfMonth();
        $endDate = Carbon::parse($date_range[1])->endOfMonth();
        $allMonths = [];

        while ($startDate <= $endDate) {
            $allMonths[$startDate->format('Y-m')] = [
                'period' => $startDate->format('Y-m'),
                'subscriber_revenue' => "0.00",
                'non_subscriber_revenue' => "0.00",
                'subscriber_order_counts' => 0,
                'non_subscriber_order_counts' => 0,
            ];
            $startDate->addMonth();
        }

        // Fill in actual data
        foreach ($revenueByPeriod as $data) {
            $period = $data->year . '-' . str_pad($data->month, 2, '0', STR_PAD_LEFT); // Format as YYYY-MM

            $allMonths[$period] = [
                'period' => $period,
                'subscriber_revenue' => number_format($data->subscriber_revenue, 2),
                'non_subscriber_revenue' => number_format($data->non_subscriber_revenue, 2),
                'subscriber_order_counts' => $data->subscriber_order_counts,
                'non_subscriber_order_counts' => $data->non_subscriber_order_counts,
            ];
        }

        return response()->json([
            'allMonths' => array_values($allMonths),
            'subscriber_revenue' => $subscriberRevenue,
            'non_subscriber_revenue' => $nonSubscriberRevenue,
            'subscriber_order_counts' => $subscriber_order_counts,
            'non_subscriber_order_counts' => $non_subscriber_order_counts,
            'date_range' => $date_range
        ]);
    }

    public function subscription_revenue(Request $request)
    {

        $session = $this->helper->getShop($request);

        $location_controller = new LocationController();
        $location_controller->syncLocationCommon($session);

        // Determine the date range
        $date_range = null;

        if ($request->filled('date_filter')) {
            $dateFilter = $request->input('date_filter');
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
            } elseif ($dateFilter == 'Last 180 days') {
                $date_range = [Carbon::now()->subDays(180), Carbon::now()];
            } elseif ($dateFilter == 'Custom') {
                $date_range = [$start_date, $end_date];
            }
        }else{
            $date_range = [Carbon::now()->subDays(30), Carbon::now()];
        }

        // Base query for filtering
        $baseQuery = Order::where('session_id', $session->id);

        if ($date_range) {
            $baseQuery->whereBetween('shopify_created_at', $date_range);
        }

        // Calculate metrics for subscription orders
        $subscriptionOrders = clone $baseQuery;
        $subscriptionOrders->where('isSubscriptionOrder', 1);

        $subscriptionMetrics = [
            'sales' => round($subscriptionOrders->sum('totalReceived'),2),
            'count' => $subscriptionOrders->count(),
        ];
        $subscriptionMetrics['aov'] = $subscriptionMetrics['count'] > 0
            ? round($subscriptionMetrics['sales'] / $subscriptionMetrics['count'],2)
            : 0;

        // Calculate metrics for non-subscription orders
        $nonSubscriptionOrders = clone $baseQuery;
        $nonSubscriptionOrders->where('isSubscriptionOrder', '!=', 1);

        $nonSubscriptionMetrics = [
            'sales' => round($nonSubscriptionOrders->sum('totalReceived'),2),
            'count' => $nonSubscriptionOrders->count(),
        ];
        $nonSubscriptionMetrics['aov'] = $nonSubscriptionMetrics['count'] > 0
            ? $nonSubscriptionMetrics['sales'] / $nonSubscriptionMetrics['count']
            : 0;

        // Calculate metrics for all orders
        $totalOrderCount = $baseQuery->count();

        $allMetrics = [
            'sales' => round($baseQuery->sum('totalReceived'),2),
            'count' => $totalOrderCount,
        ];
        $allMetrics['aov'] = $totalOrderCount > 0
            ? round($allMetrics['sales'] / $totalOrderCount,2)
            : 0;

        // Calculate percentage contributions
        $subscriptionPercentage = $totalOrderCount > 0
            ? round(($subscriptionMetrics['count'] / $totalOrderCount),2) * 100
            : 0;

        $nonSubscriptionPercentage = $totalOrderCount > 0
            ? round(($nonSubscriptionMetrics['count'] / $totalOrderCount),2) * 100
            : 0;

        // Generate barData
        $barData = Order::where('session_id', $session->id)
            ->selectRaw("
        DATE(shopify_created_at) as date,
        SUM(CASE WHEN isSubscriptionOrder = 1 THEN totalReceived ELSE 0 END) as SubscriptionRevenue,
        SUM(CASE WHEN isSubscriptionOrder != 1 THEN totalReceived ELSE 0 END) as NonSubscriptionRevenue,
        COUNT(CASE WHEN isSubscriptionOrder = 1 THEN id END) as SubscriptionOrders,
        COUNT(CASE WHEN isSubscriptionOrder != 1 THEN id END) as NonSubscriptionOrders
    ")
            ->when($date_range, function ($query) use ($date_range) {
                $query->whereBetween('shopify_created_at', $date_range);
            })
            ->groupBy('date')
            ->get()
            ->map(function ($item) {
                $totalRevenue = $item->SubscriptionRevenue + $item->NonSubscriptionRevenue;
                $totalOrders = $item->SubscriptionOrders + $item->NonSubscriptionOrders;

                return [
                    'name' => $item->date,
                    'subscription_revenue' => round($item->SubscriptionRevenue, 2),
                    'non_subscription_revenue' => round($item->NonSubscriptionRevenue, 2),
                    'subscription_revenue_perc' => $totalRevenue > 0 ? round(($item->SubscriptionRevenue / $totalRevenue) * 100, 2) : 0,
                    'non_subscription_revenue_perc' => $totalRevenue > 0 ? round(($item->NonSubscriptionRevenue / $totalRevenue) * 100, 2) : 0,
                    'subscription_orders' => $item->SubscriptionOrders,
                    'non_subscription_orders' => $item->NonSubscriptionOrders,
                    'subscription_orders_perc' => $totalOrders > 0 ? round(($item->SubscriptionOrders / $totalOrders) * 100, 2) : 0,
                    'non_subscription_orders_perc' => $totalOrders > 0 ? round(($item->NonSubscriptionOrders / $totalOrders) * 100, 2) : 0,
                    'subscription_aov' => $item->SubscriptionOrders > 0 ? round($item->SubscriptionRevenue / $item->SubscriptionOrders, 2) : 0,
                    'non_subscription_aov' => $item->NonSubscriptionOrders > 0 ? round($item->NonSubscriptionRevenue / $item->NonSubscriptionOrders, 2) : 0,
                ];
            });


//        check subscription orders counts, sales, aov, subscription checkout orders stats, subscription recurring order stats

        $subscriptionAllOrders = [
            'sales' => round($subscriptionOrders->sum('totalReceived'),2),
            'count' => $subscriptionOrders->count(),
        ];
        $subscriptionAllOrders['aov'] = $subscriptionAllOrders['count'] > 0
            ? round($subscriptionAllOrders['sales'] / $subscriptionAllOrders['count'],2)
            : 0;

        $subscriptionCheckoutOrders = clone $subscriptionOrders;
        $subscriptionCheckoutOrders->where('originOrder','checkout');

        $subscriptionCheckoutOrdersMetrics = [
            'sales' => round($subscriptionCheckoutOrders->sum('totalReceived'),2),
            'count' => $subscriptionCheckoutOrders->count(),
        ];
        $subscriptionCheckoutOrdersMetrics['aov'] = $subscriptionCheckoutOrdersMetrics['count'] > 0
            ? round($subscriptionCheckoutOrdersMetrics['sales'] / $subscriptionCheckoutOrdersMetrics['count'],2)
            : 0;

        $subscriptionRecurringOrders = clone $subscriptionOrders;
        $subscriptionRecurringOrders->where('originOrder','recurring');

        $subscriptionRecurringOrdersMetrics = [
            'sales' => round($subscriptionRecurringOrders->sum('totalReceived'),2),
            'count' => $subscriptionRecurringOrders->count(),
        ];
        $subscriptionRecurringOrdersMetrics['aov'] = $subscriptionRecurringOrdersMetrics['count'] > 0
            ? round($subscriptionRecurringOrdersMetrics['sales'] / $subscriptionRecurringOrdersMetrics['count'],2)
            : 0;

        $subscriptionBarData = Order::where('session_id', $session->id)
            ->selectRaw("
        DATE(shopify_created_at) as date,
        SUM(CASE WHEN isSubscriptionOrder = 1 AND originOrder = 'recurring' THEN totalReceived ELSE 0 END) as SubscriptionRecurringRevenue,
        SUM(CASE WHEN isSubscriptionOrder = 1 AND originOrder = 'checkout' THEN totalReceived ELSE 0 END) as SubscriptionCheckoutRevenue,
        COUNT(CASE WHEN isSubscriptionOrder = 1 AND originOrder = 'recurring' THEN id END) as SubscriptionRecurringOrders,
        COUNT(CASE WHEN isSubscriptionOrder = 1 AND originOrder = 'checkout' THEN id END) as SubscriptionCheckoutOrders
    ")
            ->when($date_range, function ($query) use ($date_range) {
                $query->whereBetween('shopify_created_at', $date_range);
            })
            ->groupBy('date')
            ->get()
            ->map(function ($item) {
                $totalRevenue = $item->SubscriptionRecurringRevenue + $item->SubscriptionCheckoutRevenue;
                $totalOrders = $item->SubscriptionRecurringOrders + $item->SubscriptionCheckoutOrders;

                return [
                    'name' => $item->date,
                    'subscription_checkout_revenue' => round($item->SubscriptionCheckoutRevenue, 2),
                    'subscription_recurring_revenue' => round($item->SubscriptionRecurringRevenue, 2),
                    'subscription_recurring_revenue_perc' => $totalRevenue > 0 ? round(($item->SubscriptionRecurringRevenue / $totalRevenue) * 100, 2) : 0,
                    'subscription_checkout_revenue_perc' => $totalRevenue > 0 ? round(($item->SubscriptionCheckoutRevenue / $totalRevenue) * 100, 2) : 0,
                    'subscription_recurring_orders' => $item->SubscriptionRecurringOrders,
                    'subscription_checkout_orders' => $item->SubscriptionCheckoutOrders,
                    'subscription_recurring_orders_perc' => $totalOrders > 0 ? round(($item->SubscriptionRecurringOrders / $totalOrders) * 100, 2) : 0,
                    'subscription_checkout_orders_perc' => $totalOrders > 0 ? round(($item->SubscriptionCheckoutOrders / $totalOrders) * 100, 2) : 0,
                    'subscription_recurring_aov' => $item->SubscriptionRecurringOrders > 0 ? round($item->SubscriptionRecurringRevenue / $item->SubscriptionRecurringOrders, 2) : 0,
                    'subscription_checkout_aov' => $item->SubscriptionCheckoutOrders > 0 ? round($item->SubscriptionCheckoutRevenue / $item->SubscriptionCheckoutOrders, 2) : 0, // Fixed
                ];
            });

//        Subscription order items
        $subscriptionAllOrderItems = clone $baseQuery;
        $subscriptionCheckoutAllOrderItems = $subscriptionAllOrderItems
            ->where('originOrder', 'checkout')
            ->where('isSubscriptionOrder',1)
            ->with('line_items') // Load the relationship properly
            ->get(); // Fetch the results
        $lineItems = $subscriptionCheckoutAllOrderItems->pluck('line_items')->flatten(); // Extract related line items

        $subscriptionCheckoutAllItemsMetrics = [
            'sales' => round($lineItems->sum(fn($item) => $item->quantity * $item->price), 2),
            'units' => $lineItems->sum('quantity'),
            'orders_count' => $subscriptionCheckoutAllOrderItems->unique('shopify_order_id')->count(), // Unique orders
            'avg_gross_sale' => round(
                $lineItems->sum(fn($item) => $item->quantity * $item->price) / max($subscriptionCheckoutAllOrderItems->unique('shopify_order_id')->count(), 1),
                2
            ),
        ];

        $subscriptionRecurringAllOrderItems = clone $baseQuery;
        $subscriptionRecurringAllOrderItems = $subscriptionRecurringAllOrderItems
            ->where('originOrder', 'recurring')
            ->where('isSubscriptionOrder',1)
            ->with('line_items') // Load the relationship properly
            ->get(); // Fetch the results
        $lineItems = $subscriptionRecurringAllOrderItems->pluck('line_items')->flatten(); // Extract related line items

        $subscriptionRcurringAllItemsMetrics = [
            'sales' => round($lineItems->sum(fn($item) => $item->quantity * $item->price), 2),
            'units' => $lineItems->sum('quantity'),
            'orders_count' => $subscriptionRecurringAllOrderItems->unique('shopify_order_id')->count(), // Unique orders
            'avg_gross_sale' => round(
                $lineItems->sum(fn($item) => $item->quantity * $item->price) / max($subscriptionRecurringAllOrderItems->unique('shopify_order_id')->count(), 1),
                2
            ),
        ];

        $subscriptionOnetimeAllOrderItems = clone $baseQuery;
        $subscriptionOnetimeAllOrderItems = $subscriptionOnetimeAllOrderItems
            ->where('isSubscriptionOrder',1)->whereHas('line_items',function($q){
                $q->where('isSubscriptionLineitem',0);
    })
            ->with('line_items',function($q){
                $q->where('isSubscriptionLineitem',0);
            }) // Load the relationship properly
            ->get(); // Fetch the results
        $lineItems = $subscriptionOnetimeAllOrderItems->pluck('line_items')->flatten(); // Extract related line items

        $subscriptionOnetimeAllItemsMetrics = [
            'sales' => round($lineItems->sum(fn($item) => $item->quantity * $item->price), 2),
            'units' => $lineItems->sum('quantity'),
            'orders_count' => $subscriptionOnetimeAllOrderItems->unique('shopify_order_id')->count(), // Unique orders
            'avg_gross_sale' => round(
                $lineItems->sum(fn($item) => $item->quantity * $item->price) / max($subscriptionOnetimeAllOrderItems->unique('shopify_order_id')->count(), 1),
                2
            ),
        ];


        $subscriptionOrderItemsMetrics = Order::where('isSubscriptionOrder', 1)
            ->where('session_id', $session->id)
            ->whereBetween('shopify_created_at', $date_range)
            ->with('line_items')
            ->get()
            ->groupBy(fn($order) => \Carbon\Carbon::parse($order->shopify_created_at)->format('Y-m-d'))
            ->map(function ($orders, $date) {
                $checkoutOrders = $orders->where('originOrder', 'checkout');
                $recurringOrders = $orders->where('originOrder', 'recurring');
                $onetimeOrders = $orders->filter(fn($order) => $order->line_items->where('isSubscriptionLineitem', 0)->isNotEmpty());

                $checkoutLineItems = $checkoutOrders->pluck('line_items')->flatten();
                $recurringLineItems = $recurringOrders->pluck('line_items')->flatten();
                $onetimeLineItems = $onetimeOrders->pluck('line_items')->flatten();
                return [
                    'period' => $date,
                    'checkout_sales' => round($checkoutLineItems->sum(fn($item) => $item->quantity * $item->price), 2),
                    'recurring_sales' => round($recurringLineItems->sum(fn($item) => $item->quantity * $item->price), 2),
                    'onetime_sales' => round($onetimeLineItems->sum(fn($item) => $item->quantity * $item->price), 2),
                    'checkout_units' => $checkoutLineItems->sum('quantity'),
                    'recurring_units' => $recurringLineItems->sum('quantity'),
                    'onetime_units' => $onetimeLineItems->sum('quantity'),
                    'checkout_avg_gross_sale' => round(
                        $checkoutLineItems->sum(fn($item) => $item->quantity * $item->price) / max($checkoutOrders->unique('shopify_order_id')->count(), 1),
                        2
                    ),
                    'recurring_avg_gross_sale' => round(
                        $recurringLineItems->sum(fn($item) => $item->quantity * $item->price) / max($recurringOrders->unique('shopify_order_id')->count(), 1),
                        2
                    ),
                    'onetime_avg_gross_sale' => round(
                        $onetimeLineItems->sum(fn($item) => $item->quantity * $item->price) / max($onetimeOrders->unique('shopify_order_id')->count(), 1),
                        2
                    ),
                ];
            })->values();

// ✅ Restructure Data as Required
        $subscriptionOrderItemsMetrics = [
            'gross_sales' => $subscriptionOrderItemsMetrics->map(fn($data) => [
                'period' => $data['period'],
                'checkout_sales' => $data['checkout_sales'],
                'recurring_sales' => $data['recurring_sales'],
                'onetime_sales' => $data['onetime_sales'],
            ])->toArray(),
            'quantity' => $subscriptionOrderItemsMetrics->map(fn($data) => [
                'period' => $data['period'],
                'checkout_units' => $data['checkout_units'],
                'recurring_units' => $data['recurring_units'],
                'onetime_units' => $data['onetime_units'],
            ])->toArray(),
            'avg_sales' => $subscriptionOrderItemsMetrics->map(fn($data) => [
                'period' => $data['period'],
                'checkout_avg_gross_sale' => $data['checkout_avg_gross_sale'],
                'recurring_avg_gross_sale' => $data['recurring_avg_gross_sale'],
                'onetime_avg_gross_sale' => $data['onetime_avg_gross_sale'],
            ])->toArray(),
        ];


        unset($session['access_token']);

        // Prepare response
        return response()->json([
            'date_range' => $date_range,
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
            'total_revenue_over_time' => $barData,
            'subscription_all_orders' => $subscriptionAllOrders,
            'subscription_checkout_orders' => $subscriptionCheckoutOrdersMetrics,
            'subscription_recurring_orders' => $subscriptionRecurringOrdersMetrics,
            'subscription_orders_total_revenue_over_time' => $subscriptionBarData,
            'subscription_checkout_all_items_metrics' => $subscriptionCheckoutAllItemsMetrics,
            'subscription_recurring_all_items_metrics' => $subscriptionRcurringAllItemsMetrics,
            'subscription_onetime_all_items_metrics' => $subscriptionOnetimeAllItemsMetrics,
            'subscription_order_items_metrics_over_time' => $subscriptionOrderItemsMetrics,
        ]);
    }

    public function subscription_upcoming_orders(Request $request)
    {

        $session = $this->helper->getShop($request);

        // Determine the date range
        $date_range = null;

        if ($request->filled('date_filter')) {
            $dateFilter = $request->input('date_filter');
            $start_date = Carbon::parse($request->search_start_date)->startOfDay();
            $end_date = Carbon::parse($request->search_end_date)->endOfDay();

            if ($dateFilter == 'Next 7 days') {
                $date_range = [Carbon::now(),Carbon::now()->addDays(7)];
            } elseif ($dateFilter == 'Tomorrow') {
                $date_range = [Carbon::tomorrow()->startOfDay(), Carbon::tomorrow()->endOfDay()];
            } elseif ($dateFilter == 'Next 30 days') {
                $date_range = [Carbon::now(),Carbon::now()->addDays(30)];
            } elseif ($dateFilter == 'Next 60 days') {
                $date_range = [Carbon::now(),Carbon::now()->addDays(60)];
            } elseif ($dateFilter == 'Next 90 days') {
                $date_range = [Carbon::now(),Carbon::now()->addDays(90)];
            } elseif ($dateFilter == 'Next 180 days') {
                $date_range = [Carbon::now(),Carbon::now()->addDays(180)];
            } elseif ($dateFilter == 'Custom') {
                $date_range = [$start_date, $end_date];
            }
        } else {
            $date_range = [Carbon::now(),Carbon::now()->addDays(30)];
        }


        // Base query for filtering
        $baseQuery = SubscriptionContract::with('subscription_lines')->where('session_id', $session->id)
            ->where('contractStatus','ACTIVE');

        if ($date_range) {
            $baseQuery->whereBetween('nextBillingDate', $date_range);
        }

        // Calculate metrics for subscription orders
        $subscriptionContractOrders = clone $baseQuery;
        $subscriptionContractOrders = $subscriptionContractOrders->with('subscription_lines')->get();

        // Calculate total sales and count
        $totalSales = $subscriptionContractOrders->flatMap->subscription_lines->sum(fn($line) =>
            (float) data_get(json_decode($line->data, true), 'currentPrice.amount', 0) *
            (int) data_get(json_decode($line->data, true), 'quantity', 1)
        );

        // Calculate total sales and count
        $totalItems = $subscriptionContractOrders->flatMap->subscription_lines->sum(fn($line) =>
        (int) data_get(json_decode($line->data, true), 'quantity', 1) // Use the quantity directly
        );

        $subscriptionContractOrdersMetrics = [
            'sales' => round($totalSales, 2),
            'order_count' => $subscriptionContractOrders->count(),
            'items' => $totalItems,
        ];



        // Initialize an array to hold the metrics grouped by `nextBillingDate`
        $groupedMetrics = [];

// Process each order and group by `nextBillingDate`
        foreach ($subscriptionContractOrders as $contract) {
            foreach ($contract->subscription_lines as $line) {
                // Parse the line data
                $price = (float) data_get(json_decode($line->data, true), 'currentPrice.amount', 0);
                $quantity = (int) data_get(json_decode($line->data, true), 'quantity', 1);
                $revenue = round($price * $quantity);
                $nextBillingDate = Carbon::parse($contract->nextBillingDate)->toDateString();

                // Group by `nextBillingDate`
                if (!isset($groupedMetrics[$nextBillingDate])) {
                    $groupedMetrics[$nextBillingDate] = [
                        'period' => $nextBillingDate,
                        'revenue' => 0,
                        'order_count' => 0,
                        'items' => 0,
                    ];
                }

                // Add revenue, count, and items for this billing date
                $groupedMetrics[$nextBillingDate]['period'] = $nextBillingDate;
                $groupedMetrics[$nextBillingDate]['revenue'] += $revenue;
                $groupedMetrics[$nextBillingDate]['order_count'] += 1;
                $groupedMetrics[$nextBillingDate]['items'] += $quantity;
            }
        }

        // Reformat the data to have 'period' as an index
        $groupedMetricsWithPeriod = [];
        if(!empty($groupedMetrics)){
            foreach ($groupedMetrics as $date => $metrics) {
                $groupedMetricsWithPeriod[] = array_merge(['period' => $date], $metrics);
            }
        }

//        data via variants
        $groupedMetricsByVariant = [];

        foreach ($subscriptionContractOrders as $contract) {
            foreach ($contract->subscription_lines as $line) {
                // Parse the line data (the 'data' column stored as a JSON string)
                $lineData = json_decode($line->data, true);

                // Extract the relevant fields
                $price = (float) data_get($lineData, 'currentPrice.amount', 0); // Current price amount
                $quantity = (int) data_get($lineData, 'quantity', 1); // Quantity
                $variantId = data_get($lineData, 'variantId', ''); // Extract variantId for grouping
                $productId = data_get($lineData, 'productId', ''); // Extract variantId for grouping
                $title = data_get($lineData, 'title', ''); // Product title
                $variantTitle = data_get($lineData, 'variantTitle', ''); // Variant title

                // Calculate revenue for this variant (price * quantity)
                $revenue = round($price * $quantity, 2);

                if(isset($variantId)){
                    // If this variant doesn't exist in the group yet, initialize it
                    if (!isset($groupedMetricsByVariant[$variantId])) {
                        $groupedMetricsByVariant[$variantId] = [
                            'variant_id' => $variantId,
                            'product_id' => $productId,
                            'title' => $title,
                            'variant_title' => $variantTitle,
                            'revenue' => 0,
                            'order_count' => 0,
                            'items' => 0,
                        ];
                    }

                    // Add revenue, order count, and item count for this variant
                    $groupedMetricsByVariant[$variantId]['revenue'] += $revenue;
                    $groupedMetricsByVariant[$variantId]['order_count'] += 1; // One order for each line
                    $groupedMetricsByVariant[$variantId]['items'] += $quantity; // Add quantity to item count
                }
            }
        }

// Reformat the data to have 'variant_id' as an index
        $groupedMetricsWithVariant = [];
        foreach ($groupedMetricsByVariant as $variantId => $metrics) {
            $groupedMetricsWithVariant[] = array_merge(['variant_id' => $variantId], $metrics);
        }


        unset($session['access_token']);

        // Prepare response
        return response()->json([
            'date_range' => $date_range,
            'upcoming_orders_overall' => $subscriptionContractOrdersMetrics,
            'upcoming_orders_over_time' => $groupedMetricsWithPeriod,
            'upcoming_orders_by_variant' => $groupedMetricsWithVariant,
        ]);
    }

    public function subscription_customer_overview(Request $request)
    {

        $session = $this->helper->getShop($request);

        // Determine the date range
        $date_range = null;
        $start_date = null;
        $end_date = null;

        if ($request->filled('date_filter')) {
            $dateFilter = $request->input('date_filter');

            if ($dateFilter == 'Last 7 days') {
                $start_date = Carbon::now()->subDays(7);
                $end_date =  Carbon::now();
                $date_range = [Carbon::now()->subDays(7), Carbon::now()];
            } elseif ($dateFilter == 'Today') {
                $start_date = Carbon::now()->startOfDay();
                $end_date =  Carbon::now()->endOfDay();
                $date_range = [Carbon::now()->startOfDay(), Carbon::now()->endOfDay()];
            } elseif ($dateFilter == 'Last 30 days') {
                $start_date = Carbon::now()->subDays(30);
                $end_date =  Carbon::now();
                $date_range = [Carbon::now()->subDays(30), Carbon::now()];
            } elseif ($dateFilter == 'Last 60 days') {
                $start_date = Carbon::now()->subDays(60);
                $end_date =  Carbon::now();
                $date_range = [Carbon::now()->subDays(60), Carbon::now()];
            } elseif ($dateFilter == 'Last 90 days') {
                $date_range = [Carbon::now()->subDays(90), Carbon::now()];
            } elseif ($dateFilter == 'Last 180 days') {
                $start_date = Carbon::now()->subDays(180);
                $end_date =  Carbon::now();
                $date_range = [Carbon::now()->subDays(180), Carbon::now()];
            } elseif ($dateFilter == 'Custom') {
                $start_date = Carbon::parse($request->search_start_date)->startOfDay();
                $end_date = Carbon::parse($request->search_end_date)->endOfDay();
                $date_range = [$start_date, $end_date];
            }
        }else{
            $start_date = Carbon::now()->subDays(30);
            $end_date =  Carbon::now();
            $date_range = [Carbon::now()->subDays(30), Carbon::now()];
        }

        $activeSubscribers = Customer::whereHas('has_subscriptions', function ($query) {
            $query->where('contractStatus', 'ACTIVE');
        })->where('session_id', $session->id);

        if ($date_range) {
            $activeSubscribers->whereHas('has_subscriptions', function ($query) use ($date_range) {
                 $query->whereBetween('shopifyCreatedAt', $date_range);
            });
        }
        $activeSubscribers = $activeSubscribers->count();


        $newSubscribers = Customer::whereHas('has_subscriptions', function ($query) use ($date_range) {
            $query->whereBetween(DB::raw('DATE(shopifyCreatedAt)'), $date_range) // Consider only the date part
            ->whereIn('contractStatus', ['ACTIVE']); // Count only active & paused subscriptions
        })
            ->whereDoesntHave('has_subscriptions', function ($query) {
                $query->whereRaw('DATE(shopifyCreatedAt) = DATE(inActiveAt)') // Ignore time, check only the date
                ->whereNotIn('contractStatus', ['ACTIVE']); // Ensure they actually churned
            })
            ->where('session_id', $session->id)
            ->distinct()
            ->count();

        $reactivatedSubscribers = Customer::whereHas('has_subscriptions', function ($query) use ($date_range) {
            // New subscription within the reporting period
            $query->whereBetween(DB::raw('DATE(shopifyCreatedAt)'), $date_range)
                ->whereIn('contractStatus', ['ACTIVE']); // Reactivated subscriptions
        })
            ->whereHas('has_subscriptions', function ($query) {
                // Ensure the customer had at least one churned subscription before
                $query->whereNotIn('contractStatus', ['ACTIVE']) // Previously churned
                ->whereNotNull('inActiveAt'); // Ensure they had an inactive date
            })
            ->where('session_id', $session->id)
            ->distinct('id') // Count unique customers
            ->count();

        $churnedSubscribers = Customer::whereHas('has_subscriptions', function ($query) use ($date_range) {
            // Subscription churned during the reporting period
            $query->whereBetween(DB::raw('DATE(inActiveAt)'), $date_range)
                ->whereNotIn('contractStatus', ['ACTIVE']); // Subscription is fully churned
        })
            ->whereDoesntHave('has_subscriptions', function ($query) {
                // Ensure no active or paused subscriptions remain
                $query->whereIn('contractStatus', ['ACTIVE']);
            })
            ->whereDoesntHave('has_subscriptions', function ($query) {
                // Exclude subscribers who churn and reactivate within the same day
                $query->whereRaw('DATE(shopifyCreatedAt) = DATE(inActiveAt)')
                    ->whereIn('contractStatus', ['ACTIVE']);
            })
            ->where('session_id', $session->id)
            ->distinct('id') // Count unique customers
            ->count();

        // Active subscribers (Customers with at least one active/paused subscription)
        $activeSubscribersInPeriod = Customer::whereHas('has_subscriptions', function ($query) use ($date_range) {
            $query->whereBetween('shopifyCreatedAt', $date_range)
                ->whereIn('contractStatus', ['ACTIVE']); // At least one active
        })
            ->where('session_id', $session->id)
            ->distinct()
            ->count();

// Inactive subscribers (Customers with NO active/paused subscriptions)
        $inactiveSubscribersInPeriod = Customer::whereDoesntHave('has_subscriptions', function ($query) {
            $query->whereIn('contractStatus', ['ACTIVE']); // Ensure they have NO active subscriptions
        })
            ->whereHas('has_subscriptions', function ($query) use ($date_range) {
                $query->whereBetween('shopifyCreatedAt', $date_range);
            })
            ->where('session_id', $session->id)
            ->distinct()
            ->count();

// Calculate Net Gain/Loss
        $netGainedLost = $activeSubscribersInPeriod - $inactiveSubscribersInPeriod;

/* Query for Total Active Subscriptions */
        $totalActiveSubscriptions = SubscriptionContract::whereBetween(DB::raw('DATE(shopifyCreatedAt)'), $date_range)
            ->whereIn('contractStatus', ['ACTIVE'])
            ->whereHas('customer_data', function ($query) use ($session) {
                $query->where('session_id', $session->id);
            })
            ->count();

        $avgActiveSubscriptions = $activeSubscribersInPeriod > 0
            ? round($totalActiveSubscriptions / $activeSubscribersInPeriod, 2)
            : 0;

        $activeSubscriberIds = Customer::whereHas('has_subscriptions', function ($query) use ($date_range) {
            $query->whereBetween('shopifyCreatedAt', $date_range)
                ->whereIn('contractStatus', ['ACTIVE']);
        })
            ->where('session_id', $session->id)
            ->distinct('id')
            ->pluck('shopify_customer_id');

        $totalOrdersFromActiveSubscribers = Order::whereIn('shopify_customer_id', $activeSubscriberIds)
            ->where('session_id', $session->id)
            ->count();
        $avgOrdersPerActiveSubscriber = $activeSubscriberIds->count() > 0
            ? $totalOrdersFromActiveSubscribers / $activeSubscriberIds->count()
            : 0;

        $activeSubscriberDatas = Customer::whereHas('has_subscriptions', function ($query) use ($date_range) {
            $query->whereBetween('shopifyCreatedAt', $date_range)
                ->whereIn('contractStatus', ['ACTIVE']); // At least one active subscription in the range
        })
            ->where('session_id', $session->id)
            ->distinct('id')
            ->get(['id', 'created_at']); // Get ID and account creation date

        $totalActiveDays = $activeSubscriberDatas->sum(function ($subscriber) use ($date_range) {
            $startDate = \Carbon\Carbon::parse(max($subscriber->created_at, $date_range[0])); // Use the later date (account creation or start of range)
            $endDate = \Carbon\Carbon::parse($date_range[1]); // End of range

            return $startDate->diffInDays($endDate);
        });

        $avgActiveDays = $activeSubscriberDatas->count() > 0
            ? $totalActiveDays / $activeSubscriberDatas->count()
            : 0;

        $activeSubscribersOverTime = Customer::whereHas('has_subscriptions', function ($query) use ($date_range) {
            $query->whereBetween(DB::raw('DATE(shopifyCreatedAt)'), $date_range)
                ->whereIn('contractStatus', ['ACTIVE']);
        })
            ->where('session_id', $session->id)
            ->selectRaw('DATE(created_at) as period, COUNT(DISTINCT customers.shopify_customer_id) as total_active')
            ->groupBy('period')
            ->orderBy('period', 'ASC')
            ->get();

        $newSubscribersOverTime = Customer::whereHas('has_subscriptions', function ($query) use ($date_range) {
            $query->whereBetween(DB::raw('DATE(shopifyCreatedAt)'), $date_range);
        })
            ->whereDoesntHave('has_subscriptions', function ($query) use ($date_range) {
                $query->where(DB::raw('DATE(shopifyCreatedAt)'), '<', $date_range[0]); // Ensure no prior subscriptions
            })
            ->where('session_id', $session->id)
            ->selectRaw('DATE(created_at) as period, COUNT(DISTINCT customers.shopify_customer_id) as new_subscribers')
            ->groupBy('period')
            ->orderBy('period', 'ASC')
            ->get();

        $reactivatedSubscribersOverTime = Customer::whereHas('has_subscriptions', function ($query) use ($date_range) {
            $query->whereBetween(DB::raw('DATE(shopifyCreatedAt)'), $date_range)
                ->whereIn('contractStatus', ['ACTIVE']);
        })
            ->whereHas('has_subscriptions', function ($query) {
                $query->whereNotIn('contractStatus', ['ACTIVE']) // Previously churned
                ->whereNotNull('inActiveAt'); // Ensure they had an inactive date
            })
            ->where('session_id', $session->id)
            ->selectRaw('DATE(created_at) as period, COUNT(DISTINCT customers.shopify_customer_id) as reactivated_subscribers')
            ->groupBy('period')
            ->orderBy('period', 'ASC')
            ->get();

        $churnedSubscribersOverTime = Customer::whereHas('has_subscriptions', function ($query) use ($date_range) {
            $query->whereBetween(DB::raw('DATE(subscription_contracts.inActiveAt)'), $date_range); // Churn happened in the period
        })
            ->whereDoesntHave('has_subscriptions', function ($query) {
                $query->whereIn('contractStatus', ['ACTIVE']); // Ensure NO active subscriptions remain
            })
            ->join('subscription_contracts', 'customers.shopify_customer_id', '=', 'subscription_contracts.shopify_customer_id') // Join to access inActiveAt
            ->where('customers.session_id', $session->id) // Explicitly reference customers table
            ->selectRaw('DATE(subscription_contracts.inActiveAt) as period, COUNT(DISTINCT customers.shopify_customer_id) as churned_subscribers')
            ->groupBy('period')
            ->orderBy('period', 'ASC')
            ->get();

        return response()->json([
            'date_range' => $date_range,
            'active_subscribers' => $activeSubscribers,
            'new_subscribers' => $newSubscribers,
            'reactive_subscribers' => $reactivatedSubscribers,
            'churned_subscribers' => $churnedSubscribers,
            'net_gained_lost' => $netGainedLost,
            'avg_active_subscriptions' => round($avgActiveSubscriptions,2),
            'avg_order_per_active_subscriber' => round($avgOrdersPerActiveSubscriber,2),
            'avg_active_day_of_subscriber' => round($avgActiveDays,2),
            'active_subscriber_over_time' => $activeSubscribersOverTime,
            'new_subscribers_over_time' => $newSubscribersOverTime,
            'reactivated_subscribers_over_time' => $reactivatedSubscribersOverTime,
            'churned_subscribers_over_time' => $churnedSubscribersOverTime,
        ]);
    }

    public function subscription_overview(Request $request)
    {

        $session = $this->helper->getShop($request);

        // Determine the date range
        $date_range = null;
        $start_date = null;
        $end_date = null;

        if ($request->filled('date_filter')) {
            $dateFilter = $request->input('date_filter');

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
            } elseif ($dateFilter == 'Last 180 days') {
                $date_range = [Carbon::now()->subDays(180), Carbon::now()];
            } elseif ($dateFilter == 'Custom') {
                $start_date = Carbon::parse($request->search_start_date)->startOfDay();
                $end_date = Carbon::parse($request->search_end_date)->endOfDay();
                $date_range = [$start_date, $end_date];
            }
        }else{
            $date_range = [Carbon::now()->subDays(30), Carbon::now()];
        }

        $activeSubscriptions = SubscriptionContract::where('contractStatus', 'ACTIVE')->where('session_id', $session->id);

        if ($date_range) {
            $activeSubscriptions->whereBetween('shopifyCreatedAt', $date_range);
        }
        $activeSubscriptionCounts = clone $activeSubscriptions;
        $activeSubscriptionCounts = $activeSubscriptionCounts->count();

        $newSubscriptions = clone $activeSubscriptions;
        $newSubscriptions = $newSubscriptions->whereRaw('DATE(shopifyCreatedAt) != DATE(inActiveAt)') // Exclude same-day churn
            ->count(); // Count total new activations

        $reactivatedSubscriptions = clone $activeSubscriptions;
        $reactivatedSubscriptions = $reactivatedSubscriptions // Reactivated during the reporting period
            ->whereNotNull('inActiveAt') // Ensure it was previously churned
            ->whereRaw('DATE(shopifyCreatedAt) != DATE(inActiveAt)') // Exclude same-day churn/reactivation cycles
            ->count(); // Count total reactivations

        $churnedSubscriptions = SubscriptionContract::where('session_id',$session->id)
            ->whereBetween('shopifyCreatedAt',$date_range)
            ->where('contractStatus','!=','ACTIVE')
            ->count(); // Count total reactivations

        $netGainedLost = $activeSubscriptionCounts - $churnedSubscriptions;


        $totalActiveSubscriptions = clone $activeSubscriptions;
        $totalActiveSubscriptions = $totalActiveSubscriptions->count();
        $totalOrders = Lineitem::whereIn('shopify_contract_id', $activeSubscriptions->pluck('shopify_contract_id'))
            ->distinct('shopify_order_id')
            ->count('shopify_order_id');

        $avgOrdersPerSubscription = $totalActiveSubscriptions > 0 ? $totalOrders / $totalActiveSubscriptions : 0;

/* Query for Total Active Subscriptions */
        $endDate = $date_range[1]; // Get the last date of the range

        $totalSubscriptionActiveDays = SubscriptionContract::whereBetween(DB::raw('DATE(shopifyCreatedAt)'), $date_range)
            ->whereIn('contractStatus', ['ACTIVE'])
            ->selectRaw("AVG(DATEDIFF(?, shopifyCreatedAt)) as avg_active_days", [$endDate])
            ->value('avg_active_days');
        $totalSubscriptionActiveDays = floatval(round($totalSubscriptionActiveDays,2));


        $existingSubscribers = SubscriptionContract::where('session_id',$session->id)
            ->whereDate('shopifyCreatedAt', '<', $date_range[0])
            ->whereIn('contractStatus',['ACTIVE'])
            ->whereNull('inActiveAt') // Ensure the subscriber was active before the reporting period
            ->distinct()
            ->pluck('shopify_customer_id')
            ->toArray();
        $newSubscriptionsExistingSubscribers = SubscriptionContract::where('session_id',$session->id)
            ->whereBetween(DB::raw('DATE(shopifyCreatedAt)'), $date_range)
            ->whereIn('contractStatus',['ACTIVE'])
            ->whereNull('inActiveAt') // Ensure the subscriber was active before the reporting period
            ->whereIn('shopify_customer_id', $existingSubscribers)
            ->count();


        // Step 1: Find total subscription cancellations in the reporting period
        $totalCancellations = SubscriptionContract::where('session_id', $session->id)
            ->whereIn('contractStatus',['CANCELLED'])
            ->whereBetween(DB::raw('DATE(inActiveAt)'), $date_range) // Only count subscriptions that were canceled
            ->count();

// Step 2: Find the number of customers who churned (active subscriptions dropped to 0)
        $churnedCustomers = SubscriptionContract::where('session_id', $session->id)
            ->whereIn('contractStatus',['CANCELLED'])
            ->whereBetween(DB::raw('DATE(inActiveAt)'), $date_range)
            ->whereNotIn('shopify_customer_id', function ($query) use ($session) {
                $query->select('shopify_customer_id')
                    ->from('subscription_contracts')
                    ->where('session_id', $session->id)
                    ->whereNull('inActiveAt'); // Customers with at least one active subscription
            })
            ->distinct()
            ->count('shopify_customer_id');

// Step 3: Calculate percentage
        $churnRate = $totalCancellations > 0
            ? ($churnedCustomers / $totalCancellations) * 100
            : 0;
        $canellationSubscriptionChurnCustomerRate = round($churnRate,2);


        $cancellationsBeforeFirstRecurringOrder = SubscriptionContract::where('session_id', $session->id)
            ->whereHas('has_lineitems', function ($query) {
                $query->select('shopify_contract_id')
                    ->groupBy('shopify_contract_id')
                    ->havingRaw('COUNT(DISTINCT shopify_order_id) = 1'); // Ensure only one order exists
            })
            ->where('contractStatus', 'CANCELLED') // Only cancelled subscriptions
            ->whereBetween(DB::raw('DATE(inActiveAt)'), $date_range) // Filter cancellations within the reporting period
            ->count();

        $activeSubscriptionsOverTime = SubscriptionContract::whereBetween(DB::raw('DATE(shopifyCreatedAt)'), $date_range)
            ->where('session_id', $session->id)
            ->whereIn('contractStatus', ['ACTIVE']) // Filter only active subscriptions
            ->selectRaw('DATE(shopifyCreatedAt) as period, COUNT(id) as total_active')
            ->groupBy('period')
            ->orderBy('period', 'ASC')
            ->get();


        $newSubscriptionsOverTime = SubscriptionContract::whereBetween(DB::raw('DATE(shopifyCreatedAt)'), $date_range)
            ->where('session_id', $session->id)
            ->whereIn('contractStatus', ['ACTIVE'])
            ->selectRaw('DATE(shopifyCreatedAt) as period, COUNT(id) as new_subscriptions')
            ->groupBy('period')
            ->orderBy('period', 'ASC')
            ->get();

        $reactivatedSubscriptionsOverTime = SubscriptionContract::whereBetween(DB::raw('DATE(shopifyCreatedAt)'), $date_range)
            ->whereIn('contractStatus', ['ACTIVE']) // Newly activated
            ->whereNotNull('inActiveAt') // Ensure previously inactive
            ->where('session_id', $session->id)
            ->selectRaw('DATE(shopifyCreatedAt) as period, COUNT(id) as reactivated_subscriptions')
            ->groupBy('period')
            ->orderBy('period', 'ASC')
            ->get();

        $churnedSubscriptionsOverTime = SubscriptionContract::whereBetween(DB::raw('DATE(inActiveAt)'), $date_range) // Churn happened in period
        ->whereNotIn('contractStatus', ['ACTIVE']) // Ensure NO active subscriptions remain
        ->where('session_id', $session->id)
            ->selectRaw('DATE(inActiveAt) as period, COUNT(id) as churned_subscriptions')
            ->groupBy('period')
            ->orderBy('period', 'ASC')
            ->get();

        return response()->json([
            'date_range' => $date_range,
            'active_subscriptions' => $activeSubscriptionCounts,
            'new_subscriptions' => $newSubscriptions,
            'reactive_subscriptions' => $reactivatedSubscriptions,
            'churned_subscriptions' => $churnedSubscriptions,
            'net_gained_lost' => $netGainedLost,
            'avg_orders_per_subscription' => round($avgOrdersPerSubscription,2),
            'total_subscription_active_days' => round($totalSubscriptionActiveDays,2),
            'new_subscriptions_of_existing_subscribers' => $newSubscriptionsExistingSubscribers,
            'cancellation_churn_customer_rate' => round($canellationSubscriptionChurnCustomerRate,2),
            'cancellation_before_first_recurring_order' => $cancellationsBeforeFirstRecurringOrder,
            'active_subscription_over_time' => $activeSubscriptionsOverTime,
            'new_subscriptions_over_time' => $newSubscriptionsOverTime,
            'reactivated_subscriptions_over_time' => $reactivatedSubscriptionsOverTime,
            'churned_subscriptions_over_time' => $churnedSubscriptionsOverTime,
        ]);
    }

    public function subscription_customer_action(Request $request)
    {

        $session = $this->helper->getShop($request);

        // Determine the date range
        $date_range = null;
        $start_date = null;
        $end_date = null;

        if ($request->filled('date_filter')) {
            $dateFilter = $request->input('date_filter');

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
            } elseif ($dateFilter == 'Last 180 days') {
                $date_range = [Carbon::now()->subDays(180), Carbon::now()];
            } elseif ($dateFilter == 'Custom') {
                $start_date = Carbon::parse($request->search_start_date)->startOfDay();
                $end_date = Carbon::parse($request->search_end_date)->endOfDay();
                $date_range = [$start_date, $end_date];
            }
        }else{
            $date_range = [Carbon::now()->subDays(30), Carbon::now()];
        }

        $subscriptionActions = SubscriptionCustomerAction::where('session_id', $session->id);

        if ($date_range) {
            $subscriptionActions->whereBetween('created_at', $date_range);
        }
        // Get count of each unique action
        $actionCounts = $subscriptionActions
            ->selectRaw('action_type, COUNT(*) as count')
            ->groupBy('action_type')
            ->get();

        return response()->json([
            'date_range' => $date_range,
            'actionCounts' => $actionCounts,
        ]);
    }

    public function customer_type(Request $request, $id)
    {
        $customerType = Customer::where('customers.shopify_customer_id', $id)
            ->leftJoin('orders', 'customers.shopify_customer_id', '=', 'orders.shopify_customer_id')
            ->leftJoin('subscription_contracts', 'customers.shopify_customer_id', '=', 'subscription_contracts.shopify_customer_id')
            ->selectRaw("
        customers.id,
        customers.shopify_customer_id,
        COUNT(DISTINCT orders.id) as orders_count,
        SUM(CASE WHEN subscription_contracts.contractStatus = 'ACTIVE' THEN 1 ELSE 0 END) as active_subscriptions,
        SUM(CASE WHEN subscription_contracts.contractStatus = 'CANCELLED' THEN 1 ELSE 0 END) as past_subscriptions
    ")
            ->groupBy('customers.id', 'customers.shopify_customer_id')
            ->first();


// Determine the type based on query results
        if (!$customerType || $customerType->orders_count == 0) {
            $type = "No Order Placed"; // Edge case (if no order is found)
        } elseif ($customerType->orders_count == 1) {
            $type = "First-time Customer";
        } elseif ($customerType->orders_count > 1 && $customerType->active_subscriptions == 0 && $customerType->past_subscriptions == 0) {
            $type = "Returning Customer";
        } elseif ($customerType->active_subscriptions > 0) {
            $type = "Active Subscriber";
        } elseif ($customerType->past_subscriptions > 0 && $customerType->active_subscriptions == 0) {
            $type = "Churned Subscriber";
        } else {
            $type = "Unknown"; // Fallback case
        }

        dd($type,$customerType);
    }


}
