<?php

namespace App\Http\Controllers;

use App\Models\Session;
use Illuminate\Http\Request;
use Shopify\Webhooks\Registry;
use Shopify\Webhooks\Topics;

class WebhookController extends Controller
{
    public $helper;

    function __construct()
    {
        $this->helper = new HelperController();
    }
//    GDPR request functions
    public function verifyWebhook(Request $request)
    {
        $hmac_header = $request->header('X-Shopify-Hmac-Sha256');
        $data = $request->getContent();

        $verified = $this->verifyWebhookData($data, $hmac_header);

        if ($verified) {

            return response()->json(['status' => 'success'], 200);
        } else {
            return response()->json(['status' => 'unauthorized'], 401);
        }
    }

    private function verifyWebhookData($data, $hmac_header)
    {
        // The Shopify app's client secret. In a production environment, set the client
        // secret as an environment variable to prevent exposing it in code.
        $CLIENT_SECRET = env("SHOPIFY_API_SECRET");

        $calculated_hmac = base64_encode(hash_hmac('sha256', $data, $CLIENT_SECRET, true));
        return hash_equals($calculated_hmac, $hmac_header);
    }

    public function deleteWebhooks(Request $request)
    {
//        dd('wait');
        Session::whereNotNull('access_token')->chunk(50, function ($sessions) {
            foreach ($sessions as $shop) {
                if(isset($shop) && isset($shop->access_token)){
                    $response = $this->helper->getShopApi($shop->shop)
                        ->rest('GET', '/admin/webhooks.json', null, [], true);

                    $webhook_ids = [];
                    if ($response['errors'] == false) {
                        foreach ($response['body']['webhooks'] as $webhook) {
                            if (strpos($webhook->address, 'https://phpstack-1443252-5402582.cloudwaysapps.com') !== false) {
                                array_push($webhook_ids, $webhook->id);
                            }
                        }

                        if(count($webhook_ids) > 0 ){
                            foreach ($webhook_ids as $id) {
                                $response2 = $this->helper->getShopApi($shop->shop)
                                    ->rest('DELETE', '/admin/webhooks/' . $id . '.json');
                                dump($response2);
                            }
                        }
                    }
                }

            }

        });
        dd('done');

    }

