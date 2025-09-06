<?php

namespace App\Jobs;


use App\Http\Controllers\HelperController;
use App\Http\Controllers\MailchimpController;
use App\Http\Controllers\ShopifyFlowController;
use App\Http\Controllers\SlackController;
use App\Http\Controllers\SubscriptionOrderController;
use App\Models\AddressValidatorComponent;
use App\Models\AddressValidatorComponentCustomRule;
use App\Models\AddressValidatorComponentCustomSubRule;
use App\Models\AddressValidatorComponentCustomSubRuleProduct;
use App\Models\AddressValidatorComponentValidationRule;
use App\Models\AgeVerif;
use App\Models\AgeVerifCustomRule;
use App\Models\AgeVerifCustomSubRule;
use App\Models\AgeVerifCustomSubRuleProduct;
use App\Models\Block;
use App\Models\Collection;
use App\Models\CustomCheckout;
use App\Models\CustomCheckoutCustomRule;
use App\Models\CustomCheckoutCustomSubRule;
use App\Models\CustomCheckoutCustomSubRuleProduct;
use App\Models\CustomCheckoutFormField;
use App\Models\Customer;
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
use App\Models\Product;
use App\Models\Segment;
use App\Models\Setting;
use App\Models\SubscriptionContract;
use Carbon\Carbon;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;

class mailChimpJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public $timeout = 7200;

    /**
     * Create a new job instance.
     *
     * @return void
     */


    public $session;
    public $subscriptionEvent;
    public $contractId;

    public function __construct($session = null,$contractId, $subscriptionEvent)
    {
        $this->session = $session;
        $this->subscriptionEvent = $subscriptionEvent;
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
        $subscriptionEvent = $this->subscriptionEvent;
        $contractId = $this->contractId;

        $setting = Setting::where('session_id', $session->id)->where('mailchimp_status', 1)
            ->whereNotNull('mailchimp_audience_id')
            ->whereNotNull('mailchimp_api_key')->first();

        if (isset($setting) && isset($contractId)) {
            try{
                $subscription_order_controller = new SubscriptionOrderController();
                $subscription = $subscription_order_controller->subscriptionContractSync($contractId, $session);
                if (isset($subscription)) {
                    if (isset($subscription->id)) {
                        $dbSubscription = SubscriptionContract::where('session_id', $session->id)
                            ->where('shopify_contract_id', $subscription->id)->first();

                        $customer = Customer::where('shopify_customer_id',$dbSubscription->shopify_customer_id)->first();
                        if(isset($customer)){
                            $mailChipController = new MailchimpController();
                            $mailChipController->subscribe($session,$customer->email,$customer->first_name,$customer->last_name);

                            $mailChipController->trackEvent($session,$customer->email,$subscriptionEvent,$contractId);
                        }

                    }
                }
            }catch (\Exception $e) {
                $error = new ErrorMessage();
                $error->message = "mailchimp job error ". $e->getMessage(). " Line#: " . $e->getLine();
                $error->save();
                return null;
            }
        }
    }
}
