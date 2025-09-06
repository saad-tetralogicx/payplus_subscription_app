<?php

namespace App\Http\Controllers;

use App\Models\HiddenProduct;
use App\Models\Location;
use App\Models\Rate;
use App\Models\Session;
use App\Models\Setting;
use App\Models\SetupSetting;
use App\Models\ShippingGroup;
use App\Models\ShippingSetting;
use App\Models\Zone;
use Illuminate\Http\Request;

class SettingController extends Controller
{
    public $helper;

    function __construct()
    {
        $this->helper = new HelperController();
    }

    public function settings(Request $request)
    {
        
        $session = $this->helper->getShop($request);
        unset($session['access_token']);
        $setting = Setting::where('session_id', $session->id)->first();
        $hidden_products = HiddenProduct::where('session_id', $session->id)->orderBy('created_at', 'desc')->get();
        return response()->json([
            'setting' => $setting,
            'hidden_products' => $hidden_products,
            'session' => $session
        ]);
    }

    public function shipping_setting(Request $request)
    {
        
        $session = $this->helper->getShop($request);
        $setting = ShippingSetting::where('session_id', $session->id)->first();

//        $data = $this->setupSettingData($session, 'Settings');
//        $this->setupSettingSave($session, $data);

        return response()->json([
            'setting' => $setting,
        ]);
    }

    public function save_shipping_setting(Request $request)
    {
        
        $session = $this->helper->getShop($request);
        $setting = ShippingSetting::where('session_id', $session->id)->first();
        if ($setting == null) {
            $setting = new ShippingSetting();
        }

        $setting->session_id = $session->id;
        $setting->shipping_module_status = isset($request->shipping_module_status) ? $request->shipping_module_status : 0;
        $setting->save();

//        $data = $this->setupSettingData($session, 'Settings');
//        $this->setupSettingSave($session, $data);

        $query = <<<QEURY
query MyQuery {
  carrierServices(first: 10) {
    nodes {
      name
      id
    }
  }
}
QEURY;

        $get_carriers = $this->helper->getShopLatestApi_2025_1($session->shop)->graph($query);

        $registerd_carrier_service_id = null;
        if ($get_carriers['errors'] == false) {
            $get_carriers = json_decode(json_encode($get_carriers['body']['data']), false);
            if (isset($get_carriers->carrierServices) && isset($get_carriers->carrierServices->nodes)
                && !empty($get_carriers->carrierServices->nodes)
            ) {
                foreach ($get_carriers->carrierServices->nodes as $get_carrier) {
                    if ($get_carrier->name == 'Shipping Rate Provider') {
                        $registerd_carrier_service_id = intval(explode('gid://shopify/DeliveryCarrierService/', $get_carrier->id)[1]);
                    }
                }
            }
        }

        $res = null;
        if ($setting->shipping_module_status == 1) {
            if (isset($registerd_carrier_service_id)) {
                $query = <<<QUERY
mutation CarrierServiceUpdate(\$input: DeliveryCarrierServiceUpdateInput!) {
  carrierServiceUpdate(input: \$input) {
    carrierService {
      id
      name
      callbackUrl
      active
    }
    userErrors {
      field
      message
    }
  }
}
QUERY;
                $variable = [
                    "input" => [
                        "id"=> "gid://shopify/DeliveryCarrierService/$registerd_carrier_service_id",
                        "name" => 'Shipping Rate Provider',
                        "callbackUrl" => env("APP_URL") . '/api/carriersEndpoint',
                        "supportsServiceDiscovery" => true,
                        "active" => true
                    ]
                ];
                $res = $this->helper->getShopLatestApi_2025_1($session->shop)->graph($query, $variable);
            } else {
                $query = <<<QUERY
mutation CarrierServiceCreate(\$input: DeliveryCarrierServiceCreateInput!) {
  carrierServiceCreate(input: \$input) {
    carrierService {
      id
      name
      callbackUrl
      active
      supportsServiceDiscovery
    }
    userErrors {
      field
      message
    }
  }
}
QUERY;
                $variable = [
                    "input" => [
                        "name" => 'Shipping Rate Provider',
                        "callbackUrl" => env("APP_URL").'/api/carriersEndpoint',
                        "supportsServiceDiscovery" => true,
                        "active" => true
                    ]
                ];
                $res = $this->helper->getShopLatestApi_2025_1($session->shop)->graph($query, $variable);
            }

        } else {
            if (isset($registerd_carrier_service_id)) {
                $query = <<<QUERY
mutation CarrierServiceDelete(\$id: ID!) {
  carrierServiceDelete(id: \$id) {
    deletedId
    userErrors {
      field
      message
    }
  }
}
QUERY;
                $variable = [
                    "id" => "gid://shopify/DeliveryCarrierService/$registerd_carrier_service_id"
                ];
                $removeCarrier = $this->helper->getShopLatestApi_2025_1($session->shop)->graph($query, $variable);
            }
        }



        return response()->json([
            'status' => 'success',
            'message' => 'Settings saved successfully!',
            'setting' => $setting
        ]);

    }

