<?php

namespace App\Jobs;


use App\Http\Controllers\KlaviyoController;
use App\Http\Controllers\SendpulseController;
use App\Mail\subscriptionCommonMail;
use App\Models\ErrorMessage;
use App\Models\Setting;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Mail;

class sendgridMailJob implements ShouldQueue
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

        if(isset($email) && isset($orderId) && isset($session) && isset($mail_title)
            && isset($subscriptionWebNotification)){
            $klaviyoCopntroller = new KlaviyoController();
            $klaviyoCopntroller->sendGridCommonMailSent($session, $email, $orderId, $contractId, $subscriptionWebNotification, $mail_title);
        }

    }
}
