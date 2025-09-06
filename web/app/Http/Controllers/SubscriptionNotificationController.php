<?php

namespace App\Http\Controllers;


use App\Models\Session;
use App\Models\Setting;
use App\Models\SubscriptionGeneralWebNotification;
use App\Models\SubscriptionWebNotification;
use Illuminate\Http\Request;

class SubscriptionNotificationController extends Controller
{
    public $helper;

    function __construct()
    {
        $this->helper = new HelperController();
    }


    public function subscription_notifications(Request $request)
    {
        
        $session = $this->helper->getShop($request);

        $this->createDefaultGeneralWebNotifications($session);

        $subscription_notifications = SubscriptionWebNotification::where('session_id', $session->id)->orderBy('priority', 'asc')->get();

        $data = [
            'subscription_notifications' => $subscription_notifications,
        ];

        return response()->json($data);
    }

    public function createDefaultGeneralWebNotifications($session){
        $general_subscription_notis = SubscriptionGeneralWebNotification::get();
        if (!empty($general_subscription_notis)) {
            foreach ($general_subscription_notis as $general_subscription_noti) {
                $subscription_not = SubscriptionWebNotification::where('session_id', $session->id)
                    ->where('priority',$general_subscription_noti->priority)->first();
                if ($subscription_not == null) {
                    $subscription_not = new SubscriptionWebNotification();
                    $subscription_not->session_id = $session->id;
                    $subscription_not->title = $general_subscription_noti->title;
                    $subscription_not->description = $general_subscription_noti->description;
                    $subscription_not->email_type = isset($general_subscription_noti->email_type) ? $general_subscription_noti->email_type : null;
                    $subscription_not->allowSectionData = $general_subscription_noti->allowSectionData;
                    $subscription_not->data = $general_subscription_noti->data;
                    $subscription_not->priority = $general_subscription_noti->priority;
                    $subscription_not->save();
                }
            }
        }
    }

    public function subscription_notification_detail(Request $request, $id)
    {

        $session = $this->helper->getShop($request);
        $subscription_notification = SubscriptionWebNotification::where('session_id', $session->id)->where('id', $id)->first();

        $data = [
            'subscription_notification_data' => $subscription_notification,
        ];
        return response()->json($data);

    }

    public function subscription_notification_save(Request $request, $id)
    {

        $session = $this->helper->getShop($request);
        $subscription_notification = SubscriptionWebNotification::where('session_id', $session->id)->where('id', $id)->first();
        if (isset($subscription_notification)) {
            $subscription_notification->session_id = $session->id;
            $subscription_notification->data = isset($request->data) && $request->data != "" ? json_encode($request->data) : null;
            $subscription_notification->active_status = isset($request->active_status) ? $request->active_status : 0;
            if (isset($request->logo) && $request->logo != "" && $request->hasFile('logo') && $request->file('logo')->isValid()) {
                $image = $request->logo;
                $destinationPath = 'images/';
                $filename = now()->format('YmdHi') . "." . $image->getClientOriginalExtension();
                $image->move($destinationPath, $filename);
                $subscription_notification->logo = "images/" . $filename;
            } elseif (isset($request->old_logo) && $request->old_logo != "") {
                $subscription_notification->logo = $request->old_logo;
            } elseif ($request->logo == null || $request->logo == "") {
                $subscription_notification->logo = null;
            }
            $subscription_notification->save();

            $data = [
                'status' => 'success',
                'message' => 'Successfully saved!'
            ];
        } else {
            $data = [
                'status' => 'error',
                'message' => 'This Email Notification not found!'
            ];
        }

        return response()->json($data);

    }

    public function subscription_notification_status_save(Request $request, $id)
    {

        $session = $this->helper->getShop($request);
        $subscription_notification = SubscriptionWebNotification::where('session_id', $session->id)->where('id', $id)->first();
        if (isset($subscription_notification)) {
            $subscription_notification->session_id = $session->id;
            $subscription_notification->active_status = isset($request->active_status) ? $request->active_status : 0;
            $subscription_notification->save();
            $data = [
                'status' => 'success',
                'message' => 'Successfully saved!'
            ];
        } else {
            $data = [
                'status' => 'error',
                'message' => 'This Notification not found!'
            ];
        }

        return response()->json($data);

    }



}
