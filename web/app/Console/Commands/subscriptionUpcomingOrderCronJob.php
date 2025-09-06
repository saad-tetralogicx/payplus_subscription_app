<?php

namespace App\Console\Commands;


use App\Http\Controllers\ProductController;
use App\Http\Controllers\SubscriptionOrderController;
use App\Models\ErrorMessage;
use App\Models\Session;
use App\Models\SubscriptionContract;
use Carbon\Carbon;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Mail;

class subscriptionUpcomingOrderCronJob extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'subscriptionUpcomingOrderCronJob:cron';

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
                $subscriptionOrderController = new SubscriptionOrderController();
                foreach ($sessions as $session) {
                    try {
                        $subscriptionOrderController->subscription_check_upcoming_order(null,'cron job',$session);
                    }catch (\Exception $e) {
                    }
                }
            });
        }catch (\Exception $exception){
            $msg = new ErrorMessage();
            $msg->message = 'error in subscriptionUpcomingOrderCronJob : '.json_encode($exception->getLine());
            $msg->save();
        }
    }
}
