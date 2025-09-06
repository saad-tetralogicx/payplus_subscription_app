<?php

namespace App\Console\Commands;


use App\Jobs\subscriptionPyamentRetryJob;
use App\Models\ErrorMessage;
use App\Models\Session;
use App\Models\SubscriptionContract;
use App\Models\SubscriptionFailedPayment;
use Illuminate\Console\Command;

class subscriptionPaymentRetryCronJob extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'subscriptionPaymentRetryCronJob:cron';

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
                        $failedContracts = SubscriptionFailedPayment::where('session_id', $session->id)
                            ->get();
                        foreach ($failedContracts as $failedContract) {
                            $contract = SubscriptionContract::where('session_id', $session->id)
                                ->where('shopify_contract_id', $failedContract->shopify_contract_id)
                                ->where('contractStatus', 'ACTIVE')
                                ->first();
                            if (isset($contract)) {
                                subscriptionPyamentRetryJob::dispatch($session, $failedContract->shopify_contract_id);
                            }
                        }
                    } catch (\Exception $e) {
                    }
                }
            });
        } catch (\Exception $exception) {
            $msg = new ErrorMessage();
            $msg->message = 'error in subscriptionPaymentRetryCronJob : ' . json_encode($exception->getLine());
            $msg->save();
        }
//        return 0;
    }
}
