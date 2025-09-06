<?php

namespace App\Http\Controllers;

use App\Models\Setting;
use Illuminate\Http\Request;

class GorgiasController extends Controller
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

    public function get_gorgias_users_list(Request $request)
    {

        $res = $this->getGorgiasAuthentication($request->gorgias_email, $request->gorgias_domain, $request->gorgias_api_keys);

        if (isset($res) && isset($res->data)) {
            return response()->json([
                'status' => 'success',
                'users' => $res->data
            ]);
        }

        return response()->json([
            'status' => 'error',
            'message' => "Something went wrong in gorgias.",
            'response' => $res
        ]);

    }

    public function gorgias_api_save(Request $request)
    {

        $session = $this->helper->getShop($request);
        $setting = Setting::where('session_id', $session->id)->first();
        if ($setting == null) {
            $setting = new Setting();
        }

        $setting->session_id = $session->id;
        $setting->gorgias_api_keys = isset($request->gorgias_api_keys) && $request->gorgias_api_keys != '' ? $request->gorgias_api_keys : null;
        $setting->gorgias_domain = isset($request->gorgias_domain) && $request->gorgias_domain != '' ? $request->gorgias_domain : null;
        $setting->gorgias_email = isset($request->gorgias_email) && $request->gorgias_email != '' ? $request->gorgias_email : null;
        $setting->gorgias_ticket_sender_id = isset($request->gorgias_ticket_sender_id) && $request->gorgias_ticket_sender_id != '' ? $request->gorgias_ticket_sender_id : null;
        $setting->gorgias_from_email = isset($request->gorgias_from_email) && $request->gorgias_from_email != '' ? $request->gorgias_from_email : null;
        $setting->gorgias_from_sender_name = isset($request->gorgias_from_sender_name) && $request->gorgias_from_sender_name != '' ? $request->gorgias_from_sender_name : null;
        $setting->save();
        return response()->json([
            'status' => 'success',
            'message' => 'Successfully Saved!'
        ]);
    }

    public function gorgias_api_status(Request $request)
    {

        $session = $this->helper->getShop($request);
        $setting = Setting::where('session_id', $session->id)->first();
        if ($setting == null) {
            $setting = new Setting();
        }
        $setting->gorgias_status = isset($request->gorgias_status) && $request->gorgias_status != '' ? intval($request->gorgias_status) : 0;
        $setting->save();
        return response()->json([
            'status' => 'success',
            'message' => 'Successfully Saved!'
        ]);
    }

    public function test_createGorgiasTicket(Request $request)
    {
        $session = $this->helper->getShop($request);
        $res = $this->createGorgiasTicket($session, 'Subscription Cancel');
        return response()->json($res);
    }

    public function createGorgiasTicket($session, $text, $event, $gorgiasCustomerDetail)
    {
        $gorgiasSetting = Setting::where('session_id', $session->id)
            ->whereNotNull('gorgias_api_keys')
            ->whereNotNull('gorgias_domain')
            ->whereNotNull('gorgias_email')
            ->whereNotNull('gorgias_ticket_sender_id')
            ->whereNotNull('gorgias_from_sender_name')
            ->whereNotNull('gorgias_from_email')
            ->where('gorgias_status', 1)->first();

        if (isset($gorgiasSetting)) {
            $receiver = $gorgiasCustomerDetail->id;
            $receiver_name = optional($gorgiasCustomerDetail)->name;
            $receiver_email = optional($gorgiasCustomerDetail)->email;

            $sender = $gorgiasSetting->gorgias_ticket_sender_id;
            $sender_name = $gorgiasSetting->gorgias_from_sender_name;
            $sender_email = $gorgiasSetting->gorgias_from_email;

            $auth_token = base64_encode("$gorgiasSetting->gorgias_email:$gorgiasSetting->gorgias_api_keys");

            $messageId = $this->generateLongText();

            $data = [
                "messages" => [
                    [
                        "channel" => "email",
                        "from_agent" => true,
                        "via" => "helpdesk",
//                        "body_text" => $text,
                        "body_html" => $text,
                        "created_datetime" => null,
                        "external_id" => null,
                        "failed_datetime" => null,
                        "message_id" => "<$messageId@web>",
                        "receiver" => [
                            "id" => $receiver
                        ],
                        "sender" => [
                            "id" => $sender
                        ],
                        "sent_datetime" => null,
                        "source" => [
                            "type" => "email",
                            "from" => [
                                "id" => $sender,
                                "name" => $sender_name,
                                "address" => $sender_email
                            ],
                            "to" => [
                                [
                                    "id" => $receiver,
                                    "name" => $receiver_name,
                                    "address" => $receiver_email
                                ]
                            ]
                        ],
                        "stripped_html" => null,
                        "stripped_text" => null,
                        "subject" => "$event"
                    ]
                ],
                "assignee_team" => null,
                "assignee_user" => null,
                "channel" => "email",
                "closed_datetime" => null,
                "created_datetime" => null,
                "customer" => null,
                "external_id" => null,
                "from_agent" => true,
                "language" => "fr",
                "last_message_datetime" => null,
                "last_received_message_datetime" => null,
                "meta" => null,
                "opened_datetime" => null,
                "snooze_datetime" => null,
                "spam" => false,
                "status" => "open",
                "subject" => $event,
                "trashed_datetime" => null,
                "updated_datetime" => null,
                "via" => "email"
            ];

            $curl = curl_init();

            curl_setopt_array($curl, array(
                CURLOPT_URL => $gorgiasSetting->gorgias_domain."tickets",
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
                    "Authorization: Basic $auth_token"
                ),
            ));

            $response = curl_exec($curl);

            curl_close($curl);
            $response = json_decode($response);
            return $response;
        }
    }

    public function test_createGorgiasCustomer(Request $request)
    {
        $session = $this->helper->getShop($request);
        $res = $this->createGorgiasCustomer($session, null, null, null);
        $receiverId = null;
        if (isset($res) && isset($res->id)) {
            $receiverId = $res->id;
        }

        return response()->json([
            'receiverId' => $receiverId,
            'response' => $res,
        ]);
    }

    public function searchGorgiasCustomerByEmail($session, $email = null){

        $setting = Setting::where('session_id', $session->id)
                ->whereNotNull('gorgias_api_keys')
                ->whereNotNull('gorgias_domain')
                ->whereNotNull('gorgias_email')
                ->whereNotNull('gorgias_ticket_sender_id')
                ->whereNotNull('gorgias_from_sender_name')
                ->whereNotNull('gorgias_from_email')
            ->where('gorgias_status', 1)->first();
        $response = null;
        if (isset($setting) && isset($email) && $email != '') {
            $auth_token = base64_encode("$setting->gorgias_email:$setting->gorgias_api_keys");
            $curl = curl_init();

            curl_setopt_array($curl, array(
                CURLOPT_URL => $setting->gorgias_domain."customers?email=".$email,
                CURLOPT_RETURNTRANSFER => true,
                CURLOPT_ENCODING => '',
                CURLOPT_MAXREDIRS => 10,
                CURLOPT_TIMEOUT => 0,
                CURLOPT_FOLLOWLOCATION => true,
                CURLOPT_HTTP_VERSION => CURL_HTTP_VERSION_1_1,
                CURLOPT_CUSTOMREQUEST => 'GET',
                CURLOPT_HTTPHEADER => array(
                    "Authorization: Basic $auth_token"
                ),
            ));

            $response = curl_exec($curl);

            curl_close($curl);
            $response = json_decode($response);
            return $response;
        }
        return $response;
    }

    public function createGorgiasCustomer($session, $customerEmail = null, $shopifyCustomerId = null, $customerName = null)
    {
        $setting = Setting::where('session_id', $session->id)
            ->whereNotNull('gorgias_api_keys')
            ->whereNotNull('gorgias_domain')
            ->whereNotNull('gorgias_email')
            ->whereNotNull('gorgias_ticket_sender_id')
            ->whereNotNull('gorgias_from_sender_name')
            ->whereNotNull('gorgias_from_email')
            ->where('gorgias_status', 1)->first();

        $response = null;
//        $customerEmail = 'teasdssts@gmail.com';
//        $shopifyCustomerId = '1231231s123';
//        $customerName = "test customer";

        if (isset($setting) && isset($customerName) && isset($customerEmail) && isset($shopifyCustomerId)) {
            $customerResponse = $this->searchGorgiasCustomerByEmail($session, $customerEmail);

            if (isset($customerResponse) && isset($customerResponse->data) && isset($customerResponse->data[0])) {
                return $customerResponse->data[0];
            }

            $auth_token = base64_encode("$setting->gorgias_email:$setting->gorgias_api_keys");
            $data = [
                "channels" => [
                    [
                        "address" => $customerEmail,
                        "preferred" => true,
                        "type" => "email"
                    ]
                ],
                "data" => null,
                "email" => $customerEmail,
                "external_id" => $shopifyCustomerId,
                "language" => null,
                "name" => $customerName,
                "timezone" => "UTC"
            ];

            $curl = curl_init();

            curl_setopt_array($curl, array(
                CURLOPT_URL => $setting->gorgias_domain . "customers",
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
                    "Authorization: Basic " . $auth_token
                ),
            ));

            $response = curl_exec($curl);

            curl_close($curl);;
            $response = json_decode($response);

        }
        return $response;


    }

    public function getGorgiasAuthentication($gorgias_email = null, $domain = null, $gorgias_api_keys = null)
    {
//        $setting = Setting::where('session_id',$session->id)->whereNotNull('gorgias_api_keys')
//            ->whereNotNull('gorgias_domain')->where('gorgias_status',1)->first();
//
//        $response = null;
//        if(isset($setting)){

// Encode the username and password in Base64
        $auth_token = base64_encode("$gorgias_email:$gorgias_api_keys");


        $curl = curl_init();

        curl_setopt_array($curl, array(
            CURLOPT_URL => $domain . "users",
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_ENCODING => '',
            CURLOPT_MAXREDIRS => 10,
            CURLOPT_TIMEOUT => 0,
            CURLOPT_FOLLOWLOCATION => true,
            CURLOPT_HTTP_VERSION => CURL_HTTP_VERSION_1_1,
            CURLOPT_CUSTOMREQUEST => 'GET',
            CURLOPT_HTTPHEADER => array(
                "Authorization: Basic " . $auth_token
            ),
        ));

        $response = curl_exec($curl);

        curl_close($curl);
        $response = json_decode($response);
//        }

        return $response;
    }

    public function generateLongText($length = 50)
    {
        $characters = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
        $randomString = '';

        for ($i = 0; $i < $length; $i++) {
            $randomString .= $characters[rand(0, strlen($characters) - 1)];
        }

        // Adding random dots at similar positions
        $parts = [
            substr($randomString, 0, 28),
            substr($randomString, 28, 6),
            substr($randomString, 34)
        ];

        return implode('.', $parts);
    }


}
