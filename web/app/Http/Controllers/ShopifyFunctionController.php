<?php

namespace App\Http\Controllers;

use App\Models\Customization;
use DateTime;
use DateTimeZone;
use Illuminate\Http\Request;
use Shopify\Clients\Graphql;

class ShopifyFunctionController extends Controller
{
    public $helper;

    function __construct()
    {
        $this->helper = new HelperController();
    }

    public function createUpdateCustomizationMethods($session)
    {
        $query = <<<QUERY
  query {
  shopifyFunctions(first: 100) {
    nodes {
      app {
        title
      }
      apiType
      title
      id
    }
  }
}
QUERY;
        $client = new Graphql($session->shop, $session->access_token);
        $response = $client->query($query);
        $response = $response->getDecodedBody();
        $response = json_decode(json_encode($response), false);

        if (isset($response) && isset($response->data) && isset($response->data->shopifyFunctions) &&
            isset($response->data->shopifyFunctions->nodes) && !empty($response->data->shopifyFunctions->nodes)) {
            foreach ($response->data->shopifyFunctions->nodes as $node) {
                if (isset($node->apiType) && $node->apiType == 'payment_customization' /*&& $node->app->title == "Checkout Blocks"*/) {
                    $session->payment_method_function_id = $node->id;
                    $session->save();
                } elseif (isset($node->apiType) && $node->apiType == 'delivery_customization' /*&& $node->app->title == "Checkout Blocks"*/) {
                    $session->delivery_method_function_id = $node->id;
                    $session->save();
                } elseif (isset($node->apiType) && $node->apiType == 'order_discounts' /*&& $node->app->title == "Checkout Blocks"*/) {
                    $session->order_discount_function_id = $node->id;
                    $session->save();
                } elseif (isset($node->apiType) && $node->apiType == 'shipping_discounts' /*&& $node->app->title == "Checkout Blocks"*/) {
                    $session->shipping_discount_function_id = $node->id;
                    $session->save();
                }
            }
        }
    }

    public function createUpdateCustomizationMethodsDBData($session, $all_customization_functions_query)
    {
        $existing_ids = [];
        $data = $all_customization_functions_query->data;
        if (isset($data->deliveryCustomizations) && isset($data->deliveryCustomizations->edges) && !empty($data->deliveryCustomizations->edges)) {
            foreach ($data->deliveryCustomizations->edges as $edge) {
                if (isset($edge->node)) {
                    array_push($existing_ids, $edge->node->id);
                    $customization = Customization::where('shopify_global_id', $edge->node->id)->first();
                    if (isset($customization)) {
                        $customization->status = isset($edge->node->enabled) && $edge->node->enabled == true ? 1 : 0;
                        $customization->title = isset($edge->node->title) ? $edge->node->title : null;
                        $customization->save();
                    }
                }
            }
        }
        if (isset($data->paymentCustomizations) && isset($data->paymentCustomizations->edges) && !empty($data->paymentCustomizations->edges)) {
            foreach ($data->paymentCustomizations->edges as $edge) {
                if (isset($edge->node)) {
                    array_push($existing_ids, $edge->node->id);
                    $customization = Customization::where('shopify_global_id', $edge->node->id)->first();
                    if (isset($customization)) {
                        $customization->status = isset($edge->node->enabled) && $edge->node->enabled == true ? 1 : 0;
                        $customization->title = isset($edge->node->title) ? $edge->node->title : null;
                        $customization->save();
                    }
                }
            }
        }
        if (isset($data->discountNodes) && isset($data->discountNodes->nodes) && !empty($data->discountNodes->nodes)) {

            foreach ($data->discountNodes->nodes as $node) {
                if (isset($node->discount) && !empty($node->discount) && isset($node->discount->discountId)) {
                    array_push($existing_ids, $node->discount->discountId);
                    $customization = Customization::where('shopify_global_id', $node->discount->discountId)->first();
                    if (isset($customization)) {
                        $discount_data = json_decode($customization->discount_data);
                        $res_end_at = $node->discount->endsAt;
                        $res_start_at = $node->discount->startsAt;
                        $res_status = $node->discount->status;
                        $end_date = null;
                        $end_time = null;

                        // Create a DateTime object from the string
                        $startDateTime = new DateTime($res_start_at, new DateTimeZone('UTC'));
                        $start_date = $startDateTime->format('Y-m-d');
                        $start_time = $startDateTime->format('g:i A');

                        if (isset($res_end_at)) {
                            // Create a DateTime object from the string
                            $endDateTime = new DateTime($res_end_at, new DateTimeZone('UTC'));
                            $end_date = $endDateTime->format('Y-m-d');
                            $end_time = $endDateTime->format('g:i A');

                            $discount_data->active_end_date = isset($end_date) ? $end_date : null;
                            $discount_data->active_end_time = isset($end_time) ? $end_time : null;
                        }

                        $discount_data->end_date = isset($end_date) && isset($end_time) ? 1 : 0;
                        $discount_data->active_start_date = isset($start_date) ? $start_date : null;
                        $discount_data->active_start_time = isset($start_time) ? $start_time : null;

                        $status = 0;
                        if (isset($res_status) && $res_status == 'ACTIVE') {
                            $status = 1;
                        } elseif (isset($res_status) && $res_status == 'SCHEDULED') {
                            $status = 2;
                        }

                        $customization->status = $status;
                        $customization->discount_data = json_encode($discount_data);
                        $customization->save();
                    }
                }
            }
        }

        $delete_customizations = Customization::whereNotIn('shopify_global_id', $existing_ids)->orWhereNull('shopify_global_id')->where('session_id', $session->id)->get();

        if (count($delete_customizations) > 0) {
            foreach ($delete_customizations as $delete_customization) {
                $delete_customization->delete();
            }
        }
    }

    public function activeDeactiveDeliveryMethodFunction($session = null, $customization)
    {

        $client = new Graphql($session->shop, $session->access_token);
        $deliveryCustomizationId = $session->delivery_method_function_id;

        if (isset($deliveryCustomizationId)) {
            $variable = [];
            $deliveryCustomizationMutationQuery = [];

            $deliveryCustomizationMutationQuery = <<<QUERY
mutation deliveryCustomizationActivation(\$enabled: Boolean!, \$ids: [ID!]!) {
  deliveryCustomizationActivation(enabled: \$enabled, ids: \$ids) {
    ids
    userErrors {
      field
      message
    }
  }
}
QUERY;
            $variable = [
                "enabled" => isset($customization->status) && $customization->status == 1 ? true : false,
                "ids" => [
                    $customization->shopify_global_id
                ],
            ];

            $query = ['query' => $deliveryCustomizationMutationQuery, 'variables' => $variable];

            $deliveryCustomizationMutationQueryResponse = $client->query($query);
            $deliveryCustomizationMutationQueryResponse = $deliveryCustomizationMutationQueryResponse->getDecodedBody();
            $deliveryCustomizationMutationQueryResponse = json_decode(json_encode($deliveryCustomizationMutationQueryResponse), false);

            $data = $deliveryCustomizationMutationQueryResponse;
            if (isset($data->data) && isset($data->data->deliveryCustomizationActivation) &&
                isset($data->data->deliveryCustomizationActivation->userErrors) && !empty($data->data->deliveryCustomizationActivation->userErrors)) {
                $customization->status = 0;
                $customization->save();

                return [
                    'status' => 'error',
                    'message' => isset($data->data->deliveryCustomizationActivation->userErrors[0]) ? $data->data->deliveryCustomizationActivation->userErrors[0]->message : "Try again!",
                ];
            } else {
                return [
                    'status' => 'success',
                    'message' => "Successfully updated!"
                ];
            }

        }
    }

