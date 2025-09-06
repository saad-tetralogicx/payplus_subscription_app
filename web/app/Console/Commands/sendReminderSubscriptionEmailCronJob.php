<?php

namespace App\Console\Commands;


use App\Http\Controllers\KlaviyoController;
use App\Jobs\sendgridMailJob;
use App\Jobs\sendpulseEmailJob;
use App\Jobs\subscriptionMailJob;
use App\Models\ErrorMessage;
use App\Models\Session;
use App\Models\Setting;
use App\Models\SubscriptionContract;
use App\Models\SubscriptionWebNotification;
use Carbon\Carbon;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Mail;

class sendReminderSubscriptionEmailCronJob extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'sendReminderSubscriptionEmailCronJob:cron';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Command description';

    /**
     * Create a new command instance.
     *
     * @return void
     */
    public function __construct()
    {
        parent::__construct();
    }

    /**
     * Execute the console command.
     *
     * @return int
     */
    public function handle()
    {

        try {
            Session::orderBy('id')->chunk(50, function ($sessions) {
                foreach ($sessions as $session) {
                    try {
                        // Calculate the target date (3 days before today)
                        $targetDate = Carbon::now()->addDays(3)->startOfDay();

                        $subscription_contracts = SubscriptionContract::where('session_id', $session->id)
                            ->where('contractStatus', 'ACTIVE')->whereDate('nextBillingDate', $targetDate)
                            ->get();
                        if (!empty($subscription_contracts)) {
                            $mail_title = 'Subscription upcoming charge';
                            $subscriptionWebNotification = SubscriptionWebNotification::where('session_id', $session->id)
                                ->where('title', $mail_title)->first();
                            foreach ($subscription_contracts as $subscription_contract) {
//            trigger mail
                                if (isset($subscription_contract) && isset($subscription_contract->customer_data)) {
                                    $email = optional($subscription_contract->customer_data)->email;
                                    if (isset($subscriptionWebNotification) && $subscriptionWebNotification->active_status == 1) {
                                        $orderId = $subscription_contract->shopify_order_id;
                                        $contractId = $subscription_contract->shopify_contract_id;
                                        try {

                                            if (isset($contractId) && isset($email)) {
                                                dispatch(new subscriptionMailJob($session, $email, $orderId, $contractId,
                                                    $subscriptionWebNotification, $mail_title))
                                                    ->onConnection('database')->onQueue('high');
                                            }
                                        } catch (\Exception $exception) {
                                        }

                                        try {

                                            if (isset($contractId) && isset($email)) {

//                                                trigger sendgrid mail
                                                dispatch(new sendgridMailJob($session, $email, $orderId, $contractId,
                                                    $subscriptionWebNotification, $mail_title))
                                                    ->onConnection('database')->onQueue('high');
                                            }
                                        } catch (\Exception $exception) {
                                        }

                                        //            trigger sendpulse mail (app integration)
                                        try {
                                            dispatch(new sendpulseEmailJob($session, $email, $orderId, $contractId, $subscriptionWebNotification, $mail_title))
                                                ->onConnection('database')->onQueue('high');
                                            //            trigger brevo mail (app integration)
                                            dispatch(new \App\Jobs\brevoEmailJob($session,$email, $orderId, $contractId, $subscriptionWebNotification, $mail_title))
                                                ->onConnection('database')->onQueue('high');
                                        } catch (\Exception $exception) {
                                        }
                                    }

                                    //           gorgias create ticket and send email
                                    $mail_title = 'Subscription upcoming charge';
                                    $gorgiasSetting = Setting::where('session_id', $session->id)
                                        ->whereNotNull('gorgias_api_keys')
                                        ->whereNotNull('gorgias_domain')
                                        ->whereNotNull('gorgias_email')
                                        ->whereNotNull('gorgias_ticket_sender_id')
                                        ->whereNotNull('gorgias_from_sender_name')
                                        ->whereNotNull('gorgias_from_email')
                                        ->where('gorgias_status', 1)->first();

                                    $subscriptionNotification = SubscriptionWebNotification::where('session_id', $session->id)
                                        ->where('title', $mail_title)->where('active_status',1)->first();

                                    if(isset($gorgiasSetting) && isset($subscriptionNotification)){
                                        $orderId = $subscription_contract->shopify_order_id;
                                        $contractId = $subscription_contract->shopify_contract_id;
                                        dispatch(new gorgiasNotificationJob($session, $orderId, $contractId, $subscriptionNotification, $mail_title))
                                            ->onConnection('database')->onQueue('high');
                                    }


                                    //            trigger klaviyo event
                                    $setting = Setting::where('session_id', $session->id)->where('klaviyo_status',1)
                                        ->whereNotNull('klaviyo_api_keys')->first();
                                    if (isset($setting) && isset($setting->klaviyo_api_keys) && $setting->klaviyo_api_keys != "") {
                                        $mail_title = "Subscription upcoming charge";
                                        try {
                                            $klaviyo_controller = new KlaviyoController();
                                            $data2 = $klaviyo_controller->klaviyoData($session, $subscription_contract->shopify_contract_id
                                                , $subscription_contract->shopify_order_id, $mail_title);
                                            if(!empty($data2)){
                                                $klaviyo_controller->triggerKlaviyoEvent($data2, $setting);
                                            }
                                        } catch (\Exception $exception) {

                                        }
                                    }

                                    //            omnisend event
                                    $setting = Setting::where('session_id', $session->id)->where('omnisend_status',1)->whereNotNull('omnisend_api_keys')->first();
                                    if (isset($setting) && isset($setting->omnisend_api_keys) && $setting->omnisend_api_keys != "") {
                                        $mail_title = "Subscription upcoming charge";
                                        try {
                                            $klaviyo_controller = new KlaviyoController();
                                            $data2 = $klaviyo_controller->OmniSendData($session, $subscription_contract->shopify_contract_id
                                                , $subscription_contract->shopify_order_id, $mail_title);
                                            if(!empty($data2)){
                                                $klaviyo_controller->triggerOmniSendEvent($data2, $setting);
                                            }
                                        } catch (\Exception $exception) {

                                        }
                                    }
                                }
                            }
                        }

                        // Calculate the target date (30 days before today)
                        $targetDate = Carbon::now()->addDays(30)->startOfDay();

                        $subscription_contracts = SubscriptionContract::where('session_id', $session->id)
                            ->where('contractStatus', 'ACTIVE')->whereDate('nextBillingDate', $targetDate)
                            ->get();
                        if (!empty($subscription_contracts)) {
                            $klaviyoCopntroller = new KlaviyoController();
                            $mail_title = 'Subscription 1+ year upcoming charge';
                            $subscriptionWebNotification = SubscriptionWebNotification::
                            where('session_id', $session->id)
                                ->where('title', $mail_title)->first();
                            foreach ($subscription_contracts as $subscription_contract) {
//            trigger mail
                                if (isset($subscription_contract) && isset($subscription_contract->customer_data)) {
                                    $email = optional($subscription_contract->customer_data)->email;
                                    if (isset($subscriptionWebNotification) && $subscriptionWebNotification->active_status == 1) {
                                        $orderId = $subscription_contract->shopify_order_id;
                                        $contractId = $subscription_contract->shopify_contract_id;
                                        try {

                                            if (isset($contractId) && isset($email)) {
                                               dispatch(new subscriptionMailJob($session, $email, $orderId, $contractId,
                                                    $subscriptionWebNotification, $mail_title))
                                                    ->onConnection('database')->onQueue('high');
                                            }
                                        } catch (\Exception $exception) {
                                        }

                                        try {

                                            if (isset($contractId) && isset($email)) {
                                                //                                                trigger sendgrid mail
                                                dispatch(new sendgridMailJob($session, $email, $orderId, $contractId,
                                                    $subscriptionWebNotification, $mail_title))
                                                    ->onConnection('database')->onQueue('high');
                                            }
                                        } catch (\Exception $exception) {
                                        }

                                        //            trigger sendpulse mail (app integration)
                                        try {
                                            dispatch(new sendpulseEmailJob($session, $email, $orderId, $contractId, $subscriptionWebNotification, $mail_title))
                                                ->onConnection('database')->onQueue('high');
                                            //            trigger brevo mail (app integration)
                                            dispatch(new \App\Jobs\brevoEmailJob($session,$email, $orderId, $contractId, $subscriptionWebNotification, $mail_title))
                                                ->onConnection('database')->onQueue('high');
                                        } catch (\Exception $exception) {
                                        }
                                    }

                                    //           gorgias create ticket and send email
                                    $mail_title = 'Subscription 1+ year upcoming charge';
                                    $gorgiasSetting = Setting::where('session_id', $session->id)
                                        ->whereNotNull('gorgias_api_keys')
                                        ->whereNotNull('gorgias_domain')
                                        ->whereNotNull('gorgias_email')
                                        ->whereNotNull('gorgias_ticket_sender_id')
                                        ->whereNotNull('gorgias_from_sender_name')
                                        ->whereNotNull('gorgias_from_email')
                                        ->where('gorgias_status', 1)->first();

                                    $subscriptionNotification = SubscriptionWebNotification::where('session_id', $session->id)
                                        ->where('title', $mail_title)->where('active_status',1)->first();

                                    if(isset($gorgiasSetting) && isset($subscriptionNotification)){
                                        $orderId = $subscription_contract->shopify_order_id;
                                        $contractId = $subscription_contract->shopify_contract_id;
                                        dispatch(new gorgiasNotificationJob($session, $orderId, $contractId, $subscriptionNotification, $mail_title))
                                            ->onConnection('database')->onQueue('high');
                                    }


                                    //            trigger klaviyo event
                                    $setting = Setting::where('session_id', $session->id)
                                        ->where('klaviyo_status',1)
                                        ->whereNotNull('klaviyo_api_keys')->first();
                                    if (isset($setting) && isset($setting->klaviyo_api_keys) && $setting->klaviyo_api_keys != "") {
                                        $mail_title = "Subscription 1+ year upcoming charge";
                                        try {
                                            $klaviyo_controller = new KlaviyoController();
                                            $data2 = $klaviyo_controller->klaviyoData($session, $subscription_contract->shopify_contract_id
                                                , $subscription_contract->shopify_order_id, $mail_title);
                                            if(!empty($data2)){
                                                $klaviyo_controller->triggerKlaviyoEvent($data2, $setting);
                                            }
                                        } catch (\Exception $exception) {

                                        }
                                    }

                                    //            omnisend event
                                    $setting = Setting::where('session_id', $session->id)->where('omnisend_status',1)->whereNotNull('omnisend_api_keys')->first();
                                    if (isset($setting) && isset($setting->omnisend_api_keys) && $setting->omnisend_api_keys != "") {
                                        $mail_title = "Subscription 1+ year upcoming charge";
                                        try {
                                            $klaviyo_controller = new KlaviyoController();
                                            $data2 = $klaviyo_controller->OmniSendData($session, $subscription_contract->shopify_contract_id
                                                , $subscription_contract->shopify_order_id, $mail_title);
                                            if(!empty($data2)){
                                                $klaviyo_controller->triggerOmniSendEvent($data2, $setting);
                                            }
                                        } catch (\Exception $exception) {

                                        }
                                    }
                                }
                            }
                        }
                    }catch (\Exception $e) {
                    }
                }
            });

        }catch (\Exception $exception){
            $msg = new ErrorMessage();
            $msg->message = 'error in sendReminderSubscriptionEmailCronJob : '.json_encode($exception->getLine());
            $msg->save();
        }
    }
}
