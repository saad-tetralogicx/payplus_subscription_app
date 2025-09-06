<?php

namespace App\Http\Controllers;

use App\Models\Bundle;
use App\Models\SellingPlan;
use App\Models\Session;
use App\Models\SubscriptionBundleDiscount;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class SubscriptionBundleController extends Controller
{
    public $helper;

    function __construct()
    {
        $this->helper = new HelperController();
    }

    public function all_bundles(Request $request)
    {

        $session = $this->helper->getShop($request);
        $bundles = \App\Models\Bundle::where('session_id', $session->id)
            ->orderBy('created_at', 'desc')->get();

        return response()->json([
            'bundles' => $bundles
        ]);
    }

    public function bundle_detail(Request $request, $id)
    {

        $session = $this->helper->getShop($request);
        $bundle = \App\Models\Bundle::with('has_selling_plan')->where('session_id', $session->id)
            ->find($id);

        return response()->json([
            'bundle' => $bundle
        ]);
    }

    public function bundle_delete(Request $request, $id)
    {
        try {
            $session = $this->helper->getShop($request);
            $bundle = \App\Models\Bundle::where('session_id', $session->id)
                ->find($id);

            if (isset($bundle)) {
                $bundle->delete();
            }

            return response()->json([
                'status' => 'success',
                'message' => "Successfully deleted!"
            ]);
        } catch (\Exception $exception) {

        }
    }


    public function bundle_create_save(Request $request)
    {

        $session = $this->helper->getShop($request);

        $bundle_type = $request->bundle_type;

        if ($bundle_type == 'Build your bundle') {
            return $this->createUpdateBuildYourOwnBundle($session, $request, 'create');
        } elseif ($bundle_type == 'Preset fixed') {
            return $this->createUpdatePresetFixedBundle($session, $request, 'create');
        }

    }

    public function bundle_update_save(Request $request)
    {

        $session = $this->helper->getShop($request);

        $bundle_type = $request->bundle_type;

        if ($bundle_type == 'Build your bundle') {
            return $this->createUpdateBuildYourOwnBundle($session, $request, 'update');
        } elseif ($bundle_type == 'Preset fixed') {
            return $this->createUpdatePresetFixedBundle($session, $request, 'update');
        }

    }

    public function createUpdatePresetFixedBundle($session = null, Request $requestData = null, $createOrUpdate)
    {
        try {
            $sellingPlanIds = isset($requestData->selling_plan_ids) && !empty($requestData->selling_plan_ids) ? $requestData->selling_plan_ids : [];

            $bundle = null;
            if ($createOrUpdate == 'create') {
                $bundle = new Bundle();
            } elseif (isset($requestData->id) && $createOrUpdate == 'update') {
                $bundle = Bundle::with('selling_plans')->where('session_id', $session->id)
                    ->where('id', $requestData->id)->first();
            }

            $bundle->session_id = $session->id;
            $bundle->bundle_type = $requestData->bundle_type;
            $bundle->shopify_product_id = $requestData->shopify_product_id;
            $bundle->purchase_option = $requestData->purchase_option;
            $bundle->bundle_internal_name = $requestData->bundle_internal_name;
            if ($createOrUpdate == 'create') {
                $bundle->bundle_link = "https://" . $session->shop . '/products/' . (isset($requestData->handle) ? $requestData->handle : null);
            }

            $bundle->status = isset($requestData->status) && $requestData->status == 1 ? 1 : 0;

            $bundle->data = isset($requestData->data) && $requestData->data != "" ? json_encode($requestData->data) : null;

            $bundle->save();

            $bundle->selling_plans()->sync($sellingPlanIds);

            $this->createProductVariantsSellingGroup($session, $bundle);

            $this->updateProductVariantPricing($session, $bundle);

            $this->createUpdatePresetFixedProductMetafield($session, $bundle);

            $removeOneTimePurchase = isset($requestData->purchase_option) && $requestData->purchase_option == 'One time + subscription' ? false : true;
            $sellingProductController = new SellingProductController();
            $sellingProductController->setProductRequireSellingPlan($session, [intval($requestData->shopify_product_id)], $removeOneTimePurchase);


            $data = [
                'status' => 'success',
                'message' => 'Successfully saved!'
            ];

            return response()->json($data);
        } catch (\Exception $exception) {
            $data = [
                'status' => 'error',
                'message' => $exception->getMessage()
            ];
            return response()->json($data);
        }
    }

    public function createUpdateBuildYourOwnBundle($session = null, Request $requestData = null, $createOrUpdate)
    {
        try {
            $bundle = null;
            if ($createOrUpdate == 'create') {
                $bundle = new Bundle();

                $existingBundle = Bundle::where('session_id', $session->id)->where('bundle_name', $requestData->bundle_name)->first();
                if (isset($existingBundle)) {
                    return response()->json([
                        'status' => 'error',
                        'message' => 'Already bundle is existing with this name!'
                    ]);
                }
            } elseif (isset($requestData->id) && $createOrUpdate == 'update') {
                $bundle = Bundle::where('session_id', $session->id)->where('id', $requestData->id)->first();
            }
            $bundle->session_id = $session->id;
            $bundle->bundle_type = $requestData->bundle_type;
            $bundle->bundle_size_type = $requestData->bundle_size_type;
            $bundle->bundle_name = $requestData->bundle_name;
            $bundle->bundle_internal_name = $requestData->bundle_internal_name;
            $bundle->purchase_option = $requestData->purchase_option;
            $bundle->item_display_option = $requestData->item_display_option;
            $bundle->description = isset($requestData->description) && $requestData->description != "" ? json_encode($requestData->description) : null;
            $bundle->footer = isset($requestData->footer) && $requestData->footer != "" ? json_encode($requestData->footer) : null;

            if (isset($requestData->bundle_image) && $requestData->bundle_image != "" && $requestData->hasFile('bundle_image')) {
                $image = $requestData->file('bundle_image');

                if ($image->isValid()) {
                    $destinationPath = 'images/';
                    $filename = now()->format('YmdHi') . "." . $image->getClientOriginalExtension();
                    $image->move($destinationPath, $filename);
                    $bundle->bundle_image = $destinationPath . $filename;
                }
            } elseif ($requestData->filled('bundle_image')) {
                $bundle->bundle_image = $requestData->input('bundle_image');
            } else {
                $bundle->bundle_image = null;
            }

            $bundle->selling_plan_id = isset($requestData->selling_plan_id) ? $requestData->selling_plan_id : null;

            if ($createOrUpdate == 'create') {
                $bundle->bundle_link = "https://" . $session->shop . '/products/' . (isset($requestData->handle) ? $requestData->handle : null);
            }

            $bundle->cart_redirection = $requestData->cart_redirection;
            $bundle->redirection_url = $requestData->redirection_url;
            $bundle->status = isset($requestData->status) && $requestData->status == 1 ? 1 : 0;

            $bundle->data = isset($requestData->data) && $requestData->data != "" ? json_encode($requestData->data) : null;

            $bundle->save();

            $this->createUpdateBundleDiscount($session,$bundle->id,false);

            $createUpdateTemplate = $this->createUpdateTemplate($session);

            $productId = null;
            if ($bundle->shopify_product_id != null) {
                $data = $this->getProduct($session->shop, $bundle->shopify_product_id);
                if (isset($data)) {
                    $productId = $bundle->shopify_product_id;

                    $shopify_product_id = $this->updateProduct($session->shop, $bundle, $productId);
                    if (isset($shopify_product_id)) {
                        $productId = $shopify_product_id;
                    }
                } else {
                    $shopify_product_id = $this->createProduct($session->shop, $bundle);
                    if (isset($shopify_product_id)) {
                        $productId = $shopify_product_id;
                    }
                }
            } else {
                $shopify_product_id = $this->createProduct($session->shop, $bundle);
                if (isset($shopify_product_id)) {
                    $productId = $shopify_product_id;
                }
            }

            if (isset($productId)) {

                $productDetail = $this->productDetail($session->shop, $productId);

                $existingMediaId = null;
                if (isset($productDetail->featuredMedia) && isset($productDetail->featuredMedia->id)) {
                    $existingMediaId = $productDetail->featuredMedia->id;
                }
                if (isset($bundle->bundle_image) && $existingMediaId == null) {
                    $imagesrc = env("APP_URL") . '/' . $bundle->bundle_image;
                    $mediaId = $this->createProductImage($session->shop, $productId, $imagesrc);
                } elseif (isset($bundle->bundle_image) && isset($existingMediaId)) {
                    $imagesrc = env("APP_URL") . '/' . $bundle->bundle_image;
                    $mediaId = $this->mediaUpdate($session->shop, $existingMediaId, $imagesrc);
                } elseif ($bundle->bundle_image == null && isset($existingMediaId)) {
                    $mediaId = $this->mediaDelete($session->shop, $existingMediaId);
                }
            }

            $bundle->shopify_product_id = isset($productId) ? $productId : null;
            $bundle->save();

            $categories = isset($requestData->data) &&
            isset($requestData->data['categories']) &&
            !empty($requestData->data['categories']) ? $requestData->data['categories'] : [];

            if (!empty($categories)) {
                foreach ($categories as $index => $category) {
                    $category = is_array($category) ? $category : (array)$category;

                    if (isset($category['category_image']) && $category['category_image'] !== "" &&
                        $requestData->hasFile("data.categories.{$index}.category_image")
                    ) {
                        $image = $requestData->file("data.categories.{$index}.category_image");

                        if ($image->isValid()) {
                            $destinationPath = 'images/';
                            $filename = rand(100000, 999999) . now()->format('YmdHi') . '.' . $image->getClientOriginalExtension();
                            $image->move($destinationPath, $filename);
                            $categories[$index]['category_image'] = $destinationPath . $filename;
                        }
                    } elseif (isset($category['category_image']) && $category['category_image'] !== "") {
                        $categories[$index]['category_image'] = $category['category_image'];
                    } else {
                        $categories[$index]['category_image'] = null;
                    }
                }

                // Merge updated categories back into the request
                $data = $requestData->input('data', []);
                $data['categories'] = $categories;
            } else {
                // Set categories to null if empty
                $data = $requestData->input('data', []);
                $data['categories'] = [];
            }

            $bundle->data = isset($data) && !empty($data) ? json_encode($data) : null;
            $bundle->save();

            $this->createUpdateBuildYourBundleProductMetafield($session, $bundle);

            $data = [
                'status' => 'success',
                'message' => 'Successfully saved!',
                '$createUpdateTemplate' => $createUpdateTemplate
            ];

            return response()->json($data);
        } catch (\Exception $exception) {
            $data = [
                'status' => 'error',
                'message' => $exception->getMessage()
            ];

            return response()->json($data);
        }

    }

    public function get_selling_groups(Request $request)
    {

        $session = $this->helper->getShop($request);
        $sellingGroups = \App\Models\SellingPlan::where('session_id', $session->id)
            ->where('subscription_type', 'Recurring')
            ->where('selling_type', 'selling plan')->orderBy('created_at','desc')
            ->get();

        return response()->json([
            'selling_groups' => $sellingGroups
        ]);
    }

    public function get_product_selling_groups(Request $request)
    {

        $session = $this->helper->getShop($request);

        $productId = intval($request->shopify_product_id);

        $sellingPlans = DB::table('selling_plans')
            ->where('session_id', $session->id)
            ->whereRaw("JSON_CONTAINS(selected_product_variant_ids, JSON_OBJECT('shopify_product_id', ?))", [$productId])
            ->get();


        return response()->json([
            'selling_groups' => $sellingPlans
        ]);

    }

    public function bundle_detail_storefront(Request $request, $id)
    {
        $session = Session::where('shop', $request->shop)->first();
        if ($session == null) {
            return response()->json([
                'status' => 'error',
                'message' => 'Invalid shop!',
            ]);
        }
        $bundle = \App\Models\Bundle::where('status', 1)
            ->where('bundle_link', $id)
            ->where('session_id', $session->id)->first();

        if ($bundle == null) {
            return response()->json([
                'status' => 'error',
                'message' => 'Bundle not found!',
            ]);
        }

        return response()->json([
            'status' => 'success',
            'bundle' => $bundle,
        ]);
    }

    public function bundle_discount(Request $request)
    {
        $session = Session::where('shop', $request->shop)->first();
        if ($session == null) {
            return response()->json([
                'status' => 'error',
                'message' => 'Invalid shop!',
            ]);
        }
        $bundle = \App\Models\Bundle::where('status', 1)
            ->where('id', $request->bundle_id)
            ->where('session_id', $session->id)->first();

        if ($bundle == null) {
            return response()->json([
                'status' => 'error',
                'message' => 'Bundle not found!',
            ]);
        }
        $subscriptionBundleDiscount = SubscriptionBundleDiscount::where('session_id', $session->id)
            ->where('bundle_id', $request->bundle_id)->where('bundle_size_id', $request->bundle_size_id)
            ->where('status', 'ACTIVE')->first();

        return response()->json([
            'discount_code' => isset($subscriptionBundleDiscount) && isset($subscriptionBundleDiscount->discount_code) ? $subscriptionBundleDiscount->discount_code : null
        ]);
    }

    public function createProduct($shop, $bundle)
    {
        $session = Session::where('shop',$shop)->first();
        $bundle = Bundle::find($bundle->id);
        $query = <<<QUERY
  mutation createProductMetafields(\$input: ProductInput!) {
    productCreate(input: \$input) {
      product {
        id
        templateSuffix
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
                "title" => $bundle->bundle_name,
                'descriptionHtml' => isset($bundle->description) && $bundle->description != "" ? json_decode($bundle->description) : null,
                'productType' => 'Build your bundle',
                'status' => isset($bundle->status) && $bundle->status == 1 ? 'ACTIVE' : 'DRAFT',
                'templateSuffix' => isset($session->bundleTemplate) ? $session->bundleTemplate : null
            ],
        ];
        $res = $this->helper->getShopLatestApi($shop)->graph($query, $variables);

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

    public function updateProduct($shop, $bundle, $productId)
    {
        $session = Session::where('shop',$shop)->first();
        $bundle = Bundle::find($bundle->id);
        $query = <<<QUERY
  mutation createProductMetafields(\$input: ProductInput!) {
    productUpdate(input: \$input) {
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
                "id" => "gid://shopify/Product/$productId",
                "title" => $bundle->bundle_name,
                'descriptionHtml' => isset($bundle->description) && $bundle->description != "" ? json_decode($bundle->description) : null,
                'productType' => 'Build your bundle',
                'status' => isset($bundle->status) && $bundle->status == 1 ? 'ACTIVE' : 'DRAFT',
                'templateSuffix' => isset($session->bundleTemplate) ? $session->bundleTemplate : null
            ],
        ];
        $res = $this->helper->getShopLatestApi($shop)->graph($query, $variables);

        $res = json_decode(json_encode($res['body']), false);
        if (isset($res) && isset($res->data) && isset($res->data->productUpdate) && isset($res->data->productUpdate->product)) {
            return intval(explode('gid://shopify/Product/', $res->data->productUpdate->product->id)[1]);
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

        $res = $this->helper->getShopLatestApi($shop)->graph($query);
        $res = json_decode(json_encode($res['body']), false);
        if (isset($res) && isset($res->data) && isset($res->data->product)) {
            return intval(explode('gid://shopify/Product/', $res->data->product->id)[1]);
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
    templateSuffix
    featuredMedia{
        id
        preview{
            image{
                url
            }
        }
    }
    options(first: 10) {
      id
    }
  }
}
QUERY;

        $res = $this->helper->getShopLatestApi($shop)->graph($query);
        $res = json_decode(json_encode($res['body']), false);
        if (isset($res) && isset($res->data) && isset($res->data->product)) {
            return $res->data->product;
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

            $res = $this->helper->getShopLatestApi($shop)->graph($query, $variables);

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

    public function mediaUpdate($shop, $existingMediaId, $imagesrc)
    {
        $query = <<<QUERY
mutation FileUpdate(\$input: [FileUpdateInput!]!) {
  fileUpdate(files: \$input) {
    userErrors {
      code
      field
      message
    }
    files {
      alt
      id
    }
  }
}
QUERY;

        $variables = [
            "input" => [
                "id" => "$existingMediaId",
                "originalSource" => $imagesrc
            ]
        ];

        $res = $this->helper->getShopLatestApi($shop)->graph($query, $variables);

        $res = json_decode(json_encode($res['body']), false);
        if (isset($res) && isset($res->data) && isset($res->data->fileUpdate) &&
            isset($res->data->fileUpdate->files)
            && isset($res->data->fileUpdate->files[0])
            && isset($res->data->fileUpdate->files[0]->id)
        ) {
            $variantId = $res->data->fileUpdate->files[0]->id;
            return intval(explode('gid://shopify/MediaImage/', $variantId)[1]);
        } else {
//            return $res;
            return null;
        }

    }

    public function mediaDelete($shop, $mediaId)
    {
        $query = <<<QUERY
mutation fileDelete(\$input: [ID!]!) {
fileDelete(fileIds: \$input) {
deletedFileIds
}
}
QUERY;

        $variables = [
            "input" => [
                "$mediaId",
            ]
        ];

        $res = $this->helper->getShopLatestApi($shop)->graph($query, $variables);

        $res = json_decode(json_encode($res['body']), false);
        if (isset($res) && isset($res->data) && isset($res->data->fileDelete) &&
            isset($res->data->fileDelete->deletedFileIds)
            && isset($res->data->fileDelete->deletedFileIds[0])

        ) {
            $deleteFileId = $res->data->fileDelete->deletedFileIds[0];
            return $deleteFileId;
        } else {
//            return $res;
            return null;
        }

    }

    public function productUpdateMedia($shop, $imageId, $imageSrc = null)
    {
        $query = <<<QUERY
 mutation FileUpdate(\$input: [FileUpdateInput!]!) {
  fileUpdate(files: \$input) {
    userErrors {
      code
      field
      message
    }
    files {
      alt
      id
      fileStatus
    }
  }
}
QUERY;

        $variables = [
            "input" => [
                "id" => "gid://shopify/MediaImage/$imageId",
                "originalSource" => $imageSrc
            ]
        ];

        $res = $this->helper->getShopLatestApi($shop)->graph($query, $variables);

        $res = json_decode(json_encode($res['body']), false);
        if (isset($res) && isset($res->data) && isset($res->data->fileUpdate) &&
            isset($res->data->fileUpdate->files)
            && isset($res->data->fileUpdate->files[0])
            && isset($res->data->fileUpdate->files[0]->id)
        ) {
            $variantId = $res->data->fileUpdate->files[0]->id;
            return intval(explode('gid://shopify/MediaImage/', $variantId)[1]);
        } else {
            return $res;
            return null;
        }

    }

    public function productVariantUpdate($shop, $product_id, $variant_id, $price = 0)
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

        $res = $this->helper->getShopLatestApi($shop)->graph($query, $variables);

        $res = json_decode(json_encode($res['body']), false);
        if (isset($res) && isset($res->data) && isset($res->data->productVariantsBulkUpdate) &&
            isset($res->data->productVariantsBulkUpdate->productVariants)
            && isset($res->data->productVariantsBulkUpdate->productVariants[0])
            && isset($res->data->productVariantsBulkUpdate->productVariants[0]->id)
        ) {
            $variantId = $res->data->productVariantsBulkUpdate->productVariants[0]->id;
            return intval(explode('gid://shopify/ProductVariant/', $variantId)[1]);
        } else {
//            return $res;
            return null;
        }

    }

    public function createUpdateBuildYourBundleProductMetafield($session, $bundle)
    {
        $bundle = Bundle::with('bundle_discounts')->find($bundle->id);
        if (isset($bundle->shopify_product_id)) {
            $query = <<<QUERY
  mutation MetafieldsSet(\$metafields: [MetafieldsSetInput!]!) {
    metafieldsSet(metafields: \$metafields) {
      metafields {
        key
        namespace
        value
        createdAt
        updatedAt
      }
      userErrors {
        field
        message
        code
      }
    }
  }
QUERY;

            $data = [
                'bundle_data' => $bundle,
                'selling_plan' => $bundle->has_selling_plan,
                'currency_symbol' => $session->currency_symbol,
                'currency' => $session->currency,
            ];

            $variables = [
                "metafields" => [
                    [
                        "key" => "build_your_bundle_product_data",
                        "namespace" => "recurlo_app",
                        "ownerId" => "gid://shopify/Product/$bundle->shopify_product_id",
                        "type" => "json_string",
                        "value" => json_encode($data)
                    ]
                ],
            ];
            return $this->helper->getShopLatestApi($session->shop)->graph($query, $variables);
        }
    }

    public function createUpdatePresetFixedProductMetafield($session, $bundle)
    {
        $bundle = Bundle::find($bundle->id);
        if (isset($bundle->shopify_product_id)) {
            $query = <<<QUERY
  mutation MetafieldsSet(\$metafields: [MetafieldsSetInput!]!) {
    metafieldsSet(metafields: \$metafields) {
      metafields {
        key
        namespace
        value
        createdAt
        updatedAt
      }
      userErrors {
        field
        message
        code
      }
    }
  }
QUERY;

            $data = [
                'bundle_data' => $bundle,
                'selling_plans' => $bundle->selling_plans,
                'currency_symbol' => $session->currency_symbol,
                'currency' => $session->currency,
            ];

            $variables = [
                "metafields" => [
                    [
                        "key" => "preset_bundle_product_data",
                        "namespace" => "recurlo_app",
                        "ownerId" => "gid://shopify/Product/$bundle->shopify_product_id",
                        "type" => "json_string",
                        "value" => json_encode($data)
                    ]
                ],
            ];
            return $this->helper->getShopLatestApi($session->shop)->graph($query, $variables);
        }
    }

    public function updateProductVariantPricing($session, $bundle)
    {
        $bundle = Bundle::find($bundle->id);
        if (isset($bundle->data)) {
            $data = json_decode($bundle->data, false);
            if (isset($data)) {
                $parent_product_data = $data->parent_product;
                if (isset($parent_product_data)) {
                    foreach ($parent_product_data->variants as $variant) {
                        $price = isset($variant->one_time_price) ? $variant->one_time_price : $variant->price;
                        $this->productVariantUpdate($session->shop, $variant->shopify_product_id, $variant->shopify_variant_id, $price);
                    }
                }
            }
        }
    }

    public function createProductVariantsSellingGroup($session, $bundle)
    {
        $purchase_option = null;
        $bundle = Bundle::find($bundle->id);
        $productId = $bundle->shopify_product_id;
        $sellingPlanController = new SellingPlanController();
        if (isset($bundle->selling_plans) && !empty($bundle->selling_plans)) {
            foreach ($bundle->selling_plans as $selling_plan) {
                if (isset($selling_plan) && isset($bundle)) {
                    $data = null;
                    $parent_product_data = null;
                    if (isset($bundle->data)) {
                        $data = json_decode($bundle->data, false);
                        if (isset($data)) {
                            $purchase_option = $data->purchase_option;
                            $parent_product_data = $data->parent_product;
                        }
                    }

                    DB::beginTransaction(); // Start the transaction
                    try {
                        $parent_variants = $parent_product_data->variants;
                        $bundleGroupResponsesArray = [];
                        foreach ($parent_variants as $parent_variant) {

//                    delete old selling group of product if exists
                            if (isset($parent_variant->selling_group_id) && $parent_variant->selling_group_id != "") {
                                if (isset($parent_variant->selling_group_id)) {
                                    $query = <<<Query
mutation sellingPlanGroupDelete(\$id: ID!) {
  sellingPlanGroupDelete(id: \$id) {
    deletedSellingPlanGroupId
    userErrors {
      field
      message
    }
  }
}
Query;
                                    $variable = [
                                        "id" => $parent_variant->selling_group_id
                                    ];
                                    $this->helper->getShopLatestApi_2025_1($session->shop)->graph($query, $variable);
                                }
                            }

//                    assign new selling group with selling plans
                            $sellingPlanResponse = $sellingPlanController->createSellingBundlePlanGroup($session, $parent_variant, $selling_plan);
                            // If `selling_group_id` is not set in `$parent_variant`, add it
                            if (isset($sellingPlanResponse)
                                && isset($sellingPlanResponse['status'])
                                && $sellingPlanResponse['status'] == 'success'
                                && isset($sellingPlanResponse['sellingPlanGroupId'])
                            ) {
                                $parent_variant->selling_group_id = $sellingPlanResponse['sellingPlanGroupId']; // Assuming `id` is the key in response

                                $removeOneTime = isset($purchase_option) && $purchase_option == 'One time + subscription' ? 0 : 1;

                                $global_variant_id = "gid://shopify/ProductVariant/" . $parent_variant->shopify_variant_id;

                                $sellingPlanController->createUpdateVariantMetafield($session, $removeOneTime, $global_variant_id);
                            }
                        }

                        $data->parent_product->variants = $parent_variants; // Update the variants in the parent product
                        $bundle->data = json_encode($data); // Encode the updated data back to JSON
                        $bundle->save();

                        DB::commit();
                    } catch (\Exception $e) {
                        DB::rollBack();
                    }
                }
            }
        }
    }

    public function getMainTheme($session = null)
    {
        $query = <<<QUERY
query MyQuery {
  themes(first: 10, roles: MAIN) {
    edges {
      node {
        id
        name
        prefix
        role
        themeStoreId
        processing
        processingFailed
        files(first: 250) {
          nodes {
            filename
            size
            contentType
          }
        }
      }
    }
  }
}
QUERY;
        $res = $this->helper->getShopLatestApi($session->shop)->graph($query);

        if (isset($res) && $res['errors'] == false) {
            $res = json_decode(json_encode($res['body']['data']), false);
            if (isset($res->themes) && isset($res->themes->edges) && !empty($res->themes->edges) && isset($res->themes->edges[0])
                && isset($res->themes->edges[0]->node)
            ) {
                return $res->themes->edges[0]->node;
            }
        }
        return null;
    }

    public function createUpdateTemplate($session = null)
    {
        $getTheme = $this->getMainTheme($session);
        if (isset($getTheme)) {
            $bundleTemplate = 'bundle-' . rand(99999, 10000);
            if (isset($session) && isset($session->bundleTemplate) && $session->bundleTemplate != '') {
                $bundleTemplate = $session->bundleTemplate;
            }

            $query = <<<QUERY
mutation themeFilesUpsert(\$files: [OnlineStoreThemeFilesUpsertFileInput!]!, \$themeId: ID!) {
  themeFilesUpsert(files: \$files, themeId: \$themeId) {
    upsertedThemeFiles {
      filename
    }
    userErrors {
      field
      message
    }
  }
}
QUERY;

            $bundleHtml = $this->bundleHtml();

            $variables = [
                "themeId" => "$getTheme->id",
                "files" => [
                    [
                        "filename" => "templates/product.$bundleTemplate.json",
                        "body" => [
                            "type" => "TEXT",
                            "value" => $bundleHtml
                        ]
                    ]
                ],
            ];
            $res = $this->helper->getShopLatestApi($session->shop)->graph($query, $variables);
//            return [
//                'res' => $res,
//                'bundleHtml' => $bundleHtml,
//                'variables' => $variables,
//            ];
            if ($res['errors'] == false) {
                $res = json_decode(json_encode($res['body']['data']), false);
                if (isset($res->themeFilesUpsert) && isset($res->themeFilesUpsert->upsertedThemeFiles) && !empty($res->themeFilesUpsert->upsertedThemeFiles) && isset($res->themeFilesUpsert->upsertedThemeFiles[0])
                    && isset($res->themeFilesUpsert->upsertedThemeFiles[0]->filename)
                ) {
                    if (isset($session)) {
                        $session->bundleTemplate = $bundleTemplate;
                        $session->save();
                    }

                    return [
                        'filename' => $res->themeFilesUpsert->upsertedThemeFiles[0]->filename,
                        'bundleTemplate' => $bundleTemplate
                    ];
                }
            } else {
                return null;
            }
        }

        return null;
    }

    public function createUpdateBundleDiscount($session = null, $bundleId = 25, $testMode = true)
    {

        $bundle = Bundle::find($bundleId);
        $bundleData = json_decode($bundle->data, false);

//        if ($session == null) {
//            $session = Session::first();
//        }
//        if ($testMode == true) {
//            dump($bundleData);
//        }

        if (isset($bundleData)) {
            $seletectedPlan = SellingPlan::
            where('session_id',$session->id)->
            where('id', $bundle->selling_plan_id)->first();
            if (isset($seletectedPlan)) {
                $bundleSizeOption = $bundleData->bundle_size_type; // "Fixed" , "Range"
                $bundleDiscountType = $bundleData->discount_type; // "Fixed discount" , "Percent discount"

                $selectedPlanProducts = isset($seletectedPlan->selected_product_variant_ids) ? json_decode($seletectedPlan->selected_product_variant_ids) : null;

                if (isset($selectedPlanProducts) && !empty($selectedPlanProducts)) {
//                    dump($bundleSizeOption, $bundleDiscountType);

                    $existingBundleIds = [];

                    $bundleSizes = [];
                    if ($bundleSizeOption == 'Fixed') {
                        $bundleSizes = isset($bundleData->bundle_sizes) ? $bundleData->bundle_sizes : []; // "Fixed discount" , "Percent discount"
                    } else {
                        $bundleSizes = isset($bundleData->range_discount_rates) ? $bundleData->range_discount_rates : []; // "Fixed discount" , "Percent discount"
                    }

                    $discount_eligibility = $bundleSizeOption != 'Fixed' ? $bundleData->discount_eligibility : null;

                    if (!empty($bundleSizes)) {
                        foreach ($bundleSizes as $bundleSize) {
                            if ($testMode == true) {
                                dump($bundleSize);
                            }

                            array_push($existingBundleIds, $bundleSize->id);
                            $bundle_discount = SubscriptionBundleDiscount::
                            where('session_id', $session->id)->
                            where('bundle_size_id', intval($bundleSize->id))->
                            where('bundle_id', $bundle->id)
                                ->latest()->first();

                            $isPercentage = $bundleDiscountType == 'Percent discount' ? '%' : '';

                            $title = null;
                            if ($bundleSizeOption == 'Fixed') {
                                $title = "Checkout_Block_$bundleSize->discount_value" . $isPercentage . "_off_" . $bundleSize->size . "Item(s)";
                            } else {
                                $title = "Checkout_Block_$bundleSize->discount_value" . $isPercentage . "_off";
                            }

                            $combinesWith = [
                                "orderDiscounts" => false,
                                "shippingDiscounts" => false,
                                "productDiscounts" => false,
                            ];
                            if (isset($bundleSize->combine_with_shopify_discount) &&
                                $bundleSize->combine_with_shopify_discount == 'true') {
                                $combinesWith = [
                                    "orderDiscounts" => $bundleSize->order_discount == 'true' ? true : false,
                                    "shippingDiscounts" => $bundleSize->shipping_discount == 'true' ? true : false,
                                    "productDiscounts" => $bundleSize->product_discount == 'true' ? true : false,
                                ];
                            }

                            $appliesOnSubscription = true;
                            $appliesOnOneTimePurchase = isset($bundleSize->applicable_for_one_time_purchase)
                            && $bundleSize->applicable_for_one_time_purchase == 'true'
                            && $bundleData->purchase_option == 'One time + subscription'
                                ? true : false;

                            $discountValue = null;
                            $discountAmount = null;
                            if ($bundleDiscountType == 'Percent discount') {
                                $discountValue = isset($bundleSize->discount_value) && $bundleSize->discount_value != "" ? floatval($bundleSize->discount_value) / 100 : 0;
                            } else {
                                $discountAmount = [
                                    "amount" => isset($bundleSize->discount_value) && $bundleSize->discount_value != "" ? floatval($bundleSize->discount_value) : 0,
                                    "appliesOnEachItem" => isset($bundleData->apply_discount_on_each_item) && $bundleData->apply_discount_on_each_item == 'true' ? true : false,
                                ];
                            }

                            $value = null;
                            if (isset($discountAmount) && $bundleDiscountType != 'Percent discount') {
                                $value = [
                                    "discountAmount" => $discountAmount,
                                ];
                            } elseif (isset($discountValue) && $bundleDiscountType == 'Percent discount') {
                                $value = [
                                    "percentage" => $bundleDiscountType == 'Percent discount' && isset($discountValue) ? $discountValue : null,
                                ];
                            }

                            $product_variant_ids = [];

                            foreach ($selectedPlanProducts as $selectedPlanProduct) {
                                foreach ($selectedPlanProduct->shopify_variant_ids as $shopify_variant_id) {
                                    array_push($product_variant_ids, 'gid://shopify/ProductVariant/' . $shopify_variant_id->shopify_variant_id);
                                }
                            }
                            if ($testMode == true) {
//                                dump($product_variant_ids);
                                dump($combinesWith, $title, $appliesOnSubscription, $appliesOnOneTimePurchase, $discountAmount);
                            }

                            $variables = [
                                "basicCodeDiscount" => [
                                    "title" => $title,
                                    "code" => null,
                                    "customerGets" => [
                                        "appliesOnSubscription" => $appliesOnSubscription,
                                        "appliesOnOneTimePurchase" => $appliesOnOneTimePurchase,
                                        "value" => $value,
                                        "items" => [
                                            "products" => [
                                                'productVariantsToAdd' => $product_variant_ids
                                            ],
                                        ],
                                    ],
                                    "combinesWith" => $combinesWith,
                                    "startsAt" => "2022-06-21T00:00:00Z",
                                    "endsAt" => null,
                                    "customerSelection" => [
                                        "all" => true,
                                    ],
                                    "recurringCycleLimit" => 0,
                                ],
                            ];

                            if ($bundleSizeOption == 'Fixed') {
                                $variables['basicCodeDiscount']['minimumRequirement']['subtotal']['greaterThanOrEqualToSubtotal'] = null;
                                $variables['basicCodeDiscount']['minimumRequirement']['quantity']['greaterThanOrEqualToQuantity'] = null;
                            } else {
                                if ($bundleSizeOption != 'Fixed' && isset($discount_eligibility) && $discount_eligibility == 'Based on item count') {
                                    $variables['basicCodeDiscount']['minimumRequirement']['subtotal']['greaterThanOrEqualToSubtotal'] = null;
                                    $variables['basicCodeDiscount']['minimumRequirement']['quantity']['greaterThanOrEqualToQuantity'] = isset($bundleSize->min) ? "$bundleSize->min" : null;
                                }
                                if ($bundleSizeOption != 'Fixed' && isset($discount_eligibility) &&
                                    $discount_eligibility == 'Based on purchase amount') {
                                    $variables['basicCodeDiscount']['minimumRequirement']['quantity']['greaterThanOrEqualToQuantity'] = null;
                                    $variables['basicCodeDiscount']['minimumRequirement']['subtotal']['greaterThanOrEqualToSubtotal'] = isset($bundleSize->min) ? "$bundleSize->min" : null;
                                }
                            }


                            if ($bundle_discount == null) {
                                $code = $this->randomText10();

                                $variables['basicCodeDiscount']['code'] = $code;
                                if ($testMode == true) {
                                    dump($code);
                                    dump($variables);
                                }

                                $res = $this->createBundleDiscountCommon($session, $variables);

                                if ($res['errors'] == false) {
                                    $res = json_decode(json_encode($res['body']['data']), false);
                                    if (isset($res) && isset($res->discountCodeBasicCreate) && isset($res->discountCodeBasicCreate->codeDiscountNode)) {
                                        $discountCodeId = $res->discountCodeBasicCreate->codeDiscountNode->id;
                                        $discountId = intval(explode('gid://shopify/DiscountCodeNode/', $discountCodeId)[1]);
                                        $codeDiscountNode = $res->discountCodeBasicCreate->codeDiscountNode;
                                        if (isset($discountId) && $discountId != 0) {
                                            $this->createUpdateDBBundleDiscount($session, $discountId, $codeDiscountNode, $bundle, $bundleSize);
                                        }
                                    }
                                }

//                                dd($res);
                            } else {
                                $getDetail = $this->getDetailBundleDiscountCommon($session, $bundle_discount->shopify_discount_id);
                                if ($testMode == true) {
//                                    dd('$getDetail', $getDetail);
                                }
                                if (isset($getDetail) && isset($getDetail->discountNode)) {
                                    $code = $bundle_discount->discount_code;
                                    $existingVariants = [];
                                    if(isset($getDetail->discountNode)
                                        && isset($getDetail->discountNode->discount)
                                        && isset($getDetail->discountNode->discount->customerGets)
                                        && isset($getDetail->discountNode->discount->customerGets->items)
                                        && isset($getDetail->discountNode->discount->customerGets->items->productVariants)
                                        && isset($getDetail->discountNode->discount->customerGets->items->productVariants->nodes)
                                        && !empty($getDetail->discountNode->discount->customerGets->items->productVariants->nodes)
                                    ){
                                        foreach ($getDetail->discountNode->discount->customerGets->items->productVariants->nodes as $node){
                                            array_push($existingVariants,$node->id);
                                        }
                                    }

                                    $removeVariantsArray = [];
                                    if(!empty($existingVariants) && !empty($product_variant_ids)){
                                        $removeVariantsArray = array_diff($existingVariants, $product_variant_ids);
                                        if ($testMode == true) {
                                            dump($existingVariants,$product_variant_ids);
                                            dump($removeVariantsArray);
                                        }
                                    }

                                    $variables['basicCodeDiscount']['code'] = $code;
                                    $variables['basicCodeDiscount']['customerGets']['items']['products']['productVariantsToRemove'] = $removeVariantsArray;

                                    if ($testMode == true) {
                                        dump($code);
                                        dump($variables);
                                    }
                                    $variables['id'] = "gid://shopify/DiscountCodeNode/$bundle_discount->shopify_discount_id";
                                    $res = $this->updateBundleDiscountCommon($session, $variables);

                                    if ($res['errors'] == false) {
                                        $res = json_decode(json_encode($res['body']['data']), false);
                                        if (isset($res) && isset($res->discountCodeBasicUpdate) && isset($res->discountCodeBasicUpdate->codeDiscountNode)) {
                                            $discountCodeId = $res->discountCodeBasicUpdate->codeDiscountNode->id;
                                            $discountId = intval(explode('gid://shopify/DiscountCodeNode/', $discountCodeId)[1]);
                                            $codeDiscountNode = $res->discountCodeBasicUpdate->codeDiscountNode;
                                            if (isset($discountId) && $discountId != 0) {
                                                $this->createUpdateDBBundleDiscount($session, $discountId, $codeDiscountNode, $bundle, $bundleSize);
                                            }
                                        }
                                    }
                                    if ($testMode == true) {
//                                        dd($res);
                                    }
                                } else {

                                    $bundle_discount->delete();

                                    $code = $this->randomText10();
                                    $variables['basicCodeDiscount']['code'] = $code;
                                    if ($testMode == true) {
                                        dump($code);
                                        dump($variables);
                                    }
                                    $res = $this->createBundleDiscountCommon($session, $variables);

                                    if ($res['errors'] == false) {
                                        $res = json_decode(json_encode($res['body']['data']), false);
                                        if (isset($res) && isset($res->discountCodeBasicCreate) && isset($res->discountCodeBasicCreate->codeDiscountNode)) {
                                            $discountCodeId = $res->discountCodeBasicCreate->codeDiscountNode->id;
                                            $discountId = intval(explode('gid://shopify/DiscountCodeNode/', $discountCodeId)[1]);
                                            $codeDiscountNode = $res->discountCodeBasicCreate->codeDiscountNode;
                                            if (isset($discountId) && $discountId != 0) {
                                                $this->createUpdateDBBundleDiscount($session, $discountId, $codeDiscountNode, $bundle, $bundleSize);
                                            }
                                        }
                                    }
                                }
//                                dd($res);
                            }
                        }
                    }
                    if (!empty($existingBundleIds)) {
                        $nonExistingBundleSubscriptionDiscounts = SubscriptionBundleDiscount::where('session_id', $session->id)
                            ->whereNotIn('bundle_size_id', $existingBundleIds)
                            ->where('bundle_id', $bundle->id)
                            ->get();
                        if (isset($nonExistingBundleSubscriptionDiscounts) && !empty($nonExistingBundleSubscriptionDiscounts)) {
                            foreach ($nonExistingBundleSubscriptionDiscounts as $nonExistingBundleSubscriptionDiscount) {
                                if (isset($nonExistingBundleSubscriptionDiscount->shopify_discount_id)) {
                                    $variables = [
                                        'id' => "gid://shopify/DiscountCodeNode/$nonExistingBundleSubscriptionDiscount->shopify_discount_id"
                                    ];
                                    $this->deleteBundleDiscountCommon($session, $variables);
                                }
                                $nonExistingBundleSubscriptionDiscount->delete();
                            }
                        }
                    }

                }

                if ($testMode == true) {
                    dd("done");
                } else {
                    return [
                        'status' => 'success',
                        'message' => "Discount settings successfully updated!"
                    ];
                }


            } else {
                return [
                    'status' => 'error',
                    'message' => 'Selling plan not found!'
                ];
            }

        } else {
            return [
                'status' => 'error',
                'message' => 'Bundle not found!'
            ];
        }
    }

    public function createBundleDiscountCommon($session, $variables)
    {

        $query = <<<QUERY
mutation discountCodeBasicCreate(\$basicCodeDiscount: DiscountCodeBasicInput!) {
  discountCodeBasicCreate(basicCodeDiscount: \$basicCodeDiscount) {
    codeDiscountNode {
      id
      codeDiscount {
        ... on DiscountCodeBasic {
        minimumRequirement {
            ... on DiscountMinimumQuantity {
                greaterThanOrEqualToQuantity
            }
            ... on DiscountMinimumSubtotal {
                greaterThanOrEqualToSubtotal {
                    amount 
                    currencyCode
                }
            }
        }
        appliesOncePerCustomer
        recurringCycleLimit
        status
        asyncUsageCount
        usageLimit
        combinesWith {
            orderDiscounts
            productDiscounts
            shippingDiscounts
        }
          title
          codes(first: 10) {
            nodes {
              code
            }
          }
          startsAt
          endsAt
          customerSelection {
            ... on DiscountCustomerAll {
              allCustomers
            }
          }
          customerGets {
            appliesOnOneTimePurchase
            appliesOnSubscription
            value {
              ... on DiscountPercentage {
                percentage
              }
              ... on DiscountAmount {
                amount {
                    amount
                    currencyCode
                }
                appliesOnEachItem
              }
            }
            items {
              ... on DiscountProducts {
                __typename
                  productVariants(first: 250) {
                    nodes {
                      id
                      displayName
                      barcode
                      price
                      sku
                      title
                    }
                  }
              }
            }
          }
          appliesOncePerCustomer
        }
      }
    }
    userErrors {
      field
      code
      message
    }
  }
}
QUERY;

        $res = $this->helper->getShopLatestApi($session->shop)->graph($query, $variables);
        return $res;
    }

    public function updateBundleDiscountCommon($session, $variables)
    {
        $query = <<<QUERY
mutation discountCodeBasicUpdate(\$id: ID!,\$basicCodeDiscount: DiscountCodeBasicInput!) {
  discountCodeBasicUpdate(id: \$id,basicCodeDiscount: \$basicCodeDiscount) {
    codeDiscountNode {
      id
      codeDiscount {
        ... on DiscountCodeBasic {
        minimumRequirement {
            ... on DiscountMinimumQuantity {
                greaterThanOrEqualToQuantity
            }
            ... on DiscountMinimumSubtotal {
                greaterThanOrEqualToSubtotal {
                    amount 
                    currencyCode
                }
            }
        }
        appliesOncePerCustomer
        recurringCycleLimit
        status
        asyncUsageCount
        usageLimit
        combinesWith {
            orderDiscounts
            productDiscounts
            shippingDiscounts
        }
          title
          codes(first: 10) {
            nodes {
              code
            }
          }
          startsAt
          endsAt
          customerSelection {
            ... on DiscountCustomerAll {
              allCustomers
            }
          }
          customerGets {
            appliesOnOneTimePurchase
            appliesOnSubscription
            value {
              ... on DiscountPercentage {
                percentage
              }
              ... on DiscountAmount {
                amount {
                    amount
                    currencyCode
                }
                appliesOnEachItem
              }
            }
            items {
              ... on DiscountProducts {
                __typename
                  productVariants(first: 250) {
                    nodes {
                      id
                      displayName
                      barcode
                      price
                      sku
                      title
                    }
                  }
              }
            }
          }
          appliesOncePerCustomer
        }
      }
    }
    userErrors {
      field
      code
      message
    }
  }
}
QUERY;

        $res = $this->helper->getShopLatestApi($session->shop)->graph($query, $variables);

        return $res;
    }

    public function deleteBundleDiscountCommon($session, $variables)
    {
        $query = <<<QUERY
mutation discountCodeDelete(\$id: ID!) {
  discountCodeDelete(id: \$id) {
    deletedCodeDiscountId
    userErrors {
      field
      code
      message
    }
  }
}
QUERY;

        $res = $this->helper->getShopLatestApi($session->shop)->graph($query, $variables);
        return $res;
    }

    public function getDetailBundleDiscountCommon($session, $discountId)
    {
        $query = <<<QUERY
query {
  discountNode(id: "gid://shopify/DiscountAutomaticNode/$discountId") {
    id
    discount {
      ... on DiscountCodeBasic {
        title
        customerGets {
            appliesOnOneTimePurchase
            appliesOnSubscription
            value {
              ... on DiscountPercentage {
                percentage
              }
              ... on DiscountAmount {
                amount {
                    amount
                    currencyCode
                }
                appliesOnEachItem
              }
            }
            items {
              ... on DiscountProducts {
                __typename
                  productVariants(first: 250) {
                    nodes {
                      id
                      displayName
                      barcode
                      price
                      sku
                      title
                    }
                  }
              }
            }
          }
      }
    }
  }
}
QUERY;
        $res = $this->helper->getShopLatestApi($session->shop)->graph($query);
        if ($res['errors'] == false) {
            $res = json_decode(json_encode($res['body']['data']), false);
            return $res;
        }
        return null;
    }

    public function createUpdateDBBundleDiscount($session, $discountId, $codeDiscountNode, $bundle, $bundleSize)
    {
        $bundleDbDiscount = SubscriptionBundleDiscount::where('session_id', $session->id)
            ->where('shopify_discount_id', $discountId)
            ->where('bundle_size_id', $bundleSize->id)
            ->where('bundle_id', $bundle->id)
            ->first();
        if ($bundleDbDiscount == null) {
            $bundleDbDiscount = new SubscriptionBundleDiscount();
        }
        $bundleDbDiscount->session_id = $session->id;
        $bundleDbDiscount->bundle_size_id = $bundleSize->id;
        $bundleDbDiscount->shopify_discount_id = $discountId;
        $bundleDbDiscount->bundle_id = $bundle->id;
        $bundleDbDiscount->status = $codeDiscountNode->codeDiscount->status;
        $bundleDbDiscount->discount_title = $codeDiscountNode->codeDiscount->title;
        $bundleDbDiscount->discount_code = $codeDiscountNode->codeDiscount->codes->nodes[0]->code;
        $bundleDbDiscount->data = isset($codeDiscountNode) ? json_encode($codeDiscountNode) : null;
        $bundleDbDiscount->save();
    }

//    staging
//    public function bundleHtml()
//    {
//        $html = '
//{
//  "sections": {
//    "17344378857dda3742": {
//      "type": "apps",
//      "blocks": {
//        "checkout_blocks_subscription_bundle_FwCde4": {
//          "type": "shopify://apps/checkout-blocks/blocks/subscription_bundle/0066ba46-c945-48b7-9d0b-6bb27986f743",
//          "settings": {}
//        }
//      },
//      "block_order": [
//        "checkout_blocks_subscription_bundle_FwCde4"
//      ],
//      "settings": {
//        "include_margins": true
//      }
//    }
//  },
//  "order": [
//    "17344378857dda3742"
//  ]
//}
//';
//        return $html;
//    }

//    production
    public function bundleHtml()
    {
        if(env('SHOPIFY_APP_HANDLE') == 'recurlo-subscriptions-app'){
            $html = '
{
  "sections": {
    "1751350123ac12dd58": {
      "type": "apps",
      "blocks": {
        "recurlo_subscriptions_app_subscription_bundle_JXfHxa": {
          "type": "shopify://apps/recurlo-subscriptions-app/blocks/subscription_bundle/09370352-ebbf-40a7-87d8-19ae509534af",
          "settings": {}
        }
      },
      "block_order": [
        "recurlo_subscriptions_app_subscription_bundle_JXfHxa"
      ],
      "settings": {
        "include_margins": true
      }
    }
  },
  "order": [
    "1751350123ac12dd58"
  ]
}
';
            return $html;
        }
        $html = '
{
  "sections": {
    "17344378857dda3742": {
      "type": "apps",
      "blocks": {
        "all_in_one_commerce_subscription_bundle_MWJCTR": {
          "type": "shopify://apps/all-in-one-commerce/blocks/subscription_bundle/e8372e0c-9484-43c2-82be-652140453742",
          "settings": {}
        }
      },
      "block_order": [
        "all_in_one_commerce_subscription_bundle_MWJCTR"
      ],
      "settings": {
        "include_margins": true
      }
    }
  },
  "order": [
    "17344378857dda3742"
  ]
}
';
        return $html;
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
        $publication = $this->helper->getShopLatestApi($shop)->graph($query);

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
            $publishVariables = [
                "productId" => "gid://shopify/Product/$productId",
                "publicationId" => "$publicationId",
            ];
            $this->helper->getShopLatestApi($shop)->graph($publishQuery, $publishVariables);
        }


    }


    public function randomText()
    {
        return substr(str_shuffle(str_repeat('0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ', 15)), 0, 15);
    }

    public function randomText10()
    {
        return substr(str_shuffle(str_repeat('0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ', 10)), 0, 15);
    }

}



