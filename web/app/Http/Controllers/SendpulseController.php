<?php

namespace App\Http\Controllers;

use App\Models\ErrorMessage;
use App\Models\Setting;
use App\Models\SubscriptionContract;
use Carbon\Carbon;
use GuzzleHttp\Client;
use Illuminate\Http\Request;

class SendpulseController extends Controller
{
    public $helper;

    function __construct()
    {
        $this->helper = new HelperController();
    }

    public function sendpulse_api_save(Request $request)
    {

        $session = $this->helper->getShop($request);
        $setting = Setting::where('session_id', $session->id)->first();
        if ($setting == null) {
            $setting = new Setting();
        }

        $setting->session_id = $session->id;
        $setting->sendpulse_id = isset($request->sendpulse_id) && $request->sendpulse_id != '' ? $request->sendpulse_id : null;
        $setting->sendpulse_secret = isset($request->sendpulse_secret) && $request->sendpulse_secret != '' ? $request->sendpulse_secret : null;
        $setting->sendpulse_sender_name = isset($request->sendpulse_sender_name) && $request->sendpulse_sender_name != '' ? $request->sendpulse_sender_name : null;
        $setting->save();
        return response()->json([
            'status' => 'success',
            'message' => 'Successfully Saved!'
        ]);
    }

    public function sendpulse_api_status(Request $request)
    {

        $session = $this->helper->getShop($request);
        $setting = Setting::where('session_id', $session->id)->first();
        if ($setting == null) {
            $setting = new Setting();
        }
        $setting->sendpulse_status = isset($request->sendpulse_status) && $request->sendpulse_status != '' ? intval($request->sendpulse_status) : 0;
        $setting->save();
        return response()->json([
            'status' => 'success',
            'message' => 'Successfully Saved!'
        ]);
    }

    private function authenticate($clientId, $clientSecret)
    {
        $client = new Client(['base_uri' => 'https://api.sendpulse.com/']);

        $response = $client->post('oauth/access_token', [
            'form_params' => [
                'grant_type' => 'client_credentials',
                'client_id' => $clientId,
                'client_secret' => $clientSecret,
            ],
        ]);

        $data = json_decode($response->getBody(), true);

        if (!isset($data['access_token'])) {
            throw new \Exception("Authentication failed");
        }

        return $data['access_token'];
    }

    private function sendEmailRequest($token, $fromEmail, $senderName, $to, $subject, $htmlContent)
    {
        try {
            $client = new Client(['base_uri' => 'https://api.sendpulse.com/']);

            $response = $client->post('smtp/emails', [
                'headers' => [
                    'Authorization' => 'Bearer ' . $token,
                    'Content-Type' => 'application/json',
                ],
                'json' => [
                    'email' => [
                        'html' => base64_encode($htmlContent),
//                        'text' => strip_tags($htmlContent),
                        'subject' => $subject,
                        'from' => [
                            'name' => $senderName,
                            'email' => $fromEmail, // Change to your verified sender email
                        ],
                        'to' => [
                            ['email' => $to],
                        ],
                    ],
                ],
            ]);
            return json_decode($response->getBody(), true);
        }catch (\Exception $ec){

        }
    }

