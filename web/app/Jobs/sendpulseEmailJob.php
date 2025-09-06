<?php

namespace App\Jobs;


use App\Http\Controllers\SendpulseController;
use App\Models\ErrorMessage;
use App\Models\Setting;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;

class sendpulseEmailJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public $timeout = 7200;

    /**
     * Create a new job instance.
     *
     * @return void
     */

    public $order;
    public $subscriptionWebNotification;
    public $session;
    public $orderId;
    public $contractId;
    public $mail_title;
    public $email;

    public function __construct($session,$email, $orderId, $contractId, $subscriptionWebNotification, $mail_title)
    {
        $this->session = $session;
        $this->subscriptionWebNotification = $subscriptionWebNotification;
        $this->orderId = $orderId;
        $this->contractId = $contractId;
        $this->mail_title = $mail_title;
        $this->email = $email;
    }

    /**
     * Execute the job.
     *
     * @return void
     */
    public function handle()
    {

        $session = $this->session;
        $orderId = $this->orderId;
        $contractId = $this->contractId;
        $mail_title = $this->mail_title;
        $subscriptionWebNotification = $this->subscriptionWebNotification;
        $email = $this->email;

        $setting = Setting::where('session_id', $session->id)
            ->whereNotNull('sendpulse_id')
            ->whereNotNull('sendpulse_secret')
            ->whereNotNull('sendpulse_sender_name')
            ->where('sendpulse_status', 1)->first();

        if (isset($setting)) {
            try{
                $sendpulseController = new SendpulseController();
                $sendpulseController->sendpulseCommonMailSent($session, $email, $setting->sendpulse_sender_name, $orderId, $contractId, $subscriptionWebNotification, $mail_title);

            }catch (\Exception $e) {
                $error = new ErrorMessage();
                $error->message = "sendpulse notification error ". $e->getMessage(). " Line#: " . $e->getLine();
                $error->save();
                return null;
            }
        }
    }
}
