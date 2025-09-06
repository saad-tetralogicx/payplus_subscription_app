<?php

namespace App\Http\Controllers;

use App\Models\Session;
use Gnikyt\BasicShopifyAPI\BasicShopifyAPI;
use Gnikyt\BasicShopifyAPI\Options;

class HelperController extends Controller
{
    public function getShop($request)
    {
        $session_obj = $request->get('shopifySession');
        if($session_obj){
            $session = Session::where('shop', $session_obj->getShop())->first();
        }else{
            $session = Session::where('shop','demo-all-in-one-commerce.myshopify.com')->first();
            if($session == null){
                $session = Session::first();
            }
        }
        return $session;
    }

    public function getShopApi($shop_name)
    {
        $session = Session::where('shop',$shop_name)->first();
        // Create options for the API
        $options = new Options();
        $options->setType(true);
        $options->setVersion(env('SHOPIFY_API_VERSION'));
        $options->setApiKey(env('SHOPIFY_API_KEY'));
        $options->setApiSecret(env('SHOPIFY_API_SECRET'));
        $options->setApiPassword($session->access_token);

        // Create the client and session
        $api = new BasicShopifyAPI($options);
        $api->setSession(new \Gnikyt\BasicShopifyAPI\Session($session->shop));

        return $api;
    }

    public function getShopLatestApi($shop_name)
    {
        $session = Session::where('shop',$shop_name)->first();
        // Create options for the API
        $options = new Options();
        $options->setType(true);
        $options->setVersion('2024-10');
        $options->setApiKey(env('SHOPIFY_API_KEY'));
        $options->setApiSecret(env('SHOPIFY_API_SECRET'));
        $options->setApiPassword($session->access_token);

        // Create the client and session
        $api = new BasicShopifyAPI($options);
        $api->setSession(new \Gnikyt\BasicShopifyAPI\Session($session->shop));

        return $api;
    }

    public function getShopLatestApi_2025_1($shop_name)
    {
        $session = Session::where('shop',$shop_name)->first();
        // Create options for the API
        $options = new Options();
        $options->setType(true);
        $options->setVersion('2025-01');
        $options->setApiKey(env('SHOPIFY_API_KEY'));
        $options->setApiSecret(env('SHOPIFY_API_SECRET'));
        $options->setApiPassword($session->access_token);

        // Create the client and session
        $api = new BasicShopifyAPI($options);
        $api->setSession(new \Gnikyt\BasicShopifyAPI\Session($session->shop));

        return $api;
    }

    public function getShopLatestApi_2025_4($shop_name)
    {
        $session = Session::where('shop',$shop_name)->first();
        // Create options for the API
        $options = new Options();
        $options->setType(true);
        $options->setVersion('2025-04');
        $options->setApiKey(env('SHOPIFY_API_KEY'));
        $options->setApiSecret(env('SHOPIFY_API_SECRET'));
        $options->setApiPassword($session->access_token);

        // Create the client and session
        $api = new BasicShopifyAPI($options);
        $api->setSession(new \Gnikyt\BasicShopifyAPI\Session($session->shop));

        return $api;
    }

