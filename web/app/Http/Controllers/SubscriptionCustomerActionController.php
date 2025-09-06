<?php

namespace App\Http\Controllers;

use App\Models\SubscriptionCustomerAction;

class SubscriptionCustomerActionController extends Controller
{
    public $helper;

    function __construct()
    {
        $this->helper = new HelperController();
    }

    public function logSubscriptionAction($sessionId, $shopifyCustomerId = null, $shopifyContractId = null, $subscriptionLineId = null, $actionType = null, $actionSource = null, $data = [])
    {
        return SubscriptionCustomerAction::create([
            'session_id' => $sessionId,
            'shopify_customer_id' => $shopifyCustomerId,
            'shopify_contract_id' => $shopifyContractId,
            'subscription_line_id' => $subscriptionLineId,
            'action_type' => $actionType,
            'action_source' => $actionSource,
            'data' => !empty($data) ? json_encode($data) : null, // Store data as JSON
        ]);
    }
}
