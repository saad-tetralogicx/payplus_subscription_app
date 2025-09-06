<?php

namespace App\Http\Controllers;

use App\Models\Setting;
use App\Models\SubscriptionContract;
use Carbon\Carbon;
use Illuminate\Http\Request;

class BrevoController extends Controller
{
    public $helper;

    function __construct()
    {
        $this->helper = new HelperController();
    }

    public function brevo_api_save(Request $request)
    {

        $session = $this->helper->getShop($request);
        $setting = Setting::where('session_id', $session->id)->first();
        if ($setting == null) {
            $setting = new Setting();
        }

        $setting->session_id = $session->id;
        $setting->brevo_api_key = isset($request->brevo_api_key) && $request->brevo_api_key != '' ? $request->brevo_api_key : null;
        $setting->brevo_sender_name = isset($request->brevo_sender_name) && $request->brevo_sender_name != '' ? $request->brevo_sender_name : null;
        $setting->save();
        return response()->json([
            'status' => 'success',
            'message' => 'Successfully Saved!'
        ]);
    }

    public function brevo_api_status(Request $request)
    {

        $session = $this->helper->getShop($request);
        $setting = Setting::where('session_id', $session->id)->first();
        if ($setting == null) {
            $setting = new Setting();
        }
        $setting->brevo_status = isset($request->brevo_status) && $request->brevo_status != '' ? intval($request->brevo_status) : 0;
        $setting->save();
        return response()->json([
            'status' => 'success',
            'message' => 'Successfully Saved!'
        ]);
    }

    public function test_sendBrevoEmail(Request $request)
    {
        $session = $this->helper->getShop($request);
        $html = '<!DOCTYPE html> <html> <body> <h1>This is sample HTML</h1> </body> </html>';
        $this->sendBrevoEmail($session, 'Subscription activation', 'taha', 'haseebtanveerbutt1999@gmail.com', $html);
    }

    public function brevoCommonMailSent($session = null, $toEmail = null,$senderName = null, $orderId = null, $contractId = null, $subscriptionWebNotification, $mail_title)
    {
        $setting = Setting::where('session_id', $session->id)->first();
        if (isset($setting) && isset($setting->brevo_api_key) && isset($setting->brevo_sender_name)
            && isset($setting->brevo_status) && $setting->brevo_status == 1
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
                $this->sendBrevoEmail($session, $subject,$senderName, $toEmail, $html);

            }
        }
    }


    public function sendBrevoEmail($session, $subject = null, $senderName = null, $toEmail = null, $htmlContent = null)
    {
        $brevoSetting = Setting::where('session_id', $session->id)->whereNotNull('brevo_api_key')->whereNotNull('brevo_sender_name')
            ->where('brevo_status', 1)->first();
        if (isset($brevoSetting)) {
            try {

// Get first verified sender
                $fromEmail = $this->getFirstVerifiedSender($session);

                if (isset($fromEmail)) {
                    $response = $this->sendEmailRequest($session, $fromEmail, $senderName, $toEmail, $subject, $htmlContent);
                }

                return response()->json($response);

            } catch (\Exception $e) {
                return response()->json(['error' => $e->getMessage()], 500);
            }
        }

    }

    public function getFirstVerifiedSender($session)
    {

        $brevoSetting = Setting::where('session_id', $session->id)->whereNotNull('brevo_api_key')->whereNotNull('brevo_sender_name')
            ->where('brevo_status', 1)->first();
        if (isset($brevoSetting)) {
            $curl = curl_init();

            curl_setopt_array($curl, array(
                CURLOPT_URL => 'https://api.brevo.com/v3/senders',
                CURLOPT_RETURNTRANSFER => true,
                CURLOPT_ENCODING => '',
                CURLOPT_MAXREDIRS => 10,
                CURLOPT_TIMEOUT => 0,
                CURLOPT_FOLLOWLOCATION => true,
                CURLOPT_HTTP_VERSION => CURL_HTTP_VERSION_1_1,
                CURLOPT_CUSTOMREQUEST => 'GET',
                CURLOPT_HTTPHEADER => array(
                    'Accept: application/json',
                    "api-key: " . $brevoSetting->brevo_api_key
                ),
            ));

            $response = curl_exec($curl);

            curl_close($curl);
            $response = json_decode($response, true);
            if (isset($response['senders']) && !empty($response['senders'])) {
                $activeSender = array_values(array_filter($response['senders'], fn($s) => $s['active']))[0] ?? null;
                return isset($activeSender) && isset($activeSender['email']) ? $activeSender['email'] : null;
            }
            return null;
        }
        return null;


    }

    public function sendEmailRequest($session, $fromEmail, $senderName, $to, $subject, $htmlContent)
    {
        $brevoSetting = Setting::where('session_id', $session->id)->whereNotNull('brevo_api_key')->whereNotNull('brevo_sender_name')
            ->where('brevo_status', 1)->first();
        if (isset($brevoSetting)) {
            $data = [
                "sender" => [
                    "name" => "$senderName",
                    "email" => "$fromEmail"
                ],
                "to" => [
                    [
                        "email" => "$to",
                    ]
                ],
                "htmlContent" => "$htmlContent",
                "subject" => "$subject"
            ];

            $curl = curl_init();

            curl_setopt_array($curl, array(
                CURLOPT_URL => 'https://api.brevo.com/v3/smtp/email',
                CURLOPT_RETURNTRANSFER => true,
                CURLOPT_ENCODING => '',
                CURLOPT_MAXREDIRS => 10,
                CURLOPT_TIMEOUT => 0,
                CURLOPT_FOLLOWLOCATION => true,
                CURLOPT_HTTP_VERSION => CURL_HTTP_VERSION_1_1,
                CURLOPT_CUSTOMREQUEST => 'POST',
                CURLOPT_POSTFIELDS => json_encode($data),
                CURLOPT_HTTPHEADER => array(
                    'Content-Type: application/json',
                    'Accept: application/json',
                    "api-key: " . $brevoSetting->brevo_api_key
                ),
            ));

            $response = curl_exec($curl);

            curl_close($curl);
            $response = json_decode($response);
            return $response;
        }
        return null;

    }


}