    public function getOrderDetailGraphql($session_name, $order_id)
    {
        $helper_controller = new HelperController();
        $query = <<<QUERY
query MyQuery {
  shop {
    name
  }
  order(id: "gid://shopify/Order/$order_id") {
    email
    statusPageUrl
    currencyCode
    sourceIdentifier
    subtotalLineItemsQuantity
    tags
    test
    name
    totalPrice
    totalReceived
    totalRefunded
    totalShippingPrice
    totalTax
    cartDiscountAmount
    subtotalPrice
    customer {
      email
      displayName
      firstName
      lastName
    }
    lineItems(first: 50) {
      nodes {
        discountedTotal
        discountedUnitPrice
        originalUnitPrice
        totalDiscount
        contract {
          appAdminUrl
          customer {
            email
            displayName
            firstName
            id
            lastName
            note
            numberOfOrders
            paymentMethods(first: 10) {
              nodes {
                revokedReason
                revokedAt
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
                }
                id
              }
            }
            phone
            productSubscriberStatus
            state
            tags
            updatedAt
            validEmailAddress
            verifiedEmail
          }
          createdAt
          currencyCode
          customerPaymentMethod(showRevoked: true) {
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
              }
              ... on CustomerPaypalBillingAgreement {
                paypalAccountEmail
                inactive
                isRevocable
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
          deliveryMethod {
            ... on SubscriptionDeliveryMethodLocalDelivery {
              __typename
              address {
                address1
                address2
                city
                company
                country
                countryCode
                firstName
                lastName
                name
                phone
                province
                provinceCode
                zip
              }
            }
            ... on SubscriptionDeliveryMethodPickup {
              __typename
              pickupOption {
                code
                description
                presentmentTitle
                title
              }
            }
            ... on SubscriptionDeliveryMethodShipping {
              __typename
              address {
                address1
                address2
                city
                company
                country
                countryCode
                firstName
                lastName
                name
                phone
                province
                provinceCode
                zip
              }
              shippingOption {
                code
                presentmentTitle
                description
                title
                carrierService {
                  name
                  id
                  formattedName
                }
              }
            }
          }
          deliveryPolicy {
            interval
            intervalCount
            anchors {
              cutoffDay
              day
              month
              type
            }
          }
          deliveryPrice {
            amount
            currencyCode
          }
          discounts(first: 10) {
            nodes {
              id
              recurringCycleLimit
              rejectionReason
              targetType
              title
              type
              usageCount
              value {
                ... on SubscriptionDiscountFixedAmountValue {
                  __typename
                  amount {
                    amount
                    currencyCode
                  }
                  appliesOnEachItem
                }
                ... on SubscriptionDiscountPercentageValue {
                  __typename
                  percentage
                }
              }
            }
          }
          id
          lastPaymentStatus
          linesCount {
            count
            precision
          }
          nextBillingDate
          note
          status
          updatedAt
        }
        discountAllocations {
          allocatedAmount {
            amount
            currencyCode
          }
          allocatedAmountSet {
            presentmentMoney {
              amount
              currencyCode
            }
            shopMoney {
              amount
              currencyCode
            }
          }
          discountApplication {
            index
            targetType
            value {
              ... on MoneyV2 {
                __typename
                amount
                currencyCode
              }
              ... on PricingPercentageValue {
                __typename
                percentage
              }
            }
          }
        }
        fulfillableQuantity
        id
        fulfillmentStatus
        image {
          altText
          id
          src
        }
        name
        originalTotal
        quantity
        refundableQuantity
        requiresShipping
        restockable
        sku
        title
        taxable
        variant {
          id
          barcode
          compareAtPrice
          createdAt
          inventoryPolicy
          inventoryQuantity
          legacyResourceId
          price
          selectedOptions {
            name
            value
          }
          sku
          taxCode
          taxable
          title
          sellingPlanGroupsCount {
            count
            precision
          }
          sellingPlanGroups(first: 10) {
            nodes {
              id
              description
              createdAt
              merchantCode
              name
              options
              position
              productsCount {
                count
                precision
              }
            }
          }
        }
        vendor
        variantTitle
        sellingPlan {
          name
          sellingPlanId
        }
      }
    }
    shippingAddress {
      address1
      address2
      city
      company
      country
      countryCode
      countryCodeV2
      firstName
      id
      lastName
      longitude
      latitude
      name
      phone
      province
      provinceCode
      zip
    }
    events(first: 50) {
      nodes {
        id
        message
        createdAt
        appTitle
        attributeToApp
        attributeToUser
        criticalAlert
      }
    }
  }
}

QUERY;

        $response = $helper_controller->getShopLatestApi_2025_1($session_name)->graph($query);

        if ($response['errors'] == false) {
            $res = json_decode(json_encode($response['body']['data']), false);
            if (isset($res->order)) {
                return $res;
            }
        }
        return false;
    }

    public function deleteProductVariant($shop, $product_id, $variantId)
    {
        $query = <<<QUERY
mutation bulkDeleteProductVariants(\$productId: ID!, \$variantsIds: [ID!]!) {
  productVariantsBulkDelete(productId: \$productId, variantsIds: \$variantsIds) {
    product {
      id
      title
    }
    userErrors {
      field
      message
    }
  }
}
QUERY;

        $variables = [
            "productId" => "gid://shopify/Product/$product_id",
            "variantsIds" => ["gid://shopify/ProductVariant/$variantId"],
        ];

        $this->getShopLatestApi($shop)->graph($query, $variables);

    }

    public function productDelete($shop, $product_id)
    {
        $query = <<<QUERY
mutation {
productDelete(input: {id: "gid://shopify/Product/$product_id"}) {
  deletedProductId
  userErrors {
    field
    message
  }
}
}
QUERY;

        $res = $this->getShopLatestApi_2025_1($shop)->graph($query);
        $res = json_decode(json_encode($res['body']), false);
        if (isset($res) && isset($res->data) && isset($res->data->productDelete) && isset($res->data->productDelete->deletedProductId)) {
            return $res->data->productDelete->deletedProductId;
        } else {
            return null;
        }

    }