    public function createWebhooks(Request $request)
    {

        Session::whereNotNull('access_token')->chunk(50, function ($sessions) {
            foreach ($sessions as $session) {
                if(isset($session) && isset($session->access_token)){
                    $access_token = $session->access_token;
                    $shop = $session->shop;

                    Registry::register('/api/webhooks/app-uninstall', Topics::APP_UNINSTALLED, $shop,$access_token);

                    Registry::register('/api/webhooks/product-delete', Topics::PRODUCTS_DELETE, $shop,$access_token);

                    Registry::register('/api/webhooks/product-create', Topics::PRODUCTS_CREATE, $shop,$access_token);
                    Registry::register('/api/webhooks/product-update', Topics::PRODUCTS_UPDATE, $shop, $access_token);
                    Registry::register('/api/webhooks/customers-create', Topics::CUSTOMERS_CREATE, $shop, $access_token);
                    Registry::register('/api/webhooks/customers-update', Topics::CUSTOMERS_UPDATE, $shop, $access_token);
                    Registry::register('/api/webhooks/customers-delete', Topics::CUSTOMERS_DELETE, $shop, $access_token);
                    Registry::register('/api/webhooks/collection-create', Topics::COLLECTIONS_CREATE, $shop, $access_token);
                    Registry::register('/api/webhooks/collection-update', Topics::COLLECTIONS_UPDATE, $shop, $access_token);
                    Registry::register('/api/webhooks/order-create', Topics::ORDERS_CREATE, $shop, $access_token);
                    Registry::register('/api/webhooks/order-update', Topics::ORDERS_UPDATED, $shop, $access_token);

                    $helper = new HelperController();

                    $query = <<<QUERY
mutation webhookSubscriptionCreate(\$topic: WebhookSubscriptionTopic!, \$webhookSubscription: WebhookSubscriptionInput!) {
  webhookSubscriptionCreate(topic: \$topic, webhookSubscription: \$webhookSubscription) {
    webhookSubscription {
      id
      topic
      filter
      format
      endpoint {
        __typename
        ... on WebhookHttpEndpoint {
          callbackUrl
        }
      }
    }
    userErrors {
      field
      message
    }
  }
}
QUERY;

                    $variable = [
                        "topic" => "SUBSCRIPTION_BILLING_ATTEMPTS_SUCCESS",
                        "webhookSubscription" => [
                            "callbackUrl" => env("APP_URL") . "/api/webhooks/subscription_billing_attempts/success",
                            "format" => "JSON",
                        ]
                    ];
                    $helper->getShopLatestApi_2025_1($session->shop)->graph($query,$variable);

                    $variable = [
                        "topic" => "INVENTORY_ITEMS_UPDATE",
                        "webhookSubscription" => [
                            "callbackUrl" => env("APP_URL") . "/api/webhooks/inventory_items/update",
                            "format" => "JSON",
                        ]
                    ];
                    $helper->getShopLatestApi_2025_1($session->shop)->graph($query,$variable);

                    $variable = [
                        "topic" => "INVENTORY_LEVELS_UPDATE",
                        "webhookSubscription" => [
                            "callbackUrl" => env("APP_URL") . "/api/webhooks/inventory_levels/update",
                            "format" => "JSON",
                        ]
                    ];
                    $helper->getShopLatestApi_2025_1($session->shop)->graph($query,$variable);

                    $variable = [
                        "topic" => "SUBSCRIPTION_BILLING_ATTEMPTS_FAILURE",
                        "webhookSubscription" => [
                            "callbackUrl" => env("APP_URL") . "/api/webhooks/subscription_billing_attempts/failure",
                            "format" => "JSON",
                        ]
                    ];
                    $helper->getShopLatestApi_2025_1($session->shop)->graph($query,$variable);

                    $variable = [
                        "topic" => "SUBSCRIPTION_CONTRACTS_CREATE",
                        "webhookSubscription" => [
                            "callbackUrl" => env("APP_URL") . "/api/webhooks/subscription_contracts/create",
                            "format" => "JSON",
                        ]
                    ];
                    $helper->getShopLatestApi_2025_1($session->shop)->graph($query,$variable);

                    $variable = [
                        "topic" => "SUBSCRIPTION_CONTRACTS_UPDATE",
                        "webhookSubscription" => [
                            "callbackUrl" => env("APP_URL") . "/api/webhooks/subscription_contracts/update",
                            "format" => "JSON",
                        ]
                    ];
                    $helper->getShopLatestApi_2025_1($session->shop)->graph($query,$variable);

                    $variable = [
                        "topic" => "SUBSCRIPTION_CONTRACTS_EXPIRE",
                        "webhookSubscription" => [
                            "callbackUrl" => env("APP_URL") . "/api/webhooks/subscription_contracts/expire",
                            "format" => "JSON",
                        ]
                    ];
                    $helper->getShopLatestApi_2025_1($session->shop)->graph($query,$variable);

                    $variable = [
                        "topic" => "SUBSCRIPTION_CONTRACTS_CANCEL",
                        "webhookSubscription" => [
                            "callbackUrl" => env("APP_URL") . "/api/webhooks/subscription_contracts/cancel",
                            "format" => "JSON",
                        ]
                    ];
                    $helper->getShopLatestApi_2025_1($session->shop)->graph($query,$variable);

                    $variable = [
                        "topic" => "SUBSCRIPTION_CONTRACTS_PAUSE",
                        "webhookSubscription" => [
                            "callbackUrl" => env("APP_URL") . "/api/webhooks/subscription_contracts/pause",
                            "format" => "JSON",
                        ]
                    ];
                    $helper->getShopLatestApi_2025_1($session->shop)->graph($query,$variable);

                    $variable = [
                        "topic" => "SUBSCRIPTION_CONTRACTS_ACTIVATE",
                        "webhookSubscription" => [
                            "callbackUrl" => env("APP_URL") . "/api/webhooks/subscription_contracts/activate",
                            "format" => "JSON",
                        ]
                    ];
                    $helper->getShopLatestApi_2025_1($session->shop)->graph($query,$variable);

                    $variable = [
                        "topic" => "SUBSCRIPTION_BILLING_CYCLE_EDITS_CREATE",
                        "webhookSubscription" => [
                            "callbackUrl" => env("APP_URL") . "/api/webhooks/subscription_billing_cycle_edits/create",
                            "format" => "JSON",
                        ]
                    ];
                    $helper->getShopLatestApi_2025_1($session->shop)->graph($query,$variable);

                }
            }
        });

        dd('create webhook done');

//        $sessions = Session::get();
//        if($sessions->count()){
//            foreach ($sessions as $session){


        $shop = $request->shop;
        $session = Session::where('shop', $shop)->first();
        if (isset($session)) {

//            dd($session);

            $data = [
                "webhook" => [
                    "topic" => "app/uninstalled",
                    "address" => env("APP_URL") . "/api/webhooks/app-uninstall",
                    "format" => "json",
                ]
            ];
            $response1 = $this->helper->getShopApi($session->shop)->rest('POST', '/admin/webhooks.json', $data, [], true);
            dump($response1);

            $data = [
                "webhook" => [
                    "topic" => "orders/create",
                    "address" => env("APP_URL") . "/api/webhooks/order-create",
                    "format" => "json",
                ]
            ];
            $response2 = $this->helper->getShopApi($session->shop)->rest('POST', '/admin/webhooks.json', $data, [], true);
            dump($response2);
            $data = [
                "webhook" => [
                    "topic" => "customers/create",
                    "address" => env("APP_URL") . "/api/webhooks/customer-create",
                    "format" => "json",
                ]
            ];
            $response3 = $this->helper->getShopApi($session->shop)->rest('POST', '/admin/webhooks.json', $data, [], true);
            dump($response3);
            $data = [
                "webhook" => [
                    "topic" => "orders/cancelled",
                    "address" => env("APP_URL") . "/api/webhooks/order-cancelled",
                    "format" => "json",
                ]
            ];
            $response4 = $this->helper->getShopApi($session->shop)->rest('POST', '/admin/webhooks.json', $data, [], true);
            dump($response4);
            $data = [
                "webhook" => [
                    "topic" => "products/delete",
                    "address" => env("APP_URL") . "/api/webhooks/product-delete",
                    "format" => "json",
                ]
            ];
            $response5 = $this->helper->getShopApi($session->shop)->rest('POST', '/admin/webhooks.json', $data, [], true);
            dump($response5);
            $data = [
                "webhook" => [
                    "topic" => "inventory_levels/update",
                    "address" => env("APP_URL") . "/api/webhooks/inventory-update",
                    "format" => "json",
                ]
            ];
            $response6 = $this->helper->getShopApi($session->shop)->rest('POST', '/admin/webhooks.json', $data, [], true);
            dump($response6);
            $data = [
                "webhook" => [
                    "topic" => "products/create",
                    "address" => env("APP_URL") . "/api/webhooks/product-create",
                    "format" => "json",
                ]
            ];
            $response7 = $this->helper->getShopApi($session->shop)->rest('POST', '/admin/webhooks.json', $data, [], true);
            dump($response7);
            $data = [
                "webhook" => [
                    "topic" => "products/update",
                    "address" => env("APP_URL") . "/api/webhooks/product-update",
                    "format" => "json",
                ]
            ];
            $response8 = $this->helper->getShopApi($session->shop)->rest('POST', '/admin/webhooks.json', $data, [], true);
            dump($response8);
            dd("done");
        } else {
            return response()->json([
                'error' => 'this shop not found!'
            ]);
        }


//            }
//        }


    }


}
