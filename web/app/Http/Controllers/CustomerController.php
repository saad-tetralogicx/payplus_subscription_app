<?php

namespace App\Http\Controllers;

use App\Models\Customer;
use App\Models\CustomerAddress;
use App\Models\ErrorMessage;
use App\Models\Segment;
use App\Models\Session;
use App\Models\SubscriptionContractLine;
use App\Models\WholesaleSignupForm;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Shopify\Clients\Graphql;

class CustomerController extends Controller
{

    public $helper;

    function __construct()
    {
        $this->helper = new HelperController();
    }

    public function all_customers(Request $request)
    {
        $session = $this->helper->getShop($request);
        $customers = Customer::where('session_id', $session->id)->whereNotNull('name')
            ->where('name', '!=', '')->newQuery();
        if (isset($request->search) && $request->search != "") {
            $customers->where('name', 'like', '%' . $request->search . '%');
        }
        if (isset($request->search_tag) && $request->search_tag != "") {
            $customers->where('tags', 'like', '%' . $request->search_tag . '%');
        }
        $customers = $customers->orderBy('created_at', 'desc')->take(30)->get();

        $data = [
            'all_customers' => $customers,
            'search_tag' => $request->search_tag,
            'search' => $request->search,
        ];
        return response()->json($data);
    }

    public function subscription_customers(Request $request)
    {
        
        $session = $this->helper->getShop($request);
        $customers = Customer::withCount([
            'has_subscriptions' => function ($p) {
                $p->where('contractStatus', 'ACTIVE');
            }
        ])
            ->where('session_id', $session->id)->whereNotNull('name')
            ->where('name', '!=', '')->newQuery();
        if (isset($request->search) && $request->search != "") {
            $customers->where(function ($query) use ($request) {
                $query->where('name', 'like', '%' . $request->search . '%')
                    ->orWhere('email', 'like', '%' . $request->search . '%'); // Search in email too
            });
        }
        if (isset($request->search_tag) && $request->search_tag != "") {
            $customers->where('tags', 'like', '%' . $request->search_tag . '%');
        }
        $customers = $customers->orderBy('created_at', 'desc')->paginate(30);

        $data = [
            'all_customers' => $customers,
            'search_tag' => $request->search_tag,
            'search' => $request->search,
        ];
        return response()->json($data);
    }

    public function subscription_customer_detail(Request $request, $shopify_customer_id)
    {
        
        $session = $this->helper->getShop($request);
        $customer = Customer::with([
            'orders' => function ($query) {
                $query->where('isSubscriptionOrder', 1);
            },
            'orders.line_items',
            'has_subscriptions',
            'has_subscriptions.subscription_lines',
        ])
            ->where('session_id', $session->id)
            ->whereNotNull('name')
            ->where('name', '!=', '')
            ->where('shopify_customer_id', $shopify_customer_id)->first();


        $subscriptions = SubscriptionContractLine::with(
            'subscription_contract'
        )->where('session_id', $session->id)->whereHas('subscription_contract', function ($p) use ($customer) {
            $p->where('shopify_customer_id', $customer->shopify_customer_id);
        })->get();


        $data = [
            'customer' => $customer,
            'subscriptions' => $subscriptions,
            'search_tag' => $request->search_tag,
            'search' => $request->search,
        ];
        return response()->json($data);
    }

    public function all_segments(Request $request)
    {
        
        $session = $this->helper->getShop($request);
        $segments = Segment::where('session_id', $session->id)->newQuery();
        if (isset($request->search) && $request->search != "") {
            $segments->where('title', 'like', '%' . $request->search . '%');
        }
        $segments = $segments->orderBy('created_at', 'desc')->take(30)->get();

        $data = [
            'all_segments' => $segments,
        ];
        return response()->json($data);
    }

    public function sync_customers(Request $request)
    {
        try {

            $session = $this->helper->getShop($request);
            $this->syncStoreCustomersGraphql($session->id);
            return response()->json([
                'status' => 'success'
            ]);
        } catch (\Exception $exception) {
            return response()->json([
                'status' => 'error'
            ]);
        }
    }

