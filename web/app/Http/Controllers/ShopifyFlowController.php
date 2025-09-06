<?php

namespace App\Http\Controllers;

use App\Models\Session;
use App\Models\Setting;
use Illuminate\Http\Request;
use Shopify\Clients\Graphql;

class ShopifyFlowController extends Controller
{
    public $helper;

    function __construct()
    {
        $this->helper = new HelperController();
    }

    public function triggerShopifyFlow($session = null, $subscriptionEvent = null, $customerId = null)
    {

        $eventMapping = [
            "Subscription activation" => "subscriptionActivation",
            "Cancellation alert" => "cancellationAlert",
            "Charge confirmation" => "chargeConfirmation",
            "Payment failed" => "paymentFailed",
            "Subscription expired" => "subscriptionExpired",
            "Subscription paused" => "subscriptionPaused",
            "Order skipped" => "orderSkipped",
            "Subscription rescheduled" => "subscriptionRescheduled"
        ];


        $query = <<<QUERY
mutation flowTriggerReceive(\$handle: String, \$payload: JSON) {
  flowTriggerReceive(handle: \$handle, payload: \$payload) {
    userErrors {
      field
      message
    }
  }
}
QUERY;

        $variables = [
            "handle" => 'subscription-flows',
            "payload" => [
                "Subscription" => [
                    'event' => isset($eventMapping[$subscriptionEvent]) ? $eventMapping[$subscriptionEvent] : $subscriptionEvent
                ],
                "customer_id" => $customerId
            ]
        ];

        $client = new Graphql($session->shop, $session->access_token);
        $shopify_flow = $client->query(["query" => $query, "variables" => $variables]);
        $shopify_flow = $shopify_flow->getDecodedBody();
        return $shopify_flow;
    }

    public function shopify_flow_status(Request $request)
    {

        $session = $this->helper->getShop($request);
        $setting = Setting::where('session_id', $session->id)->first();
        if($setting == null){
            $setting = new Setting();
        }
        $setting->session_id = $session->id;
        $setting->shopify_flow_status = isset($request->shopify_flow_status) && $request->shopify_flow_status != '' ? intval($request->shopify_flow_status) : 0;
        $setting->save();
        return response()->json([
            'status' => 'success',
            'message' => 'Successfully Saved!'
        ]);
    }

}
