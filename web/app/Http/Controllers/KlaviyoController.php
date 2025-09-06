<?php

namespace App\Http\Controllers;

use App\Models\ErrorMessage;
use App\Models\Session;
use App\Models\Setting;
use App\Models\SubscriptionContract;
use App\Models\SubscriptionWebNotification;
use Carbon\Carbon;
use Illuminate\Http\Request;
use SendGrid;
use SendGrid\Mail\Mail;

class KlaviyoController extends Controller
{
    public $helper;

    function __construct()
    {
        $this->helper = new HelperController();
    }

    public function general_settings(Request $request)
    {

        $session = $this->helper->getShop($request);
        $setting = Setting::where('session_id', $session->id)->first();

        $data = [
            'setting' => $setting,
        ];
        return response()->json($data);
    }

    public function klaviyo_api_save(Request $request)
    {

        $session = $this->helper->getShop($request);
        $setting = Setting::where('session_id', $session->id)->first();
        if ($setting == null) {
            $setting = new Setting();
        }

        $res = $this->getAndSearchProfile($request->klaviyo_api_keys, null);

        if (isset($res->errors) && isset($res->errors[0]) && isset($res->errors[0]->detail)) {
            return response()->json([
                'status' => 'error',
                'message' => $res->errors[0]->detail
            ]);
        }
        $setting->session_id = $session->id;
        $setting->klaviyo_api_keys = isset($request->klaviyo_api_keys) && $request->klaviyo_api_keys != '' ? $request->klaviyo_api_keys : null;
        $setting->save();
        return response()->json([
            'status' => 'success',
            'message' => 'Successfully Saved!'
        ]);
    }

    public function klaviyo_api_status(Request $request)
    {

        $session = $this->helper->getShop($request);
        $setting = Setting::where('session_id', $session->id)->first();

        $setting->klaviyo_status = isset($request->klaviyo_status) && $request->klaviyo_status != '' ? intval($request->klaviyo_status) : 0;
        $setting->save();
        return response()->json([
            'status' => 'success',
            'message' => 'Successfully Saved!'
        ]);
    }

    public function omnisend_api_save(Request $request)
    {

        $session = $this->helper->getShop($request);
        $setting = Setting::where('session_id', $session->id)->first();

        if ($setting == null) {
            $setting = new Setting();
        }

        $res = $this->getOmniSendAuthentication($request->omnisend_api_keys, null);

        if (isset($res->error)) {
            return response()->json([
                'status' => 'error',
                'message' => "Error: Wrong api keys!"
            ]);
        }
        $setting->session_id = $session->id;
        $setting->omnisend_api_keys = isset($request->omnisend_api_keys) && $request->omnisend_api_keys != '' ? $request->omnisend_api_keys : null;
        $setting->save();
        return response()->json([
            'status' => 'success',
            'message' => 'Successfully Saved!'
        ]);
    }

    public function omnisend_api_status(Request $request)
    {

        $session = $this->helper->getShop($request);
        $setting = Setting::where('session_id', $session->id)->first();

        $setting->omnisend_status = isset($request->omnisend_status) && $request->omnisend_status != '' ? intval($request->omnisend_status) : 0;
        $setting->save();
        return response()->json([
            'status' => 'success',
            'message' => 'Successfully Saved!'
        ]);
    }

    public function sendgrid_api_save(Request $request)
    {

        $session = $this->helper->getShop($request);
        $setting = Setting::where('session_id', $session->id)->first();
        if ($setting == null) {
            $setting = new Setting();
        }

        $res = $this->getSendgridAuthentication($request->sendgrid_api_keys);

        if (isset($res->errors) && isset($res->errors[0]) && isset($res->errors[0]->message)) {
            return response()->json([
                'status' => 'error',
                'message' => $res->errors[0]->message
            ]);
        }

        $senderFrom = $this->sendgridAuthenticSender($request->sendgrid_api_keys);
        if (isset($senderFrom->errors) && isset($senderFrom->errors[0]) && isset($senderFrom->errors[0]->message)) {
            return response()->json([
                'status' => 'error',
                'message' => $senderFrom->errors[0]->message
            ]);
        }

        $allSenders = null;
        if (isset($senderFrom->results) && !empty($senderFrom->results)) {
            $allSenders = $senderFrom->results;
        }

        if ($allSenders == null) {
            return response()->json([
                'status' => 'error',
                'message' => 'No authentic sender exist so create authentic sender sendgrid account!'
            ]);
        }
        $setting->session_id = $session->id;
        $setting->sendgrid_api_keys = isset($request->sendgrid_api_keys) && $request->sendgrid_api_keys != '' ? $request->sendgrid_api_keys : null;
        $setting->sendgrid_from_mail = isset($allSenders[0]->from_email) && $allSenders[0]->from_email != '' ? $allSenders[0]->from_email : null;
        $setting->sendgrid_from_name = isset($allSenders[0]->from_name) && $allSenders[0]->from_name != '' ? $allSenders[0]->from_name : null;
        $setting->save();
        return response()->json([
            'status' => 'success',
            'message' => 'Successfully Saved!'
        ]);
    }

