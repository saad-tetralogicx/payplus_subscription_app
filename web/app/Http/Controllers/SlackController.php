<?php

namespace App\Http\Controllers;

use App\Models\AdminSetting;
use App\Models\GeneralSlackNotification;
use App\Models\Session;
use App\Models\Setting;
use App\Models\SlackNotification;
use Illuminate\Http\Request;

class SlackController extends Controller
{
    public $helper;

    function __construct()
    {
        $this->helper = new HelperController();
    }

    public function get_slack_notifications(Request $request){
        $session = $this->helper->getShop($request);
        $this->createGeneralSlackNotifications($session->id);
        $slack_notifications = SlackNotification::where('session_id', $session->id)->orderBy('priority', 'asc')->get();

        $data = [
            'slack_notifications' => $slack_notifications,
        ];

        return response()->json($data);
    }

    public function createGeneralSlackNotifications($sessionId){
        $slack_not = SlackNotification::where('session_id',$sessionId)->first();
        if ($slack_not == null) {
            $general_slack_notis = GeneralSlackNotification::get();
            if (!empty($general_slack_notis)) {
                foreach ($general_slack_notis as $general_slack_noti) {
                    $slack_not = new SlackNotification();
                    $slack_not->session_id = $sessionId;
                    $slack_not->title = $general_slack_noti->title;
                    $slack_not->description = $general_slack_noti->description;
                    $slack_not->data = $general_slack_noti->data;
                    $slack_not->priority = $general_slack_noti->priority;
                    $slack_not->save();
                }
            }
        }
    }

    public function slack_notification_detail(Request $request, $id)
    {
        $session = $this->helper->getShop($request);

        $web_notification = SlackNotification::where('session_id', $session->id)->where('id', $id)->first();

        $data = [
            'slack_notification_data' => $web_notification,
        ];
        return response()->json($data);

    }

    public function slack_notification_save(Request $request, $id)
    {
        $session = $this->helper->getShop($request);

        $web_notification = SlackNotification::where('session_id', $session->id)->where('id', $id)->first();
        if (isset($web_notification)) {
            $web_notification->session_id = $session->id;
            $web_notification->data = isset($request->data) && $request->data != "" ? json_encode($request->data) : null;
            $web_notification->active_status = isset($request->active_status) ? $request->active_status : 0;

            $web_notification->save();
            $data = [
                'status' => 'success',
                'message' => 'Successfully saved!'
            ];
        } else {
            $data = [
                'status' => 'error',
                'message' => 'This Slack Notification not found!'
            ];
        }

        return response()->json($data);

    }

    public function slack_notification_status_save(Request $request, $id)
    {
        $session = $this->helper->getShop($request);

        $web_notification = SlackNotification::where('session_id', $session->id)->where('id', $id)->first();
        if (isset($web_notification)) {
            $web_notification->session_id = $session->id;
            $web_notification->active_status = isset($request->active_status) ? $request->active_status : 0;
            $web_notification->save();
            $data = [
                'status' => 'success',
                'message' => 'Successfully saved!'
            ];
        } else {
            $data = [
                'status' => 'error',
                'message' => 'Slack not connected!'
            ];
        }

        return response()->json($data);

    }

    public function connect_slack(Request $request)
    {
        $session = $this->helper->getShop($request);
        $setting = AdminSetting::first();
        if (isset($setting)) {
            $url = "https://slack.com/oauth/v2/authorize?state=$session->shop&client_id=$setting->slack_client_id&scope=channels:history,channels:join,channels:manage,channels:write.invites,channels:write.topic,chat:write,chat:write.public,users:read,channels:read,groups:read,mpim:read,im:read,incoming-webhook";
            return response()->json([
                'status' => 'success',
                'url' => $url
            ]);
        } else {
            return response()->json([
                'status' => 'error',
                'message' => 'Slack APP keys not found!'
            ]);
        }

    }