    public function activeDeactivePaymentMethodFunction($session = null, $customization)
    {

        $client = new Graphql($session->shop, $session->access_token);
        $paymentCustomizationId = $session->payment_method_function_id;

        if (isset($paymentCustomizationId)) {

            $paymentCustomizationMutationQuery = <<<QUERY
mutation paymentCustomizationActivation(\$enabled: Boolean!, \$ids: [ID!]!) {
  paymentCustomizationActivation(enabled: \$enabled, ids: \$ids) {
    ids
    userErrors {
      field
      message
    }
  }
}
QUERY;
            $variable = [
                "enabled" => isset($customization->status) && $customization->status == 1 ? true : false,
                "ids" => [
                    $customization->shopify_global_id
                ],
            ];

            $query = ['query' => $paymentCustomizationMutationQuery, 'variables' => $variable];

            $paymentCustomizationMutationQueryResponse = $client->query($query);
            $paymentCustomizationMutationQueryResponse = $paymentCustomizationMutationQueryResponse->getDecodedBody();
            $paymentCustomizationMutationQueryResponse = json_decode(json_encode($paymentCustomizationMutationQueryResponse), false);

            $data = $paymentCustomizationMutationQueryResponse;
            if (isset($data->data) && isset($data->data->paymentCustomizationActivation) &&
                isset($data->data->paymentCustomizationActivation->userErrors) && !empty($data->data->paymentCustomizationActivation->userErrors)) {
                $customization->status = 0;
                $customization->save();

                return [
                    'status' => 'error',
                    'message' => isset($data->data->paymentCustomizationActivation->userErrors[0]) ? $data->data->paymentCustomizationActivation->userErrors[0]->message : "Try again!",
                ];
            } else {
                return [
                    'status' => 'success',
                    'message' => "Successfully updated!"
                ];
            }

        }
    }