    public function createProduct($shop, $variables)
    {

        $query = <<<QUERY
  mutation createProductMetafields(\$input: ProductInput!) {
    productCreate(input: \$input) {
      product {
        id
      }
      userErrors {
        message
        field
      }
    }
  }
QUERY;
        $variables = [
            "input" => [
                "title" => "Samples",
                'vendor' => 'Samples',
                'productType' => 'Samples',
                'status' => 'ACTIVE',
            ],
        ];
        $res = $this->getShopLatestApi($shop)->graph($query, $variables);

        $res = json_decode(json_encode($res['body']), false);
        if (isset($res) && isset($res->data) && isset($res->data->productCreate) && isset($res->data->productCreate->product)) {
            $productId = intval(explode('gid://shopify/Product/', $res->data->productCreate->product->id)[1]);
            $publishId = $this->getOnlineStore($shop);
            if (isset($publishId)) {
                $this->assignPublishStore($shop, $productId, $publishId);
            }
            return $productId;
        } else {
            return null;
        }

    }

    public function getProduct($shop, $product_id)
    {

        $query = <<<QUERY
query MyQuery {
  product(id: "gid://shopify/Product/$product_id") {
    id
  }
}
QUERY;

        $res = $this->getShopLatestApi($shop)->graph($query);
        $res = json_decode(json_encode($res['body']), false);
        if (isset($res) && isset($res->data) && isset($res->data->product)) {
            return intval(explode('gid://shopify/Product/', $res->data->product->id)[1]);
        } else {
            return null;
        }

    }

    public function shopDetailSubscription($shop)
    {

        $query = <<<QUERY
query MyQuery {
  currentAppInstallation {
    id
    activeSubscriptions {
      id
      name
      status
      test
      returnUrl
      trialDays
      createdAt
      currentPeriodEnd
    }
  }
}
QUERY;

        $res = $this->getShopLatestApi_2025_1($shop)->graph($query);
        $res = json_decode(json_encode($res['body']), false);
        if (isset($res) && isset($res->data)
            && isset($res->data->currentAppInstallation)
            && isset($res->data->currentAppInstallation->activeSubscriptions)
        ) {
            return $res->data->currentAppInstallation->activeSubscriptions;

        } else {
            return null;
        }

    }

    public function productDetail($shop, $product_id)
    {

        $query = <<<QUERY
query MyQuery {
  product(id: "gid://shopify/Product/$product_id") {
    id
    handle
    isGiftCard
    productType
    status
    tags
    title
    vendor
    variants(first: 100) {
      nodes {
        id
        image {
          id
          src
        }
        inventoryQuantity
        price
        inventoryItem {
        id
                sku
              tracked
              requiresShipping
              measurement{
                weight{
                    value
                    unit
                }
              }
            provinceCodeOfOrigin
            inventoryLevels(first: 10) {
              nodes {
                quantities(names: "available") {
                    name
                    quantity
                    id
                }
                location {
                  id
                  fulfillmentService {
                    serviceName
                  }
                }
              }
            }
          }
        taxCode
        taxable
        title
        displayName
        barcode
        availableForSale
        compareAtPrice
      }
    }
    totalVariants
    totalInventory
    tracksInventory
    options(first: 10) {
      name
      id
      values
      optionValues {
        id
        name
      }
    }
    featuredImage {
      id
    }
    descriptionHtml
    bodyHtml
  }
}
QUERY;

        $res = $this->getShopLatestApi_2025_1($shop)->graph($query);
        $res = json_decode(json_encode($res['body']), false);
        if (isset($res) && isset($res->data) && isset($res->data->product)) {
            return $res->data->product;
        } else {
            return null;
        }

    }

    public function variantDetail($shop, $variant_id)
    {

        $query = <<<QUERY
query GetProductVariant(\$id: ID!) {
  productVariant(id: \$id) {
    id
    title
    availableForSale
    barcode
    compareAtPrice
    createdAt
    barcode
    inventoryItem {
      tracked
      measurement {
        weight {
          value
          unit
        }
      }
      sku
      requiresShipping
      id
      countryCodeOfOrigin
    }
    selectedOptions {
      name
      value
    }
  }
}
QUERY;
        $variable = [
            "id" => "gid://shopify/ProductVariant/" . $variant_id
        ];

        $res = $this->getShopLatestApi_2025_1($shop)->graph($query, $variable);
        $res = json_decode(json_encode($res['body']), false);
        if (isset($res) && isset($res->data) && isset($res->data->productVariant)) {
            return $res->data->productVariant;
        } else {
            return null;
        }

    }

