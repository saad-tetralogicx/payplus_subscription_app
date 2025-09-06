<?php

namespace App\Http\Controllers;

use App\Models\Session;
use App\Models\SubscriptionWidget;
use Illuminate\Http\Request;

class SubscriptionWidgetController extends Controller
{
    public $helper;
    public $shopify_function_controller;

    function __construct()
    {
        $this->helper = new HelperController();
        $this->shopify_function_controller = new ShopifyFunctionController();
    }

    public function subscription_widget(Request $request)
    {

        $session = $this->helper->getShop($request);

        $subscription_widget = SubscriptionWidget::where('session_id', $session->id)->first();

        $data = [
            'subscription_widget' => $subscription_widget
        ];
        return response()->json($data);
    }

    public function save_subscription_widget(Request $request)
    {

        $session = $this->helper->getShop($request);
        try {
            $subscription_widget = SubscriptionWidget::where('session_id', $session->id)->first();
            if ($subscription_widget == null) {
                $subscription_widget = new SubscriptionWidget();
            }
            $subscription_widget->session_id = $session->id;
            $subscription_widget->data = isset($request->data) && !empty($request->data) ? json_encode($request->data) : null;
            $subscription_widget->save();

            $payment_setting_controller = new PaymentSettingController();
            $res = $payment_setting_controller->createUpdateSubscriptionGeneralMetaFields($session);

            return response()->json([
                'status' => 'success',
                'message' => 'Successfully Saved!',
                'metafield_res' => $res
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'status' => 'error',
                'message' => "Error: " . $e->getMessage()
            ]);
        }
    }

}