    public function sendgrid_api_status(Request $request)
    {

        $session = $this->helper->getShop($request);
        $setting = Setting::where('session_id', $session->id)->first();
        if ($setting == null) {
            $setting = new Setting();
        }
        $setting->sendgrid_status = isset($request->sendgrid_status) && $request->sendgrid_status != '' ? intval($request->sendgrid_status) : 0;
        $setting->save();
        return response()->json([
            'status' => 'success',
            'message' => 'Successfully Saved!'
        ]);
    }

    public function createEvent(Request $request)
    {

        $session = $this->helper->getShop($request);
        try {
            $setting = Setting::where('session_id', $session->id)->where('klaviyo_status', 1)->whereNotNull('klaviyo_api_keys')->first();

            if (isset($setting) && isset($setting->klaviyo_api_keys) && $setting->klaviyo_api_keys != "") {
                $data = [
                    "data" => [
                        "type" => "event",
                        "attributes" => [
                            "properties" => [
                                "shipment_status" => "Shipped",
                            ],
                            "metric" => [
                                "data" => [
                                    "type" => "metric",
                                    "attributes" => [
                                        "name" => "Subscription Activation Event"
                                    ]
                                ]
                            ],
                            "profile" => [
                                "data" => [
                                    "type" => "profile",
                                    "attributes" => [
                                        "email" => isset($order) && isset($order->email) ? $order->email : "test@gmail.com",
                                        "phone_number" => isset($order) && isset($order->phone) ? $order->phone : "+12345678901",
                                        "first_name" => "John",
                                        "last_name" => "Jack",
                                        "organization" => "Pharmatech",
                                    ],
                                ]
                            ],
                            "time" => null,
                            "value" => null,
                            "unique_id" => time()
                        ]
                    ]
                ];

                return $this->triggerKlaviyoEvent($data, $setting);
            }
        } catch (\Exception $e) {
            $msg = new ErrorMessage();
            $msg->message = 'createEvent issue2: ' . $e->getMessage();
            $msg->save();
        }
    }

    public function triggerKlaviyoEvent($data, $setting)
    {

        try {

            $curl = curl_init();

            curl_setopt_array($curl, array(
                CURLOPT_URL => 'https://a.klaviyo.com/api/events/',
                CURLOPT_RETURNTRANSFER => true,
                CURLOPT_ENCODING => '',
                CURLOPT_MAXREDIRS => 10,
                CURLOPT_TIMEOUT => 0,
                CURLOPT_FOLLOWLOCATION => true,
                CURLOPT_HTTP_VERSION => CURL_HTTP_VERSION_1_1,
                CURLOPT_CUSTOMREQUEST => 'POST',
                CURLOPT_POSTFIELDS => json_encode($data),
                CURLOPT_HTTPHEADER => array(
                    'revision: 2023-08-15',
                    'Content-Type: application/json',
                    'Accept: application/json',
                    "Authorization: Klaviyo-API-Key $setting->klaviyo_api_keys"
                ),
            ));

            $response = curl_exec($curl);

            curl_close($curl);
            $response = json_decode($response, false);

            return $response;
        } catch (\Exception $exception) {
            $error_log = new ErrorMessage();
            $error_log->message = 'klaviyo 333  $exception' . $exception->getMessage();
            $error_log->save();
        }
    }