    public function activeOrderDiscountAutomaticFunction($session = null, $customization)
    {

        $client = new Graphql($session->shop, $session->access_token);
        $orderDiscountId = $session->order_discount_function_id;

        if (isset($orderDiscountId)) {

            $orderDiscountMutationQuery = <<<QUERY
mutation discountAutomaticActivate(\$id: ID!) {
  discountAutomaticActivate(id: \$id) {
    automaticDiscountNode{
        automaticDiscount {
        ... on DiscountAutomaticApp {
          status
          startsAt
          endsAt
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
                "id" => $customization->shopify_global_id,
            ];

            $query = ['query' => $orderDiscountMutationQuery, 'variables' => $variable];

            $orderDiscountMutationQueryResponse = $client->query($query);
            $orderDiscountMutationQueryResponse = $orderDiscountMutationQueryResponse->getDecodedBody();
            $orderDiscountMutationQueryResponse = json_decode(json_encode($orderDiscountMutationQueryResponse), false);

            $data = $orderDiscountMutationQueryResponse;

            if (isset($data->data) && isset($data->data->discountAutomaticActivate) &&
                isset($data->data->discountAutomaticActivate->userErrors) && !empty($data->data->discountAutomaticActivate->userErrors)) {
                $customization->status = 0;
                $customization->save();

                return [
                    'status' => 'error',
                    'message' => isset($data->data->discountAutomaticActivate->userErrors[0]) ? $data->data->discountAutomaticActivate->userErrors[0]->message : "Try again!",
                ];
            } else {
                return [
                    'status' => 'success',
                    'message' => "Successfully updated!"
                ];
            }

        }
    }

    public function activeOrderDiscountCodeFunction($session = null, $customization)
    {

        $client = new Graphql($session->shop, $session->access_token);
        $orderDiscountId = $session->order_discount_function_id;

        if (isset($orderDiscountId)) {

            $orderDiscountMutationQuery = <<<QUERY
mutation discountCodeActivate(\$id: ID!) {
  discountCodeActivate(id: \$id) {
    codeDiscountNode{
        codeDiscount {
        ... on DiscountCodeBasic {
          status
          startsAt
          endsAt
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
                "id" => $customization->shopify_global_id,
            ];

            $query = ['query' => $orderDiscountMutationQuery, 'variables' => $variable];

            $orderDiscountMutationQueryResponse = $client->query($query);
            $orderDiscountMutationQueryResponse = $orderDiscountMutationQueryResponse->getDecodedBody();
            $orderDiscountMutationQueryResponse = json_decode(json_encode($orderDiscountMutationQueryResponse), false);

            $data = $orderDiscountMutationQueryResponse;

            if (isset($data->data) && isset($data->data->DiscountCodeBasic) &&
                isset($data->data->DiscountCodeBasic->userErrors) && !empty($data->data->DiscountCodeBasic->userErrors)) {
                $customization->status = 0;
                $customization->save();

                return [
                    'status' => 'error',
                    'message' => isset($data->data->DiscountCodeBasic->userErrors[0]) ? $data->data->DiscountCodeBasic->userErrors[0]->message : "Try again!",
                ];
            } else {
                return [
                    'status' => 'success',
                    'message' => "Successfully updated!"
                ];
            }

        }
    }

    public function deactiveOrderDiscountAutomaticFunction($session = null, $customization)
    {

        $client = new Graphql($session->shop, $session->access_token);
        $orderDiscountId = $session->order_discount_function_id;

        if (isset($orderDiscountId)) {

            $orderDiscountMutationQuery = <<<QUERY
mutation discountAutomaticDeactivate(\$id: ID!) {
  discountAutomaticDeactivate(id: \$id) {
    automaticDiscountNode{
        automaticDiscount {
        ... on DiscountAutomaticApp {
          status
          startsAt
          endsAt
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
                "id" => $customization->shopify_global_id,
            ];

            $query = ['query' => $orderDiscountMutationQuery, 'variables' => $variable];

            $orderDiscountMutationQueryResponse = $client->query($query);
            $orderDiscountMutationQueryResponse = $orderDiscountMutationQueryResponse->getDecodedBody();
            $orderDiscountMutationQueryResponse = json_decode(json_encode($orderDiscountMutationQueryResponse), false);

            $data = $orderDiscountMutationQueryResponse;

            if (isset($data->data) && isset($data->data->discountAutomaticDeactivate) &&
                isset($data->data->discountAutomaticDeactivate->userErrors) && !empty($data->data->discountAutomaticDeactivate->userErrors)) {
                $customization->status = 0;
                $customization->save();

                return [
                    'status' => 'error',
                    'message' => isset($data->data->discountAutomaticDeactivate->userErrors[0]) ? $data->data->discountAutomaticDeactivate->userErrors[0]->message : "Try again!",
                ];
            } else {
                return [
                    'status' => 'success',
                    'message' => "Successfully updated!"
                ];
            }

        }
    }

    public function deactiveOrderDiscountCodeFunction($session = null, $customization)
    {

        $client = new Graphql($session->shop, $session->access_token);
        $orderDiscountId = $session->order_discount_function_id;

        if (isset($orderDiscountId)) {

            $orderDiscountMutationQuery = <<<QUERY
mutation discountCodeDeactivate(\$id: ID!) {
  discountCodeDeactivate(id: \$id) {
    codeDiscountNode{
        codeDiscount {
        ... on DiscountCodeBasic {
          status
          startsAt
          endsAt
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
                "id" => $customization->shopify_global_id,
            ];

            $query = ['query' => $orderDiscountMutationQuery, 'variables' => $variable];

            $orderDiscountMutationQueryResponse = $client->query($query);
            $orderDiscountMutationQueryResponse = $orderDiscountMutationQueryResponse->getDecodedBody();
            $orderDiscountMutationQueryResponse = json_decode(json_encode($orderDiscountMutationQueryResponse), false);

            $data = $orderDiscountMutationQueryResponse;

            if (isset($data->data) && isset($data->data->discountCodeDeactivate) &&
                isset($data->data->discountCodeDeactivate->userErrors) && !empty($data->data->discountCodeDeactivate->userErrors)) {
                $customization->status = 0;
                $customization->save();

                return [
                    'status' => 'error',
                    'message' => isset($data->data->discountCodeDeactivate->userErrors[0]) ? $data->data->discountCodeDeactivate->userErrors[0]->message : "Try again!",
                ];
            } else {
                return [
                    'status' => 'success',
                    'message' => "Successfully updated!"
                ];
            }

        }
    }

    public function deleteDeliveryMethod($session = null, $customization)
    {

        $client = new Graphql($session->shop, $session->access_token);
        $deliveryCustomizationId = $session->delivery_method_function_id;

        if (isset($deliveryCustomizationId)) {

            $deliveryCustomizationMutationQuery = <<<QUERY
mutation deliveryCustomizationDelete(\$id: ID!) {
  deliveryCustomizationDelete(id: \$id) {
    deletedId
    userErrors {
      field
      message
    }
  }
}
QUERY;
            $variable = [
                "id" => $customization->shopify_global_id,
            ];

            $query = ['query' => $deliveryCustomizationMutationQuery, 'variables' => $variable];

            $deliveryCustomizationMutationQueryResponse = $client->query($query);
            $deliveryCustomizationMutationQueryResponse = $deliveryCustomizationMutationQueryResponse->getDecodedBody();
            $deliveryCustomizationMutationQueryResponse = json_decode(json_encode($deliveryCustomizationMutationQueryResponse), false);

            $data = $deliveryCustomizationMutationQueryResponse;
            if (isset($data->data) && isset($data->data->deliveryCustomizationDelete) &&
                isset($data->data->deliveryCustomizationDelete->userErrors) && !empty($data->data->deliveryCustomizationDelete->userErrors)) {
                return false;
            } else {
                return true;
            }

        }
    }

    public function deletePaymentMethod($session = null, $customization)
    {

        $client = new Graphql($session->shop, $session->access_token);
        $paymentCustomizationId = $session->payment_method_function_id;

        if (isset($paymentCustomizationId)) {

            $paymentCustomizationMutationQuery = <<<QUERY
mutation paymentCustomizationDelete(\$id: ID!) {
  paymentCustomizationDelete(id: \$id) {
    deletedId
    userErrors {
      field
      message
    }
  }
}
QUERY;
            $variable = [
                "id" => $customization->shopify_global_id,
            ];

            $query = ['query' => $paymentCustomizationMutationQuery, 'variables' => $variable];

            $paymentCustomizationMutationQueryResponse = $client->query($query);
            $paymentCustomizationMutationQueryResponse = $paymentCustomizationMutationQueryResponse->getDecodedBody();
            $paymentCustomizationMutationQueryResponse = json_decode(json_encode($paymentCustomizationMutationQueryResponse), false);

            $data = $paymentCustomizationMutationQueryResponse;
            if (isset($data->data) && isset($data->data->paymentCustomizationDelete) &&
                isset($data->data->paymentCustomizationDelete->userErrors)
                && !empty($data->data->paymentCustomizationDelete->userErrors)) {
                return false;
            } else {
                return true;
            }

        }
    }

    public function deleteOrderDiscountAutomatic($session = null, $customization)
    {
        try {

            $client = new Graphql($session->shop, $session->access_token);
            $orderDiscountId = $session->order_discount_function_id;

            if (isset($orderDiscountId)) {

                $orderDiscountMutationQuery = <<<QUERY
mutation discountAutomaticDelete(\$id: ID!) {
  discountAutomaticDelete(id: \$id) {
    deletedAutomaticDiscountId
    userErrors {
      field
      message
    }
  }
}
QUERY;
                $variable = [
                    "id" => $customization->shopify_global_id,
                ];

                $query = ['query' => $orderDiscountMutationQuery, 'variables' => $variable];

                $orderDiscountMutationQueryResponse = $client->query($query);
                $orderDiscountMutationQueryResponse = $orderDiscountMutationQueryResponse->getDecodedBody();
                $orderDiscountMutationQueryResponse = json_decode(json_encode($orderDiscountMutationQueryResponse), false);

                $data = $orderDiscountMutationQueryResponse;
                if (isset($data->data) && isset($data->data->discountAutomaticDelete) &&
                    isset($data->data->discountAutomaticDelete->userErrors) && !empty($data->data->discountAutomaticDelete->userErrors)) {
                    $message = $data->data->discountAutomaticDelete->userErrors[0]->message;
                    return [
                        'status'=>'error',
                        'message'=>$message
                    ];
                } else {
                    return [
                        'status'=>'success',
                        'message'=>"Successfully Deleted!"
                    ];
                }

            }
        }catch (\Exception $e) {
            $message = 'Error! '.$e->getMessage();
            return [
                'status'=>'error',
                'message'=>$message
            ];
        }
    }

    public function deleteOrderDiscountCode($session = null, $customization)
    {
        try {

            $client = new Graphql($session->shop, $session->access_token);
            $orderDiscountId = $session->order_discount_function_id;

            if (isset($orderDiscountId)) {

                $orderDiscountMutationQuery = <<<QUERY
mutation discountCodeDelete(\$id: ID!) {
  discountCodeDelete(id: \$id) {
    deletedCodeDiscountId
    userErrors {
      field
      message
    }
  }
}
QUERY;
                $variable = [
                    "id" => $customization->shopify_global_id,
                ];

                $query = ['query' => $orderDiscountMutationQuery, 'variables' => $variable];

                $orderDiscountMutationQueryResponse = $client->query($query);
                $orderDiscountMutationQueryResponse = $orderDiscountMutationQueryResponse->getDecodedBody();
                $orderDiscountMutationQueryResponse = json_decode(json_encode($orderDiscountMutationQueryResponse), false);

                $data = $orderDiscountMutationQueryResponse;
                if (isset($data->data) && isset($data->data->discountCodeDelete) &&
                    isset($data->data->discountCodeDelete->userErrors) && !empty($data->data->discountCodeDelete->userErrors)) {
                    $message = $data->data->discountCodeDelete->userErrors[0]->message;
                    return [
                        'status'=>'error',
                        'message'=>$message
                    ];
                } else {
                    return [
                        'status'=>'success',
                        'message'=>"Successfully Deleted!"
                    ];
                }

            }
        }catch (\Exception $e) {
            $message = 'Error! '.$e->getMessage();
            return [
                'status'=>'error',
                'message'=>$message
            ];
        }
    }

    public function createUpdateDeliveryMethodFunctions($session = null, $customization)
    {
        try {

            $client = new Graphql($session->shop, $session->access_token);
            $deliveryCustomizationId = $session->delivery_method_function_id;

            $api_type = 'create';

            if (isset($deliveryCustomizationId)) {
                if (isset($customization->shopify_global_id)) {
                    $deliveryCustomizationMutationQuery = <<<QUERY
mutation deliveryCustomizationUpdate(\$deliveryCustomization: DeliveryCustomizationInput!, \$id: ID!) {
  deliveryCustomizationUpdate(deliveryCustomization: \$deliveryCustomization, id: \$id) {
    deliveryCustomization {
       id
       enabled
       functionId
       title
    }
    userErrors {
      field
      message
    }
  }
}
QUERY;
                    $variable = [
                        "deliveryCustomization" => [
                            "enabled" => isset($customization->status) && $customization->status == 1 ? true : false,
                            "functionId" => $deliveryCustomizationId,
                            "title" => "$customization->title"
                        ],
                        "id" => "$customization->shopify_global_id"
                    ];
                    $api_type = 'update';
                } else {
                    $deliveryCustomizationMutationQuery = <<<QUERY
mutation deliveryCustomizationCreate(\$deliveryCustomization: DeliveryCustomizationInput!) {
  deliveryCustomizationCreate(deliveryCustomization: \$deliveryCustomization) {
    deliveryCustomization {
       id
       enabled
       functionId
       title
    }
    userErrors {
      field
      message
    }
  }
}
QUERY;
                    $variable = [
                        "deliveryCustomization" => [
                            "enabled" => isset($customization->status) && $customization->status == 1 ? true : false,
                            "functionId" => $deliveryCustomizationId,
                            "title" => "$customization->title"
                        ]
                    ];
                }

                $query = ['query' => $deliveryCustomizationMutationQuery, 'variables' => $variable];

                $deliveryCustomizationMutationQueryResponse = $client->query($query);
                $deliveryCustomizationMutationQueryResponse = $deliveryCustomizationMutationQueryResponse->getDecodedBody();
                $deliveryCustomizationMutationQueryResponse = json_decode(json_encode($deliveryCustomizationMutationQueryResponse), false);

                $deliveryCustomizationFunctionId = null;
                $data = $deliveryCustomizationMutationQueryResponse;

                if ($api_type == 'create') {
                    if (isset($data) && isset($data->data) && isset($data->data->deliveryCustomizationCreate)
                        && isset($data->data->deliveryCustomizationCreate->deliveryCustomization) &&
                        isset($data->data->deliveryCustomizationCreate->deliveryCustomization->id)
                    ) {
                        $deliveryCustomizationFunctionId = $data->data->deliveryCustomizationCreate->deliveryCustomization->id;
                    }
                } else {
                    if (isset($data) && isset($data->data) && isset($data->data->deliveryCustomizationUpdate)
                        && isset($data->data->deliveryCustomizationUpdate->deliveryCustomization) &&
                        isset($data->data->deliveryCustomizationUpdate->deliveryCustomization->id)
                    ) {
                        $deliveryCustomizationFunctionId = $data->data->deliveryCustomizationUpdate->deliveryCustomization->id;
                    }
                }

                if (isset($deliveryCustomizationFunctionId)) {

                    $shopify_function_id = intval(str_replace('gid://shopify/DeliveryCustomization/', '', $deliveryCustomizationFunctionId));
                    $db_customization = Customization::where(['id' => $customization->id, 'session_id' => $session->id])->first();
                    if ($db_customization == null) {
                        $db_customization = new Customization();
                    }
                    $db_customization->shopify_global_id = $deliveryCustomizationFunctionId;
                    $db_customization->shopify_function_id = $shopify_function_id;
                    $db_customization->session_id = $session->id;
                    $db_customization->status = isset($customization->status) && $customization->status == 1 ? 1 : 0;
                    $db_customization->save();
                    $function_collection_ids = isset($db_customization->function_collection_ids)
                        ? array_map(function ($id) {
                            return "gid://shopify/Collection/{$id}";
                        }, json_decode($db_customization->function_collection_ids))
                        : [];
                    $function_tags = isset($db_customization->function_tags)
                        ? json_decode($db_customization->function_tags)
                        : [];

                    unset($session['access_token']);

                    $data = [
                        'delivery_methods_data' => $db_customization,
                        'delivery_tag' => isset($db_customization->function_delivery_date) ? $db_customization->function_delivery_date : '',
                        'attribute' => isset($db_customization->function_attribute) ? $db_customization->function_attribute : '',
                        'collectionIds' => !empty($function_collection_ids) ? $function_collection_ids : [],
                        'tags' => $function_tags,
                        'session' => $session
                    ];
                    $data = json_encode(json_encode($data));

                    $setMetafieldQuery = <<<QUERY
mutation {
  metafieldsSet(metafields: [
    {
      ownerId: "$deliveryCustomizationFunctionId"
      namespace: "delivery_customization_metafield"
      key: "data"
      value: $data
      type: "json"
    }
  ]) {
    metafields {
      id
      key
      namespace
      value
      type
    }
    userErrors {
      message
    }
  }
}
QUERY;

                    $metafieldResponse = $client->query($setMetafieldQuery);
                    $metafieldResponse = $metafieldResponse->getDecodedBody();
                    $metafieldResponse = json_decode(json_encode($metafieldResponse), false);

                    if (isset($metafieldResponse->data) && isset($metafieldResponse->data->metafieldsSet) && isset($metafieldResponse->data->metafieldsSet->metafields)
                        && !empty($metafieldResponse->data->metafieldsSet->metafields)
                    ) {
                        $global_metafild_id = $metafieldResponse->data->metafieldsSet->metafields[0]->id;
                        $metafield_id = intval(str_replace('gid://shopify/Metafield/', '', $global_metafild_id));
                        $session->delivery_method_metafield_id = $metafield_id;
                        $session->save();
                        return true;
                    }
                    return false;
                } else {
                    return 'no delivery customization id found';
                }
            } else {
                return "no delivery customization function found!";
            }
        } catch (\Exception $e) {
            return $e->getMessage();
        }

    }

    public function createUpdatePaymentMethodFunctions($session = null, $customization)
    {
        try {

            $client = new Graphql($session->shop, $session->access_token);
            $paymentCustomizationId = $session->payment_method_function_id;

            if (isset($paymentCustomizationId)) {
                $api_type = 'create';

                if (isset($customization->shopify_global_id)) {
                    $paymentCustomizationMutationQuery = <<<QUERY
mutation paymentCustomizationUpdate(\$paymentCustomization: PaymentCustomizationInput!, \$id: ID!) {
  paymentCustomizationUpdate(paymentCustomization: \$paymentCustomization, id: \$id) {
    paymentCustomization {
      id
       enabled
       functionId
       title
    }
    userErrors {
      field
      message
    }
  }
}
QUERY;
                    $variable = [
                        "paymentCustomization" => [
                            "enabled" => isset($customization->status) && $customization->status == 1 ? true : false,
                            "functionId" => $paymentCustomizationId,
                            "title" => "$customization->title"
                        ],
                        "id" => "$customization->shopify_global_id"
                    ];
                    $api_type = 'update';
                } else {
                    $paymentCustomizationMutationQuery = <<<QUERY
mutation paymentCustomizationCreate(\$paymentCustomization: PaymentCustomizationInput!) {
  paymentCustomizationCreate(paymentCustomization: \$paymentCustomization) {
    paymentCustomization {
       id
       enabled
       functionId
       title
    }
    userErrors {
      field
      message
    }
  }
}
QUERY;
                    $variable = [
                        "paymentCustomization" => [
                            "enabled" => isset($customization->status) && $customization->status == 1 ? true : false,
                            "functionId" => $paymentCustomizationId,
                            "title" => "$customization->title"
                        ]
                    ];
                }

                $query = ['query' => $paymentCustomizationMutationQuery, 'variables' => $variable];

                $paymentCustomizationMutationQueryResponse = $client->query($query);
                $paymentCustomizationMutationQueryResponse = $paymentCustomizationMutationQueryResponse->getDecodedBody();
                $paymentCustomizationMutationQueryResponse = json_decode(json_encode($paymentCustomizationMutationQueryResponse), false);

                $paymentCustomizationFunctionId = null;
                $data = $paymentCustomizationMutationQueryResponse;

                if ($api_type == 'create') {
                    if (isset($data) && isset($data->data) && isset($data->data->paymentCustomizationCreate)
                        && isset($data->data->paymentCustomizationCreate->paymentCustomization) &&
                        isset($data->data->paymentCustomizationCreate->paymentCustomization->id)
                    ) {
                        $paymentCustomizationFunctionId = $data->data->paymentCustomizationCreate->paymentCustomization->id;
                    }
                } else {
                    if (isset($data) && isset($data->data) && isset($data->data->paymentCustomizationUpdate)
                        && isset($data->data->paymentCustomizationUpdate->paymentCustomization) &&
                        isset($data->data->paymentCustomizationUpdate->paymentCustomization->id)
                    ) {
                        $paymentCustomizationFunctionId = $data->data->paymentCustomizationUpdate->paymentCustomization->id;
                    }
                }

                if (isset($paymentCustomizationFunctionId)) {

                    $shopify_function_id = intval(str_replace('gid://shopify/PaymentCustomization/', '', $paymentCustomizationFunctionId));
                    $db_customization = Customization::where(['id' => $customization->id, 'session_id' => $session->id])->first();
                    if ($db_customization == null) {
                        $db_customization = new Customization();
                    }
                    $db_customization->shopify_global_id = $paymentCustomizationFunctionId;
                    $db_customization->shopify_function_id = $shopify_function_id;
                    $db_customization->session_id = $session->id;
                    $db_customization->status = isset($customization->status) && $customization->status == 1 ? 1 : 0;
                    $db_customization->save();
                    $function_collection_ids = isset($db_customization->function_collection_ids)
                        ? array_map(function ($id) {
                            return "gid://shopify/Collection/{$id}";
                        }, json_decode($db_customization->function_collection_ids))
                        : [];
                    $function_tags = isset($db_customization->function_tags)
                        ? json_decode($db_customization->function_tags)
                        : [];
                    unset($session['access_token']);
                    $data = [
                        'payment_methods_data' => $db_customization,
                        'delivery_tag' => isset($db_customization->function_delivery_date) ? $db_customization->function_delivery_date : '',
                        'attribute' => isset($db_customization->function_attribute) ? $db_customization->function_attribute : '',
                        'collectionIds' => !empty($function_collection_ids) ? $function_collection_ids : [],
                        'tags' => $function_tags,
                        'session' => $session
                    ];
                    $data = json_encode(json_encode($data));

                    $setMetafieldQuery = <<<QUERY
mutation {
  metafieldsSet(metafields: [
    {
      ownerId: "$paymentCustomizationFunctionId"
      namespace: "payment_customization_metafield"
      key: "data"
      value: $data
      type: "json"
    }
  ]) {
    metafields {
      id
      key
      namespace
      value
      type
    }
    userErrors {
      message
    }
  }
}
QUERY;

                    $metafieldResponse = $client->query($setMetafieldQuery);
                    $metafieldResponse = $metafieldResponse->getDecodedBody();
                    $metafieldResponse = json_decode(json_encode($metafieldResponse), false);
                    if (isset($metafieldResponse->data) && isset($metafieldResponse->data->metafieldsSet) && isset($metafieldResponse->data->metafieldsSet->metafields)
                        && !empty($metafieldResponse->data->metafieldsSet->metafields)
                    ) {
                        $global_metafild_id = $metafieldResponse->data->metafieldsSet->metafields[0]->id;
                        $metafield_id = intval(str_replace('gid://shopify/Metafield/', '', $global_metafild_id));
                        $session->payment_method_metafield_id = $metafield_id;
                        $session->save();
                        return true;
                    }
                    return false;
                } else {
                    return false;
                }
            } else {
                return false;
            }
        } catch (\Exception $e) {
            return false;
        }

    }

    public function createUpdateOrderAndShippingDiscountAutomaticFunctions($session = null, $customization)
    {
        try {

            $client = new Graphql($session->shop, $session->access_token);

            $orderDiscountId = null;
            if($customization->customization_type === 'order_discount'){
                $orderDiscountId = $session->order_discount_function_id;
            }else{
                $orderDiscountId = $session->shipping_discount_function_id;
            }

            $discount_data = isset($customization->discount_data) ? json_decode($customization->discount_data) : null;

            $startDate = null;
            $endDate = null;
            if (isset($discount_data) && isset($discount_data->active_start_date) &&
                isset($discount_data) && isset($discount_data->active_start_time)) {
                $date = $discount_data->active_start_date; // format: YYYY-MM-DD
                $time = $discount_data->active_start_time; // format: h:i A
                $dateTimeString = $date . ' ' . $time;
                $dateTime = new DateTime($dateTimeString);
                $dateTime->setTimezone(new DateTimeZone('UTC'));
                $startDate = $dateTime->format('Y-m-d\TH:i:s\Z');
            }

            if (isset($discount_data) && isset($discount_data->end_date) && $discount_data->end_date === 1
                && isset($discount_data) && isset($discount_data->active_end_date) &&
                isset($discount_data) && isset($discount_data->active_end_time)) {
                $date = $discount_data->active_end_date; // format: YYYY-MM-DD
                $time = $discount_data->active_end_time; // format: h:i A
                $dateTimeString = $date . ' ' . $time;
                $dateTime = new DateTime($dateTimeString);
                $dateTime->setTimezone(new DateTimeZone('UTC'));
                $endDate = $dateTime->format('Y-m-d\TH:i:s\Z');
            }

            if (isset($orderDiscountId)) {
                $api_type = 'create';

                if (isset($customization->shopify_global_id)) {
                    $orderDiscountMutationQuery = <<<QUERY
  mutation discountAutomaticAppUpdate(\$automaticAppDiscount: DiscountAutomaticAppInput!, \$id: ID!) {
    discountAutomaticAppUpdate(automaticAppDiscount: \$automaticAppDiscount,id: \$id) {
      userErrors {
        field
        message
      }
      automaticAppDiscount {
        discountId
        title
        startsAt
        endsAt
        status
        appDiscountType {
          appKey
          functionId
        }
        combinesWith {
          orderDiscounts
          productDiscounts
          shippingDiscounts
        }
      }
    }
  }
QUERY;

                    $variables = [
                        "automaticAppDiscount" => [
                            "title" => optional($discount_data)->discount_message,
                            "functionId" => $orderDiscountId,
                            "combinesWith" => [
                                "orderDiscounts" => $customization->customization_type === 'order_discount' ? false : !empty($discount_data->combinations) && in_array('order_discounts', $discount_data->combinations),
                                "shippingDiscounts" => $customization->customization_type === 'shipping_discount' ? false : !empty($discount_data->combinations) && in_array('shipping_discounts', $discount_data->combinations),
                                "productDiscounts" => !empty($discount_data->combinations) && in_array('product_discounts', $discount_data->combinations),
                            ],
                            "startsAt" => isset($startDate) ? $startDate : null,
                            "endsAt" => isset($endDate) ? $endDate : null,
                        ],
                        "id" => "$customization->shopify_global_id"
                    ];
                    $api_type = $customization->shopify_global_id;
                } else {
                    $orderDiscountMutationQuery = <<<QUERY
  mutation discountAutomaticAppCreate(\$automaticAppDiscount: DiscountAutomaticAppInput!) {
    discountAutomaticAppCreate(automaticAppDiscount: \$automaticAppDiscount) {
      userErrors {
        field
        message
      }
      automaticAppDiscount {
        discountId
        title
        startsAt
        endsAt
        status
        appDiscountType {
          appKey
          functionId
        }
        combinesWith {
          orderDiscounts
          productDiscounts
          shippingDiscounts
        }
      }
    }
  }
QUERY;
                    $variables = [
                        "automaticAppDiscount" => [
                            "title" => optional($discount_data)->discount_message,
                            "functionId" => $orderDiscountId,
                            "combinesWith" => [
                                "orderDiscounts" => $customization->customization_type === 'order_discount' ? false : !empty($discount_data->combinations) && in_array('order_discounts', $discount_data->combinations),
                                "shippingDiscounts" => $customization->customization_type === 'shipping_discount' ? false : !empty($discount_data->combinations) && in_array('shipping_discounts', $discount_data->combinations),
                                "productDiscounts" => !empty($discount_data->combinations) && in_array('product_discounts', $discount_data->combinations),
                            ],
                            "startsAt" => isset($startDate) ? $startDate : null,
                            "endsAt" => isset($endDate) ? $endDate : null,
                        ],
                    ];
                }

                $query = ['query' => $orderDiscountMutationQuery, 'variables' => $variables];

                $orderMutationQueryResponse = $client->query($query);

                $orderMutationQueryResponse = $orderMutationQueryResponse->getDecodedBody();
                $orderMutationQueryResponse = json_decode(json_encode($orderMutationQueryResponse), false);

                $orderDiscountFunctionId = null;
                $data = $orderMutationQueryResponse;

                if ($api_type == 'create') {
                    if (isset($data) && isset($data->data) && isset($data->data->discountAutomaticAppCreate)
                        && isset($data->data->discountAutomaticAppCreate->automaticAppDiscount) &&
                        isset($data->data->discountAutomaticAppCreate->automaticAppDiscount->discountId)
                    ) {
                        $orderDiscountFunctionId = $data->data->discountAutomaticAppCreate->automaticAppDiscount->discountId;
                    }
                } else {
                    if (isset($data) && isset($data->data) && isset($data->data->discountAutomaticAppUpdate)
                        && isset($data->data->discountAutomaticAppUpdate->automaticAppDiscount) &&
                        isset($data->data->discountAutomaticAppUpdate->automaticAppDiscount->discountId)
                    ) {
                        $orderDiscountFunctionId = $data->data->discountAutomaticAppUpdate->automaticAppDiscount->discountId;
                    }
                }

                if (isset($orderDiscountFunctionId)) {

                    $shopify_function_id = intval(str_replace('gid://shopify/DiscountAutomaticNode/', '', $orderDiscountFunctionId));

                    $db_customization = Customization::where(['id' => $customization->id, 'session_id' => $session->id])->first();
                    $res_status = null;
                    if ($api_type == 'create') {
                        $res_status = $data->data->discountAutomaticAppCreate->automaticAppDiscount->status;
                    } else {
                        $res_status = $data->data->discountAutomaticAppUpdate->automaticAppDiscount->status;
                    }

                    $status = 0;
                    if (isset($res_status) && $res_status == 'ACTIVE') {
                        $status = 1;
                    } elseif (isset($res_status) && $res_status == 'SCHEDULED') {
                        $status = 2;
                    }
                    if ($db_customization == null) {
                        $db_customization = new Customization();
                    }
                    $db_customization->shopify_global_id = $orderDiscountFunctionId;
                    $db_customization->shopify_function_id = $shopify_function_id;
                    $db_customization->session_id = $session->id;
                    $db_customization->status = $status;
                    $db_customization->save();
                    $function_collection_ids = isset($db_customization->function_collection_ids)
                        ? array_map(function ($id) {
                            return "gid://shopify/Collection/{$id}";
                        }, json_decode($db_customization->function_collection_ids))
                        : [];
                    $function_tags = isset($db_customization->function_tags)
                        ? json_decode($db_customization->function_tags)
                        : [];
                    unset($session['access_token']);

                    $data = [
                        'discount_data' => $db_customization,
                        'delivery_tag' => isset($db_customization->function_delivery_date) ? $db_customization->function_delivery_date : '',
                        'attribute' => isset($db_customization->function_attribute) ? $db_customization->function_attribute : '',
                        'collectionIds' => !empty($function_collection_ids) ? $function_collection_ids : [],
                        'tags' => $function_tags,
                        'session' => $session
                    ];
                    $data = json_encode(json_encode($data));

                    $namespace = "shipping_discount_metafield";
                    if($customization->customization_type === 'order_discount'){
                        $namespace = "order_discount_metafield";
                    }

                    $setMetafieldQuery = <<<QUERY
mutation {
  metafieldsSet(metafields: [
    {
      ownerId: "$orderDiscountFunctionId"
      namespace: "$namespace"
      key: "data"
      value: $data
      type: "json"
    }
  ]) {
    metafields {
      id
      key
      namespace
      value
      type
    }
    userErrors {
      message
    }
  }
}
QUERY;

                    $metafieldResponse = $client->query($setMetafieldQuery);
                    $metafieldResponse = $metafieldResponse->getDecodedBody();
                    $metafieldResponse = json_decode(json_encode($metafieldResponse), false);
                    if (isset($metafieldResponse->data) && isset($metafieldResponse->data->metafieldsSet) && isset($metafieldResponse->data->metafieldsSet->metafields)
                        && !empty($metafieldResponse->data->metafieldsSet->metafields)
                    ) {
                        $global_metafild_id = $metafieldResponse->data->metafieldsSet->metafields[0]->id;
                        $metafield_id = intval(str_replace('gid://shopify/Metafield/', '', $global_metafild_id));

                        if($customization->customization_type === 'order_discount'){
                            $session->order_discount_metafield_id = $metafield_id;
                        }else{
                            $session->shipping_discount_metafield_id = $metafield_id;
                        }

                        $session->save();

                        $message = "Successfully Done!";
                        return [
                            'status'=>'success',
                            'message'=>$message
                        ];
                    }
                    $message = $metafieldResponse->data->metafieldsSet->userErrors[0]->message;
                    return [
                        'status'=>'error',
                        'message'=>$message
                    ];
                } else {
                    $message = '';
                    if ($api_type == 'create') {
                        $message = $orderMutationQueryResponse->data->discountAutomaticAppCreate->userErrors[0]->message;
                    }else{
                        $message = $orderMutationQueryResponse->data->discountAutomaticAppUpdate->userErrors[0]->message;
                    }
                    return [
                        'status'=>'error',
                        'message'=>$message
                    ];
                }
            } else {
                $message = "No order discount ID found!";
                return [
                    'status'=>'error',
                    'message'=>$message
                ];
            }
        } catch (\Exception $e) {

            return [
                'status'=>'error',
                'message'=>"Error: ".$e->getLine().":".$e->getMessage()
            ];
        }

    }

    public function createUpdateOrderAndShippingDiscountCodeFunctions($session = null, $customization)
    {
        try {

            $client = new Graphql($session->shop, $session->access_token);
            $orderDiscountId = null;
            if($customization->customization_type === 'order_discount'){
                $orderDiscountId = $session->order_discount_function_id;
            }else{
                $orderDiscountId = $session->shipping_discount_function_id;
            }

            $discount_data = isset($customization->discount_data) ? json_decode($customization->discount_data) : null;

            $startDate = null;
            $endDate = null;
            if (isset($discount_data) && isset($discount_data->active_start_date) &&
                isset($discount_data) && isset($discount_data->active_start_time)) {
                $date = $discount_data->active_start_date; // format: YYYY-MM-DD
                $time = $discount_data->active_start_time; // format: h:i A
                $dateTimeString = $date . ' ' . $time;
                $dateTime = new DateTime($dateTimeString);
                $dateTime->setTimezone(new DateTimeZone('UTC'));
                $startDate = $dateTime->format('Y-m-d\TH:i:s\Z');
            }

            if (isset($discount_data) && isset($discount_data->end_date) && $discount_data->end_date === 1
                && isset($discount_data) && isset($discount_data->active_end_date) &&
                isset($discount_data) && isset($discount_data->active_end_time)) {
                $date = $discount_data->active_end_date; // format: YYYY-MM-DD
                $time = $discount_data->active_end_time; // format: h:i A
                $dateTimeString = $date . ' ' . $time;
                $dateTime = new DateTime($dateTimeString);
                $dateTime->setTimezone(new DateTimeZone('UTC'));
                $endDate = $dateTime->format('Y-m-d\TH:i:s\Z');
            }

            $customerSelection = [];

            if (!empty($discount_data->customer_eligibility) && !empty($discount_data->specific_customers) && in_array('specific_customers', $discount_data->customer_eligibility)) {
                $customerSelection['customers'] = [
                    'add' => $discount_data->specific_customers
                ];
                $customerSelection['customerSegments'] = null;
                $customerSelection['all'] = false;
            } elseif (!empty($discount_data->customer_eligibility) && !empty($discount_data->specific_customers_segments) && in_array('specific_customer_segments', $discount_data->customer_eligibility)) {
                $customerSelection['customerSegments'] = [
                    'add' => $discount_data->specific_customers_segments
                ];
                $customerSelection['customers'] = null;
                $customerSelection['all'] = false;
            } elseif (!empty($discount_data->customer_eligibility) && in_array('all_customers', $discount_data->customer_eligibility)) {
                $customerSelection['all'] = true;
                $customerSelection['customers'] = null;
                $customerSelection['customerSegments'] = null;
            }

// Check and add the 'customers' key if the condition is met

            if (isset($orderDiscountId)) {
                $api_type = 'create';

                if (isset($customization->shopify_global_id)) {
                    $orderDiscountMutationQuery = <<<QUERY
  mutation discountCodeAppUpdate(\$codeAppDiscount: DiscountCodeAppInput!, \$id: ID!) {
  discountCodeAppUpdate(codeAppDiscount: \$codeAppDiscount, id: \$id) {
    codeAppDiscount {
      discountId
      title
      appDiscountType {
        description
        functionId
      }
      combinesWith {
        orderDiscounts
        productDiscounts
        shippingDiscounts
      }
      codes(first: 100) {
        nodes {
          code
        }
      }
      status
      usageLimit
    }
    userErrors {
      field
      message
    }
  }
}
QUERY;

                    $variables = [
                        "codeAppDiscount" => [
                            "title" => optional(json_decode(optional($customization)->discount_data))->discount_code,
                            "code" => optional(json_decode(optional($customization)->discount_data))->discount_code,
                            "functionId" => $orderDiscountId,
                            "appliesOncePerCustomer" => isset($discount_data) && isset($discount_data->maximum_discount_uses)
                            && !empty($discount_data->maximum_discount_uses) && in_array('per_customer_limit', $discount_data->maximum_discount_uses) ? true : false,
                            "usageLimit" => isset($discount_data) && isset($discount_data->maximum_discount_uses)
                            && !empty($discount_data->maximum_discount_uses) && in_array('total_limit', $discount_data->maximum_discount_uses)
                            && isset($discount_data->maximum_discount_uses_total_limit) ? intval($discount_data->maximum_discount_uses_total_limit) : null,
                            "combinesWith" => [
                                "orderDiscounts" => $customization->customization_type === 'order_discount' ? false : !empty($discount_data->combinations) && in_array('order_discounts', $discount_data->combinations),
                                "shippingDiscounts" => $customization->customization_type === 'shipping_discount' ? false : !empty($discount_data->combinations) && in_array('shipping_discounts', $discount_data->combinations),
                                "productDiscounts" => !empty($discount_data->combinations) && in_array('product_discounts', $discount_data->combinations),
                            ],
                            "customerSelection" => !empty($customerSelection) ? $customerSelection : null,
                            "startsAt" => isset($startDate) ? $startDate : null,
                            "endsAt" => isset($endDate) ? $endDate : null,
                        ],
                        "id" => "$customization->shopify_global_id"
                    ];
                    $api_type = 'update';
                } else {
                    $orderDiscountMutationQuery = <<<QUERY
mutation discountCodeAppCreate(\$codeAppDiscount: DiscountCodeAppInput!) {
  discountCodeAppCreate(codeAppDiscount: \$codeAppDiscount) {
    codeAppDiscount {
      discountId
      title
      appDiscountType {
        description
        functionId
      }
      combinesWith {
        orderDiscounts
        productDiscounts
        shippingDiscounts
      }
      codes(first: 100) {
        nodes {
          code
        }
      }
      status
      usageLimit
    }
    userErrors {
      field
      message
    }
  }
}
QUERY;
                    $variables = [
                        "codeAppDiscount" => [
                            "title" => optional(json_decode(optional($customization)->discount_data))->discount_code,
                            "code" => optional(json_decode(optional($customization)->discount_data))->discount_code,
                            "functionId" => $orderDiscountId,
                            "appliesOncePerCustomer" => isset($discount_data) && isset($discount_data->maximum_discount_uses)
                            && !empty($discount_data->maximum_discount_uses) && in_array('per_customer_limit', $discount_data->maximum_discount_uses) ? true : false,
                            "usageLimit" => isset($discount_data) && isset($discount_data->maximum_discount_uses)
                            && !empty($discount_data->maximum_discount_uses) && in_array('total_limit', $discount_data->maximum_discount_uses)
                            && isset($discount_data->maximum_discount_uses_total_limit) ? intval($discount_data->maximum_discount_uses_total_limit) : null,
                            "combinesWith" => [
                                "orderDiscounts" => $customization->customization_type === 'order_discount' ? false : !empty($discount_data->combinations) && in_array('order_discounts', $discount_data->combinations),
                                "shippingDiscounts" => $customization->customization_type === 'shipping_discount' ? false : !empty($discount_data->combinations) && in_array('shipping_discounts', $discount_data->combinations),
                                "productDiscounts" => !empty($discount_data->combinations) && in_array('product_discounts', $discount_data->combinations),
                            ],
                            "customerSelection" => !empty($customerSelection) ? $customerSelection : null,
                            "startsAt" => isset($startDate) ? $startDate : null,
                            "endsAt" => isset($endDate) ? $endDate : null,
                        ],
                    ];
                }
                $query = ['query' => $orderDiscountMutationQuery, 'variables' => $variables];

                $orderMutationQueryResponse = $client->query($query);
                $orderMutationQueryResponse = $orderMutationQueryResponse->getDecodedBody();
                $orderMutationQueryResponse = json_decode(json_encode($orderMutationQueryResponse), false);

                $orderDiscountFunctionId = null;
                $data = $orderMutationQueryResponse;

                if ($api_type == 'create') {
                    if (isset($data) && isset($data->data) && isset($data->data->discountCodeAppCreate)
                        && isset($data->data->discountCodeAppCreate->codeAppDiscount) &&
                        isset($data->data->discountCodeAppCreate->codeAppDiscount->discountId)
                    ) {
                        $orderDiscountFunctionId = $data->data->discountCodeAppCreate->codeAppDiscount->discountId;
                    }
                } else {
                    if (isset($data) && isset($data->data) && isset($data->data->discountCodeAppUpdate)
                        && isset($data->data->discountCodeAppUpdate->codeAppDiscount) &&
                        isset($data->data->discountCodeAppUpdate->codeAppDiscount->discountId)
                    ) {
                        $orderDiscountFunctionId = $data->data->discountCodeAppUpdate->codeAppDiscount->discountId;
                    }
                }
                if (isset($orderDiscountFunctionId)) {

                    $shopify_function_id = intval(str_replace('gid://shopify/DiscountCodeNode/', '', $orderDiscountFunctionId));

                    $db_customization = Customization::where(['id' => $customization->id, 'session_id' => $session->id])->first();
                    if ($api_type == 'create') {
                        $res_status = $data->data->discountCodeAppCreate->codeAppDiscount->status;
                    } else {
                        $res_status = $data->data->discountCodeAppUpdate->codeAppDiscount->status;
                    }
                    $status = 0;
                    $res_status = null;
                    if (isset($res_status) && $res_status == 'ACTIVE') {
                        $status = 1;
                    } elseif (isset($res_status) && $res_status == 'SCHEDULED') {
                        $status = 2;
                    }
                    if ($db_customization == null) {
                        $db_customization = new Customization();
                    }
                    $db_customization->shopify_global_id = $orderDiscountFunctionId;
                    $db_customization->shopify_function_id = $shopify_function_id;
                    $db_customization->session_id = $session->id;
                    $db_customization->status = $status;

                    $db_customization->save();
                    $function_collection_ids = isset($db_customization->function_collection_ids)
                        ? array_map(function ($id) {
                            return "gid://shopify/Collection/{$id}";
                        }, json_decode($db_customization->function_collection_ids))
                        : [];
                    $function_tags = isset($db_customization->function_tags)
                        ? json_decode($db_customization->function_tags)
                        : [];
                    unset($session['access_token']);

                    $data = [
                        'discount_data' => $db_customization,
                        'delivery_tag' => isset($db_customization->function_delivery_date) ? $db_customization->function_delivery_date : '',
                        'attribute' => isset($db_customization->function_attribute) ? $db_customization->function_attribute : '',
                        'collectionIds' => !empty($function_collection_ids) ? $function_collection_ids : [],
                        'tags' => $function_tags,
                        'session' => $session
                    ];
                    $data = json_encode(json_encode($data));

                    $namespace = "shipping_discount_metafield";
                    if($customization->customization_type === 'order_discount'){
                        $namespace = "order_discount_metafield";
                    }

                    $setMetafieldQuery = <<<QUERY
mutation {
  metafieldsSet(metafields: [
    {
      ownerId: "$orderDiscountFunctionId"
      namespace: "$namespace"
      key: "data"
      value: $data
      type: "json"
    }
  ]) {
    metafields {
      id
      key
      namespace
      value
      type
    }
    userErrors {
      message
    }
  }
}
QUERY;

                    $metafieldResponse = $client->query($setMetafieldQuery);
                    $metafieldResponse = $metafieldResponse->getDecodedBody();
                    $metafieldResponse = json_decode(json_encode($metafieldResponse), false);
                    if (isset($metafieldResponse->data) && isset($metafieldResponse->data->metafieldsSet) && isset($metafieldResponse->data->metafieldsSet->metafields)
                        && !empty($metafieldResponse->data->metafieldsSet->metafields)
                    ) {
                        $global_metafild_id = $metafieldResponse->data->metafieldsSet->metafields[0]->id;
                        $metafield_id = intval(str_replace('gid://shopify/Metafield/', '', $global_metafild_id));
                        if($customization->customization_type === 'order_discount'){
                            $session->order_discount_metafield_id = $metafield_id;
                        }else{
                            $session->shipping_discount_metafield_id = $metafield_id;
                        }
                        $session->save();
                        return [
                            'status'=>'success',
                            'message'=>"Successfully Done!"
                        ];
                    }
                    $message = $metafieldResponse->data->metafieldsSet->userErrors[0]->message;
                    return [
                        'status'=>'error',
                        'message'=>$message
                    ];
                } else {
                    $message = '';
                    if ($api_type == 'create') {
                        $message = $orderMutationQueryResponse->data->discountCodeAppCreate->userErrors[0]->message;
                    }else{
                        $message = $orderMutationQueryResponse->data->discountCodeAppUpdate->userErrors[0]->message;
                    }

                    return [
                        'status'=>'error',
                        'message'=>$message
                    ];
                }


            } else {
//                return 5;
                $message = "No order discount ID found!";
                return [
                    'status'=>'error',
                    'message'=>$message
                ];
            }
        } catch (\Exception $e) {
            return [
                'status'=>'error',
                'message'=>"Error: ".$e->getMessage()
            ];
        }

    }

}
