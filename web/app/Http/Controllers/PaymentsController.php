<?php

namespace App\Http\Controllers;

use App\Models\Customer;
use Illuminate\Http\Request;
use Osiset\ShopifyApp\Services\ShopifyClient;
use Stripe\StripeClient;

class PaymentsController extends Controller
{
    protected $stripe;
    protected $shopify;
    protected $helper;

    public function __construct()
    {
        $this->stripe = new StripeClient(config('services.stripe.api_keys.secret_key'));
        $this->helper = new HelperController(); // Adjust based on your Shopify library
    }

    public function show(Request $request,$customerId)
    {
        $customer = Customer::where('shopify_customer_id',$customerId)->first();
        $data = [
            'customerId' => $customerId,
            'customer' => $customer,
            'shop' => isset($request->shop)?$request->shop:null
        ];
        return view('stripe-payment')->with($data);
    }

    public function store(Request $request)
    {
        $customerId = $request->input('customer_id');
        $stripeToken = $request->input('stripeToken');
        $session = $this->helper->getShop($request);
        try {
            // Create a Stripe customer
            $stripeCustomer = $this->stripe->customers->create([
                'source' => $stripeToken,
            ]);

            // Prepare Shopify GraphQL mutation
//            $query = <<<QUERY
//mutation customerPaymentMethodRemoteCreate(\$customerId: ID!, \$remoteReference: CustomerPaymentMethodRemoteInput!) {
//  customerPaymentMethodRemoteCreate(customerId: \$customerId, remoteReference: \$remoteReference) {
//    customerPaymentMethod {
//        customer{
//            id
//            displayName
//        }
//        revokedAt
//        revokedReason
//        instrument {
//          ... on CustomerCreditCard {
//            firstDigits
//            name
//            source
//            virtualLastDigits
//          }
//        }
//    }
//    userErrors {
//      field
//      message
//    }
//  }
//}
//QUERY;

//            $variables = [
//                'customerId' => "gid://shopify/Customer/".$customerId,
//                'remoteReference' => [
//                    "stripePaymentMethod"=>[
//                        'paymentMethodId' => $stripeCustomer->default_source,
//                        'customerId' => "gid://shopify/Customer/".$customerId,
//                    ]
//                ],
//            ];
            $query = <<<QUERY
mutation customerPaymentMethodCreditCardCreate(\$billingAddress: MailingAddressInput!, \$customerId: ID!, \$sessionId: String!) {
  customerPaymentMethodCreditCardCreate(billingAddress: \$billingAddress, customerId: \$customerId, sessionId: \$sessionId) {
    customerPaymentMethod {
      customer{
            id
            displayName
        }
        revokedAt
        revokedReason 
        instrument {
          ... on CustomerCreditCard {
            firstDigits
            name
            source
            virtualLastDigits
          }
        }
    }
    processing
    userErrors {
      field
      message
    }
  }
}
QUERY;

//            $variables = [
//                'customerId' => "gid://shopify/Customer/".$customerId,
//                'remoteReference' => [
//                    "stripePaymentMethod"=>[
//                        'paymentMethodId' => $stripeCustomer->default_source,
//                        'customerId' => "gid://shopify/Customer/".$customerId,
//                    ]
//                ],
//            ];

            $variables = [
                "billingAddress" => [
                    "address1" => "test",
                    "address2" => "test",
                    "city" => "new york",
                    "company" => "test",
                    "countryCode" => "US",
                    "firstName" => "Haseeb",
                    "lastName" => "Butt",
                    "phone" => "",
                    "provinceCode" => "NY",
                    "zip" => "10001",
                ],
                "customerId" => "gid://shopify/Customer/".$customerId,
                "sessionId" => $stripeCustomer->default_source,
            ];
//            dd($variables,$session);


            // Execute Shopify API call
            $response = $this->helper->getShopLatestApi_2025_4($session->shop)->graph($query, $variables);
            dd($response,$stripeCustomer,$variables);
            if (!empty($response['data']['customerPaymentMethodRemoteCreate']['userErrors'])) {
                return redirect()->back()->with('error', $response['data']['customerPaymentMethodRemoteCreate']['userErrors'][0]['message']);
            }

            return redirect()->route('payment.show', $customerId)->with('success', 'Payment method added successfully.');
        } catch (\Exception $e) {
            dd($e->getMessage());
            return redirect()->back()->with('error', 'Payment failed: ' . $e->getMessage());
        }
    }
}
?>