    public function createOmniSendEvent(Request $request)
    {

        $session = $this->helper->getShop($request);
        try {
            $setting = Setting::where('session_id', $session->id)->where('omnisend_status', 1)
                ->whereNotNull('omnisend_api_keys')->first();

            if (isset($setting) && isset($setting->omnisend_api_keys) && $setting->omnisend_api_keys != "") {

                $data = [
                    "contact" => [
                        "email" => "tanveerhaseeb1999@gmail.com",
                        "firstName" => "Haseeb Tanveer",
                        "lastName" => "Basheer"
                    ],
                    "eventName" => "added product to cart 2",
                    "version" => "",
                    "origin" => "api",
                    //                    "properties" => []
                ];

                //            omnisend event
                //                $setting = Setting::where('session_id', $session->id)->where('omnisend_status',1)->whereNotNull('omnisend_api_keys')->first();
                //                if (isset($setting) && isset($setting->omnisend_api_keys) && $setting->omnisend_api_keys != "") {
                //                    $mail_title = "Card declined";
                //                    try {
                //                        $klaviyo_controller = new KlaviyoController();
                //                        $data = $klaviyo_controller->OmniSendData($session, 'gid://shopify/SubscriptionContract/30067916862'
                //                            , 6964105773118, $mail_title);
                //
                //                        if(!empty($data)){
                //                            $res = $klaviyo_controller->triggerOmniSendEvent($data, $setting);
                //                        }
                //                    } catch (\Exception $exception) {
                //
                //                    }
                //                }

                $res = $this->triggerOmniSendEvent($data, $setting);
                if (isset($res->error)) {
                    return response()->json([
                        'status' => 'error',
                        'message' => $res->error
                    ]);
                }
                return response()->json([
                    'status' => 'success',
                    'message' => 'Event triggered successfully!',
                    'response' => $res
                ]);
            }
        } catch (\Exception $e) {
            $msg = new ErrorMessage();
            $msg->message = 'createOmniSendEvent issue2: ' . $e->getMessage();
            $msg->save();
        }
    }

