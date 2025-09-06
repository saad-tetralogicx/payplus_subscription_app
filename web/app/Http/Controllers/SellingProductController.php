<?php

namespace App\Http\Controllers;

use App\Models\Product;
use App\Models\SellingPlan;
use App\Models\SellingProduct;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class SellingProductController extends Controller
{
    public $helper;
    public $shopify_function_controller;

    function __construct()
    {
        $this->helper = new HelperController();
        $this->shopify_function_controller = new ShopifyFunctionController();
    }

    public function selling_products(Request $request)
    {

        $session = $this->helper->getShop($request);
        $selling_products = SellingProduct::
        with(['has_selling_plans', 'has_product'])->
        where('session_id', $session->id)->orderBy('created_at', 'desc')->get();
        $data = [
            'selling_products' => $selling_products
        ];
        return response()->json($data);
    }

    public function edit_selling_product(Request $request, $id)
    {

        $selling_product = SellingProduct::with(['has_selling_plans', 'has_product'])->where('product_id', $id)->first();

        $data = [
            'selling_product' => $selling_product,
        ];
        return response()->json($data);
    }

    public function save_selling_product(Request $request)
    {

        $session = $this->helper->getShop($request);

        $selling_plan_controller = new SellingPlanController();

        try {

            $product_id = intval($request->product_id);
            $selling_product = SellingProduct::where('product_id', $product_id)->first();
            if ($selling_product == null) {
                $selling_product = new SellingProduct();
            }

            $selling_product->session_id = $session->id;
            $selling_product->product_id = $product_id;
//            return $request->sellingPlanData;
            if (isset($request->sellingPlanData)) {
                // Save the selling product first
                $selling_product->save();
                $selling_plan = null;
                $sellingPlanResponse = null;

                $removeOneTimePurchase = false;
                $savedSuccessfully = false;

                foreach ($request->sellingPlanData as $sellingPlanData) {
                    DB::beginTransaction();
                    $selling_plan = new SellingPlan();
                    $selling_plan->session_id = $session->id;
                    $selling_plan->selling_product_id = $selling_product->id;
                    $selling_plan->remove_one_time = isset($sellingPlanData->remove_one_time) && $sellingPlanData->remove_one_time == 1 ? 1 : 0;
                    if (isset($sellingPlanData['remove_one_time']) && $sellingPlanData['remove_one_time'] == 1) {
                        $removeOneTimePurchase = true;
                    }
                    $selling_plan->internal_name = isset($sellingPlanData['internal_name']) ? $sellingPlanData['internal_name'] : null;
                    $selling_plan->name = isset($sellingPlanData['name']) ? $sellingPlanData['name'] : null;
                    $selling_plan->selling_type = isset($sellingPlanData['selling_type']) ? $sellingPlanData['selling_type'] : null;
                    $selling_plan->subscription_type = isset($sellingPlanData['subscription_type'][0]) ? $sellingPlanData['subscription_type'][0] : null;
                    $selling_plan->max_billing_cycle = isset($sellingPlanData['max_billing_cycle']) ? $sellingPlanData['max_billing_cycle'] : null;
                    $selling_plan->min_billing_cycle = isset($sellingPlanData['min_billing_cycle']) ? $sellingPlanData['min_billing_cycle'] : null;
                    $selling_plan->selling_plan_description = isset($sellingPlanData['selling_plan_description']) ? $sellingPlanData['selling_plan_description'] : null;
                    $selling_plan->selected_product_variant_ids = !empty($sellingPlanData['selected_product_variant_ids']) ? json_encode($sellingPlanData['selected_product_variant_ids']) : null;
                    $selling_plan->frequency_data = !empty($sellingPlanData['frequency_data']) ? json_encode($sellingPlanData['frequency_data']) : null;
                    $selling_plan->apply_same_configuration_for_all_frequencies = isset($sellingPlanData['apply_same_configuration_for_all_frequencies']) ? $sellingPlanData['apply_same_configuration_for_all_frequencies'] : 0;

                    $sellingPlanResponse = $selling_plan_controller->createSellingPlanGroup($session, $selling_plan);

                    if (isset($sellingPlanResponse) && $sellingPlanResponse['status'] == 'success') {
                        $selling_plan->frequency_data = isset($sellingPlanResponse['frequencies']) ? json_encode($sellingPlanResponse['frequencies']) : null;
                        $selling_plan->sellingPlanGroupId = $sellingPlanResponse['sellingPlanGroupId'];
                        $selling_plan->sellingPlanIds = isset($sellingPlanResponse['sellingPlanIds']) && !empty($sellingPlanResponse['sellingPlanIds']) ? json_encode($sellingPlanResponse['sellingPlanIds']) : null;
                        $selling_plan->save();
                        DB::commit();

                        $savedSuccessfully = true;

                    } else {
                        $savedSuccessfully = false;
                        DB::rollBack(); // Rollback if no sellingPlanData is provided

                    }
                }

                // Commit the transaction after saving everything


//                set requiresSellingPlan true or false
                $setProductRequireSellingPlanRes = null;
                if ($savedSuccessfully == true) {
                    $setProductRequireSellingPlanRes =  $this->setProductRequireSellingPlan($session, [$product_id], $removeOneTimePurchase);
                }

                return response()->json([
                    'status' => 'success',
                    'message' => 'Successfully Saved!',
                    'setProductRequireSellingPlanRes' => $setProductRequireSellingPlanRes
                ]);
            } else {
                return response()->json([
                    'status' => 'error',
                    'message' => "Error: No selling plan data provided",
                ]);
            }
        } catch (\Exception $e) {
            DB::rollBack(); // Rollback the transaction on exception
            return response()->json([
                'status' => 'error',
                'message' => "Error: " . $e->getMessage(),
            ]);
        }
    }

    public function save_edit_selling_product(Request $request)
    {
        try {

            $session = $this->helper->getShop($request);

            $selling_plan_controller = new SellingPlanController();

            $product_id = intval($request->product_id);
            $selling_product = SellingProduct::where('product_id', $product_id)->first();

            $sellingProductType = 'update';
            if ($selling_product == null) {
                $selling_product = new SellingProduct();
                $sellingProductType = 'create';
            }

            $selling_product->session_id = $session->id;
            $selling_product->product_id = $product_id;
            if (isset($request->sellingPlanData)) {
                // Save the selling product first
                $selling_product->save();
                $selling_plan = null;
                $sellingPlanResponse = null;

//                finding the removed selling plan groups
                $existingSellingPlanGroupIds = [];
                $currentRequestedSellingPlanGroupIds = [];

                if ($sellingProductType == 'update' && $selling_product->has_selling_plans->count() > 0) {
                    if (!empty($selling_product->has_selling_plans)) {
                        foreach ($selling_product->has_selling_plans as $sellingPlanData) {
                            if (isset($sellingPlanData->sellingPlanGroupId) && $sellingPlanData->sellingPlanGroupId != "") {
                                array_push($existingSellingPlanGroupIds, $sellingPlanData->sellingPlanGroupId);
                            }
                        }
                    }

                    if (!empty($request->sellingPlanData)) {
                        foreach ($request->sellingPlanData as $currentRequestSellingPlanGroupId) {
                            if (isset($currentRequestSellingPlanGroupId['sellingPlanGroupId']) && $currentRequestSellingPlanGroupId['sellingPlanGroupId'] != "") {
                                array_push($currentRequestedSellingPlanGroupIds, $currentRequestSellingPlanGroupId['sellingPlanGroupId']);
                            }
                        }
                    }

                }

                $missingSellingPlanGroupsIds = array_diff($existingSellingPlanGroupIds, $currentRequestedSellingPlanGroupIds);
//                deleting the removed plan groups from shopify and our app database
                if (!empty($missingSellingPlanGroupsIds)) {
                    foreach (array_values($missingSellingPlanGroupsIds) as $missingSellingPlanGroupsId) {

                        $selling_plan = SellingPlan::where('sellingPlanGroupId', $missingSellingPlanGroupsId)
                            ->first();

                        if (isset($selling_plan)) {
                            $selling_plan_controller->deleteSellingPlanGroup($selling_plan, $session);
                        }
                    }
                }

                $sellingPlanResponse = null;

                $removeOneTimePurchase = false;
                $savedSuccessfully = false;

                foreach ($request->sellingPlanData as $sellingPlanData) {

                    DB::beginTransaction();

                    $sellingPlanType = 'update';
                    if (isset($sellingPlanData['sellingPlanGroupId']) && $sellingPlanData['sellingPlanGroupId'] != "") {
                        $selling_plan = SellingPlan::where('selling_product_id', $selling_product->id)
                            ->where('sellingPlanGroupId', $sellingPlanData['sellingPlanGroupId'])
                            ->first();
                        if ($selling_plan == null) {
                            $selling_plan = new SellingPlan();
                            $sellingPlanType = 'create';
                        }
                    } else {
                        $selling_plan = new SellingPlan();
                        $sellingPlanType = 'create';
                    }

                    $missing_selling_plans_ids = [];
                    $missing_products = [];
                    $new_products = [];

                    if ($sellingPlanType == 'update') {
                        $existing_selling_plan_ids = [];
                        $current_requested_selling_plan_ids = [];

                        // Loop through the old array
                        if (isset($selling_plan->selected_product_variant_ids)) {
                            $old_product_variant_ids = json_decode($selling_plan->selected_product_variant_ids, true);

                            // Convert request array to an associative array for easier searching
                            $request_products = [];
                            foreach ($sellingPlanData['selected_product_variant_ids'] as $request_product) {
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


                        $current_request_frequencies = isset($sellingPlanData['frequency_data']) ? $sellingPlanData['frequency_data'] : [];

                        if (!empty($current_request_frequencies)) {
                            foreach ($current_request_frequencies as $current_request_frequency) {
                                if (isset($current_request_frequency['sellingPlanId']) && $current_request_frequency['sellingPlanId'] != "") {
                                    array_push($current_requested_selling_plan_ids, $current_request_frequency['sellingPlanId']);
                                }
                            }
                        }

                        $missing_selling_plans_ids = array_diff($existing_selling_plan_ids, $current_requested_selling_plan_ids);
                    }


                    $selling_plan->session_id = $session->id;
                    $selling_plan->selling_product_id = $selling_product->id;
                    $selling_plan->remove_one_time = isset($sellingPlanData['remove_one_time']) && $sellingPlanData['remove_one_time'] == 1 ? 1 : 0;
                    if (isset($sellingPlanData['remove_one_time']) && $sellingPlanData['remove_one_time'] == 1) {
                        $removeOneTimePurchase = true;
                    }
                    $selling_plan->internal_name = isset($sellingPlanData['internal_name']) ? $sellingPlanData['internal_name'] : null;
                    $selling_plan->name = isset($sellingPlanData['name']) ? $sellingPlanData['name'] : null;
                    $selling_plan->selling_type = isset($sellingPlanData['selling_type']) ? $sellingPlanData['selling_type'] : null;
                    $selling_plan->subscription_type = isset($sellingPlanData['subscription_type']) ? $sellingPlanData['subscription_type'] : null;
                    $selling_plan->max_billing_cycle = isset($sellingPlanData['max_billing_cycle']) ? $sellingPlanData['max_billing_cycle'] : null;
                    $selling_plan->min_billing_cycle = isset($sellingPlanData['min_billing_cycle']) ? $sellingPlanData['min_billing_cycle'] : null;
                    $selling_plan->selling_plan_description = isset($sellingPlanData['selling_plan_description']) ? $sellingPlanData['selling_plan_description'] : null;
                    $selling_plan->selected_product_variant_ids = !empty($sellingPlanData['selected_product_variant_ids']) ? json_encode($sellingPlanData['selected_product_variant_ids']) : null;
                    $selling_plan->frequency_data = !empty($sellingPlanData['frequency_data']) ? json_encode($sellingPlanData['frequency_data']) : null;
                    $selling_plan->apply_same_configuration_for_all_frequencies = isset($sellingPlanData['apply_same_configuration_for_all_frequencies']) ? $sellingPlanData['apply_same_configuration_for_all_frequencies'] : 0;

                    if ($sellingPlanType == 'update') {
                        $sellingPlanResponse = $selling_plan_controller->updateSellingPlanGroup($session, $selling_plan, $missing_selling_plans_ids, $missing_products, $new_products);
//                        return $sellingPlanResponse;
                        if (isset($sellingPlanResponse) && $sellingPlanResponse['status'] == 'success') {

                            $selling_plan->frequency_data = isset($sellingPlanResponse['frequencies']) ? json_encode($sellingPlanResponse['frequencies']) : null;
                            $selling_plan->sellingPlanGroupId = $sellingPlanResponse['sellingPlanGroupId'];
                            $selling_plan->sellingPlanIds = isset($sellingPlanResponse['sellingPlanIds']) && !empty($sellingPlanResponse['sellingPlanIds']) ? json_encode($sellingPlanResponse['sellingPlanIds']) : null;
                            $selling_plan->save();
                            DB::commit();

                            $savedSuccessfully = true;

                            try {
                                $this->removeOneTimeMetafiled($session, $selling_plan);
                            } catch (\Exception $exception) {

                            }

                        } else {
                            DB::rollBack();

                            $savedSuccessfully = false;
                            $message = 'Error in selling plan!';
                            if (isset($sellingPlanResponse['response'])
                                && isset($sellingPlanResponse['response']->userErrors)
                                && isset($sellingPlanResponse['response']->userErrors[0])
                                && isset($sellingPlanResponse['response']->userErrors[0]->message)) {
                                $message = $sellingPlanResponse['response']->userErrors[0]->message;
                            }
                            return response()->json([
                                'status' => 'error',
                                'message' => $message,
                                'sellingPlanResponse' => json_encode($sellingPlanResponse),
                            ]);
                        }
                    } else {
                        $sellingPlanResponse = $selling_plan_controller->createSellingPlanGroup($session, $selling_plan);
                        if (isset($sellingPlanResponse) && $sellingPlanResponse['status'] == 'success') {
                            $selling_plan->frequency_data = isset($sellingPlanResponse['frequencies']) ? json_encode($sellingPlanResponse['frequencies']) : null;
                            $selling_plan->sellingPlanGroupId = $sellingPlanResponse['sellingPlanGroupId'];
                            $selling_plan->sellingPlanIds = isset($sellingPlanResponse['sellingPlanIds']) && !empty($sellingPlanResponse['sellingPlanIds']) ? json_encode($sellingPlanResponse['sellingPlanIds']) : null;
                            $selling_plan->save();

                            DB::commit();

                            $savedSuccessfully = true;

                            try {
                                $this->removeOneTimeMetafiled($session, $selling_plan);
                            } catch (\Exception $exception) {

                            }
                        } else {
                            DB::rollBack();
                            $savedSuccessfully = false;
                            $message = "Error in create selling product!";
                            if (isset($sellingPlanResponse['response'])
                                && isset($sellingPlanResponse['response']->userErrors)
                                && isset($sellingPlanResponse['response']->userErrors[0])
                                && isset($sellingPlanResponse['response']->userErrors[0]->message)) {
                                $message = $sellingPlanResponse['response']->userErrors[0]->message;
                            }

                            return response()->json([
                                'status' => 'error',
                                'message' => $message,
                                'response' => json_encode($sellingPlanResponse),
                            ]);
                        }
                    }
                }

                // Commit the transaction after saving everything

//                set requiresSellingPlan true or false
                $setProductRequireSellingPlanRes = null;
                if ($savedSuccessfully == true) {
                    $setProductRequireSellingPlanRes =  $this->setProductRequireSellingPlan($session, [$product_id], $removeOneTimePurchase);
                }

                return response()->json([
                    'status' => 'success',
                    'message' => 'Successfully Saved!',
                    'res' => json_encode($sellingPlanResponse),
                    'setProductRequireSellingPlanRes' => $setProductRequireSellingPlanRes
                ]);
            } else {
                return response()->json([
                    'status' => 'error',
                    'message' => "Error: No selling plan data provided",
                ]);
            }
        } catch (\Exception $e) {
            return response()->json([
                'status' => 'error',
                'message' => "Error: " . $e->getMessage(),
                'selling_plan' => $selling_plan
            ]);
        }
    }

    public function setProductRequireSellingPlan($session, $productIds, $removeOneTimePurchase)
    {
        if (!empty($productIds)) {
            $query = <<<QUERY
mutation UpdateProductWithNewMedia(\$input: ProductInput!) {
  productUpdate(input: \$input) {
    product {
      id
      requiresSellingPlan
    }
    userErrors {
      field
      message
    }
  }
}
QUERY;
            foreach ($productIds as $productId) {
                $variable = [
                    "input" => [
                        'id' => "gid://shopify/Product/" . $productId,
                        'requiresSellingPlan' => $removeOneTimePurchase
                    ]
                ];

                $res = $this->helper->getShopLatestApi_2025_4($session->shop)->graph($query,$variable);
//                return $res;
            }
        }
    }

    public function removeOneTimeMetafiled($session, $selling_plan)
    {

        try {
            if (isset($selling_plan->sellingPlanGroupId)) {

                $selected_product_variant_ids = json_decode($selling_plan->selected_product_variant_ids);

                if (!empty($selected_product_variant_ids)) {
                    foreach ($selected_product_variant_ids as $selected_product) {
                        $variantIds = $selected_product->shopify_variant_ids;
                        if (!empty($variantIds)) {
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
                    }
                }
            }
        } catch (\Exception $exception) {
        }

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
        $variant_metafield = $this->helper->getShopLatestApi_2025_1($session->shop)->graph($query, $variable);

        return $variant_metafield;
    }


    public function delete_selling_product(Request $request, $id)
    {

        $session = $this->helper->getShop($request);// Assumes there's a session available, you might want to handle this better.
        $selling_product = SellingProduct::find($id);
        $sellingPlanController = new SellingPlanController();
        if (isset($selling_product)) {
            DB::beginTransaction();

            try {
                $selling_plans = SellingPlan::where('selling_product_id', $selling_product->id)->get();

                if ($selling_plans->count()) {
                    foreach ($selling_plans as $selling_plan) {
                        $res = $sellingPlanController->deleteSellingPlanGroup($selling_plan,$session);
                        $responseData = $res->getData(true); // Convert JSON response to array
                        if($responseData['status'] == 'error'){
                            DB::rollBack();
                            return response()->json([
                                'status' => 'error',
                                'message' => $responseData['message'],
                            ], 500);
                        }
                    }
                }
                $selling_product->delete();

                DB::commit();  // Commit the transaction if everything is successful

                return response()->json([
                    'status' => 'success',
                    'message' => 'Selling product deleted successfully!',
                ]);

            } catch (\Exception $e) {
                DB::rollBack();  // Rollback the transaction if any error occurs

                return response()->json([
                    'status' => 'error',
                    'message' => 'Error: ' . $e->getMessage(),
                ], 500);
            }

        } else {
            return response()->json([
                'status' => 'error',
                'message' => 'This Selling product was not found!',
            ], 404);
        }
    }

    public function product_variants(Request $request)
    {

        $session = $this->helper->getShop($request);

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
    }
}
