<?php

namespace App\Http\Controllers;

use App\Models\PaymentRetry;
use App\Models\Session;
use App\Models\SubscriptionContract;
use DateTime;
use DateTimeZone;
use Illuminate\Http\Request;

class SubscriptionPaymentController extends Controller
{
    public $helper;

    function __construct()
    {
        $this->helper = new HelperController();
    }

    public function get_payment_setting(Request $request)
    {
        
        $session = $this->helper->getShop($request);
        $payment_retry_setting = PaymentRetry::where('session_id', $session->id)->first();

        return response()->json([
            'payment_retry_setting' => $payment_retry_setting
        ]);
    }

    public function save_payment_setting(Request $request)
    {
        
        $session = $this->helper->getShop($request);
        try {
            $payment_retry_setting = PaymentRetry::where('session_id', $session->id)->first();
            if ($payment_retry_setting == null) {
                $payment_retry_setting = new PaymentRetry();
            }
            $payment_retry_setting->session_id = $session->id;
            $payment_retry_setting->data = isset($request->data) && !empty($request->data) ? json_encode($request->data) : null;
            $payment_retry_setting->save();

            return response()->json([
                'status' => 'success',
                'message' => 'Successfully saved!',
                'payment_retry_setting' => $payment_retry_setting
            ]);
        } catch (\Exception $exception) {
            return response()->json([
                'status' => 'error',
                'message' => "Error: " . $exception->getMessage()
            ]);
        }
    }

    public function retryPayment($session,$contractId)
    {
        $contract = SubscriptionContract::where('session_id',$session->id)
            ->where('shopify_contract_id',$contractId)
            ->where('contractStatus','ACTIVE')
            ->first();

        if(isset($contract) && isset($contract->nextBillingDate)){
            $nextBillingDate = $this->convertToISOUTC($contract->nextBillingDate);
            $subscriptionOrderController = new SubscriptionOrderController();

            /*Check subscriptions order according to subscription inventory settings start*/
            $subscriptionInventory = $subscriptionOrderController->subscriptionAccordingToInventorySettingCommon($session, $contractId);
            /*Check subscriptions order according to subscription inventory settings end*/

            if (isset($subscriptionInventory['anyOutOfStock']) && $subscriptionInventory['anyOutOfStock'] == true) {
                if ($subscriptionInventory['atLeastOneItemOutOfStockAction'] == 'Complete subscription') {
                    $subscriptionOrderController->subscriptionOrderProcessCommon($session, $contractId, $nextBillingDate);
                } else {
                    $subscriptionOrderController->subscriptionOrderSkipCommon($session, $contractId);
                }
            } elseif (isset($allOutOfStock) && $allOutOfStock == true) {
                if ($subscriptionInventory['allOutOfStockAction'] == 'Complete subscription') {
                    $subscriptionOrderController->subscriptionOrderProcessCommon($session, $contractId, $nextBillingDate);
                } else {
                    $subscriptionOrderController->subscriptionOrderSkipCommon($session, $contractId);
                }
            } else {
                $subscriptionOrderController->subscriptionOrderProcessCommon($session, $contractId, $nextBillingDate);
            }

        }

    }

    public function handleExhaustedRetries($session,$contractId,$action)
    {
        $subscriptionOrderController = new SubscriptionOrderController();
        if ($action === 'cancelled') {
            $subscriptionOrderController->subscriptionCancelCommon($contractId, $session, null);
        } elseif ($action === 'paused') {
            $subscriptionOrderController->subscriptionPauseCommon($contractId, $session);
        }

    }

    public function determineDelayDays($currentTry, $configureDelaySettings, $defaultDelay, $triesList)
    {
        if ($configureDelaySettings) {
            return $triesList[$currentTry] ?? $defaultDelay;
        }
        return $defaultDelay;
    }

    public function convertToISOUTC($timestamp)
    {
        // Create a DateTime object from the timestamp
        $date = new DateTime($timestamp);

        // Convert to UTC timezone
        $date->setTimezone(new DateTimeZone('UTC'));

        // Return the formatted ISO 8601 timestamp
        return $date->format('Y-m-d\TH:i:s\Z');
    }
}