    public function triggerOmniSendEvent($data, $setting)
    {

        try {

            $curl = curl_init();

            curl_setopt_array($curl, array(
                CURLOPT_URL => 'https://api.omnisend.com/v5/events',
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
                    "X-API-KEY: $setting->omnisend_api_keys"
                ),
            ));

            $response = curl_exec($curl);

            curl_close($curl);

            $response = json_decode($response, false);
            dd($response, $setting->omnisend_api_keys, $data);
            return $response;
        } catch (\Exception $exception) {
            $error_log = new ErrorMessage();
            $error_log->message = 'omnisend 333  $exception' . $exception->getMessage();
            $error_log->save();
        }
    }

    public function getOmniSendAuthentication($privateKey = null, $search = null)
    {


        $curl = curl_init();

        curl_setopt_array($curl, array(
            CURLOPT_URL => 'https://api.omnisend.com/v5/products',
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_ENCODING => '',
            CURLOPT_MAXREDIRS => 10,
            CURLOPT_TIMEOUT => 0,
            CURLOPT_FOLLOWLOCATION => true,
            CURLOPT_HTTP_VERSION => CURL_HTTP_VERSION_1_1,
            CURLOPT_CUSTOMREQUEST => 'GET',
            CURLOPT_HTTPHEADER => array(
                "X-API-KEY: $privateKey"
            ),
        ));

        $response = curl_exec($curl);

        curl_close($curl);
        $response = json_decode($response, false);

        return $response;
    }

    public function getSendgridAuthentication($privateKey = null)
    {

        $curl = curl_init();

        curl_setopt_array($curl, array(
            CURLOPT_URL => 'https://api.sendgrid.com/v3/templates',
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_ENCODING => '',
            CURLOPT_MAXREDIRS => 10,
            CURLOPT_TIMEOUT => 0,
            CURLOPT_FOLLOWLOCATION => true,
            CURLOPT_HTTP_VERSION => CURL_HTTP_VERSION_1_1,
            CURLOPT_CUSTOMREQUEST => 'GET',
            CURLOPT_HTTPHEADER => array(
                "Authorization: Bearer $privateKey",
                'Content-Type: application/json'
            ),
        ));

        $response = curl_exec($curl);

        curl_close($curl);

        $response = json_decode($response, false);

        return $response;
    }

    public function sendgridAuthenticSender($privateKey = null)
    {

        $curl = curl_init();

        curl_setopt_array($curl, array(
            CURLOPT_URL => 'https://api.sendgrid.com/v3/verified_senders',
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_ENCODING => '',
            CURLOPT_MAXREDIRS => 10,
            CURLOPT_TIMEOUT => 0,
            CURLOPT_FOLLOWLOCATION => true,
            CURLOPT_HTTP_VERSION => CURL_HTTP_VERSION_1_1,
            CURLOPT_CUSTOMREQUEST => 'GET',
            CURLOPT_HTTPHEADER => array(
                "Authorization: Bearer $privateKey",
                'Content-Type: application/json'
            ),
        ));

        $response = curl_exec($curl);

        curl_close($curl);

        $response = json_decode($response, false);

        return $response;
    }

    public function getAndSearchProfile($privateKey = null, $search = null)
    {

        $filter = null;

        if (isset($search)) {
            $filter = 'equals(email,"' . $search . '")';
        }

        $curl = curl_init();

        curl_setopt_array($curl, array(
            CURLOPT_URL => "https://a.klaviyo.com/api/profiles/?filter=$filter",
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_ENCODING => '',
            CURLOPT_MAXREDIRS => 10,
            CURLOPT_TIMEOUT => 0,
            CURLOPT_FOLLOWLOCATION => true,
            CURLOPT_HTTP_VERSION => CURL_HTTP_VERSION_1_1,
            CURLOPT_CUSTOMREQUEST => 'GET',
            CURLOPT_HTTPHEADER => array(
                "Authorization: Klaviyo-API-Key $privateKey",
                'accept: application/json',
                'revision: 2024-07-15'
            ),
        ));

        $response = curl_exec($curl);

        curl_close($curl);

        $response = json_decode($response, false);

        return $response;
    }

    public function klaviyoData($session, $contractId = null, $orderId = null, $mail_title)
    {

        $data = [];
        try {
            $subscription_order_controller = new SubscriptionOrderController();

            $dbSubscription = null;

            if (isset($contractId)) {
                $subscription = $subscription_order_controller->subscriptionContractSync($contractId, $session);
                if (isset($subscription)) {
                    if (isset($subscription->id)) {
                        $dbSubscription = SubscriptionContract::where('session_id', $session->id)
                            ->where('shopify_contract_id', $subscription->id)->first();
                    }
                }

                if (isset($subscription)) {
                    $shop_name = isset($session) && isset($session->shop_name) ? $session->shop_name : null;
                    $first_name = isset($subscription) ? optional($subscription->customer)->firstName : null;
                    $last_name = isset($subscription) ? optional($subscription->customer)->lastName : null;
                    $shipping_address = isset($subscription) && isset($subscription->deliveryMethod) ? optional($subscription->deliveryMethod)->address : null;

                    $subscription_link = null;
                    if (isset($dbSubscription)) {
                        if (
                            $mail_title == 'Cancellation alert' || $mail_title == 'Subscription rescheduled'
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

                    $data = [
                        "data" => [
                            "type" => "event",
                            "attributes" => [
                                "properties" => [
                                    "Subscription Link" => "$subscription_link",
                                    "Shipping Country" => optional($shipping_address)->country,
                                    "Shop Name" => $shop_name,
                                    "Shipping Province" => optional($shipping_address)->province,
                                    "Shipping Company" => optional($shipping_address)->company,
                                    "Shipping Address1" => optional($shipping_address)->address1,
                                    "Shipping Address2" => optional($shipping_address)->address2,
                                    "Shipping City" => optional($shipping_address)->city,
                                    "Shipping Zip" => optional($shipping_address)->zip,
                                    "Next Billing Date" => isset($subscription) && isset($subscription->nextBillingDate)
                                        ? Carbon::createFromTimeString($subscription->nextBillingDate)
                                        ->format('Y-m-d') : null,
                                ],
                                "metric" => [
                                    "data" => [
                                        "type" => "metric",
                                        "attributes" => [
                                            "name" => "$mail_title event"
                                        ]
                                    ]
                                ],
                                "profile" => [
                                    "data" => [
                                        "type" => "profile",
                                        "attributes" => [
                                            "email" => isset($subscription) ? optional($subscription->customer)->email : null,
                                            "phone_number" => isset($subscription) && isset($subscription->customer) ? optional($subscription->customer)->phone : null,
                                            "first_name" => "$first_name",
                                            "last_name" => "$last_name",
                                            "organization" => optional($shipping_address)->company,
                                        ],
                                    ]
                                ],
                                "time" => null,
                                "value" => null,
                                "unique_id" => time()
                            ]
                        ]
                    ];
                }
            }
        } catch (\Exception $exception) {
            $error_log = new ErrorMessage();
            $error_log->message = 'klaviyo 222 paused data $exception' . $exception->getMessage();
            $error_log->save();
        }

        return $data;
    }

    public function OmniSendData($session, $contractId = null, $orderId = null, $mail_title)
    {

        $data = [];
        try {
            $subscription_order_controller = new SubscriptionOrderController();

            $dbSubscription = null;

            if (isset($contractId)) {
                $subscription = $subscription_order_controller->subscriptionContractSync($contractId, $session);
                if (isset($subscription)) {
                    if (isset($subscription->id)) {
                        $dbSubscription = SubscriptionContract::where('session_id', $session->id)
                            ->where('shopify_contract_id', $subscription->id)->first();
                    }
                }

                if (isset($subscription)) {
                    $shop_name = isset($session) && isset($session->shop_name) ? $session->shop_name : null;
                    $first_name = isset($subscription) ? optional($subscription->customer)->firstName : null;
                    $last_name = isset($subscription) ? optional($subscription->customer)->lastName : null;
                    $shipping_address = isset($subscription) && isset($subscription->deliveryMethod) ? optional($subscription->deliveryMethod)->address : null;

                    $subscription_link = null;
                    if (isset($dbSubscription)) {
                        if (
                            $mail_title == 'Cancellation alert' || $mail_title == 'Subscription rescheduled'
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

                    $data = [
                        "contact" => [
                            "email" => isset($subscription) ? optional($subscription->customer)->email : null,
                            "firstName" => "$first_name",
                            "lastName" => "$last_name"
                        ],
                        "eventName" => "$mail_title event",
                        "version" => "",
                        "origin" => "api",
                        "properties" => [
                            "Subscription Link" => "$subscription_link",
                            "Shipping Country" => optional($shipping_address)->country,
                            "Shop Name" => $shop_name,
                            "Shipping Province" => optional($shipping_address)->province,
                            "Shipping Company" => optional($shipping_address)->company,
                            "Shipping Address1" => optional($shipping_address)->address1,
                            "Shipping Address2" => optional($shipping_address)->address2,
                            "Shipping City" => optional($shipping_address)->city,
                            "Shipping Zip" => optional($shipping_address)->zip,
                            "Next Billing Date" => isset($subscription) && isset($subscription->nextBillingDate)
                                ? Carbon::createFromTimeString($subscription->nextBillingDate)
                                ->format('Y-m-d') : null,
                            "phone_number" => isset($subscription) && isset($subscription->customer) ? optional($subscription->customer)->phone : null,
                            "organization" => optional($shipping_address)->company
                        ]
                    ];
                }
            }
        } catch (\Exception $exception) {
            $error_log = new ErrorMessage();
            $error_log->message = 'omnisend data $exception' . $exception->getMessage();
            $error_log->save();
        }

        return $data;
    }

    public function test_gorgias(Request $request)
    {
        $data = $request->all();

        $gorgiasSubdomain = $request->gorgias_subdomain;
        $gorgiasEmail = $request->gorgias_email;
        $gorgiasApiKey = $request->gorgias_api_key;

        $postData = [
            'customer_email' => $data['customer']['email'],
            'subject' => "Subscription Update: {$data['subscription_id']}",
            'body_text' => "Updated Status: {$data['status']}",
        ];

        $ch = curl_init();
        curl_setopt($ch, CURLOPT_URL, "https://$gorgiasSubdomain.gorgias.com/api/tickets");
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        curl_setopt($ch, CURLOPT_POST, true);
        curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($postData));
        curl_setopt($ch, CURLOPT_HTTPHEADER, [
            'Content-Type: application/json',
        ]);
        curl_setopt($ch, CURLOPT_USERPWD, "$gorgiasEmail:$gorgiasApiKey");

        $response = curl_exec($ch);
        curl_close($ch);

        return response()->json(['status' => 'success', 'response' => json_decode($response, false)]);
    }

    public function test_sendgrid(Request $request)
    {

        $session = Session::first();


        $orderId = 6945055080510;
        $contractId = 'gid://shopify/SubscriptionContract/52792459326';
        $mail_title = 'Subscription cancellation';
        $subscriptionWebNotification = SubscriptionWebNotification::where('session_id', $session->id)
            ->where('title', $mail_title)->first();
        $subscription_contract = SubscriptionContract::where('session_id', $session->id)
            ->where('shopify_contract_id', $contractId)->first();
        $toEmail = optional($subscription_contract->customer_data)->email;
        $klaviyoCopntroller = new KlaviyoController();
        return $klaviyoCopntroller->sendGridCommonMailSent($session, $toEmail, $orderId, $contractId, $subscriptionWebNotification, $mail_title);

        $email = new Mail();
        $email->setFrom("haseeb@tetralogicx.com", "Haseeb Butt");
        $email->setSubject("SendGrid API Test");
        $email->addTo("amargul681@gmail.com", "Haseeb Butt");
        $email->addContent("text/html", "<strong>Hello, this is a test email from SendGrid!</strong>");
        $sendgrid = new SendGrid(env('SENDGRID_API_KEY'));

        try {
            $response = $sendgrid->send($email);
            dd($response);
        } catch (\Exception $e) {
            return "Error: " . $e->getMessage();
        }


        $data = $request->all();

        $gorgiasSubdomain = $request->gorgias_subdomain;
        $gorgiasEmail = $request->gorgias_email;
        $gorgiasApiKey = $request->gorgias_api_key;

        $postData = [
            'customer_email' => $data['customer']['email'],
            'subject' => "Subscription Update: {$data['subscription_id']}",
            'body_text' => "Updated Status: {$data['status']}",
        ];

        $ch = curl_init();
        curl_setopt($ch, CURLOPT_URL, "https://$gorgiasSubdomain.gorgias.com/api/tickets");
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        curl_setopt($ch, CURLOPT_POST, true);
        curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($postData));
        curl_setopt($ch, CURLOPT_HTTPHEADER, [
            'Content-Type: application/json',
        ]);
        curl_setopt($ch, CURLOPT_USERPWD, "$gorgiasEmail:$gorgiasApiKey");

        $response = curl_exec($ch);
        curl_close($ch);

        return response()->json(['status' => 'success', 'response' => json_decode($response, false)]);
    }

    public function test_zapier(Request $request)
    {
        $mes = new ErrorMessage();
        $mes->message = json_encode($request->all());
        $mes->save();
        return response()->json([
            'status' => 'success'
        ]);
    }

    public function sendGridCommonMailSent($session = null, $toEmail = null, $orderId = null, $contractId = null, $subscriptionWebNotification, $mail_title)
    {
        $setting = Setting::where('session_id', $session->id)->first();
        if (
            isset($setting) && isset($setting->sendgrid_api_keys)
            && isset($setting->sendgrid_status) && $setting->sendgrid_status == 1
            && isset($setting->sendgrid_from_mail) && isset($setting->sendgrid_from_name)
        ) {
            $orderGraphqlData = null;

            $subscription_order_controller = new SubscriptionOrderController();
            $helper_controller = new HelperController();
            if (isset($orderId)) {
                $orderGraphqlData = $helper_controller->getOrderDetailGraphql($session->shop, $orderId);
            }

            $subscription = null;
            $dbSubscription = null;

            if (
                isset($contractId) &&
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
                    if (
                        $mail_title == 'Cancellation alert' || $mail_title == 'Subscription rescheduled'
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

                $email = new Mail();
                $email->setFrom($setting->sendgrid_from_mail, $setting->sendgrid_from_name);
                $email->setSubject($subject);
                $email->addTo($toEmail);
                $email->addContent("text/html", $html);

                $sendgrid = new SendGrid($setting->sendgrid_api_keys);
                try {
                    $response = $sendgrid->send($email);
                    return $response;
                } catch (\Exception $e) {
                    return $e->getMessage();
                }
            }
        }
    }
}