    public function createProductImage($shop, $productid, $imagesrc = null)
    {
        if (isset($imagesrc)) {
            $query = <<<QUERY
  mutation productCreateMedia(\$media: [CreateMediaInput!]!, \$productId: ID!) {
    productCreateMedia(media: \$media, productId: \$productId) {
      media {
        alt
        mediaContentType
        status
        id
        preview{
            image{
                id
            }
        }
      }
      mediaUserErrors {
        field
        message
      }
      product {
        id
        title
      }
    }
  }
QUERY;

            $variables = [
                "media" => [
                    ["alt" => "Image", "mediaContentType" => "IMAGE", "originalSource" => "$imagesrc"]
                ],
                "productId" => "gid://shopify/Product/$productid",
            ];

            $res = $this->getShopLatestApi($shop)->graph($query, $variables);

            $res = json_decode(json_encode($res['body']), false);
            if (isset($res) && isset($res->data) && isset($res->data->productCreateMedia) &&
                isset($res->data->productCreateMedia->media)
                && isset($res->data->productCreateMedia->media[0])
                && isset($res->data->productCreateMedia->media[0]->id)
            ) {
                $mediaId = $res->data->productCreateMedia->media[0]->id;
                return intval(explode('gid://shopify/MediaImage/', $mediaId)[1]);
            }
        }
        return null;

    }

    public function productVariantUpdate($shop, $product_id, $variant_id, $price)
    {
        $query = <<<QUERY
  mutation productVariantsBulkUpdate(\$productId: ID!, \$variants: [ProductVariantsBulkInput!]!) {
    productVariantsBulkUpdate(productId: \$productId, variants: \$variants) {
      product {
        id
      }
      productVariants {
        id
      }
      userErrors {
        field
        message
      }
    }
  }
QUERY;

        $variables = [
            "productId" => "gid://shopify/Product/$product_id",
            "variants" => [
                [
                    "id" => "gid://shopify/ProductVariant/$variant_id",
                    "price" => $price
                ]
            ],
        ];

        $res = $this->getShopLatestApi($shop)->graph($query, $variables);

        $res = json_decode(json_encode($res['body']), false);
        if (isset($res) && isset($res->data) && isset($res->data->productVariantsBulkUpdate) &&
            isset($res->data->productVariantsBulkUpdate->productVariants)
            && isset($res->data->productVariantsBulkUpdate->productVariants[0])
            && isset($res->data->productVariantsBulkUpdate->productVariants[0]->id)
        ) {
            $variantId = $res->data->productVariantsBulkUpdate->productVariants[0]->id;
            return intval(explode('gid://shopify/ProductVariant/', $variantId)[1]);
        } else {
            return null;
        }

    }

    public function variantUpdateImage($shop, $productid, $variantid, $imageid)
    {
        $query = <<<QUERY
  mutation productVariantsBulkUpdate(\$productId: ID!, \$variants: [ProductVariantsBulkInput!]!) {
    productVariantsBulkUpdate(productId: \$productId, variants: \$variants) {
      product {
        id
      }
      productVariants {
        id
        image{
        id
        url
        }
      }
      userErrors {
        field
        message
      }
    }
  }
QUERY;
        $variables = [
            "productId" => "gid://shopify/Product/$productid",
            "variants" => [
                [
                    "id" => "gid://shopify/ProductVariant/$variantid",
                    "mediaId" => "gid://shopify/MediaImage/$imageid"
                ]
            ],
        ];

        $res = $this->getShopLatestApi($shop)->graph($query, $variables);

        $res = json_decode(json_encode($res['body']), false);
        if (isset($res) && isset($res->data) && isset($res->data->productVariantsBulkUpdate) &&
            isset($res->data->productVariantsBulkUpdate->productVariants)
            && isset($res->data->productVariantsBulkUpdate->productVariants[0])
            && isset($res->data->productVariantsBulkUpdate->productVariants[0]->id)
        ) {
            $variantId = $res->data->productVariantsBulkUpdate->productVariants[0]->id;
            return intval(explode('gid://shopify/ProductVariant/', $variantId)[1]);
        } else {
            return null;
        }

    }

