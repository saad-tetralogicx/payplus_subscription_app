<?php

namespace App\Http\Controllers;

use App\Models\Bundle;
use App\Models\SellingPlan;
use App\Models\SellingProduct;
use App\Models\Session;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class SellingPlanController extends Controller
{
    public $helper;
    public $shopify_function_controller;

    function __construct()
    {
        $this->helper = new HelperController();
        $this->shopify_function_controller = new ShopifyFunctionController();
    }

    public function selling_plans(Request $request)
    {

        $session = $this->helper->getShop($request);
        $selling_plans = SellingPlan::where('session_id', $session->id)->where('selling_type', 'selling plan');
        if (isset($request->search) && $request->search != "") {
            $selling_plans->where('internal_name', 'like', '%' . $request->search . '%');
        }
        $selling_plans = $selling_plans
            ->orderBy('created_at', 'desc')->get();
        $data = [
            'selling_plans' => $selling_plans
        ];
        return response()->json($data);
    }

    public function edit_selling_plan(Request $request, $id)
    {

        $selling_plan = SellingPlan::find($id);

        $data = [
            'selling_plan' => $selling_plan,
        ];
        return response()->json($data);
    }

    public function test_selling_plan(Request $request, $id)
    {

        $session = $this->helper->getShop($request);
        $selling_plan = SellingPlan::where('session_id', $session->id)->find($id);

        $selected_product_variant_ids = json_decode($selling_plan->selected_product_variant_ids);

        foreach ($selected_product_variant_ids as $selected_product) {
            $variantIds = $selected_product->shopify_variant_ids;

            foreach ($variantIds as $variantId) {

                $filteredSellingPlans = DB::table('selling_plans')
                    ->where('session_id', $session->id)->get();
                $filteredSellingPlans = $filteredSellingPlans->filter(function ($plan) use ($variantId) {
                    $data = json_decode($plan->selected_product_variant_ids, true);

                    foreach ($data as $item) {
                        foreach ($item['shopify_variant_ids'] as $variant) {
                            if ($variant['shopify_variant_id'] === $variantId->shopify_variant_id) {
                                return true;
                            }
                        }
                    }

                    return false;
                });

                $removeOneTime = 0;
                if (!empty($filteredSellingPlans)) {
                    foreach ($filteredSellingPlans as $sellingPlan) {
                        if ($sellingPlan->remove_one_time == 1) {
                            $removeOneTime = 1;
                            break;
                        }
                    }
                }
                $global_variant_id = "gid://shopify/ProductVariant/" . $variantId->shopify_variant_id;

                $this->createUpdateVariantMetafield($session, $removeOneTime, $global_variant_id);

            }
        }

        $data = [
            'selling_plan' => $selling_plan,
        ];
        return response()->json($data);
    }

    public function convertProductData($data)
    {
        $result = [];

        // Iterate through the data
        foreach ($data as $product) {
            $convertedProduct = [
                'shopify_product_id' => $product->shopify_product_id,
                'product_title' => $product->product_title,
                'product_image' => $product->product_image,
                'shopify_variant_ids' => []
            ];

            // Iterate through variants
            foreach ($product->variants as $variant) {
                $convertedProduct['shopify_variant_ids'][] = [
                    'shopify_variant_id' => $variant->shopify_variant_id,
                    'variant_title' => $variant->variant_title
                ];
            }

            $result[] = $convertedProduct;
        }

        return $result;
    }

    public function createUpdateVariantMetafield($session, $removeOneTime, $global_variant_id)
    {
        $query = <<<QUERY
mutation MetafieldsSet(\$metafields: [MetafieldsSetInput!]!) {
  metafieldsSet(metafields: \$metafields) {
    metafields {
      key
      namespace
      value
      createdAt
      updatedAt
    }
    userErrors {
      field
      message
      code
    }
  }
}
QUERY;

        $variable =
            [
                "metafields" => [
                    [
                        "key" => "one_time_selling_plan",
                        "ownerId" => $global_variant_id,
                        "namespace" => "checkout_block",
                        "type" => "number_integer",
                        "value" => "$removeOneTime"
                    ]
                ]
            ];
//
        $variant_metafield = $this->helper->getShopLatestApi_2025_1($session->shop)->graph($query, $variable);

        return $variant_metafield;
    }

    public function save_selling_plan(Request $request)
    {

        $session = $this->helper->getShop($request);

        DB::beginTransaction(); // Start the transaction
        try {
            $sellingProductController = new SellingProductController();

            $selling_plan = new SellingPlan();
            $selling_plan->session_id = $session->id;
            $selling_plan->internal_name = isset($request->internal_name) ? $request->internal_name : null;
            $selling_plan->name = isset($request->name) ? $request->name : null;
            $selling_plan->selling_type = isset($request->selling_type) ? $request->selling_type : null;
            $selling_plan->remove_one_time = isset($request->remove_one_time) && $request->remove_one_time == 1 ? 1 : 0;
            $selling_plan->subscription_type = isset($request->subscription_type) && isset($request->subscription_type[0]) ? $request->subscription_type[0] : null;
            $selling_plan->max_billing_cycle = isset($request->max_billing_cycle) ? $request->max_billing_cycle : null;
            $selling_plan->min_billing_cycle = isset($request->min_billing_cycle) ? $request->min_billing_cycle : null;
            $selling_plan->selling_plan_description = isset($request->selling_plan_description) ? $request->selling_plan_description : null;
            $selling_plan->selected_product_variant_ids = isset($request->selected_product_variant_ids) && !empty($request->selected_product_variant_ids) ? json_encode($request->selected_product_variant_ids) : null;
            $selling_plan->frequency_data = isset($request->frequency_data) && !empty($request->frequency_data) ? json_encode($request->frequency_data) : null;
            $selling_plan->apply_same_configuration_for_all_frequencies = isset($request->apply_same_configuration_for_all_frequencies) ? $request->apply_same_configuration_for_all_frequencies : 0;

            $sellingPlanResponse = $this->createSellingPlanGroup($session, $selling_plan);
            if (isset($sellingPlanResponse) && $sellingPlanResponse['status'] == 'success') {
                $selling_plan->frequency_data = isset($sellingPlanResponse['frequencies']) ? json_encode($sellingPlanResponse['frequencies']) : null;
                $selling_plan->sellingPlanGroupId = $sellingPlanResponse['sellingPlanGroupId'];
                $selling_plan->sellingPlanIds = isset($sellingPlanResponse['sellingPlanIds']) && !empty($sellingPlanResponse['sellingPlanIds']) ? json_encode($sellingPlanResponse['sellingPlanIds']) : null;
                $selling_plan->save();
                DB::commit();

                try {
                    $sellingProductController->removeOneTimeMetafiled($session, $selling_plan);
                } catch (\Exception $exception) {

                }

                $removeOneTimePurchase = isset($request->remove_one_time) && $request->remove_one_time == 1 ? true : false;
                try {
                    $sellingProductController = new SellingProductController();
                    if(isset($old_product_variant_ids) && !empty($old_product_variant_ids)){
                        $productIs = [];
                        foreach ($old_product_variant_ids as $old_product_variant_id){
                            array_push($productIs,intval($old_product_variant_id->shopify_product_id));
                        }
                        $sellingProductController->setProductRequireSellingPlan($session,$productIs,$removeOneTimePurchase);
                    }

                }catch (\Exception $e){

                }

                try {
                    $buildYourBundles = Bundle::where('session_id',$session->id)->where('selling_plan_id',$selling_plan->id)->get();
                    if(!empty($buildYourBundles)){
                        $subscriptionBundleController = new SubscriptionBundleController();
                        foreach ($buildYourBundles as $bundle){
                            $subscriptionBundleController->createUpdateBuildYourBundleProductMetafield($session, $bundle);
                        }
                    }
                } catch (\Exception $exception) {

                }

                return response()->json([
                    'status' => 'success',
                    'message' => 'Successfully Saved!',
                    'selling_plan' => $selling_plan,
                    'sellingPlanResponse' => $sellingPlanResponse
                ]);
            } else {
                DB::rollBack();
                return response()->json([
                    'status' => 'error',
                    'message' => "Error! " . $sellingPlanResponse['response']->userErrors[0]->message,
                    'selling_plan' => $selling_plan,
                    'sellingPlanResponse' => $sellingPlanResponse,
                ]);
            }

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'status' => 'error',
                'message' => "Error: " . $e->getMessage(),
                'selling_plan' => $selling_plan
            ]);
        }
    }

    public function save_edit_selling_plan(Request $request, $id)
    {
        $old_product_variant_ids = null;
        $session = $this->helper->getShop($request);
        DB::beginTransaction(); // Start the transaction
        try {
            $sellingProductController = new SellingProductController();
            $existing_selling_plan_ids = [];
            $current_requested_selling_plan_ids = [];

            $missing_products = [];
            $new_products = [];

            $selling_plan = SellingPlan::find($id);
            if ($selling_plan == null) {
                $selling_plan = new SellingPlan();
            } else {
                // Loop through the old array
                if (isset($selling_plan->selected_product_variant_ids)) {
                    $old_product_variant_ids = json_decode($selling_plan->selected_product_variant_ids, true);


                    // Convert request array to an associative array for easier searching
                    $request_products = [];
                    foreach ($request->selected_product_variant_ids as $request_product) {
                        $request_products[$request_product['shopify_product_id']] = $request_product;
                    }

                    $old_products = [];
                    foreach ($old_product_variant_ids as $old_product) {
                        $old_products[$old_product['shopify_product_id']] = $old_product;
                    }

                    // Check for missing products and variants
                    foreach ($old_product_variant_ids as $old_product) {
                        $product_id = $old_product['shopify_product_id'];

                        if (!isset($request_products[$product_id])) {
                            // If the product doesn't exist in request array, add it to missing products
                            $missing_products[] = $old_product;
                        } else {
                            // If product exists, check for missing variants
                            $old_variants = $old_product['shopify_variant_ids'];
                            $request_variants = $request_products[$product_id]['shopify_variant_ids'];

                            $missing_variants = [];
                            foreach ($old_variants as $old_variant) {
                                $variant_found = false;
                                foreach ($request_variants as $request_variant) {
                                    if ($old_variant['shopify_variant_id'] == $request_variant['shopify_variant_id']) {
                                        $variant_found = true;
                                        break;
                                    }
                                }
                                if (!$variant_found) {
                                    $missing_variants[] = $old_variant;
                                }
                            }

                            if (!empty($missing_variants)) {
                                $missing_products[] = [
                                    'shopify_product_id' => $old_product['shopify_product_id'],
                                    'product_title' => $old_product['product_title'],
                                    'product_image' => $old_product['product_image'],
                                    'shopify_variant_ids' => $missing_variants
                                ];
                            }
                        }
                    }

                    // Check for new products and variants
                    foreach ($request_products as $request_product) {
                        $product_id = $request_product['shopify_product_id'];

                        if (!isset($old_products[$product_id])) {
                            // If the product doesn't exist in old array, add it to new products
                            $new_products[] = $request_product;
                        } else {
                            // If product exists, check for new variants
                            $old_variants = $old_products[$product_id]['shopify_variant_ids'];
                            $request_variants = $request_product['shopify_variant_ids'];

                            $new_variants = [];
                            foreach ($request_variants as $request_variant) {
                                $variant_found = false;
                                foreach ($old_variants as $old_variant) {
                                    if ($request_variant['shopify_variant_id'] == $old_variant['shopify_variant_id']) {
                                        $variant_found = true;
                                        break;
                                    }
                                }
                                if (!$variant_found) {
                                    $new_variants[] = $request_variant;
                                }
                            }

                            if (!empty($new_variants)) {
                                $new_products[] = [
                                    'shopify_product_id' => $request_product['shopify_product_id'],
                                    'product_title' => $request_product['product_title'],
                                    'product_image' => $request_product['product_image'],
                                    'shopify_variant_ids' => $new_variants
                                ];
                            }
                        }
                    }
                }

                $old_frequencies = isset($selling_plan->frequency_data) ? json_decode($selling_plan->frequency_data) : [];
                if (!empty($old_frequencies)) {
                    foreach ($old_frequencies as $old_frequency) {
                        if (isset($old_frequency->sellingPlanId) && $old_frequency->sellingPlanId != "") {
                            array_push($existing_selling_plan_ids, $old_frequency->sellingPlanId);
                        }
                    }
                }

                $current_request_frequencies = isset($request->frequency_data) ? $request->frequency_data : [];
                if (!empty($current_request_frequencies)) {
                    foreach ($current_request_frequencies as $current_request_frequency) {
                        if (isset($current_request_frequency['sellingPlanId']) && $current_request_frequency['sellingPlanId'] != "") {
                            array_push($current_requested_selling_plan_ids, $current_request_frequency['sellingPlanId']);
                        }
                    }
                }
            }
            $missing_selling_plans_ids = array_diff($existing_selling_plan_ids, $current_requested_selling_plan_ids);

            $selling_plan->session_id = $session->id;
            $selling_plan->internal_name = isset($request->internal_name) ? $request->internal_name : null;
            $selling_plan->name = isset($request->name) ? $request->name : null;
            $selling_plan->selling_type = isset($request->selling_type) ? $request->selling_type : null;
            $selling_plan->remove_one_time = isset($request->remove_one_time) && $request->remove_one_time == 1 ? 1 : 0;
            $selling_plan->subscription_type = isset($request->subscription_type) && isset($request->subscription_type[0]) ? $request->subscription_type[0] : null;
            $selling_plan->max_billing_cycle = isset($request->max_billing_cycle) ? $request->max_billing_cycle : null;
            $selling_plan->min_billing_cycle = isset($request->min_billing_cycle) ? $request->min_billing_cycle : null;
            $selling_plan->selling_plan_description = isset($request->selling_plan_description) ? $request->selling_plan_description : null;
            $selling_plan->selected_product_variant_ids = isset($request->selected_product_variant_ids) && !empty($request->selected_product_variant_ids) ? json_encode($request->selected_product_variant_ids) : null;
            $selling_plan->frequency_data = isset($request->frequency_data) && !empty($request->frequency_data) ? json_encode($request->frequency_data) : null;
            $selling_plan->apply_same_configuration_for_all_frequencies = isset($request->apply_same_configuration_for_all_frequencies) ? $request->apply_same_configuration_for_all_frequencies : 0;

            $sellingPlanResponse = $this->updateSellingPlanGroup($session, $selling_plan, $missing_selling_plans_ids, $missing_products, $new_products);

            if (isset($sellingPlanResponse) && $sellingPlanResponse['status'] == 'success') {
                // Save after successful response
                $selling_plan->frequency_data = isset($sellingPlanResponse['frequencies']) ? json_encode($sellingPlanResponse['frequencies']) : null;
                $selling_plan->sellingPlanGroupId = $sellingPlanResponse['sellingPlanGroupId'];
                $selling_plan->sellingPlanIds = isset($sellingPlanResponse['sellingPlanIds']) && !empty($sellingPlanResponse['sellingPlanIds']) ? json_encode($sellingPlanResponse['sellingPlanIds']) : null;
                $selling_plan->save();

                DB::commit(); // Commit the transaction

                try {
                    $sellingProductController->removeOneTimeMetafiled($session, $selling_plan);
                } catch (\Exception $exception) {

                }
                $removeOneTimePurchase = isset($request->remove_one_time) && $request->remove_one_time == 1 ? true : false;
                try {
                    $sellingProductController = new SellingProductController();
                    if(isset($old_product_variant_ids) && !empty($old_product_variant_ids)){
                        $productIs = [];
                        foreach ($old_product_variant_ids as $old_product_variant_id){
                            array_push($productIs,intval($old_product_variant_id['shopify_product_id']));
                        }
                        $sellingProductController->setProductRequireSellingPlan($session,$productIs,$removeOneTimePurchase);
//                        return response()->json($res44);
                    }

                }catch (\Exception $e){
//                    return response()->json([
//                        'status'=>'error',
//                        'message'=>$e->getMessage()
//                    ]);
                }

                try {
                    $buildYourBundles = Bundle::where('session_id',$session->id)->where('selling_plan_id',$selling_plan->id)->get();
                    if(!empty($buildYourBundles)){
                        $subscriptionBundleController = new SubscriptionBundleController();
                        foreach ($buildYourBundles as $bundle){
                            $subscriptionBundleController->createUpdateBuildYourBundleProductMetafield($session, $bundle);
                        }
                    }
                } catch (\Exception $exception) {

                }

                return response()->json([
                    'status' => 'success',
                    'message' => 'Successfully Saved!',
                    'selling_plan' => $selling_plan,
                    'sellingPlanResponse' => $sellingPlanResponse,
                    'missing_selling_plans_ids' => $missing_selling_plans_ids,
                    'existing_selling_plan_ids' => $existing_selling_plan_ids,
                    'current_requested_selling_plan_ids' => $current_requested_selling_plan_ids,
                ]);
            } else {
                DB::rollBack();

                return response()->json([
                    'status' => 'error',
                    'message' => "Error! " . $sellingPlanResponse['response']->userErrors[0]->message,
                    'selling_plan' => $selling_plan,
                    'sellingPlanResponse' => $sellingPlanResponse,
                    'missing_selling_plans_ids' => $missing_selling_plans_ids,
                    'existing_selling_plan_ids' => $existing_selling_plan_ids,
                    'current_requested_selling_plan_ids' => $current_requested_selling_plan_ids,
                ]);
            }
        } catch (\Exception $e) {
            DB::rollBack(); // Roll back the transaction on exception

            return response()->json([
                'status' => 'error',
                'message' => "Error: " . $e->getMessage() . " : " . $e->getLine() . " : " . $e->getCode(),
                'selling_plan' => $selling_plan,
            ]);
        }
    }


    public function delete_selling_plan(Request $request, $id)
    {
        $selling_plan = SellingPlan::find($id);

        $session = $this->helper->getShop($request);// Assumes there's a session available, you might want to handle this better.

        if (isset($selling_plan) && isset($session)) {
            return $this->deleteSellingPlanGroup($selling_plan, $session);
        } else {
            return response()->json([
                'status' => 'error',
                'message' => 'This selling plan was not found!',
            ], 404);
        }
    }

    public function deleteSellingPlanGroup($selling_plan, $session)
    {
        DB::beginTransaction();
        $res = null;
        $variable = null;

        try {
            $is_delete = false;
            if (isset($selling_plan->sellingPlanGroupId)) {
                $query = <<<Query
mutation sellingPlanGroupDelete(\$id: ID!) {
  sellingPlanGroupDelete(id: \$id) {
    deletedSellingPlanGroupId
    userErrors {
      field
      message
    }
  }
}
Query;
                $variable = [
                    "id" => $selling_plan->sellingPlanGroupId
                ];

                $res = $this->helper->getShopLatestApi_2025_1($session->shop)->graph($query, $variable);
                if ($res['errors'] == false) {
                    $res = json_decode(json_encode($res['body']['data']['sellingPlanGroupDelete']), false);
                    $is_delete = true;
                }
            } else {
                $is_delete = true;
            }

            if ($is_delete) {
                $sellingId = $selling_plan->id;
                $selling_plan->delete();
                if(isset($sellingId)){
                    try {
                        $buildYourBundles = Bundle::where('session_id',$session->id)->where('selling_plan_id',$sellingId)->get();
                        if(!empty($buildYourBundles)){
                            $subscriptionBundleController = new SubscriptionBundleController();
                            foreach ($buildYourBundles as $bundle){
                                $bundle->status = 0;
                                $bundle->selling_plan_id = null;
                                $bundle->save();

                                if ($bundle->shopify_product_id != null) {
                                    $data = $subscriptionBundleController->getProduct($session->shop, $bundle->shopify_product_id);
                                    if (isset($data)) {
                                        $productId = $bundle->shopify_product_id;
                                        $subscriptionBundleController->updateProduct($session->shop, $bundle, $productId);
                                    }
                                }

                                $subscriptionBundleController->createUpdateBuildYourBundleProductMetafield($session, $bundle);
                            }
                        }
                    } catch (\Exception $exception) {

                    }
                }
                DB::commit();  // Commit the transaction if everything is successful
                return response()->json([
                    'status' => 'success',
                    'message' => 'Selling plan deleted successfully!',
                    '$sellingId' => $sellingId,
                ]);
            } else {
                DB::rollBack();
                return response()->json([
                    'status' => 'error',
                    'res' => $res,
                    '$variable' => $variable,
                    'message' => 'Error: Selling plan not deleted!',
                ], 500);
            }

        } catch (\Exception $e) {
            DB::rollBack();  // Rollback the transaction if any error occurs

            return response()->json([
                'status' => 'error',
                'message' => 'Error: ' . $e->getMessage(),
            ], 500);
        }

    }


    public function createSellingBundlePlanGroup($session = null, $parent_variant = null, $selling_plan = null)
    {

        $oneTimeTotalPrice = floatval(isset($parent_variant->one_time_price) ? $parent_variant->one_time_price : 0);
        $subscriptionTotalPrice = floatval(isset($parent_variant->price) ? $parent_variant->price : 0);

        $sellingPlanDiscount = $oneTimeTotalPrice - $subscriptionTotalPrice;

        if (isset($selling_plan) && isset($session)) {

            $sellingGroupOptions = [];
            $productIds = [];
            $productVariantIds = [];

            $frequencies = isset($selling_plan->frequency_data) ? json_decode($selling_plan->frequency_data) : null;
            $sellingPlan = [];

            array_push($productIds, "gid://shopify/Product/" . $parent_variant->shopify_product_id);
            array_push($productVariantIds, "gid://shopify/ProductVariant/" . $parent_variant->shopify_variant_id);

            $query = <<<QUERY
mutation createSellingPlanGroup(\$input: SellingPlanGroupInput!, \$resources: SellingPlanGroupResourceInput) {
  sellingPlanGroupCreate(input: \$input, resources: \$resources) {
    sellingPlanGroup {
      id
       sellingPlans(first: 10) {
      nodes {
        id
        name
        options
        deliveryPolicy {
          ... on SellingPlanFixedDeliveryPolicy {
            cutoff
            fulfillmentExactTime
            fulfillmentTrigger
            intent
            preAnchorBehavior
            anchors {
              cutoffDay
              day
              month
              type
            }
          }
          ... on SellingPlanRecurringDeliveryPolicy {
            cutoff
            createdAt
            anchors {
              cutoffDay
              day
              month
              type
            }
            intent
            interval
            intervalCount
            preAnchorBehavior
          }
        }
        description
        billingPolicy {
          ... on SellingPlanFixedBillingPolicy {
            remainingBalanceChargeExactTime
            remainingBalanceChargeTimeAfterCheckout
            remainingBalanceChargeTrigger
          }
          ... on SellingPlanRecurringBillingPolicy {
            maxCycles
            minCycles
            createdAt
            interval
            intervalCount
            anchors {
              cutoffDay
              day
              month
              type
            }
          }
        }
        category
        createdAt
        position
        pricingPolicies {
          ... on SellingPlanFixedPricingPolicy {
            __typename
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
          }
          ... on SellingPlanRecurringPricingPolicy {
            afterCycle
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
            createdAt
          }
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

            foreach ($frequencies as $frequency) {
                $category = 'SUBSCRIPTION';
                if ($selling_plan->subscription_type == 'Prepaid') {
                    $category = "PRE_ORDER";
                } elseif ($selling_plan->subscription_type == 'Recurring') {
                    $category = "SUBSCRIPTION";
                }

                $deliveryInterval = '';

                if ($frequency->delivery_interval_type == 'day(s)') {
                    $deliveryInterval = "DAY";
                    array_push($sellingGroupOptions, "$frequency->delivery_interval day(s)");
                } elseif ($frequency->delivery_interval_type == 'week(s)') {
                    $deliveryInterval = "WEEK";
                    array_push($sellingGroupOptions, "$frequency->delivery_interval week(s)");
                } elseif ($frequency->delivery_interval_type == 'month(s)') {
                    $deliveryInterval = "MONTH";
                    array_push($sellingGroupOptions, "$frequency->delivery_interval month(s)");
                } elseif ($frequency->delivery_interval_type == 'year(s)') {
                    $deliveryInterval = "YEAR";
                    array_push($sellingGroupOptions, "$frequency->delivery_interval year(s)");
                }

                $charge_on_specifc_day_of_week_and_month = 0;
                $anchor = null;

                $select_day_of_the_week = null;
                $select_day_of_the_month = null;
                $anchors = null;
                if ($frequency->do_charge_on_specifc_day_of_week_the_week_and_month == 1) {
                    if ($frequency->delivery_interval_type == 'week(s)') {
                        if (isset($frequency->select_day_of_the_week) && $frequency->select_day_of_the_week != 'same day of the week'
                            && isset($frequency->cutt_off_days)) {
                            $day = $this->getDayNumber($frequency->select_day_of_the_week);

                            $anchors = [
                                [
                                    'cutoffDay' => isset($frequency->cutt_off_days) && $frequency->cutt_off_days != "" ? intval($frequency->cutt_off_days) : null,
                                    'day' => $day,
                                    'type' => 'WEEKDAY',
                                ],
                            ];
                        }
                    } elseif ($frequency->delivery_interval_type == 'month(s)') {
                        if (isset($frequency->select_day_of_the_month) && $frequency->select_day_of_the_month != 'same day of the month'
                            && isset($frequency->cutt_off_days)) {
                            $anchors = [
                                [
                                    'cutoffDay' => isset($frequency->cutt_off_days) && $frequency->cutt_off_days != "" ? intval($frequency->cutt_off_days) : null,
                                    'day' => intval($frequency->select_day_of_the_month),
                                    'type' => 'MONTHDAY',
                                ],
                            ];
                        }
                    } elseif ($frequency->delivery_interval_type == 'year(s)') {

                    }
                }

                $recurringPricing = null;
                if (isset($frequency->after_discount_value)
                    && isset($frequency->change_discount_after_number_of_payments)
                    && isset($frequency->how_many_payments_should_be_charge)
                    && $frequency->change_discount_after_number_of_payments == 1
                    && $frequency->after_discount_type != "NONE") {
                    $paymentNumber = $this->getPaymentNumber($frequency->how_many_payments_should_be_charge);
                    if ($frequency->after_discount_type == 'FIXED_AMOUNT') {
                        $recurringPricing = [
                            'adjustmentType' => 'FIXED_AMOUNT', // Price adjustment type defined by the policy. FIXED_AMOUNT, PERCENTAGE, PRICE
                            'adjustmentValue' => [
                                'fixedValue' => intval($frequency->after_discount_value), // The fixed value for an fixed amount off or a new policy price.
                            ],
                            'afterCycle' => $paymentNumber // Cycle after which the pricing policy applies.
                        ];
                    } elseif ($frequency->after_discount_type == 'PERCENTAGE') {
                        $recurringPricing = [
                            'adjustmentType' => 'PERCENTAGE', // Price adjustment type defined by the policy. FIXED_AMOUNT, PERCENTAGE, PRICE
                            'adjustmentValue' => [
                                'percentage' => floatval($frequency->after_discount_value),
                            ],
                            'afterCycle' => $paymentNumber // Cycle after which the pricing policy applies.
                        ];
                    } elseif ($frequency->after_discount_type == 'PRICE') {
                        $recurringPricing = [
                            'adjustmentType' => 'FIXED_AMOUNT', // Price adjustment type defined by the policy. FIXED_AMOUNT, PERCENTAGE, PRICE
                            'adjustmentValue' => [
                                'fixedValue' => intval($frequency->after_discount_value), // The fixed value for an fixed amount off or a new policy price.
                            ],
                            'afterCycle' => $paymentNumber // Cycle after which the pricing policy applies.
                        ];
                    }
                }

                $billingPolicyRecurring = null;

                $max_billing_cycle = null;
                $min_billing_cycle = null;
                $frequency_description = null;

                if ($selling_plan->apply_same_configuration_for_all_frequencies == 1) {
                    $max_billing_cycle = isset($selling_plan->max_billing_cycle) ? $selling_plan->max_billing_cycle : null;
                    $min_billing_cycle = isset($selling_plan->min_billing_cycle) ? $selling_plan->min_billing_cycle : null;
                    $frequency_description = isset($selling_plan->selling_plan_description) ? $selling_plan->selling_plan_description : null;
                } else {
                    $max_billing_cycle = isset($frequency->max_billing_cycle) ? $frequency->max_billing_cycle : null;
                    $min_billing_cycle = isset($frequency->min_billing_cycle) ? $frequency->min_billing_cycle : null;
                    $frequency_description = isset($frequency->selling_plan_description) ? $frequency->selling_plan_description : null;
                }

                if (isset($frequency->billing_interval)) {
                    $max_cycles = null;

                    $interValCount = null;
                    if ($category == 'PRE_ORDER') {
                        $interValCount = isset($frequency->billing_interval) ? $frequency->billing_interval : null;
                    } elseif ($category == 'SUBSCRIPTION') {
                        $interValCount = isset($frequency->delivery_interval) ? $frequency->delivery_interval : null;
                    }

                    $billingPolicyRecurring = [
                        'interval' => $deliveryInterval, // The billing frequency, it can be either: DAY, MONTH, WEEK or YEAR.
                        'intervalCount' => isset($interValCount) ? intval($interValCount) : null, // The number of intervals between billings.
                        'anchors' => $anchors,
                        'maxCycles' => isset($max_billing_cycle) && $max_billing_cycle != "Unlimited" ? intval($max_billing_cycle) : null, // Maximum number of billing iterations.
                        'minCycles' => isset($min_billing_cycle) && $min_billing_cycle != "Unset" ? intval($min_billing_cycle) : null, // Minimum number of billing iterations.
                    ];
                }


                $pricingPolicies = [
                    'fixed' => [
                        'adjustmentType' => 'FIXED_AMOUNT', // Define the price adjustment type
                        'adjustmentValue' => [
                            'fixedValue' => intval($sellingPlanDiscount) >= 0 ? intval($sellingPlanDiscount) : 0 , // Use fixedValue as the adjustment value
                        ],
                    ]
                ];

                array_push($sellingPlan, [
                    'name' => "Deliver every " . $frequency->selling_plan_label,
                    'description' => isset($frequency_description) && $frequency_description != "" ? $frequency_description : null,
                    'options' => $frequency->selling_plan_label,
                    'category' => $category,
                    'metafields' => [
                        'key' => 'isOneTime',
                        'namespace' => 'checkout_block',
                        'type' => 'number_integer',
                        'value' => $selling_plan->remove_one_time == 1 ? "0" : "1"
                    ],
                    'billingPolicy' => [
                        'recurring' => $billingPolicyRecurring,
                    ],
                    'pricingPolicies' => $pricingPolicies,
                    'deliveryPolicy' => [
                        'recurring' => [
                            'interval' => $deliveryInterval, // The delivery frequency, it can be either: day, week, month or year.
                            'intervalCount' => isset($frequency->delivery_interval) ? intval($frequency->delivery_interval) : null, // The number of intervals between deliveries.
                            'anchors' => $anchors,
                        ],
                    ],
                ]);
            }

            $variables = [
                "input" => [
                    "name" => $selling_plan->name,
                    "merchantCode" => $selling_plan->name,
                    "position" => 1,
                    "options" => $selling_plan->name,
                    "sellingPlansToCreate" => $sellingPlan
                ],
                "resources" => [
                    "productVariantIds" => $productVariantIds,
                ],
            ];

            $hel = new HelperController();
            $res = $hel->getShopLatestApi($session->shop)->graph($query, $variables);

            $sellingPlanIds = [];
            if ($res['errors'] == false) {
                $res = json_decode(json_encode($res['body']['data']['sellingPlanGroupCreate']));
                if (isset($res->sellingPlanGroup) && isset($res->sellingPlanGroup)) {
                    $sellingPlanGroupId = $res->sellingPlanGroup->id;

                    if (isset($res->sellingPlanGroup->sellingPlans->nodes) && !empty($res->sellingPlanGroup->sellingPlans->nodes)) {
                        foreach ($res->sellingPlanGroup->sellingPlans->nodes as $key => $sellingPlan) {
                            if (isset($frequencies[$key])) {
                                $frequencies[$key]->sellingPlanId = $sellingPlan->id;
                            }
                            array_push($sellingPlanIds, $sellingPlan->id);
                        }
                    }


                    return [
                        'status' => 'success',
                        'sellingPlanGroupId' => $sellingPlanGroupId,
                        'frequencies' => $frequencies,
                        'sellingPlanIds' => $sellingPlanIds,
                        'variables' => $variables,
                        'response' => $res
                    ];
                }
            }
            return [
                'status' => 'error',
                'variables' => $variables,
                'response' => $res,
            ];


        }
    }

    public function calculateTotalPrice($items)
    {
        $totalPrice = 0;

        foreach ($items as $item) {
            $totalPrice += $item->quantity * $item->price;
        }

        return $totalPrice;
    }

    public function createSellingPlanGroup($session = null, $selling_plan = null)
    {

        if (isset($selling_plan) && isset($session)) {

            $sellingGroupOptions = [];
            $productIds = [];
            $productVariantIds = [];
            $selected_products = isset($selling_plan->selected_product_variant_ids) ? json_decode($selling_plan->selected_product_variant_ids) : [];

            $frequencies = isset($selling_plan->frequency_data) ? json_decode($selling_plan->frequency_data) : null;
            $sellingPlan = [];
            if (!empty($selected_products)) {
                foreach ($selected_products as $selected_product) {
                    if (isset($selected_product->shopify_product_id) && !empty($selected_product->shopify_variant_ids)) {
                        array_push($productIds, "gid://shopify/Product/" . $selected_product->shopify_product_id);
                        foreach ($selected_product->shopify_variant_ids as $variant) {
                            array_push($productVariantIds, "gid://shopify/ProductVariant/" . $variant->shopify_variant_id);
                        }
                    }
                }
            }
            $query = <<<QUERY
mutation createSellingPlanGroup(\$input: SellingPlanGroupInput!, \$resources: SellingPlanGroupResourceInput) {
  sellingPlanGroupCreate(input: \$input, resources: \$resources) {
    sellingPlanGroup {
      id
       sellingPlans(first: 10) {
      nodes {
        id
        name
        options
        deliveryPolicy {
          ... on SellingPlanFixedDeliveryPolicy {
            cutoff
            fulfillmentExactTime
            fulfillmentTrigger
            intent
            preAnchorBehavior
            anchors {
              cutoffDay
              day
              month
              type
            }
          }
          ... on SellingPlanRecurringDeliveryPolicy {
            cutoff
            createdAt
            anchors {
              cutoffDay
              day
              month
              type
            }
            intent
            interval
            intervalCount
            preAnchorBehavior
          }
        }
        description
        billingPolicy {
          ... on SellingPlanFixedBillingPolicy {
            remainingBalanceChargeExactTime
            remainingBalanceChargeTimeAfterCheckout
            remainingBalanceChargeTrigger
          }
          ... on SellingPlanRecurringBillingPolicy {
            maxCycles
            minCycles
            createdAt
            interval
            intervalCount
            anchors {
              cutoffDay
              day
              month
              type
            }
          }
        }
        category
        createdAt
        position
        pricingPolicies {
          ... on SellingPlanFixedPricingPolicy {
            __typename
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
          }
          ... on SellingPlanRecurringPricingPolicy {
            afterCycle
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
            createdAt
          }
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

            foreach ($frequencies as $frequency) {
                $category = 'SUBSCRIPTION';
                if ($selling_plan->subscription_type == 'Prepaid') {
                    $category = "PRE_ORDER";
                } elseif ($selling_plan->subscription_type == 'Recurring') {
                    $category = "SUBSCRIPTION";
                }

                $deliveryInterval = '';

                if ($frequency->delivery_interval_type == 'day(s)') {
                    $deliveryInterval = "DAY";
                    array_push($sellingGroupOptions, "$frequency->delivery_interval day(s)");
                } elseif ($frequency->delivery_interval_type == 'week(s)') {
                    $deliveryInterval = "WEEK";
                    array_push($sellingGroupOptions, "$frequency->delivery_interval week(s)");
                } elseif ($frequency->delivery_interval_type == 'month(s)') {
                    $deliveryInterval = "MONTH";
                    array_push($sellingGroupOptions, "$frequency->delivery_interval month(s)");
                } elseif ($frequency->delivery_interval_type == 'year(s)') {
                    $deliveryInterval = "YEAR";
                    array_push($sellingGroupOptions, "$frequency->delivery_interval year(s)");
                }

                $charge_on_specifc_day_of_week_and_month = 0;
                $anchor = null;

                $select_day_of_the_week = null;
                $select_day_of_the_month = null;
                $anchors = null;
                if ($frequency->do_charge_on_specifc_day_of_week_the_week_and_month == 1) {
                    if ($frequency->delivery_interval_type == 'week(s)') {
                        if (isset($frequency->select_day_of_the_week) && $frequency->select_day_of_the_week != 'same day of the week'
                            && isset($frequency->cutt_off_days)) {
                            $day = $this->getDayNumber($frequency->select_day_of_the_week);

                            $anchors = [
                                [
                                    'cutoffDay' => isset($frequency->cutt_off_days) && $frequency->cutt_off_days != "" ? intval($frequency->cutt_off_days) : null,
                                    'day' => $day,
                                    'type' => 'WEEKDAY',
                                ],
                            ];
                        }
                    } elseif ($frequency->delivery_interval_type == 'month(s)') {
                        if (isset($frequency->select_day_of_the_month) && $frequency->select_day_of_the_month != 'same day of the month'
                            && isset($frequency->cutt_off_days)) {
                            $anchors = [
                                [
                                    'cutoffDay' => isset($frequency->cutt_off_days) && $frequency->cutt_off_days != "" ? intval($frequency->cutt_off_days) : null,
                                    'day' => intval($frequency->select_day_of_the_month),
                                    'type' => 'MONTHDAY',
                                ],
                            ];
                        }
                    } elseif ($frequency->delivery_interval_type == 'year(s)') {

                    }
                }

                $fixedPricing = null;
                if (isset($frequency->discount_value) && $frequency->discount_type != "NONE") {
                    if ($frequency->discount_type == 'FIXED_AMOUNT') {
                        $fixedPricing = [
                            'adjustmentType' => 'FIXED_AMOUNT', // Price adjustment type defined by the policy. FIXED_AMOUNT, PERCENTAGE, PRICE
                            'adjustmentValue' => [
                                'fixedValue' => intval($frequency->discount_value), // The fixed value for an fixed amount off or a new policy price.
                            ]
                        ];
                    } elseif ($frequency->discount_type == 'PERCENTAGE') {
                        $fixedPricing = [
                            'adjustmentType' => 'PERCENTAGE', // Price adjustment type defined by the policy. FIXED_AMOUNT, PERCENTAGE, PRICE
                            'adjustmentValue' => [
                                'percentage' => floatval($frequency->discount_value),
                            ]
                        ];
                    } elseif ($frequency->discount_type == 'PRICE') {
                        $fixedPricing = [
                            'adjustmentType' => 'PRICE', // Price adjustment type defined by the policy. FIXED_AMOUNT, PERCENTAGE, PRICE
                            'adjustmentValue' => [
                                'fixedValue' => intval($frequency->discount_value),
                            ]
                        ];
                    }
                }

                $recurringPricing = null;
                if (isset($frequency->after_discount_value)
                    && isset($frequency->change_discount_after_number_of_payments)
                    && isset($frequency->how_many_payments_should_be_charge)
                    && $frequency->change_discount_after_number_of_payments == 1
                    && $frequency->after_discount_type != "NONE") {
                    $paymentNumber = $this->getPaymentNumber($frequency->how_many_payments_should_be_charge);
                    if ($frequency->after_discount_type == 'FIXED_AMOUNT') {
                        $recurringPricing = [
                            'adjustmentType' => 'FIXED_AMOUNT', // Price adjustment type defined by the policy. FIXED_AMOUNT, PERCENTAGE, PRICE
                            'adjustmentValue' => [
                                'fixedValue' => intval($frequency->after_discount_value), // The fixed value for an fixed amount off or a new policy price.
                            ],
                            'afterCycle' => $paymentNumber // Cycle after which the pricing policy applies.
                        ];
                    } elseif ($frequency->after_discount_type == 'PERCENTAGE') {
                        $recurringPricing = [
                            'adjustmentType' => 'PERCENTAGE', // Price adjustment type defined by the policy. FIXED_AMOUNT, PERCENTAGE, PRICE
                            'adjustmentValue' => [
                                'percentage' => floatval($frequency->after_discount_value),
                            ],
                            'afterCycle' => $paymentNumber // Cycle after which the pricing policy applies.
                        ];
                    } elseif ($frequency->after_discount_type == 'PRICE') {
                        $recurringPricing = [
                            'adjustmentType' => 'FIXED_AMOUNT', // Price adjustment type defined by the policy. FIXED_AMOUNT, PERCENTAGE, PRICE
                            'adjustmentValue' => [
                                'fixedValue' => intval($frequency->after_discount_value), // The fixed value for an fixed amount off or a new policy price.
                            ],
                            'afterCycle' => $paymentNumber // Cycle after which the pricing policy applies.
                        ];
                    }
                }

                $billingPolicyRecurring = null;

                $max_billing_cycle = null;
                $min_billing_cycle = null;
                $frequency_description = null;

                if ($selling_plan->apply_same_configuration_for_all_frequencies == 1) {
                    $max_billing_cycle = isset($selling_plan->max_billing_cycle) ? $selling_plan->max_billing_cycle : null;
                    $min_billing_cycle = isset($selling_plan->min_billing_cycle) ? $selling_plan->min_billing_cycle : null;
                    $frequency_description = isset($selling_plan->selling_plan_description) ? $selling_plan->selling_plan_description : null;
                } else {
                    $max_billing_cycle = isset($frequency->max_billing_cycle) ? $frequency->max_billing_cycle : null;
                    $min_billing_cycle = isset($frequency->min_billing_cycle) ? $frequency->min_billing_cycle : null;
                    $frequency_description = isset($frequency->selling_plan_description) ? $frequency->selling_plan_description : null;
                }

                if (isset($frequency->billing_interval)) {
                    $max_cycles = null;

                    $interValCount = null;
                    if ($category == 'PRE_ORDER') {
                        $interValCount = isset($frequency->billing_interval) ? $frequency->billing_interval : null;
                    } elseif ($category == 'SUBSCRIPTION') {
                        $interValCount = isset($frequency->delivery_interval) ? $frequency->delivery_interval : null;
                    }

                    $billingPolicyRecurring = [
                        'interval' => $deliveryInterval, // The billing frequency, it can be either: DAY, MONTH, WEEK or YEAR.
                        'intervalCount' => isset($interValCount) ? intval($interValCount) : null, // The number of intervals between billings.
                        'anchors' => $anchors,
                        'maxCycles' => isset($max_billing_cycle) && $max_billing_cycle != "Unlimited" ? intval($max_billing_cycle) : null, // Maximum number of billing iterations.
                        'minCycles' => isset($min_billing_cycle) && $min_billing_cycle != "Unset" ? intval($min_billing_cycle) : null, // Minimum number of billing iterations.
                    ];
                }

                $pricingPolicies = [];

                $pricingPolicies[] = [
                    'fixed' => $fixedPricing == null ? [
                        'adjustmentType' => 'FIXED_AMOUNT', // Define the price adjustment type
                        'adjustmentValue' => [
                            'fixedValue' => 0, // Use fixedValue as the adjustment value
                        ],
                    ] : $fixedPricing
                ];

                if (isset($recurringPricing)) {
                    $pricingPolicies[] = [
                        'recurring' => $recurringPricing
                    ];
                }

                array_push($sellingPlan, [
                    'name' => "Deliver every " . $frequency->selling_plan_label,
                    'description' => isset($frequency_description) && $frequency_description != "" ? $frequency_description : null,
                    'options' => $frequency->selling_plan_label,
                    'category' => $category,
                    'metafields' => [
                        'key' => 'isOneTime',
                        'namespace' => 'checkout_block',
                        'type' => 'number_integer',
                        'value' => $selling_plan->remove_one_time == 1 ? "0" : "1"
                    ],
                    'billingPolicy' => [
                        'recurring' => $billingPolicyRecurring,
                    ],
                    'pricingPolicies' => $pricingPolicies,
                    'deliveryPolicy' => [ // https://shopify.dev/docs/api/admin-graphql/2024-07/input-objects/SellingPlanDeliveryPolicyInput
                        'recurring' => [
                            'interval' => $deliveryInterval, // The delivery frequency, it can be either: day, week, month or year.
                            'intervalCount' => isset($frequency->delivery_interval) ? intval($frequency->delivery_interval) : null, // The number of intervals between deliveries.
                            'anchors' => $anchors,
                        ],
                    ],
                ]);
            }
            $variables = [
                "input" => [
                    "name" => $selling_plan->name,
                    "merchantCode" => $selling_plan->name,
                    "position" => 1,
                    "options" => $selling_plan->name,
                    "sellingPlansToCreate" => $sellingPlan
                ],
                "resources" => [
                    "productVariantIds" => $productVariantIds,
                ],
            ];


            $hel = new HelperController();
            $res = $hel->getShopLatestApi($session->shop)->graph($query, $variables);

            $sellingPlanIds = [];
            if ($res['errors'] == false) {
                $res = json_decode(json_encode($res['body']['data']['sellingPlanGroupCreate']));
                if (isset($res->sellingPlanGroup) && isset($res->sellingPlanGroup)) {
                    $sellingPlanGroupId = $res->sellingPlanGroup->id;

                    if (isset($res->sellingPlanGroup->sellingPlans->nodes) && !empty($res->sellingPlanGroup->sellingPlans->nodes)) {
                        foreach ($res->sellingPlanGroup->sellingPlans->nodes as $key => $sellingPlan) {
                            if (isset($frequencies[$key])) {
                                $frequencies[$key]->sellingPlanId = $sellingPlan->id;
                            }
                            array_push($sellingPlanIds, $sellingPlan->id);
                        }
                    }

                    return [
                        'status' => 'success',
                        'sellingPlanGroupId' => $sellingPlanGroupId,
                        'frequencies' => $frequencies,
                        'sellingPlanIds' => $sellingPlanIds,
                        'variables' => $variables,
                        'response' => $res
                    ];
                }
            }

            return [
                'status' => 'error',
                'variables' => $variables,
                'response' => $res,
            ];


        }
    }

    public function updateSellingPlanGroup($session = null, $selling_plan = null, $sellingPlansToDelete = [], $missing_products = [], $new_products = [])
    {

        if (isset($selling_plan) && isset($session)) {

            $sellingGroupOptions = [];
            $productIds = [];
            $productVariantIds = [];
            $selected_products = isset($selling_plan->selected_product_variant_ids) ? json_decode($selling_plan->selected_product_variant_ids) : [];

            $frequencies = isset($selling_plan->frequency_data) ? json_decode($selling_plan->frequency_data) : null;

            $sellingPlansToCreate = [];
            $sellingPlansToUpdate = [];

            if (!empty($selected_products)) {
                foreach ($selected_products as $selected_product) {
                    if (isset($selected_product->shopify_product_id) && !empty($selected_product->shopify_variant_ids)) {
                        array_push($productIds, "gid://shopify/Product/" . $selected_product->shopify_product_id);
                        foreach ($selected_product->shopify_variant_ids as $variant) {
                            array_push($productVariantIds, "gid://shopify/ProductVariant/" . $variant->shopify_variant_id);
                        }
                    }
                }
            }

            $query = <<<QUERY
mutation sellingPlanGroupUpdate(\$id: ID!, \$input: SellingPlanGroupInput!) {
  sellingPlanGroupUpdate(id: \$id, input: \$input) {
    sellingPlanGroup {
      id
      appId
      sellingPlans(first: 10) {
        edges {
          node {
            id
            options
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

            foreach ($frequencies as $frequency) {
                $category = 'SUBSCRIPTION';
                if ($selling_plan->subscription_type == 'Prepaid') {
                    $category = "PRE_ORDER";
                } elseif ($selling_plan->subscription_type == 'Recurring') {
                    $category = "SUBSCRIPTION";
                }

                $deliveryInterval = '';

                if ($frequency->delivery_interval_type == 'day(s)') {
                    $deliveryInterval = "DAY";
                    array_push($sellingGroupOptions, "$frequency->delivery_interval day(s)");
                } elseif ($frequency->delivery_interval_type == 'week(s)') {
                    $deliveryInterval = "WEEK";
                    array_push($sellingGroupOptions, "$frequency->delivery_interval week(s)");
                } elseif ($frequency->delivery_interval_type == 'month(s)') {
                    $deliveryInterval = "MONTH";
                    array_push($sellingGroupOptions, "$frequency->delivery_interval month(s)");
                } elseif ($frequency->delivery_interval_type == 'year(s)') {
                    $deliveryInterval = "YEAR";
                    array_push($sellingGroupOptions, "$frequency->delivery_interval year(s)");
                }

                $charge_on_specifc_day_of_week_and_month = 0;
                $anchor = null;

                $select_day_of_the_week = null;
                $select_day_of_the_month = null;
                $anchors = null;
                if ($frequency->do_charge_on_specifc_day_of_week_the_week_and_month == 1) {
                    if ($frequency->delivery_interval_type == 'week(s)') {
                        if (isset($frequency->select_day_of_the_week) && $frequency->select_day_of_the_week != 'same day of the week'
                            && isset($frequency->cutt_off_days)) {
                            $day = $this->getDayNumber($frequency->select_day_of_the_week);

                            $anchors = [
                                [
                                    'cutoffDay' => isset($frequency->cutt_off_days) && $frequency->cutt_off_days != "" ? intval($frequency->cutt_off_days) : null,
                                    'day' => $day,
                                    'type' => 'WEEKDAY',
                                ],
                            ];
                        }
                    } elseif ($frequency->delivery_interval_type == 'month(s)') {
                        if (isset($frequency->select_day_of_the_month) && $frequency->select_day_of_the_month != 'same day of the month'
                            && isset($frequency->cutt_off_days)) {
                            $anchors = [
                                [
                                    'cutoffDay' => isset($frequency->cutt_off_days) && $frequency->cutt_off_days != "" ? intval($frequency->cutt_off_days) : null,
                                    'day' => intval($frequency->select_day_of_the_month),
                                    'type' => 'MONTHDAY',
                                ],
                            ];
                        }
                    } elseif ($frequency->delivery_interval_type == 'year(s)') {

                    }
                }


                $fixedPricing = null;
                if (isset($frequency->discount_value) && $frequency->discount_type != "NONE") {
                    if ($frequency->discount_type == 'FIXED_AMOUNT') {
                        $fixedPricing = [
                            'adjustmentType' => 'FIXED_AMOUNT', // Price adjustment type defined by the policy. FIXED_AMOUNT, PERCENTAGE, PRICE
                            'adjustmentValue' => [
                                'fixedValue' => intval($frequency->discount_value), // The fixed value for an fixed amount off or a new policy price.
                            ]
                        ];
                    } elseif ($frequency->discount_type == 'PERCENTAGE') {
                        $fixedPricing = [
                            'adjustmentType' => 'PERCENTAGE', // Price adjustment type defined by the policy. FIXED_AMOUNT, PERCENTAGE, PRICE
                            'adjustmentValue' => [
                                'percentage' => floatval($frequency->discount_value),
                            ]
                        ];
                    } elseif ($frequency->discount_type == 'PRICE') {
                        $fixedPricing = [
                            'adjustmentType' => 'PRICE', // Price adjustment type defined by the policy. FIXED_AMOUNT, PERCENTAGE, PRICE
                            'adjustmentValue' => [
                                'fixedValue' => intval($frequency->discount_value),
                            ]
                        ];
                    }
                }

                $recurringPricing = null;
                if (isset($frequency->after_discount_value)
                    && isset($frequency->change_discount_after_number_of_payments)
                    && isset($frequency->how_many_payments_should_be_charge)
                    && $frequency->change_discount_after_number_of_payments == 1
                    && $frequency->after_discount_type != "NONE") {
                    $paymentNumber = $this->getPaymentNumber($frequency->how_many_payments_should_be_charge);
                    if ($frequency->after_discount_type == 'FIXED_AMOUNT') {
                        $recurringPricing = [
                            'adjustmentType' => 'FIXED_AMOUNT', // Price adjustment type defined by the policy. FIXED_AMOUNT, PERCENTAGE, PRICE
                            'adjustmentValue' => [
                                'fixedValue' => intval($frequency->after_discount_value), // The fixed value for an fixed amount off or a new policy price.
                            ],
                            'afterCycle' => $paymentNumber // Cycle after which the pricing policy applies.
                        ];
                    } elseif ($frequency->after_discount_type == 'PERCENTAGE') {
                        $recurringPricing = [
                            'adjustmentType' => 'PERCENTAGE', // Price adjustment type defined by the policy. FIXED_AMOUNT, PERCENTAGE, PRICE
                            'adjustmentValue' => [
                                'percentage' => floatval($frequency->after_discount_value),
                            ],
                            'afterCycle' => $paymentNumber // Cycle after which the pricing policy applies.
                        ];
                    } elseif ($frequency->after_discount_type == 'PRICE') {
                        $recurringPricing = [
                            'adjustmentType' => 'FIXED_AMOUNT', // Price adjustment type defined by the policy. FIXED_AMOUNT, PERCENTAGE, PRICE
                            'adjustmentValue' => [
                                'fixedValue' => intval($frequency->after_discount_value), // The fixed value for an fixed amount off or a new policy price.
                            ],
                            'afterCycle' => $paymentNumber // Cycle after which the pricing policy applies.
                        ];
                    }
                }

                $billingPolicyRecurring = null;

                $max_billing_cycle = null;
                $min_billing_cycle = null;
                $frequency_description = null;

                if ($selling_plan->apply_same_configuration_for_all_frequencies == 1) {
                    $max_billing_cycle = isset($selling_plan->max_billing_cycle) ? $selling_plan->max_billing_cycle : null;
                    $min_billing_cycle = isset($selling_plan->min_billing_cycle) ? $selling_plan->min_billing_cycle : null;
                    $frequency_description = isset($selling_plan->selling_plan_description) ? $selling_plan->selling_plan_description : null;
                } else {
                    $max_billing_cycle = isset($frequency->max_billing_cycle) ? $frequency->max_billing_cycle : null;
                    $min_billing_cycle = isset($frequency->min_billing_cycle) ? $frequency->min_billing_cycle : null;
                    $frequency_description = isset($frequency->selling_plan_description) ? $frequency->selling_plan_description : null;
                }

                if (isset($frequency->billing_interval)) {
                    $max_cycles = null;

                    $interValCount = null;
                    if ($category == 'PRE_ORDER') {
                        $interValCount = isset($frequency->billing_interval) ? $frequency->billing_interval : null;
                    } elseif ($category == 'SUBSCRIPTION') {
                        $interValCount = isset($frequency->delivery_interval) ? $frequency->delivery_interval : null;
                    }

                    $billingPolicyRecurring = [
                        'interval' => $deliveryInterval, // The billing frequency, it can be either: DAY, MONTH, WEEK or YEAR.
                        'intervalCount' => isset($interValCount) ? intval($interValCount) : null, // The number of intervals between billings.
                        'anchors' => $anchors,
                        'maxCycles' => isset($max_billing_cycle) && $max_billing_cycle != "Unlimited" ? intval($max_billing_cycle) : null, // Maximum number of billing iterations.
                        'minCycles' => isset($min_billing_cycle) && $min_billing_cycle != "Unset" ? intval($min_billing_cycle) : null, // Minimum number of billing iterations.
                    ];
                }

                $pricingPolicies = [];

                $pricingPolicies[] = [
                    'fixed' => $fixedPricing == null ? [
                        'adjustmentType' => 'FIXED_AMOUNT', // Define the price adjustment type
                        'adjustmentValue' => [
                            'fixedValue' => 0, // Use fixedValue as the adjustment value
                        ],
                    ] : $fixedPricing
                ];

                if (isset($recurringPricing)) {
                    $pricingPolicies[] = [
                        'recurring' => $recurringPricing
                    ];
                }


                if ($frequency->sellingPlanId == null) {
                    array_push($sellingPlansToCreate, [
                        'name' => "Deliver every " . $frequency->selling_plan_label,
                        'description' => isset($frequency->selling_plan_description) && $frequency->selling_plan_description != "" ? $frequency->selling_plan_description : null,
                        'options' => $frequency->selling_plan_label,
                        'category' => $category,
                        'metafields' => [
                            'key' => 'isOneTime',
                            'namespace' => 'checkout_block',
                            'type' => 'number_integer',
                            'value' => $selling_plan->remove_one_time == 1 ? "0" : "1"
                        ],
                        'billingPolicy' => [
                            'recurring' => $billingPolicyRecurring,
                        ],
                        'pricingPolicies' => $pricingPolicies,
                        'deliveryPolicy' => [ // https://shopify.dev/docs/api/admin-graphql/2024-07/input-objects/SellingPlanDeliveryPolicyInput
                            'recurring' => [
                                'interval' => $deliveryInterval, // The delivery frequency, it can be either: day, week, month or year.
                                'intervalCount' => isset($frequency->delivery_interval) ? intval($frequency->delivery_interval) : null, // The number of intervals between deliveries.
                                'anchors' => $anchors,
                            ],
                        ],
                    ]);
                } else {
                    array_push($sellingPlansToUpdate, [
                        "id" => $frequency->sellingPlanId,
                        'name' => "Deliver every " . $frequency->selling_plan_label,
                        'description' => isset($frequency->selling_plan_description) && $frequency->selling_plan_description != "" ? $frequency->selling_plan_description : null,
                        'options' => $frequency->selling_plan_label,
                        'category' => $category,
                        'metafields' => [
                            'key' => 'isOneTime',
                            'namespace' => 'checkout_block',
                            'type' => 'number_integer',
                            'value' => $selling_plan->remove_one_time == 1 ? "0" : "1"
                        ],
                        'billingPolicy' => [
                            'recurring' => $billingPolicyRecurring,
                        ], // https://shopify.dev/docs/api/admin-graphql/2024-07/input-objects/SellingPlanBillingPolicyInput
                        'pricingPolicies' => $pricingPolicies,
                        'deliveryPolicy' => [ // https://shopify.dev/docs/api/admin-graphql/2024-07/input-objects/SellingPlanDeliveryPolicyInput
                            'recurring' => [
                                'interval' => $deliveryInterval, // The delivery frequency, it can be either: day, week, month or year.
                                'intervalCount' => isset($frequency->delivery_interval) ? intval($frequency->delivery_interval) : null, // The number of intervals between deliveries.
                                'anchors' => $anchors,
                            ],
                        ],
                    ]);
                }
            }
            $updateVariable = [
                "id" => $selling_plan->sellingPlanGroupId,
                "input" => [
                    "name" => $selling_plan->name,
                    "merchantCode" => $selling_plan->name,
                    "position" => 1,
                    "options" => $selling_plan->name,
                    "sellingPlansToCreate" => $sellingPlansToCreate,
                    "sellingPlansToUpdate" => $sellingPlansToUpdate,
                    "sellingPlansToDelete" => !empty($sellingPlansToDelete) ? array_values($sellingPlansToDelete) : []
                ]
            ];

            $hel = new HelperController();
            $res = $hel->getShopLatestApi($session->shop)->graph($query, $updateVariable);

            $sellingPlanIds = [];
            if ($res['errors'] == false) {
                $res = json_decode(json_encode($res['body']['data']['sellingPlanGroupUpdate']), false);
                if (isset($res->sellingPlanGroup) && isset($res->sellingPlanGroup)) {
                    $sellingPlanGroupId = $res->sellingPlanGroup->id;

                    if (isset($res->sellingPlanGroup->sellingPlans->edges) && !empty($res->sellingPlanGroup->sellingPlans->edges)) {

                        foreach ($res->sellingPlanGroup->sellingPlans->edges as $key => $sellingPlan) {

                            if (!empty($frequencies)) {
                                foreach ($frequencies as $frequency) {
                                    if ($frequency->selling_plan_label == $sellingPlan->node->options[0]) {
                                        $frequency->sellingPlanId = $sellingPlan->node->id;
                                    }
                                }
                            }
                            array_push($sellingPlanIds, $sellingPlan->node->id);
                        }
                    }

                    $deleteProductVariantSellingPlanResponse = null;
                    if (!empty($missing_products)) {
                        $deleteProductVariantSellingPlanResponse = $this->deleteProductVariantSellingPlan($session, $selling_plan, $missing_products);
                    }

                    $addProductVariantSellingPlanResponse = null;
                    if (!empty($new_products)) {
                        $addProductVariantSellingPlanResponse = $this->addProductVariantSellingPlan($session, $selling_plan, $new_products);
                    }

                    return [
                        'status' => 'success',
                        'sellingPlanGroupId' => $sellingPlanGroupId,
                        'sellingPlanIds' => $sellingPlanIds,
                        'missing_products' => $missing_products,
                        'new_products' => $new_products,
                        'frequencies' => $frequencies,
                        'variables' => $updateVariable,
                        'response' => $res,
                        'deleteProductVariantSellingPlanResponse' => $deleteProductVariantSellingPlanResponse,
                        'addProductVariantSellingPlanResponse' => $addProductVariantSellingPlanResponse,
                    ];

                }
            }

            return [
                'status' => 'error',
                'variables' => $updateVariable,
                'response' => $res,
            ];


        }
    }

    public function deleteProductVariantSellingPlan($session, $sellingPlan, $missing_products)
    {
        $query = <<<QUERY
mutation sellingPlanGroupRemoveProductVariants(\$id: ID!, \$productVariantIds: [ID!]!) {
  sellingPlanGroupRemoveProductVariants(id: \$id, productVariantIds: \$productVariantIds) {
    removedProductVariantIds
    userErrors {
      field
      message
    }
  }
}
QUERY;
        $productVariantIds = [];
        foreach ($missing_products as $missing_product) {
            if (!empty($missing_product['shopify_variant_ids'])) {
                foreach ($missing_product['shopify_variant_ids'] as $shopify_variant) {
                    array_push($productVariantIds, "gid://shopify/ProductVariant/" . $shopify_variant['shopify_variant_id']);
                }
            }
        }

        $variables = [
            "id" => $sellingPlan->sellingPlanGroupId,
            "productVariantIds" => $productVariantIds
        ];

        $res = $this->helper->getShopLatestApi_2025_1($session->shop)->graph($query, $variables);
        if ($res['errors'] == false) {
            $res = json_decode(json_encode($res['body']['data']['sellingPlanGroupRemoveProductVariants']), false);
        }
        return $res;

    }

    public function addProductVariantSellingPlan($session, $sellingPlan, $add_products)
    {
        $query = <<<QUERY
mutation sellingPlanGroupAddProductVariants(\$id: ID!, \$productVariantIds: [ID!]!) {
  sellingPlanGroupAddProductVariants(id: \$id, productVariantIds: \$productVariantIds) {
    sellingPlanGroup {
      id
    }
    userErrors {
      field
      message
    }
  }
}
QUERY;
        $productVariantIds = [];
        foreach ($add_products as $add_product) {
            if (!empty($add_product['shopify_variant_ids'])) {
                foreach ($add_product['shopify_variant_ids'] as $shopify_variant) {
                    array_push($productVariantIds, "gid://shopify/ProductVariant/" . $shopify_variant['shopify_variant_id']);
                }
            }
        }

        $variables = [
            "id" => $sellingPlan->sellingPlanGroupId,
            "productVariantIds" => $productVariantIds
        ];

        $res = $this->helper->getShopLatestApi_2025_1($session->shop)->graph($query, $variables);
        if ($res['errors'] == false) {
            $res = json_decode(json_encode($res['body']['data']['sellingPlanGroupAddProductVariants']), false);
        }
        return $res;

    }

    public function getDayNumber($day)
    {
        $daysOfWeek = [
            'Monday' => 1,
            'Tuesday' => 2,
            'Wednesday' => 3,
            'Thursday' => 4,
            'Friday' => 5,
            'Saturday' => 6,
            'Sunday' => 7,
        ];

        // Return the day number or null if the day is not valid
        return isset($daysOfWeek[ucfirst(strtolower($day))]) ? $daysOfWeek[ucfirst(strtolower($day))] : null;
    }

    public function getPaymentNumber($label)
    {
        $payments = [
            "Initial Order" => 1,
            "2nd payment" => 2,
            "3rd payment" => 3,
            "4th payment" => 4,
            "5th payment" => 5,
            "6th payment" => 6,
            "7th payment" => 7,
            "8th payment" => 8,
            "9th payment" => 9,
            "10th payment" => 10,
            "11th payment" => 11,
            "12th payment" => 12,
            "13th payment" => 13,
            "14th payment" => 14,
            "15th payment" => 15,
            "16th payment" => 16,
            "17th payment" => 17,
            "18th payment" => 18,
            "19th payment" => 19,
            "20th payment" => 20,
            "21st payment" => 21,
            "22nd payment" => 22,
            "23rd payment" => 23,
            "24th payment" => 24,
            "25th payment" => 25,
            "26th payment" => 26,
            "27th payment" => 27,
            "28th payment" => 28,
            "29th payment" => 29,
        ];

        // Return the corresponding number or null if not found
        return isset($payments[$label]) ? $payments[$label] : null;
    }

    public function getSellingGroupGraphql($session, $SellingPlanGroupId)
    {
        $query = <<<QUERY
query MyQuery {
  sellingPlanGroup(id: "$SellingPlanGroupId") {
    id
    name
    options
    position
    sellingPlans(first: 15) {
      nodes {
        id
        description
        deliveryPolicy {
          ... on SellingPlanFixedDeliveryPolicy {
            cutoff
            fulfillmentExactTime
            fulfillmentTrigger
            intent
            preAnchorBehavior
            anchors {
              cutoffDay
              day
              month
              type
            }
          }
          ... on SellingPlanRecurringDeliveryPolicy {
            cutoff
            createdAt
            intent
            interval
            intervalCount
            preAnchorBehavior
            anchors {
              cutoffDay
              day
              month
              type
            }
          }
        }
        inventoryPolicy {
          reserve
        }
        name
        options
        position
        pricingPolicies {
          ... on SellingPlanFixedPricingPolicy {
            __typename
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
            createdAt
          }
          ... on SellingPlanRecurringPricingPolicy {
            afterCycle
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
          }
        }
        billingPolicy {
          ... on SellingPlanFixedBillingPolicy {
            remainingBalanceChargeExactTime
            remainingBalanceChargeTimeAfterCheckout
            checkoutCharge {
              type
              value {
                ... on MoneyV2 {
                  __typename
                  amount
                  currencyCode
                }
                ... on SellingPlanCheckoutChargePercentageValue {
                  __typename
                  percentage
                }
              }
            }
            remainingBalanceChargeTrigger
          }
          ... on SellingPlanRecurringBillingPolicy {
            maxCycles
            minCycles
            anchors {
              day
              cutoffDay
              month
              type
            }
            createdAt
            interval
            intervalCount
          }
        }
        category
      }
    }
  }
}
QUERY;

        $res = $this->helper->getShopLatestApi($session->shop)->graph($query);
        return $res;
    }

    public function redirect_selling_plan_group(Request $request,$id)
    {
        $groupId = "gid://shopify/SellingPlanGroup/$id";
        $selling_plan = SellingPlan::where('sellingPlanGroupId',$groupId)->first();

        if(isset($selling_plan) && $selling_plan->selling_type == 'selling plan'){
            return response()->json([
                'redirect_to'=>"/subscription/selling-plans/$selling_plan->id"
            ]);
        }elseif(isset($selling_plan) && $selling_plan->selling_type == 'product'){
            $selling_product = SellingProduct::find($selling_plan->selling_product_id);
            if(isset($selling_product)){
                return response()->json([
                    'redirect_to'=>"/subscription/products/$selling_product->product_id"
                ]);
            }
        }
        return response()->json([
            'redirect_to'=>"/subscription/products"
        ]);
    }

}