    public function syncStoreCustomersGraphql($session_id = null)
    {
        $session = null;
        if ($session_id == null) {
            $session = Session::first();
        }else{
            $session = Session::find($session_id);
        }

        if (isset($session)) {
            $nextPageInfo = true;
            $cursor = null;
            while ($nextPageInfo) {
                if ($cursor == null) {
                    $params = 'first: 180, reverse: true';
                } else {
                    $params = 'first: 180, reverse: true, after: "' . $cursor . '"';
                }
                $query = <<<QUERY
query MyQuery {
  customers($params) {
    edges {
      cursor
      node {
        amountSpent {
          amount
          currencyCode
        }
        createdAt
        displayName
        email
        firstName
        id
        lastName
        lastOrder {
          id
          name
        }
        note
        phone
        state
        tags
        verifiedEmail
        validEmailAddress
        numberOfOrders
        addresses(first: 50) {
          address1
          address2
          city
          company
          country
          countryCodeV2
          firstName
          id
          lastName
          name
          phone
          province
          provinceCode
          zip
        }
        defaultAddress {
          address1
          address2
          city
          company
          country
          countryCodeV2
          id
          lastName
          name
          phone
          province
          provinceCode
          zip
          firstName
        }
        updatedAt
      }
    }
    pageInfo {
      endCursor
      hasNextPage
      hasPreviousPage
      startCursor
    }
  }
}
QUERY;

                $res = $this->helper->getShopLatestApi_2025_1($session->shop)->graph($query);

                if ($res['errors'] == false) {
                    $res = json_decode(json_encode($res['body']['data']), false);

                    if (isset($res) && isset($res->customers)) {
                        if (isset($res->customers->pageInfo) && isset($res->customers->pageInfo->hasNextPage)) {
                            $nextPageInfo = $res->customers->pageInfo->hasNextPage;
                        } else {
                            $nextPageInfo = false;
                        }

                        $customers = isset($res->customers->edges) && !empty($res->customers->edges) ? $res->customers->edges : null;
                        if (isset($customers) && !empty($customers)) {
                            foreach ($customers as $customer) {
                                $cursor = $customer->cursor;
                                $this->createUpdateCustomerGraphql($customer->node, $session);
                            }
                        }else{
                            $nextPageInfo = false;
                        }
                    } else {
                        $nextPageInfo = false;
                    }
                }else{
                    $nextPageInfo = false;
                }
            }
        }

    }

    public function sync_segments(Request $request)
    {
        try {

            $session = $this->helper->getShop($request);

            $this->syncStoreSegments($session->id);

            dd('done');
            return redirect()->back()->with('error', 'Customer sync failed!');
        } catch (Exception $exception) {
            dd($exception->getMessage());
            return redirect()->back()->with('error', $exception->getMessage());
        }
    }

    public function syncStoreSegments($session_id)
    {
        $session = Session::find($session_id);
        if (isset($session)) {
            $query = <<<QUERY
query MyQuery {
  segments(first: 250) {
    nodes {
      name
      id
    }
  }
}
QUERY;
            $existing_ids = [];
            $client = new Graphql($session->shop, $session->access_token);
            $response = $client->query($query);
            $response = $response->getDecodedBody();
            $response = json_decode(json_encode($response), false);
            if (isset($response->data) && isset($response->data->segments) && isset($response->data->segments->nodes)
                && !empty($response->data->segments->nodes)) {
                foreach ($response->data->segments->nodes as $node) {
                    array_push($existing_ids, $node->id);
                    $this->createUpdateSegment($node, $session);
                }
            }
            if (!empty($existing_ids)) {
                $delete_segments = Segment::whereNotIn('shopify_segment_id', $existing_ids)->where('session_id', $session->id)->get();
                if ($delete_segments->count()) {
                    foreach ($delete_segments as $delete_segment) {
                        $delete_segment->delete();
                    }
                }
            } else {
                $delete_segments = Segment::where('session_id', $session->id)->get();
                if ($delete_segments->count()) {
                    foreach ($delete_segments as $delete_segment) {
                        $delete_segment->delete();
                    }
                }
            }
        }

    }