    public function sendpulseCommonMailSent($session = null, $toEmail = null,$senderName = null, $orderId = null, $contractId = null, $subscriptionWebNotification, $mail_title)
    {
        $setting = Setting::where('session_id', $session->id)->first();
        if (isset($setting) && isset($setting->sendpulse_id) && isset($setting->sendpulse_sender_name)
            && isset($setting->sendpulse_status) && $setting->sendpulse_status == 1
            && isset($setting->sendpulse_secret)
        ) {
            $orderGraphqlData = null;

            $subscription_order_controller = new SubscriptionOrderController();
            $helper_controller = new HelperController();
            if (isset($orderId)) {
                $orderGraphqlData = $helper_controller->getOrderDetailGraphql($session->shop, $orderId);
            }

            $subscription = null;
            $dbSubscription = null;

            if (isset($contractId) &&
                (
                    $mail_title == 'Out of stock'
                    || $mail_title == 'Subscription activation'
                    || $mail_title == 'Subscription cancellation'
                    || $mail_title == 'Subscription recurring charge confirmation'
                    || $mail_title == 'Subscription upcoming charge'
                    || $mail_title == 'Subscription 1+ year upcoming charge'
                    || $mail_title == 'Card declined'
                    || $mail_title == 'Cancellation alert'
                    || $mail_title == 'Subscription rescheduled'
                    || $mail_title == 'Subscription paused'
                    || $mail_title == 'Order skipped'
                    || $mail_title == 'Charge confirmation'
                    || $mail_title == 'Payment failed'
                    || $mail_title == 'Subscription expired'
                )
            ) {
                $subscription = $subscription_order_controller->subscriptionContractSync($contractId, $session);
            }

            if (isset($subscription)) {
                if (isset($subscription->id)) {
                    $dbSubscription = SubscriptionContract::where('session_id', $session->id)->where('shopify_contract_id', $subscription->id)->first();
                }

                $subscriptionWebNotificationData = isset($subscriptionWebNotification) && isset($subscriptionWebNotification->data) ? json_decode($subscriptionWebNotification->data) : null;

                $subject = isset($subscriptionWebNotificationData) && isset($subscriptionWebNotificationData->customizedata)
                && isset($subscriptionWebNotificationData->customizedata->emailSubject)
                    ? $subscriptionWebNotificationData->customizedata->emailSubject : "New Email";
                $shop_name = isset($session) && isset($session->shop_name) ? $session->shop_name : null;
                $first_name = isset($subscription) ? optional($subscription->customer)->firstName : null;
                $last_name = isset($subscription) ? optional($subscription->customer)->lastName : null;
                $shipping_address = isset($subscription) && isset($subscription->deliveryMethod) ? optional($subscription->deliveryMethod)->address : null;

                $subscription_link = null;
                if (isset($dbSubscription)) {
                    if ($mail_title == 'Cancellation alert' || $mail_title == 'Subscription rescheduled'
                        || $mail_title == 'Subscription paused'
                        || $mail_title == 'Order skipped'
                        || $mail_title == 'Charge confirmation'
                        || $mail_title == 'Payment failed'
                        || $mail_title == 'Subscription expired'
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

                $variables = [
                    '{first_name}' => $first_name,
                    '{last_name}' => $last_name,
                    '{subscription_link}' => $subscription_link,
                    '{charge_date}' => isset($subscription) && isset($subscription->nextBillingDate) ? Carbon::createFromTimeString($subscription->nextBillingDate)->format('Y-m-d') : null,
                    '{customer_first_name}' => $first_name,
                    '{customer_last_name}' => $last_name,
                    '{customer_email}' => isset($subscription) ? optional($subscription->customer)->email : nul,
                    '{shipping_country}' => optional($shipping_address)->country,
                    '{customer_phone}' => optional($shipping_address)->phone,
                    '{shipping_province}' => optional($shipping_address)->province,
                    '{shipping_city}' => optional($shipping_address)->city,
                    '{shipping_address1}' => optional($shipping_address)->address1,
                    '{shipping_address2}' => optional($shipping_address)->address2,
                    '{shipping_zip}' => optional($shipping_address)->zip,
                    '{shop_name}' => $shop_name,
                    '{store_name}' => $shop_name,
                    '{order_number}' => isset($orderGraphqlData) && isset($orderGraphqlData->name) ? $orderGraphqlData->name : null,
                    '{order_name}' => isset($orderGraphqlData) && isset($orderGraphqlData->name) ? $orderGraphqlData->name : null,
                ];
                $subject = str_replace(array_keys($variables), array_values($variables), $subject);

                $data = array(
                    "session" => $session,
                    "subscriptionWebNotification" => $subscriptionWebNotification,
                    "orderGraphqlData" => $orderGraphqlData,
                    "subscriptionWebNotificationData" => $subscriptionWebNotificationData,
                    "subscription" => $subscription,
                    "variables" => $variables,
                    "mail_title" => $mail_title,
                    "subscription_link" => $subscription_link,
                );
                $html = view('emails.subscriptions.subscriptionCommon')->with($data)->render();
                $this->sendSendpulseEmail($session, $subject,$senderName, $toEmail, $html);

            }
        }
    }

    public function sendSendpulseEmail($session, $subject = null, $senderName = null, $toEmail = null, $htmlContent = null)
    {
        $sendpulseSetting = Setting::where('session_id', $session->id)->whereNotNull('sendpulse_id')
            ->whereNotNull('sendpulse_secret')->whereNotNull('sendpulse_sender_name')->where('sendpulse_status', 1)->first();
        if (isset($sendpulseSetting)) {
            try {
                $token = $this->authenticate($sendpulseSetting->sendpulse_id, $sendpulseSetting->sendpulse_secret);

                if (isset($token)) {
// Get first verified sender
                    $fromEmail = $this->getFirstVerifiedSender($token);
                    if (isset($fromEmail)) {
                        $response = $this->sendEmailRequest($token, $fromEmail, $senderName, $toEmail, $subject, $htmlContent);
                    }

                    return response()->json($response);
                }

            } catch (\Exception $e) {
                return response()->json(['error' => $e->getMessage()], 500);
            }
        }

    }

    private function getFirstVerifiedSender($token)
    {
        $client = new Client(['base_uri' => 'https://api.sendpulse.com/']);

        $response = $client->get('senders', [
            'headers' => [
                'Authorization' => 'Bearer ' . $token,
                'Content-Type' => 'application/json',
            ],
        ]);

        $senders = json_decode($response->getBody(), true);

        if (empty($senders)) {
            throw new \Exception("No verified senders found in SendPulse.");
        }

        return $senders[0]['email']; // Return the first verified sender's email
    }


}
