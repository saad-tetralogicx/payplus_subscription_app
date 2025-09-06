<?php

namespace App\Http\Controllers;

use App\Models\ErrorMessage;
use App\Models\Setting;
use App\Models\SubscriptionContract;
use App\Services\MailchimpService;
use Carbon\Carbon;
use Illuminate\Http\Request;

class MailchimpController extends Controller
{

    public $helper;

    function __construct()
    {
        $this->helper = new HelperController();
    }

    /**
     * Subscribe a user to the newsletter
     */
    public function subscribe($session, $email = null, $firstName = null, $lastName = null)
    {
        $setting = Setting::where('session_id', $session->id)->where('mailchimp_status', 1)
            ->whereNotNull('mailchimp_audience_id')
            ->whereNotNull('mailchimp_api_key')->first();

        if (isset($setting)) {
            $mergeFields['FNAME'] = $firstName;
            $mergeFields['LNAME'] = $lastName;

            $mailchimpService = new MailchimpService($setting->mailchimp_api_key, $setting->mailchimp_audience_id);

            $result = $mailchimpService->subscribe(
                $email,
                $mergeFields,
                []
            );
            $error = new ErrorMessage();
            $error->message = "mail chip subscribe: ".json_encode($result);
            $error->save();
            return response()->json([
                'status' => 'success',
                'message' => 'Subscription successful!',
                'data' => $result
            ]);
        }
    }

    /**
     * Track a custom event
     */
    public function trackEvent($session, $email = null, $eventName, $properties = [],$contractId  = null)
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
        $subscription_order_controller = new SubscriptionOrderController();
        $subscription = $subscription_order_controller->subscriptionContractSync($contractId, $session);
        if (isset($subscription)) {
            $dbSubscription = null;
            if (isset($subscription->id)) {
                $dbSubscription = SubscriptionContract::where('session_id', $session->id)
                    ->where('shopify_contract_id', $subscription->id)->first();
            }
            $shop_name = isset($session) && isset($session->shop_name) ? $session->shop_name : null;
            $first_name = isset($subscription) ? optional(optional($subscription)->customer)->firstName : null;
            $last_name = isset($subscription) ? optional(optional($subscription)->customer)->lastName : null;
            $shipping_address = isset($subscription) && isset($subscription->deliveryMethod) ? optional($subscription->deliveryMethod)->address : null;

            $subscription_link = null;
            if (isset($dbSubscription)) {
                if ($eventName == 'Cancellation alert' || $eventName == 'Subscription rescheduled'
                    || $eventName == 'Subscription paused'
                    || $eventName == 'Order skipped'
                    || $eventName == 'Charge confirmation'
                    || $eventName == 'Payment failed'
                    || $eventName == 'Subscription expired'
                ) {
                    $subscriptionId = intval(explode("gid://shopify/SubscriptionContract/", $dbSubscription->shopify_contract_id)[1]);
                    $shopName = explode('.myshopify.com', $session->shop)[0];
                    if (isset($subscriptionId) && $subscriptionId != 0) {
                        $subscription_link = isset($dbSubscription) ? "https://admin.shopify.com/store/" . $shopName . "/apps/" . env('SHOPIFY_APP_HANDLE') . "/subscription/subscriptions/$subscriptionId" : null;
                    }
                } else {
                    $subscription_link = isset($dbSubscription) ? "https://" . $session->shop . "/account?page=subscription&subscription_id=$dbSubscription->id" : null;

                }
            }

            $properties = [
                'first_name' => "$first_name",
                'last_name' => "$last_name",
                'subscription_link' => "$subscription_link",
                'charge_date' => isset($subscription) && isset($subscription->nextBillingDate) ? Carbon::createFromTimeString($subscription->nextBillingDate)->format('Y-m-d') : null,
                'customer_email' => isset($subscription) ? optional(optional($subscription)->customer)->email : null,
                'shipping_country' => optional($shipping_address)->country,
                'customer_phone' => optional($shipping_address)->phone,
                'shipping_province' => optional($shipping_address)->province,
                'shipping_city' => optional($shipping_address)->city,
                'shipping_address1' => optional($shipping_address)->address1,
                'shipping_address2' => optional($shipping_address)->address2,
                'shipping_zip' => optional($shipping_address)->zip,
                'store_name' => "$shop_name",
                'order_number' => isset($orderGraphqlData) && isset($orderGraphqlData->name) ? $orderGraphqlData->name : null
            ];

            $setting = Setting::where('session_id', $session->id)->where('mailchimp_status', 1)
                ->whereNotNull('mailchimp_audience_id')
                ->whereNotNull('mailchimp_api_key')->first();

            if (isset($setting)) {
                $mailchimpService = new MailchimpService($setting->mailchimp_api_key, $setting->mailchimp_audience_id);

                $result = $mailchimpService->trackEvent(
                    $email,
                    $eventMapping[$eventName],
                    isset($properties) ? $properties : []
                );

//                $error = new ErrorMessage();
//                $error->message = "mail chip track event: ".json_encode($result);
//                $error->save();

                return response()->json([
                    'success' => true,
                    'message' => 'Event tracked successfully',
                    'data' => $result
                ]);
            }
        }


    }

    public function mailchimp_api_save(Request $request)
    {

        $session = $this->helper->getShop($request);
        $setting = Setting::where('session_id', $session->id)->first();

        $setting->mailchimp_api_key = isset($request->mailchimp_api_key) && $request->mailchimp_api_key != '' ? $request->mailchimp_api_key : null;
        $setting->mailchimp_audience_id = isset($request->mailchimp_audience_id) && $request->mailchimp_audience_id != '' ? $request->mailchimp_audience_id : null;
        $setting->save();
        return response()->json([
            'status' => 'success',
            'message' => 'Successfully Saved!'
        ]);
    }

    public function mailchimp_api_status(Request $request)
    {

        $session = $this->helper->getShop($request);
        $setting = Setting::where('session_id', $session->id)->first();
        if($setting == null){
            $setting = new Setting();
        }
        $setting->session_id = $session->id;
        $setting->mailchimp_status = isset($request->mailchimp_status) && $request->mailchimp_status != '' ? intval($request->mailchimp_status) : 0;
        $setting->save();
        return response()->json([
            'status' => 'success',
            'message' => 'Successfully Saved!'
        ]);
    }
}