    public function createUpdateSegment($node, $session)
    {
        $segment = Segment::where('session_id', $session->id)->where('shopify_segment_id', $node->id)->first();
        if ($segment == null) {
            $segment = new Segment();
        }
        $segment->session_id = $session->id;
        $segment->shopify_segment_id = $node->id;
        $segment->title = $node->name;
        $segment->save();
    }

    public function createUpdateCustomerGraphql($customer, $session)
    {
        try {
            $customer_id = intval(explode('gid://shopify/Customer/',$customer->id)[1]);

            $db_customer = Customer::where('shopify_customer_id', $customer_id)->first();
            if ($db_customer == null) {
                $db_customer = new Customer();
            }

            $db_customer->shopify_customer_id = $customer_id;
            $db_customer->session_id = $session->id;
            $db_customer->email = $customer->email;
            $db_customer->first_name = $customer->firstName;
            $db_customer->last_name = $customer->lastName;
            $db_customer->tags = isset($customer->tags) && !empty($customer->tags) ? implode(', ',$customer->tags) : null;
            $db_customer->name = optional($customer)->firstName . " " . optional($customer)->lastName;
            $db_customer->is_registered = isset($customer->state) && strtolower($customer->state) == 'enabled' ? 1 : 0;
            if (isset($customer->defaultAddress)) {
                $defaultAddress = $customer->defaultAddress;
                $address_id = null;
                if (preg_match('/MailingAddress\/(\d+)\?/', $defaultAddress->id, $matches)) {
                    $address_id = intval($matches[1]);
                }

                $convertedDefaultAddress = [
                    "id" => $address_id, // Replace with your desired ID value
                    "customer_id" => $customer_id, // Replace with your desired customer ID
                    "first_name" => $defaultAddress->firstName ?? null,
                    "last_name" => $defaultAddress->lastName ?? null,
                    "company" => $defaultAddress->company ?? null,
                    "address1" => $defaultAddress->address1 ?? null,
                    "address2" => $defaultAddress->address2 ?? null,
                    "city" => $defaultAddress->city ?? null,
                    "province" => $defaultAddress->province ?? null,
                    "country" => $defaultAddress->country ?? null,
                    "zip" => $defaultAddress->zip ?? null,
                    "phone" => $defaultAddress->phone ?? null,
                    "name" => $defaultAddress->name ?? null,
                    "province_code" => $defaultAddress->provinceCode ?? null,
                    "country_code" => $defaultAddress->countryCodeV2 ?? null,
                    "country_name" => $defaultAddress->country ?? null,
                    "default" => true, // Default value
                ];
                $db_customer->default_address = json_encode($convertedDefaultAddress);
                if (isset($defaultAddress->phone)) {
                    $db_customer->phone = $defaultAddress->phone;
                } else {
                    $db_customer->phone = null;
                }
            } else {
                $db_customer->default_address = null;
                $db_customer->phone = null;
            }
            $db_customer->created_at = Carbon::createFromTimeString($customer->createdAt)->format('Y-m-d H:i:s');
            $db_customer->updated_at = Carbon::createFromTimeString($customer->updatedAt)->format('Y-m-d H:i:s');
            $db_customer->save();

            $this->customerAddresses($session, $db_customer, $customer);

            $this->paymentMethods($session, $db_customer, $customer);

        } catch (\Exception $e) {
            $error_log = new ErrorMessage();
            $error_log->message = 'customer Create catch222: ' . ($e->getMessage());
            $error_log->save();
        }
    }