    public function setting_create(Request $request)
    {
        
        $session = $this->helper->getShop($request);
        $setting = Setting::where('session_id', $session->id)->first();
        if ($setting == null) {
            $setting = new Setting();
        }

        $setting->session_id = $session->id;
        $setting->product_image_type = $request->product_image_type;
        $setting->review_color = $request->review_color;
        $setting->review_provider = $request->review_provider;
        $setting->save();

        $product_ids = isset($request->product_ids) ? $request->product_ids : [];

        $existing_hidden_products = [];
        if (!empty($product_ids)) {
            foreach ($product_ids as $product_id) {
                array_push($existing_hidden_products, $product_id);
                $hidden_product = HiddenProduct::where('session_id', $session->id)
                    ->where('product_id', $product_id)->first();
                if ($hidden_product == null) {
                    $hidden_product = new HiddenProduct();
                }
                $hidden_product->session_id = $session->id;
                $hidden_product->product_id = $product_id;
                $hidden_product->save();
                if (!empty($existing_hidden_products)) {
                    $delete_products = HiddenProduct::where('session_id', $session->id)
                        ->whereNotIn('product_id', $existing_hidden_products)->get();
                    if (!empty($delete_products)) {
                        foreach ($delete_products as $delete_product) {
                            $delete_product->delete();
                        }
                    }
                }
            }
        } else {
            $delete_products = HiddenProduct::where('session_id', $session->id)->get();
            if (!empty($delete_products)) {
                foreach ($delete_products as $delete_product) {
                    $delete_product->delete();
                }
            }
        }

        return response()->json([
            'status' => 'success',
            'message' => 'Settings saved successfully!',
            'hidden_product_ids' => $product_ids
        ]);

    }

    public function setup_setting(Request $request)
    {
        
        $session = $this->helper->getShop($request);
        $setting = SetupSetting::where('session_id', $session->id)->first();
        return response()->json([
            'setup_setting' => $setting,
        ]);
    }

    public function setup_settings_save(Request $request)
    {
        
        $session = $this->helper->getShop($request);

//        $this->setupSettingSave($session, $request->setup_data);

        return response()->json([
            'status' => 'success',
            'message' => 'Settings saved successfully!',
        ]);

    }

    public function hide_setup_settings_save(Request $request)
    {
        
        $session = $this->helper->getShop($request);

        $setup_setting = SetupSetting::where('session_id',$session->id)->first();
        if($setup_setting == null){
            $setup_setting = new SetupSetting();
        }
        $setup_setting->hide_setup = $request->hide_setup;
        $setup_setting->save();

        return response()->json([
            'status' => 'success',
            'message' => 'Settings saved successfully!',
        ]);

    }

    public function setupSettingData($session, $setting_type)
    {

    }

    public function setupSettingSave($session, $data)
    {
        $setting = SetupSetting::where('session_id', $session->id)->first();
        if ($setting == null) {
            $setting = new SetupSetting();
        }
        $setting->session_id = $session->id;
        $setting->setup_data = isset($data) && !empty($data) ? json_encode($data) : null;
        $setting->save();
    }

    public function setupCloseSettingSave($session, $data)
    {

        $setting = SetupSetting::where('session_id', $session->id)->first();
        if ($setting == null) {
            $setting = new SetupSetting();
        }
        $setting->session_id = $session->id;
        $setting->setup_data = isset($data) && !empty($data) ? json_encode($data) : null;
        $setting->save();
    }

    public function general_setting(Request $request)
    {
        $session = Session::where('shop', $request->shop)->first();

        if (isset($session)) {
            $setting = Setting::where('session_id', $session->id)->first();
            $hidden_products = HiddenProduct::where('session_id', $session->id)->orderBy('created_at', 'desc')->get();
            unset($session['access_token']);
            return response()->json([
                'status' => 'success',
                'setting' => $setting,
                'hidden_products' => $hidden_products,
                'session' => $session,
            ]);
        } else {
            return response()->json([
                'status' => 'error',
                'message' => 'This domain store is not found!'
            ]);
        }

    }
}
