<?php

namespace App\Http\Controllers;

use App\Models\Customer;
use App\Models\CustomerPortal;
use App\Models\Session;
use Illuminate\Http\Request;

class CustomerPortalController extends Controller
{
    public $helper;
    public $shopify_function_controller;

    function __construct()
    {
        $this->helper = new HelperController();
        $this->shopify_function_controller = new ShopifyFunctionController();
    }

    public function customer_portal(Request $request)
    {

        $session = $this->helper->getShop($request);

        $customer_portal = CustomerPortal::where('session_id', $session->id)->first();

        $data = [
            'customer_portal' => $customer_portal
        ];
        return response()->json($data);
    }

    public function save_customer_portal(Request $request)
    {

        $session = $this->helper->getShop($request);
        try {
            $customer_portal = CustomerPortal::where('session_id', $session->id)->first();
            if ($customer_portal == null) {
                $customer_portal = new CustomerPortal();
            }
            $customer_portal->session_id = $session->id;
            $customer_portal->data = isset($request->data) && !empty($request->data) ? json_encode($request->data) : null;
            $customer_portal->save();

            $payment_setting_controller = new PaymentSettingController();
            $payment_setting_controller->createUpdateSubscriptionGeneralMetaFields($session);

            return response()->json([
                'status' => 'success',
                'message' => 'Successfully Saved!'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'status' => 'error',
                'message' => "Error: " . $e->getMessage()
            ]);
        }
    }

    public function save_general_customer_portal(Request $request)
    {

        $session = $this->helper->getShop($request);
        try {
            $customer_portal = CustomerPortal::where('session_id', $session->id)->first();
            if ($customer_portal == null) {
                $customer_portal = new CustomerPortal();
            }
            $customer_portal->session_id = $session->id;
            $customer_portal->general_data = isset($request->general_data) && !empty($request->general_data) ? json_encode($request->general_data) : null;
            $customer_portal->save();

            $payment_setting_controller = new PaymentSettingController();
            $payment_setting_controller->createUpdateSubscriptionGeneralMetaFields($session);

            return response()->json([
                'status' => 'success',
                'message' => 'Successfully Saved!'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'status' => 'error',
                'message' => "Error: " . $e->getMessage()
            ]);
        }
    }

    public function customer_portal_storefront(Request $request)
    {
        $data = [
            'status' => 'error',
            "message" => "Customer portal error!"
        ];
        if (isset($request->customer_id) && $request->customer_id != "") {
            $customer = Customer::with('customer_addresses')->where("shopify_customer_id", $request->customer_id)->first();
            if (isset($customer)) {
                $session = Session::find($customer->session_id);
                if (isset($session)) {
                    $data = [
                        'customer' => $customer,
                        'status' => 'success'
                    ];
                }
            }
        }

        return response()->json($data);
    }
}