    public function createUpdateCustomer($customer, $session)
    {
        try {

            $db_customer = Customer::where('shopify_customer_id', $customer->id)->first();
            if ($db_customer == null) {
                $db_customer = new Customer();
            }

            $db_customer->shopify_customer_id = $customer->id;
            $db_customer->session_id = $session->id;
            $db_customer->email = $customer->email;
            $db_customer->first_name = $customer->first_name;
            $db_customer->last_name = $customer->last_name;
            $db_customer->tags = isset($customer->tags) ? $customer->tags : null;
            $db_customer->name = optional($customer)->first_name . " " . optional($customer)->last_name;
            $db_customer->is_registered = isset($customer->state) && $customer->state == 'enabled' ? 1 : 0;
            if (isset($customer->default_address)) {
                $db_customer->default_address = json_encode($customer->default_address);
                if (isset($customer->default_address->phone)) {
                    $db_customer->phone = optional(optional($customer)->default_address)->phone;
                } elseif (isset($customer->phone)) {
                    $db_customer->phone = $customer->phone;
                } else {
                    $db_customer->phone = null;
                }
            } else {
                $db_customer->default_address = null;
                if (isset($customer->phone)) {
                    $db_customer->phone = $customer->phone;
                } else {
                    $db_customer->phone = null;
                }
            }
            $db_customer->created_at = Carbon::createFromTimeString($customer->created_at)->format('Y-m-d H:i:s');
            $db_customer->updated_at = Carbon::createFromTimeString($customer->updated_at)->format('Y-m-d H:i:s');
            $db_customer->save();

            $customer_response = null;
            $res = $this->getCustomerDetail($session->shop,$db_customer->shopify_customer_id);
            if ($res['errors'] == false) {
                $res = json_decode(json_encode($res['body']['data']), false);
                $customer_response = $res->customer;
            }

            $this->customerAddresses($session, $db_customer, $customer_response);

            $this->paymentMethods($session, $db_customer, $customer);

        } catch (\Exception $e) {
            $error_log = new ErrorMessage();
            $error_log->message = 'customer Create catch222: ' . ($e->getMessage());
            $error_log->save();
        }
    }

    public function customerAddresses($session, $db_customer, $customer_response)
    {
        $existingCustomerAddresses = CustomerAddress::where('shopify_customer_id', $db_customer->shopify_customer_id)
            ->pluck('id')->toArray();
        $defaultAddressId = null;
        if (isset($customer_response->defaultAddress)) {
            $defaultAddress = $customer_response->defaultAddress;

            if (preg_match('/MailingAddress\/(\d+)\?/', $defaultAddress->id, $matches)) {
                $defaultAddressId = intval($matches[1]);
            }
        }

        $incomingCustomerAddresses = [];
        $addresses = isset($customer_response->addresses) && !empty($customer_response->addresses) ? $customer_response->addresses : null;
        if (isset($addresses) && !empty($addresses)) {

            if (isset($addresses) && !empty($addresses)) {
                foreach ($addresses as $address) {
                    $address_id = null;
                    if (preg_match('/MailingAddress\/(\d+)\?/', $address->id, $matches)) {
                        $address_id = intval($matches[1]);
                    }
                    $convertedAddress = [
                        "id" => $address_id, // Replace with your desired ID value
                        "customer_id" => $db_customer->shopify_customer_id, // Replace with your desired customer ID
                        "first_name" => $address->firstName ?? null,
                        "last_name" => $address->lastName ?? null,
                        "company" => $address->company ?? null,
                        "address1" => $address->address1 ?? null,
                        "address2" => $address->address2 ?? null,
                        "city" => $address->city ?? null,
                        "province" => $address->province ?? null,
                        "country" => $address->country ?? null,
                        "zip" => $address->zip ?? null,
                        "phone" => $address->phone ?? null,
                        "name" => $address->name ?? null,
                        "province_code" => $address->provinceCode ?? null,
                        "country_code" => $address->countryCodeV2 ?? null,
                        "country_name" => $address->country ?? null,
                        "default" => $defaultAddressId == $address_id ? 1 : 0, // Default value
                    ];

                    $db_address = CustomerAddress::where('session_id', $session->id)
                        ->where('shopify_customer_id', $db_customer->shopify_customer_id)
                        ->where('shopify_address_id', $address_id)
                        ->first();
                    if ($db_address == null) {
                        $db_address = new CustomerAddress();
                    }
                    $db_address->session_id = $session->id;
                    $db_address->customer_id = $db_customer->id;
                    $db_address->shopify_address_id = $address_id;
                    $db_address->shopify_customer_id = $db_customer->shopify_customer_id;
                    $db_address->data = isset($convertedAddress) ? json_encode($convertedAddress) : null;
                    $db_address->default = $defaultAddressId == $address_id ? 1 : 0;
                    $db_address->save();

                    $incomingCustomerAddresses[] = $db_address->id;
                }

                $deletedCustomerAddresses = array_diff($existingCustomerAddresses, $incomingCustomerAddresses);
                if (!empty($deletedCustomerAddresses)) {
                    CustomerAddress::whereIn('id', $deletedCustomerAddresses)->delete();
                }
            } else {
                $db_addresses = CustomerAddress::where('session_id', $session->id)
                    ->where('shopify_customer_id', $db_customer->shopify_customer_id)->get();
                if ($db_addresses->count()) {
                    foreach ($db_addresses as $db_address) {
                        $db_address->delete();
                    }
                }
            }
        }
    }

