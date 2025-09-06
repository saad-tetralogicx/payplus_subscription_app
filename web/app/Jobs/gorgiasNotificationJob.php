<?php

namespace App\Jobs;


use App\Http\Controllers\GorgiasController;
use App\Http\Controllers\HelperController;
use App\Http\Controllers\SubscriptionOrderController;
use App\Models\ErrorMessage;
use App\Models\Setting;
use App\Models\SubscriptionContract;
use Carbon\Carbon;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;

class gorgiasNotificationJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public $timeout = 7200;

    /**
     * Create a new job instance.
     *
     * @return void
     */

    public $order;
    public $notification;
    public $session;
    public $orderId;
    public $contractId;
    public $mail_title;

    public function __construct($session = null, $orderId = null, $contractId = null, $notification, $mail_title)
    {
        $this->session = $session;
        $this->notification = $notification;
        $this->orderId = $orderId;
        $this->contractId = $contractId;
        $this->mail_title = $mail_title;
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
        $notification = $this->notification;
        $setting = Setting::where('session_id', $session->id)
            ->whereNotNull('gorgias_api_keys')
            ->whereNotNull('gorgias_domain')
            ->whereNotNull('gorgias_email')
            ->whereNotNull('gorgias_ticket_sender_id')
            ->whereNotNull('gorgias_from_sender_name')
            ->whereNotNull('gorgias_from_email')
            ->where('gorgias_status', 1)->first();

        if (isset($setting)) {
            try{
                $orderGraphqlData = null;

                $subscription_order_controller = new SubscriptionOrderController();
                $helper_controller = new HelperController();
                if (isset($orderId)) {
                    $orderGraphqlData = $helper_controller->getOrderDetailGraphql($session->shop, $orderId);
                }

                $subscription = null;
                $dbSubscription = null;

                if (isset($contractId) &&
                    (
                        $mail_title == 'Out of stock'
                        || $mail_title == 'Subscription activation'
                        || $mail_title == 'Subscription cancellation'
                        || $mail_title == 'Subscription recurring charge confirmation'
                        || $mail_title == 'Subscription upcoming charge'
                        || $mail_title == 'Subscription 1+ year upcoming charge'
                        || $mail_title == 'Card declined'
                        || $mail_title == 'Cancellation alert'
                        || $mail_title == 'Subscription rescheduled'
                        || $mail_title == 'Subscription paused'
                        || $mail_title == 'Order skipped'
                        || $mail_title == 'Charge confirmation'
                        || $mail_title == 'Payment failed'
                        || $mail_title == 'Subscription expired'
                    )
                ) {
                    $subscription = $subscription_order_controller->subscriptionContractSync($contractId, $session);
                }

                if (isset($subscription)) {
                    if (isset($subscription->id)) {
                        $dbSubscription = SubscriptionContract::where('session_id', $session->id)
                            ->where('shopify_contract_id', $subscription->id)->first();
                    }

                    $message = "";
                    $notificationData = isset($notification) && isset($notification->data) ? json_decode($notification->data) : null;

                    if (isset($notificationData) && isset($notificationData->customizedata) &&
                        isset($notificationData->customizedata->textDescriptionDetails) &&
                        $notificationData->customizedata->textDescriptionDetails != "") {
                        $message = $notificationData->customizedata->textDescriptionDetails;
                    }
                    $shop_name = isset($session) && isset($session->shop_name) ? $session->shop_name : null;
                    $first_name = isset($subscription) ? optional($subscription->customer)->firstName : null;
                    $last_name = isset($subscription) ? optional($subscription->customer)->lastName : null;
                    $shipping_address = isset($subscription) && isset($subscription->deliveryMethod) ? optional($subscription->deliveryMethod)->address : null;

                    $subscription_link = null;
                    if (isset($dbSubscription)) {
                        if ($mail_title == 'Cancellation alert' || $mail_title == 'Subscription rescheduled'
                            || $mail_title == 'Subscription paused'
                            || $mail_title == 'Order skipped'
                            || $mail_title == 'Charge confirmation'
                            || $mail_title == 'Payment failed'
                            || $mail_title == 'Subscription expired'
                        ) {
                            $subscriptionId = intval(explode("gid://shopify/SubscriptionContract/", $dbSubscription->shopify_contract_id)[1]);
                            $shopName = explode('.myshopify.com', $session->shop)[0];
                            if (isset($subscriptionId) && $subscriptionId != 0) {
                                $subscription_link = isset($dbSubscription) ? "https://admin.shopify.com/store/" . $shopName . "/apps/" . env('SHOPIFY_APP_HANDLE') . "/subscription/subscriptions/$subscriptionId" : null;
                            }
                        } else {
                            $subscription_link = isset($dbSubscription) ? "https://" . $session->shop . "/account?page=subscription&subscription_id=$dbSubscription->id" : null;

                        }
                    }

                    $variables = [
                        '{first_name}' => $first_name,
                        '{last_name}' => $last_name,
                        '{subscription_link}' => $subscription_link,
                        '{charge_date}' => isset($subscription) && isset($subscription->nextBillingDate) ? Carbon::createFromTimeString($subscription->nextBillingDate)->format('Y-m-d') : null,
                        '{customer_first_name}' => $first_name,
                        '{customer_last_name}' => $last_name,
                        '{customer_email}' => isset($subscription) ? optional($subscription->customer)->email : null,
                        '{shipping_country}' => optional($shipping_address)->country,
                        '{customer_phone}' => optional($shipping_address)->phone,
                        '{shipping_province}' => optional($shipping_address)->province,
                        '{shipping_city}' => optional($shipping_address)->city,
                        '{shipping_address1}' => optional($shipping_address)->address1,
                        '{shipping_address2}' => optional($shipping_address)->address2,
                        '{shipping_zip}' => optional($shipping_address)->zip,
                        '{shop_name}' => $shop_name,
                        '{store_name}' => $shop_name,
                        '{order_number}' => isset($orderGraphqlData) && isset($orderGraphqlData->name) ? $orderGraphqlData->name : null,
                        '{order_name}' => isset($orderGraphqlData) && isset($orderGraphqlData->name) ? $orderGraphqlData->name : null,
                    ];

                    $customerName = (isset($first_name) ? $first_name : null) .
                        (isset($last_name) ? (isset($first_name) ? " " : null) . $last_name : null);
                    $customerShopifyId = isset($subscription) ? optional($subscription->customer)->id : null;
                    $customerEmail= isset($subscription) ? optional($subscription->customer)->email : null;

                    $messageText = str_replace(array_keys($variables), array_values($variables), $message);

                    $gorgiasController = new GorgiasController();
                    $gorgiasCustomerDetail = $gorgiasController->createGorgiasCustomer($session, $customerEmail, $customerShopifyId, $customerName);
                    $receiverId = null;

                    if (isset($gorgiasCustomerDetail) && isset($gorgiasCustomerDetail->id)) {
                        $receiverId = $gorgiasCustomerDetail->id;
                    }
                    if(isset($receiverId)){
                        $gorgiasController->createGorgiasTicket($session, $messageText,$mail_title,$gorgiasCustomerDetail);
                    }
                }
            }catch (\Exception $e) {
                $error = new ErrorMessage();
                $error->message = "gorgias notification error ". $e->getMessage(). " Line#: " . $e->getLine();
                $error->save();
                return null;
            }
        }
    }
}
