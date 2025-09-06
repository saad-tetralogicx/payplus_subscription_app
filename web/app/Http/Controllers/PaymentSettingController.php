<?php

namespace App\Http\Controllers;

use App\Models\CancellationFlow;
use App\Models\CustomerPortal;
use App\Models\PaymentSetting;
use App\Models\Session;
use App\Models\SubscriptionWidget;
use Illuminate\Http\Request;

class PaymentSettingController extends Controller
{
    public $helper;
    public $shopify_function_controller;

    function __construct()
    {
        $this->helper = new HelperController();
        $this->shopify_function_controller = new ShopifyFunctionController();
    }

    public function payment_setting(Request $request)
    {
        $session = $this->helper->getShop($request);

        $payment_setting = PaymentSetting::where('session_id', $session->id)->first();

        $data = [
            'payment_setting' => $payment_setting
        ];
        return response()->json($data);
    }

    public function save_payment_setting(Request $request)
    {

        $session = $this->helper->getShop($request);
        try {
            $payment_setting = PaymentSetting::where('session_id', $session->id)->first();
            if ($payment_setting == null) {
                $payment_setting = new PaymentSetting();
            }
            $payment_setting->session_id = $session->id;
            $payment_setting->data = isset($request->data) && !empty($request->data) ? json_encode($request->data) : null;
            $payment_setting->save();

            $this->createUpdateSubscriptionGeneralMetaFields($session);

            return response()->json([
                'status' => 'success',
                'message' => 'Successfully Saved!',
//            'request' => $request->all()
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'status' => 'error',
                'message' => "Error: " . $e->getMessage()
            ]);
        }
    }

    public function createUpdateSubscriptionGeneralMetaFields($session)
    {

        $cancellation_flow = CancellationFlow::where('session_id', $session->id)->first();
        $customer_portal = CustomerPortal::where('session_id', $session->id)->first();
        $payment_setting = PaymentSetting::where('session_id',$session->id)->first();
        $subscription_widget = SubscriptionWidget::where('session_id', $session->id)->first();

        $data = [
            'payment_setting' => $payment_setting,
            'cancellation_flow' => $cancellation_flow,
            'subscription_widget' => $subscription_widget,
            'customer_portal' => $customer_portal,
            'currency_symbol' => $session->currency_symbol,
            'currency' => $session->currency,
        ];

        if(isset($session->shopify_shop_id)){

            $Query = <<<QUERY
mutation CreateAppDataMetafield(\$metafieldsSetInput: [MetafieldsSetInput!]!) {
  metafieldsSet(metafields: \$metafieldsSetInput) {
    metafields {
      id
      namespace
      key
      value
    }
    userErrors {
      field
      message
    }
  }
}
QUERY;

            $variable = [
                "metafieldsSetInput" => [
                    [
                        "namespace" => "recurlo_app",
                        "key" => "subscription_general",
                        "type" => "json_string",
                        "value" => json_encode($data),
                        "ownerId" => 'gid://shopify/Shop/'.$session->shopify_shop_id
                    ]
                ]
            ];

            $res = $this->helper->getShopLatestApi_2025_1($session->shop)->graph($Query, $variable);

            if ($res['errors'] == false) {
                $res = json_decode(json_encode($res['body']['data']['metafieldsSet']), false);
                if (isset($res->userErrors) && !empty($res->userErrors)) {
                    return [
                        'status' => 'error',
                        'message' => $res->userErrors[0]->message
                    ];
                } else {
                    return [
                        'status' => 'success',
                        'message' => "Data saved successfully!",
                        '$res' => $res
                    ];
                }
            } else {
                return [
                    'status' => 'error',
                    'message' => "Error in metafield!"
                ];
            }
        }

    }
}
