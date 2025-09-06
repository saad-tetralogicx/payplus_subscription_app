<?php

namespace App\Http\Controllers;

use App\Models\Product;
use App\Models\SellingCollection;
use App\Models\SellingPlan;
use App\Models\Session;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class SellingCollectionController extends Controller
{
    public $helper;
    public $shopify_function_controller;

    function __construct()
    {
        $this->helper = new HelperController();
        $this->shopify_function_controller = new ShopifyFunctionController();
    }

    public function selling_collections(Request $request)
    {

        $session = $this->helper->getShop($request);
        $selling_collections = SellingCollection::
        with(['has_selling_plan', 'has_product'])->
        where('session_id', $session->id)->orderBy('created_at', 'desc')->get();
        $data = [
            'selling_collections' => $selling_collections
        ];
        return response()->json($data);
    }

    public function edit_selling_collection(Request $request, $id)
    {

        $selling_collection = SellingCollection::with(['has_selling_plan', 'has_product'])->find($id);

        $data = [
            'selling_collection' => $selling_collection,
        ];
        return response()->json($data);
    }

    public function save_selling_collection(Request $request)
    {

        try {
            $session = $this->helper->getShop($request);
            $selling_collection = new SellingCollection();
            $selling_collection->session_id = $session->id;
            $selling_collection->product_id = $request->product_id;
            $selling_collection->save();

            $selling_plan = new SellingPlan();
            $selling_plan->session_id = $session->id;
            $selling_plan->selling_collection_id = $selling_collection->id;
            $selling_plan->internal_name = isset($request->internal_name) ? $request->internal_name : null;
            $selling_plan->name = isset($request->name) ? $request->name : null;
            $selling_plan->selling_type = isset($request->selling_type) ? $request->selling_type : null;
            $selling_plan->subscription_type = isset($request->subscription_type) && isset($request->subscription_type[0]) ? $request->subscription_type[0] : null;
            $selling_plan->max_billing_cycle = isset($request->max_billing_cycle) ? $request->max_billing_cycle : null;
            $selling_plan->min_billing_cycle = isset($request->min_billing_cycle) ? $request->min_billing_cycle : null;
            $selling_plan->selling_plan_description = isset($request->selling_plan_description) ? $request->selling_plan_description : null;

            $selling_plan->selected_product_variant_ids = isset($request->selected_product_variant_ids) && !empty($request->selected_product_variant_ids) ? json_encode($request->selected_product_variant_ids) : null;
            $selling_plan->frequency_data = isset($request->frequency_data) && !empty($request->frequency_data) ? json_encode($request->frequency_data) : null;
            $selling_plan->apply_same_configuration_for_all_frequencies = isset($request->apply_same_configuration_for_all_frequencies) ? $request->apply_same_configuration_for_all_frequencies : 0;
            $selling_plan->save();

            return response()->json([
                'status' => 'success',
                'message' => 'Successfully Saved!',
                'selling_plan' => $selling_plan
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'status' => 'error',
                'message' => "Error: " . $e->getMessage(),
                'selling_plan' => $selling_plan
            ]);
        }
    }

    public function save_edit_selling_collection(Request $request, $id)
    {
        try {

            $session = $this->helper->getShop($request);

            $selling_collection = SellingCollection::find($id);
            $selling_collection->session_id = $session->id;
            $selling_collection->product_id = $request->product_id;
            $selling_collection->save();

            $selling_plan = SellingPlan::where('selling_collection_id', $selling_collection->id)->first();
            if ($selling_plan == null) {
                $selling_plan = new SellingPlan();
            }
            $selling_plan->session_id = $session->id;
            $selling_plan->selling_collection_id = $selling_collection->id;
            $selling_plan->internal_name = isset($request->internal_name) ? $request->internal_name : null;
            $selling_plan->name = isset($request->name) ? $request->name : null;
            $selling_plan->selling_type = isset($request->selling_type) ? $request->selling_type : null;
            $selling_plan->subscription_type = isset($request->subscription_type) && isset($request->subscription_type[0]) ? $request->subscription_type[0] : null;
            $selling_plan->max_billing_cycle = isset($request->max_billing_cycle) ? $request->max_billing_cycle : null;
            $selling_plan->min_billing_cycle = isset($request->min_billing_cycle) ? $request->min_billing_cycle : null;
            $selling_plan->selling_plan_description = isset($request->selling_plan_description) ? $request->selling_plan_description : null;

            $selling_plan->selected_product_variant_ids = isset($request->selected_product_variant_ids) && !empty($request->selected_product_variant_ids) ? json_encode($request->selected_product_variant_ids) : null;
            $selling_plan->frequency_data = isset($request->frequency_data) && !empty($request->frequency_data) ? json_encode($request->frequency_data) : null;
            $selling_plan->apply_same_configuration_for_all_frequencies = isset($request->apply_same_configuration_for_all_frequencies) ? $request->apply_same_configuration_for_all_frequencies : 0;
            $selling_plan->save();
            return response()->json([
                'status' => 'success',
                'message' => 'Successfully Saved!',
                'selling_plan' => $selling_plan
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'status' => 'error',
                'message' => "Error: " . $e->getMessage(),
                'selling_plan' => $selling_plan
            ]);
        }
    }

    public function delete_selling_collection(Request $request, $id)
    {
        $selling_plan = SellingPlan::find($id);
        
        $session = $this->helper->getShop($request);// Assumes there's a session available, you might want to handle this better.
        $selling_collection = SellingCollection::find($id);
        if (isset($selling_plan) && isset($session)) {
            DB::beginTransaction();

            try {
                $selling_plan = SellingPlan::where('selling_collection_id', $selling_collection->id)->first();
                if (isset($selling_plan)) {
                    $selling_plan->delete();
                }
                $selling_collection->delete();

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

}