    public function getCustomerDetail($shop,$customerId){
        $query = <<<QUERY
{
  customer(id: "gid://shopify/Customer/$customerId") {
    amountSpent {
          amount
          currencyCode
        }
        createdAt
        displayName
        email
        firstName
        id
        lastName
        lastOrder {
          id
          name
        }
        note
        phone
        state
        tags
        verifiedEmail
        validEmailAddress
        numberOfOrders
        addresses(first: 50) {
          address1
          address2
          city
          company
          country
          countryCodeV2
          firstName
          id
          lastName
          name
          phone
          province
          provinceCode
          zip
        }
        defaultAddress {
          address1
          address2
          city
          company
          country
          countryCodeV2
          id
          lastName
          name
          phone
          province
          provinceCode
          zip
          firstName
        }
        updatedAt
  }
}
QUERY;
        $res = $this->helper->getShopLatestApi_2025_1($shop)->graph($query);
        return $res;
    }

    public function paymentMethods($session, $db_customer, $customer_response)
    {

        $query = <<<QUERY
query MyQuery {
  customer(id: "gid://shopify/Customer/$db_customer->shopify_customer_id") {
    id
    paymentMethods(first: 10) {
      nodes {
        id
        instrument {
          ... on CustomerCreditCard {
            firstDigits
            source
            brand
            expiresSoon
            expiryMonth
            expiryYear
            isRevocable
            lastDigits
            maskedNumber
            name
            virtualLastDigits
            billingAddress {
              address1
              city
              country
              countryCode
              firstName
              lastName
              province
              provinceCode
              zip
            }
          }
          ... on CustomerPaypalBillingAgreement {
            paypalAccountEmail
            inactive
            isRevocable
            billingAddress {
              address1
              city
              country
              countryCode
              name
              province
              provinceCode
              zip
            }
          }
          ... on CustomerShopPayAgreement {
            __typename
            expiresSoon
            expiryMonth
            expiryYear
            inactive
            isRevocable
            lastDigits
            maskedNumber
            name
          }
        }
        revokedAt
        revokedReason
      }
    }
    events(first: 20) {
      nodes {
        message
        id
        criticalAlert
        createdAt
        attributeToUser
        attributeToApp
        appTitle
      }
    }
  }
}
QUERY;

        $response = $this->helper->getShopLatestApi_2025_1($session->shop)->graph($query);

        $response = json_decode(json_encode($response), false);
        if (isset($response->body) && isset($response->body->data) && isset($response->body->data->customer)
        ) {
            if (isset($response->body->data->customer->paymentMethods) && isset($response->body->data->customer->paymentMethods->nodes)) {
                $paymentMethods = $response->body->data->customer->paymentMethods->nodes;
                $db_customer->paymentMethods = isset($paymentMethods) && !empty($paymentMethods) ? json_encode($paymentMethods) : null;
            } else {
                $db_customer->paymentMethods = null;
            }

            if (isset($response->body->data->customer->events) && isset($response->body->data->customer->events->nodes)) {
                $events = $response->body->data->customer->events->nodes;
                $db_customer->events = isset($events) && !empty($events) ? json_encode($events) : null;
            } else {
                $db_customer->events = null;
            }

            $db_customer->save();
        }
    }

