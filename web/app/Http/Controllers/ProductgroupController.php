<?php

namespace App\Http\Controllers;

use App\Models\Location;
use App\Models\ProductGroup;
use App\Models\Session;
use Illuminate\Http\Request;

class ProductgroupController extends Controller
{
    public $helper;
    public $shopify_function_controller;
    public $setting_controller;

    function __construct()
    {
        $this->helper = new HelperController();
        $this->shopify_function_controller = new ShopifyFunctionController();
        $this->setting_controller = new SettingController();
    }

    public function product_groups(Request $request)
    {

        $session = $this->helper->getShop($request);
        $product_groups = ProductGroup::where('session_id', $session->id)->orderBy('sort','asc')->get();

         $setup_data = $this->setting_controller->setupSettingData($session, 'Product Groups');
        $this->setting_controller->setupSettingSave($session, $setup_data);
        $data = [
            'product_groups' => $product_groups
        ];
        return response()->json($data);
    }

    public function general_setting_product_groups(Request $request)
    {

        $session = $this->helper->getShop($request);
        $locations = Location::where('session_id',$session->id)->get();
        $data = [
            'locations' => $locations
        ];
        return response()->json($data);
    }

    public function save_product_group(Request $request)
    {

        
        $session = $this->helper->getShop($request);

        $product_group = new ProductGroup();
        $product_group->session_id = $session->id;
        $product_group->product_group_name = $request->product_group_name;
        $product_group->location_id = $request->location_id;
        $product_group->location_name = $request->location_name;
        $product_group->include_all_products = $request->include_all_products;
        $product_group->custom_rules = isset($request->include_all_products) && $request->include_all_products == 0 && isset($request->custom_rules) && !empty($request->custom_rules) ? json_encode($request->custom_rules) : null;
        $product_group->save();
         $setup_data = $this->setting_controller->setupSettingData($session, 'Product Groups');
        $this->setting_controller->setupSettingSave($session, $setup_data);
        $data = [
            'status' => 'success',
            'message' => 'Product group save successfully!',
        ];
        return response()->json($data);
    }

    public function edit_product_group(Request $request, $id)
    {
        
        $session = $this->helper->getShop($request);
        $product_group = ProductGroup::find($id);

        $data = [
            'product_group' => $product_group,
        ];
        return response()->json($data);
    }

    public function save_edit_product_group(Request $request, $id)
    {

        
        $session = $this->helper->getShop($request);

        $product_group = ProductGroup::find($id);
        if (isset($product_group)) {
            $product_group->session_id = $session->id;
            $product_group->product_group_name = $request->product_group_name;
            $product_group->location_id = $request->location_id;
            $product_group->location_name = $request->location_name;
            $product_group->include_all_products = $request->include_all_products;
            $product_group->custom_rules = isset($request->include_all_products) && $request->include_all_products == 0 && isset($request->custom_rules) && !empty($request->custom_rules) ? json_encode($request->custom_rules) : null;
            $product_group->save();
             $setup_data = $this->setting_controller->setupSettingData($session, 'Product Groups');
            $this->setting_controller->setupSettingSave($session, $setup_data);
            $data = [
                'status' => 'success',
                'message' => 'Product group save successfully!',
            ];
            return response()->json($data);
        } else {
            $data = [
                'status' => 'error',
                'message' => 'Product group not saved!'
            ];
            return response()->json($data);
        }
    }

    public function save_clone_product_group(Request $request, $id)
    {

        
        $session = $this->helper->getShop($request);

        $prev_product_group = ProductGroup::find($id);
        if (isset($prev_product_group)) {
            $product_group = new ProductGroup();
            $product_group->session_id = $session->id;
            $product_group->product_group_name = $request->product_group_name;
            $product_group->location_id = $prev_product_group->location_id;
            $product_group->location_name = $prev_product_group->location_name;
            $product_group->include_all_products = $prev_product_group->include_all_products;
            $product_group->custom_rules = isset($prev_product_group->include_all_products) && $prev_product_group->include_all_products == 0 && isset($prev_product_group->custom_rules) ? $prev_product_group->custom_rules : null;
            $product_group->save();
             $setup_data = $this->setting_controller->setupSettingData($session, 'Product Groups');
            $this->setting_controller->setupSettingSave($session, $setup_data);
            $data = [
                'status' => 'success',
                'message' => 'Product group copy save successfully!',
            ];
            return response()->json($data);
        } else {
            $data = [
                'status' => 'error',
                'message' => 'Product group copy not saved!'
            ];
            return response()->json($data);
        }
    }

    public function sorting_save_product_group(Request $request)
    {
        if(isset($request->ids) && !empty($request->ids)){
            foreach ($request->ids as $key => $id){
                $product_group = ProductGroup::find(intval($id));
                $product_group->sort = $key;
                $product_group->save();
            }

            return response()->json([
                'status' => 'success',
                'message' => 'Product group sort successfully!',
            ]);
        }else{
            return response()->json([
                'status' => 'error',
                'message' => 'Product group index failed!',
            ]);
        }
    }

    public function delete_product_group(Request $request, $id)
    {
        $product_group = ProductGroup::find($id);
        
        $session = $this->helper->getShop($request);
        if (isset($product_group) && isset($session)) {

            $product_group->delete();
             $setup_data = $this->setting_controller->setupSettingData($session, 'Product Groups');
            $this->setting_controller->setupSettingSave($session, $setup_data);
            return response()->json([
                'status' => 'success',
                'message' => 'Product group delete successfully!',

            ]);
        } else {
            return response()->json([
                'status' => 'error',
                'message' => 'This product group not found!',
            ]);
        }
    }
}
