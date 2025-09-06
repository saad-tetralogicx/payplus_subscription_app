<?php

namespace App\Http\Controllers;

use App\Models\Setting;
use Illuminate\Http\Request;

class ZendeskController extends Controller
{
    public $helper;

    function __construct()
    {
        $this->helper = new HelperController();
    }

    public function findZendeskUser($session = null, $email = null)
    {
        $zendeskSetting = Setting::where('session_id', $session->id)
            ->whereNotNull('zendesk_domain')
            ->whereNotNull('zendesk_email')
            ->whereNotNull('zendesk_api_key')
            ->where('zendesk_status', 1)->first();

        if ($email == null) {
            $email = 'haseebtanveerbutt1999@gmail.com';
        }

        $curl = curl_init();

        curl_setopt_array($curl, array(
            CURLOPT_URL => "https://$zendeskSetting->zendesk_domain.zendesk.com/api/v2/users.json?query=" . $email,
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_ENCODING => '',
            CURLOPT_MAXREDIRS => 10,
            CURLOPT_TIMEOUT => 0,
            CURLOPT_FOLLOWLOCATION => true,
            CURLOPT_HTTP_VERSION => CURL_HTTP_VERSION_1_1,
            CURLOPT_CUSTOMREQUEST => 'GET',
        ));

        $response = curl_exec($curl);

        curl_close($curl);
        $response = json_decode($response);
        if (isset($response) && isset($response->users) && !empty($response->users)) {
            return $response->users[0]->id;
        }
        return null;

    }

    public function create_user_event()
    {


        $curl = curl_init();

        curl_setopt_array($curl, array(
            CURLOPT_URL => 'https://tetralogicxhelp.zendesk.com/api/v2/users/26144771378461/events',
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
                'Authorization: Basic aGFzZWVidGFudmVlcmJ1dHQxOTk5QGdtYWlsLmNvbS90b2tlbjp6S0lwd3lyRWNqNzBpd0JETTdrcTV5c2ZkcERrdE44N2o1RXNXVnBS',
                'Cookie: __cf_bm=TB88BJpyYKUnwmUl1PH6cuni9dH0Q6YLc4z_u9o0400-1743063312-1.0.1.1-.BR6daBLQLJro89ejXDuEMeAUXV7.vlKIhh05rZv1NicWMBd8MAZ9X.bWUdHvZ4HTFhh33UHsmC8JaGgVRt3BLNx2g81H.hJmPdKfQQXyMo; _cfuvid=q0kbkB4pLJlLm1LQ_PuA0IVcr6T_2IW2AhVZzWrYiK0-1743054000653-0.0.1.1-604800000; _zendesk_cookie=BAhJIhl7ImRldmljZV90b2tlbnMiOnt9fQY6BkVU--0bf2100788cb010d0183feca16aaf88ccaf719ca'
            ),
        ));

        $response = curl_exec($curl);

        curl_close($curl);
        echo $response;

    }

    public function zendesk_api_status(Request $request)
    {

        $session = $this->helper->getShop($request);
        $setting = Setting::where('session_id', $session->id)->first();
        if ($setting == null) {
            $setting = new Setting();
        }
        $setting->zendesk_status = isset($request->zendesk_status) && $request->zendesk_status != '' ? intval($request->zendesk_status) : 0;
        $setting->save();
        return response()->json([
            'status' => 'success',
            'message' => 'Successfully Saved!'
        ]);
    }

    public function zendesk_api_save(Request $request)
    {

        $session = $this->helper->getShop($request);
        $setting = Setting::where('session_id', $session->id)->first();
        if ($setting == null) {
            $setting = new Setting();
        }

        $setting->session_id = $session->id;
        $setting->zendesk_api_key = isset($request->zendesk_api_key) && $request->zendesk_api_key != '' ? $request->zendesk_api_key : null;
        $setting->zendesk_email = isset($request->zendesk_email) && $request->zendesk_email != '' ? $request->zendesk_email : null;
        $setting->zendesk_domain = isset($request->zendesk_domain) && $request->zendesk_domain != '' ? $request->zendesk_domain : null;
        $setting->save();
        return response()->json([
            'status' => 'success',
            'message' => 'Successfully Saved!'
        ]);
    }


    // Method to create a ticket in Zendesk
    public function createZendeskTicket($session = null,$text=null,$event=null)
    {

        $data = [
            "ticket" => [
                "subject" => "$event",
                "comment" => [
                    "body" => "$text"
                ],
                "priority" => "low",
                "type" => "Subscription Event"
            ]
        ];

        $zendeskSetting = Setting::where('session_id', $session->id)
            ->whereNotNull('zendesk_domain')
            ->whereNotNull('zendesk_email')
            ->whereNotNull('zendesk_api_key')
            ->where('zendesk_status', 1)->first();

        if(isset($zendeskSetting)){
            $auth_token = base64_encode("$zendeskSetting->zendesk_email/token:$zendeskSetting->zendesk_api_key");

            $curl = curl_init();

            curl_setopt_array($curl, array(
                CURLOPT_URL => "https://$zendeskSetting->zendesk_domain.zendesk.com/api/v2/tickets.json",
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
                    "Authorization: Basic $auth_token",
//                    'Cookie: __cf_bm=w6HpENW90pY7MCDXK51G7ri4vxX31PrVS6xKXnag0Xc-1743071018-1.0.1.1-ao2SWFaS0e4C6Yfw8DAvrURIA4ttEFdF07iqG8NjOd7G82O5HoShwKn82A2SUcAbr.BrGmMx8Xt2GpzugZTHhTy679X2YS6n8kYTAVaV8OY; _cfuvid=q0kbkB4pLJlLm1LQ_PuA0IVcr6T_2IW2AhVZzWrYiK0-1743054000653-0.0.1.1-604800000; _zendesk_cookie=BAhJIhl7ImRldmljZV90b2tlbnMiOnt9fQY6BkVU--0bf2100788cb010d0183feca16aaf88ccaf719ca'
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