    public function variantOptionUpdate($shop, $productid, $variantid, $productDetail, $globaltitle, $globalprice)
    {
        $query = <<<QUERY
  mutation productVariantsBulkUpdate(\$productId: ID!, \$variants: [ProductVariantsBulkInput!]!) {
    productVariantsBulkUpdate(productId: \$productId, variants: \$variants) {
      product {
        id
      }
      productVariants {
        id
        image{
        id
        url
        }
      }
      userErrors {
        field
        message
      }
    }
  }
QUERY;
        $optionId = null;
        if (isset($productDetail) && isset($productDetail->options) && !empty($productDetail->options)) {
            $optionId = $productDetail->options[0]->id;
        }
        $variables = [
            "productId" => "gid://shopify/Product/$productid",
            "variants" => [
                [
                    "id" => "gid://shopify/ProductVariant/$variantid",
                    "price" => $globalprice,
                    "optionValues" =>
                        [
                            [
                                "optionId" => $optionId,
                                "name" => "$globaltitle"
                            ]
                        ]
                ]
            ],
        ];

        $res = $this->getShopLatestApi($shop)->graph($query, $variables);

        $res = json_decode(json_encode($res['body']), false);
        if (isset($res) && isset($res->data) && isset($res->data->productVariantsBulkUpdate) &&
            isset($res->data->productVariantsBulkUpdate->productVariants)
            && isset($res->data->productVariantsBulkUpdate->productVariants[0])
            && isset($res->data->productVariantsBulkUpdate->productVariants[0]->id)
        ) {
            $variantId = $res->data->productVariantsBulkUpdate->productVariants[0]->id;
            return intval(explode('gid://shopify/ProductVariant/', $variantId)[1]);
        } else {
            return null;
        }

    }

    public function getOnlineStore($shop)
    {
        $query = <<<QUERY
query MyQuery {
  publications(first: 10) {
    nodes {
      id
      name
      supportsFuturePublishing
    }
  }
}
QUERY;
        $publication = $this->getShopLatestApi($shop)->graph($query);

        $publicationId = null;

        if ($publication['errors'] == false) {
            $publication = json_decode(json_encode($publication['body']['data']), false);
            if (isset($publication) && isset($publication->publications) && isset($publication->publications->nodes) && !empty($publication->publications->nodes)) {
                if (!empty($publication->publications->nodes)) {
                    foreach ($publication->publications->nodes as $node) {
                        if ($node->name == 'Online Store') {
                            return $node->id;
                        }
                    }
                }
            }
        }

        return $publicationId;
    }

    public function assignPublishStore($shop, $productId = null, $publicationId = null)
    {
        if (isset($productId) && isset($publicationId)) {
            $publishQuery = <<<QUERY
mutation PublishablePublish(\$productId: ID!, \$publicationId: ID!) {
  publishablePublish(id: \$productId, input: {publicationId: \$publicationId}) {
    publishable {
      publishedOnPublication(publicationId: \$publicationId)
    }
    userErrors {
      field
      message
    }
  }
}
QUERY;
//            $productId = 9926237716789;
            $publishVariables = [
                "productId" => "gid://shopify/Product/$productId",
                "publicationId" => "$publicationId",
            ];
            $this->getShopLatestApi($shop)->graph($publishQuery, $publishVariables);
        }


    }

    public function checkCurrentTheme($shop_name){
        try {
            $query = <<<QUERY
query MyQuery {
  themes(first: 1, roles: MAIN) {
    nodes {
      name
      id
      role
    }
  }
}
QUERY;

            $res = $this->getShopLatestApi_2025_4($shop_name)->graph($query);

            $themeId = null;
// Recursive function to search for a key with a specific value and handle the "enabled"/"disabled" status
            function searchArrayWithDisabledStatus($array, $searchKey, $searchValue)
            {
                foreach ($array as $key => $value) {
                    if ($key === $searchKey && $value === $searchValue) {
                        // If "disabled" key exists, return its value
                        if (isset($array) && isset($array['disabled'])) {

                        } else {
                            // If "disabled" key is not present, consider it "enabled"
                            return 'enabled';
                        }

                    }
                    if (is_array($value)) {
                        $found = searchArrayWithDisabledStatus($value, $searchKey, $searchValue);
                        if ($found) {
                            return $found;
                        }
                    }
                }
                return null;
            }
            if ($res['errors'] == false) {
                $res = json_decode(json_encode($res['body']['data']));
                if (isset($res)
                    && isset($res->themes)
                    && isset($res->themes->nodes)
                    && isset($res->themes->nodes[0])
                    && isset($res->themes->nodes[0]->id)
                ) {
                    $themeId = $res->themes->nodes[0]->id;
                    $themeId = intval(explode('gid://shopify/OnlineStoreTheme/',$themeId)[1]);
                    return $themeId;

                }
            }

            return $themeId;
        }catch (Exception $exception){
            return null;
        }
    }


}
