<?php

namespace App\Mail;


use App\Http\Controllers\HelperController;
use App\Http\Controllers\SubscriptionOrderController;
use App\Models\SubscriptionContract;
use Carbon\Carbon;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;


class subscriptionCommonMail extends Mailable
{
    use Queueable, SerializesModels;

    /**
     * Create a new message instance.
     *
     * @return void
     */
//    public $fulfillment;
    public $order;
    public $subscriptionWebNotification;
    public $session;
    public $orderId;
    public $contractId;
    public $mail_title;

    public function __construct($session = null, $orderId = null, $contractId = null, $subscriptionWebNotification, $mail_title)
    {
        $this->session = $session;
        $this->subscriptionWebNotification = $subscriptionWebNotification;
        $this->orderId = $orderId;
        $this->contractId = $contractId;
        $this->mail_title = $mail_title;
    }

    /**
     * Build the message.
     *
     * @return $this
     */

    public function build()
    {
        $session = $this->session;
        $orderId = $this->orderId;
        $contractId = $this->contractId;
        $mail_title = $this->mail_title;
        $subscriptionWebNotification = $this->subscriptionWebNotification;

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
                $dbSubscription = SubscriptionContract::where('session_id', $session->id)->where('shopify_contract_id', $subscription->id)->first();
            }

            $subscriptionWebNotificationData = isset($subscriptionWebNotification) && isset($subscriptionWebNotification->data) ? json_decode($subscriptionWebNotification->data) : null;

            $subject = isset($subscriptionWebNotificationData) && isset($subscriptionWebNotificationData->customizedata)
            && isset($subscriptionWebNotificationData->customizedata->emailSubject)
                ? $subscriptionWebNotificationData->customizedata->emailSubject : "New Email";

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
                        $subscription_link = isset($dbSubscription) ? "https://admin.shopify.com/store/" . $shopName . "/apps/".env('SHOPIFY_APP_HANDLE')."/subscription/subscriptions/$subscriptionId" : null;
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
            $subject = str_replace(array_keys($variables), array_values($variables), $subject);

            $data = array(
                "session" => $session,
                "subscriptionWebNotification" => $subscriptionWebNotification,
                "orderGraphqlData" => $orderGraphqlData,
                "subscriptionWebNotificationData" => $subscriptionWebNotificationData,
                "subscription" => $subscription,
                "variables" => $variables,
                "mail_title" => $mail_title,
                "subscription_link" => $subscription_link,
            );

            return $this->subject($subject)->view('emails.subscriptions.subscriptionCommon')->with($data);
        }
    }

}
