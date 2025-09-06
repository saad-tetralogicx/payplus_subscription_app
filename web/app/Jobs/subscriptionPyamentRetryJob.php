<?php

namespace App\Jobs;


use App\Http\Controllers\CustomerController;
use App\Http\Controllers\SubscriptionPaymentController;
use App\Models\AddressValidatorComponent;
use App\Models\AddressValidatorComponentCustomRule;
use App\Models\AddressValidatorComponentCustomSubRule;
use App\Models\AddressValidatorComponentCustomSubRuleProduct;
use App\Models\AddressValidatorComponentValidationRule;
use App\Models\AgeVerif;
use App\Models\AgeVerifCustomRule;
use App\Models\AgeVerifCustomSubRule;
use App\Models\AgeVerifCustomSubRuleProduct;
use App\Models\Collection;
use App\Models\CustomCheckout;
use App\Models\CustomCheckoutCustomRule;
use App\Models\CustomCheckoutCustomSubRule;
use App\Models\CustomCheckoutCustomSubRuleProduct;
use App\Models\CustomCheckoutFormField;
use App\Models\DeliveryDate;
use App\Models\DeliveryDateCustomRule;
use App\Models\DeliveryDateCustomSubRule;
use App\Models\DeliveryDateCustomSubRuleProduct;
use App\Models\ErrorMessage;
use App\Models\GiftWrap;
use App\Models\GiftWrapComponent;
use App\Models\GiftWrapCustomRule;
use App\Models\GiftWrapCustomSubRule;
use App\Models\GiftWrapCustomSubRuleProduct;
use App\Models\PaymentRetry;
use App\Models\Product;
use App\Models\SubscriptionContract;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Log;

class subscriptionPyamentRetryJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;
    public $timeout = 7200;

    /**
     * Create a new job instance.
     *
     * @return void
     */

    public $session;
    public $contractId;
    public function __construct($session,$contractId)
    {
        $this->session = $session;
        $this->contractId = $contractId;
    }

    /**
     * Execute the job.
     *
     * @return void
     */
    public function handle()
    {
        $session = $this->session;
        $contractId = $this->contractId;

        $subscriptionPaymentController = new SubscriptionPaymentController();
        try {
            $setting = PaymentRetry::where('session_id',$session->id)->first();
            $contract = SubscriptionContract::where('session_id',$session->id)
                ->where('shopify_contract_id',$contractId)
                ->where('contractStatus','ACTIVE')
                ->first();

            if(isset($contract) && isset($setting) && isset($setting->data)){
                $subscriptionFailed = \App\Models\SubscriptionFailedPayment::
                where('session_id', $session->id)
                    ->where('shopify_contract_id',$contractId)->first();

                if(isset($subscriptionFailed)){
                    $data = json_decode($setting->data,false);

                    $maxRetries = $data->retry_failed_payment ?? 0;
//                    $delayDays = $data->delay_day_before_retrying_a_failed_payment ?? 0;
                    $tries = $subscriptionFailed->retry_attempts;
                    try {
                        if ($tries >= $maxRetries) {
                            $subscriptionPaymentController->handleExhaustedRetries($session,$contractId,$data->when_all_tries_are_done);
                            return;
                        }
                    }catch (\Exception $exception){

                    }

                    try {
                        // Retry payment logic
                        $subscriptionPaymentController->retryPayment($session,$contractId);
                    }catch (\Exception $exception){

                    }
                }
            }
        }catch (\Exception $e) {
            $error = new ErrorMessage();
            $error->message = "Subscription retry job#".$e->getLine()." Error: ".$e->getMessage();
            $error->save();
        }

    }


}