    public function slack_redirect(Request $request)
    {

//        $error = new \App\Models\ErrorMessage();
//        $error->message = "Error message:" . json_encode($request->all());
//        $error->save();

        $code = $request->code;
        $shop_name = $request->state;

        $session = Session::where('shop', $shop_name)->first();
        if ($session == null) {
            return response()->json([
                'status' => 'error',
                'message' => "Slack code not found!",
                'response' => null
            ]);
        }
        $domain_name = explode('.myshopify.com', $session->shop);

        if (isset($code)) {

            $codeToAccessToken = $this->codeToAccessToken($code);
            if ($codeToAccessToken->ok == true) {

//                $accessTokenToRegenerateToken = $this->accessTokenToRegenerateToken($codeToAccessToken);
                $slack_setting = Setting::where('session_id', $session->id)->first();
                if ($slack_setting == null) {
                    $slack_setting = new Setting();
                }
                $slack_setting->session_id = $session->id;
                $slack_setting->code = $code;
                $slack_setting->slack_access_token = $codeToAccessToken->access_token;
                $slack_setting->slack_refresh_token = $codeToAccessToken->refresh_token;
                $slack_setting->slack_webhook_url = optional($codeToAccessToken->incoming_webhook)->url;
                $slack_setting->channel_name = optional($codeToAccessToken->incoming_webhook)->channel;
                $slack_setting->channel_id = optional($codeToAccessToken->incoming_webhook)->channel_id;
                $slack_setting->save();

                return redirect("https://admin.shopify.com/store/$domain_name[0]/apps/".env("SHOPIFY_APP_HANDLE")."/subscription/integrations");
//                return response()->json([
//                    'status' => 'success',
//                    'message' => "Slack successfully connected!",
//                ]);
            } else {
                return redirect("https://admin.shopify.com/store/$domain_name[0]/apps/".env("SHOPIFY_APP_HANDLE")."/subscription/integrations");
                return response()->json([
                    'status' => 'error',
                    'message' => "Slack not connected!",
                    'response' => $codeToAccessToken
                ]);
            }
        } else {

            return redirect("https://admin.shopify.com/store/$domain_name[0]/apps/".env("SHOPIFY_APP_HANDLE")."/subscription/integrations");

        }

    }

    public function codeToAccessToken($code)
    {

        $setting = AdminSetting::first();

        if (isset($setting)) {
            $curl = curl_init();

            curl_setopt_array($curl, array(
                CURLOPT_URL => 'https://slack.com/api/oauth.v2.access',
                CURLOPT_RETURNTRANSFER => true,
                CURLOPT_ENCODING => '',
                CURLOPT_MAXREDIRS => 10,
                CURLOPT_TIMEOUT => 0,
                CURLOPT_FOLLOWLOCATION => true,
                CURLOPT_HTTP_VERSION => CURL_HTTP_VERSION_1_1,
                CURLOPT_CUSTOMREQUEST => 'POST',
                CURLOPT_POSTFIELDS => array('code' => "$code", 'client_id' => $setting->slack_client_id, 'client_secret' => "$setting->slack_secret_id"),
            ));

            $response = curl_exec($curl);

            curl_close($curl);

            $response = json_decode($response, false);

            return $response;
        }
    }

    public function sendMessageToSlack($session = null,$text = null)
    {
        $slack_setting = Setting::where('session_id', $session->id)
            ->where('slack_status', 1)
            ->whereNotNull('slack_webhook_url')->first();

        if (isset($slack_setting) && isset($text)) {

            $curl = curl_init();

            $message = [
                "text" => isset($text) && $text != "" ? $text : null
            ];

            curl_setopt_array($curl, array(
                CURLOPT_URL => $slack_setting->slack_webhook_url,
                CURLOPT_RETURNTRANSFER => true,
                CURLOPT_ENCODING => '',
                CURLOPT_MAXREDIRS => 10,
                CURLOPT_TIMEOUT => 0,
                CURLOPT_FOLLOWLOCATION => true,
                CURLOPT_HTTP_VERSION => CURL_HTTP_VERSION_1_1,
                CURLOPT_CUSTOMREQUEST => 'POST',
                CURLOPT_POSTFIELDS => json_encode($message),
                CURLOPT_HTTPHEADER => array(
                    'Content-type: application/json'
                ),
            ));

            $response = curl_exec($curl);

            curl_close($curl);

            $response = json_decode($response, false);

            return $response;

        }

    }