    public function customerAddressDelete(Request $request, $session = null)
    {

        $query = <<<QUERY
  mutation updateCustomerMetafields(\$input: CustomerInput!) {
    customerUpdate(input: \$input) {
      customer {
        id
        addresses{
            id
            address1
            address2
        }
      }
      userErrors {
        message
        field
      }
    }
  }
QUERY;

        $customer_id = "$request->customer_id";
        $shopify_address_id = "$request->address_id";

        if (isset($customer_id) && $customer_id != "" && isset($shopify_address_id) && $shopify_address_id != "") {
            $customer_addresses = CustomerAddress::where('shopify_customer_id', $customer_id)
                ->where('shopify_address_id', '!=', $shopify_address_id)->get();

            $address_array = [];
            if (!empty($customer_addresses)) {
                foreach ($customer_addresses as $customer_address) {
                    $data = json_decode($customer_address->data);
                    array_push($address_array, [
                        "address1" => isset($data->address1) ? $data->address1 : null,
                        "address2" => isset($data->address2) ? $data->address2 : null,
                        "city" => isset($data->city) ? $data->city : null,
                        "company" => isset($data->company) ? $data->company : null,
                        "countryCode" => isset($data->countryCode) ? $data->countryCode : null,
                        "firstName" => isset($data->firstName) ? $data->firstName : null,
                        "lastName" => isset($data->lastName) ? $data->lastName : null,
                        "phone" => isset($data->phone) ? $data->phone : null,
                        "provinceCode" => isset($data->provinceCode) ? $data->provinceCode : null,
                        "zip" => isset($data->zip) ? $data->zip : null
                    ]);
                }
            }

            $variables = [
                "input" => [
                    "id" => "gid://shopify/Customer/$customer_id",
                    "addresses" => $address_array
                ]
            ];
            $customer_res = $this->helper->getShopLatestApi_2025_1($session->shop)->graph($query, $variables);
            $customer_res = json_decode(json_encode($customer_res['body']), false);
            if (isset($customer_res->data) && isset($customer_res->data->customerUpdate) && isset($customer_res->data->customerUpdate->customer)) {
                return response()->json([
                    'status' => 'success',
                    'message' => 'Customer address updated!'
                ]);
            }
        }
        return response()->json([
            'status' => 'error',
            'message' => 'Error! Customer address not updated!'
        ]);
    }

    public function customerAddressUpdate(Request $request, $session = null)
    {

        $query = <<<QUERY
  mutation updateCustomerMetafields(\$input: CustomerInput!) {
    customerUpdate(input: \$input) {
      customer {
        id
        firstName
        lastName
        email
        phone
      }
      userErrors {
        message
        field
      }
    }
  }
QUERY;

        $customer_id = "$request->customer_id";
        if (isset($customer_id) && $customer_id != "") {
            $variables = [
                "input" => [
                    "id" => "gid://shopify/Customer/$customer_id",
                    "firstName" => isset($request->firstName) ? $request->firstName : null,
                    "lastName" => isset($request->lastName) ? $request->lastName : null,
                    "email" => isset($request->email) ? $request->email : null,
                    "phone" => isset($request->phone) ? $request->phone : null,
                ]
            ];
            $customer_res = $this->helper->getShopLatestApi_2025_1($session->shop)->graph($query, $variables);
            $customer_res = json_decode(json_encode($customer_res['body']), false);
            if (isset($customer_res->data) && isset($customer_res->data->customerUpdate) && isset($customer_res->data->customerUpdate->customer)) {
                if (!empty($customer_res->data->customerUpdate->userErrors)) {
                    return response()->json([
                        'status' => 'error',
                        'message' => "Erorr!: " . $customer_res->data->customerUpdate->userErrors[0]->message
                    ]);
                }
                return response()->json([
                    'status' => 'success',
                    'message' => 'Customer updated!'
                ]);
            }
        }
        return response()->json([
            'status' => 'error',
            'message' => 'Error! Customer not updated!'
        ]);
    }

}