    public function discountSlackApp(Request $request)
    {

        $session = $this->helper->getShop($request);

        $setting = AdminSetting::first();

        $slack_setting = Setting::where('session_id', $session->id)->whereNotNull('slack_webhook_url')->first();
        if (isset($slack_setting)) {

            $codeToAccessToken = $this->accessTokenToRegenerateToken($slack_setting);
            $slack_setting = Setting::where('session_id', $session->id)->first();

            if (isset($slack_setting) && isset($codeToAccessToken) && isset($codeToAccessToken->ok) && $codeToAccessToken->ok == true) {

                $slack_setting->session_id = $session->id;
                $slack_setting->slack_access_token = $codeToAccessToken->access_token;
                $slack_setting->slack_refresh_token = $codeToAccessToken->refresh_token;
                $slack_setting->save();
                $curl = curl_init();

                curl_setopt_array($curl, array(
                    CURLOPT_URL => "https://slack.com/api/apps.uninstall?client_id=$setting->slack_client_id&client_secret=$setting->slack_secret_id",
                    CURLOPT_RETURNTRANSFER => true,
                    CURLOPT_ENCODING => '',
                    CURLOPT_MAXREDIRS => 10,
                    CURLOPT_TIMEOUT => 0,
                    CURLOPT_FOLLOWLOCATION => true,
                    CURLOPT_HTTP_VERSION => CURL_HTTP_VERSION_1_1,
                    CURLOPT_CUSTOMREQUEST => 'DELETE',
                    CURLOPT_HTTPHEADER => array(
                        "client_id: $setting->slack_client_id",
                        "client_secret: $setting->slack_secret_id",
                        "Authorization: Bearer $slack_setting->slack_access_token"
                    ),
                ));

                $response = curl_exec($curl);

                curl_close($curl);

                $response = json_decode($response, false);
                if(isset($response) && $response->ok == false){
                    $slack_setting->slack_access_token = null;
                    $slack_setting->slack_refresh_token = null;
                    $slack_setting->code = null;
                    $slack_setting->slack_webhook_url = null;
                    $slack_setting->channel_name = null;
                    $slack_setting->channel_id = null;
                    $slack_setting->save();
                    return response()->json([
                        'status' => 'error',
                        'message' => 'Slack already disconnected!'
                    ]);
                }else{
                    $slack_setting->slack_access_token = null;
                    $slack_setting->slack_refresh_token = null;
                    $slack_setting->code = null;
                    $slack_setting->slack_webhook_url = null;
                    $slack_setting->channel_name = null;
                    $slack_setting->channel_id = null;
                    $slack_setting->delete();
                    $slack_setting->save();
                    return response()->json([
                        'status' => 'success',
                        'message' => 'Slack has been disconnected!'
                    ]);
                }

            }else{
                return response()->json([
                    'status' => 'error',
                    'message' => 'Slack settings error!'
                ]);
            }


        }else{
            return response()->json([
                'status' => 'error',
                'message' => 'Slack settings not exist!'
            ]);
        }


    }

    public function accessTokenToRegenerateToken($codeToAccessToken)
    {

        $setting = AdminSetting::first();

        if (isset($setting)) {

            $curl = curl_init();

            curl_setopt_array($curl, array(
                CURLOPT_URL => 'https://slack.com/api/oauth.v2.access',
                CURLOPT_RETURNTRANSFER => true,
                CURLOPT_ENCODING => '',
                CURLOPT_MAXREDIRS => 10,
                CURLOPT_TIMEOUT => 0,
                CURLOPT_FOLLOWLOCATION => true,
                CURLOPT_HTTP_VERSION => CURL_HTTP_VERSION_1_1,
                CURLOPT_CUSTOMREQUEST => 'POST',
                CURLOPT_POSTFIELDS => "client_id=$setting->slack_client_id&client_secret=$setting->slack_secret_id&grant_type=refresh_token&refresh_token=$codeToAccessToken->slack_refresh_token",
                CURLOPT_HTTPHEADER => array(
                    'Content-Type: application/x-www-form-urlencoded'
                ),
            ));

            $response = curl_exec($curl);

            curl_close($curl);

            $response = json_decode($response, false);

            return $response;
        }


    }

    public function slack_api_status(Request $request)
    {

        $session = $this->helper->getShop($request);
        $setting = Setting::where('session_id', $session->id)->first();
        if($setting == null){
            $setting = new Setting();
        }
        $setting->session_id = $session->id;
        $setting->slack_status = isset($request->slack_status) && $request->slack_status != '' ? intval($request->slack_status) : 0;
        $setting->save();
        return response()->json([
            'status' => 'success',
            'message' => 'Successfully Saved!'
        ]);
    }
}
