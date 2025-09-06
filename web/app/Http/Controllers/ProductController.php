<?php

namespace App\Http\Controllers;

use App\Jobs\syncCollectionJob;
use App\Jobs\syncProductRecommendationJob;
use App\Models\Collection;
use App\Models\Product;
use App\Models\Recommendation;
use App\Models\RelatedProduct;
use App\Models\Session;
use App\Models\Variant;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Shopify\Clients\Graphql;

class ProductController extends Controller
{
    public $helper;

    function __construct()
    {
        $this->helper = new HelperController();
    }

    public function sync_store_products(Request $request)
    {
        $session = $this->helper->getShop($request);
        return $this->graph_sync_products($session->shop, null);
    }

    public function graph_sync_products($shop_name = null, $next_page = '')
    {
        $session = Session::where('shop', $shop_name)->first();

        if (isset($session)) {
            $query = null;
            $nextPageInfo = true;
            $cursor = null;
            $count = 0;
            while ($nextPageInfo) {
                if ($cursor == null) {
                    $params = 'first: 180';
                } else {
                    $params = 'first: 180, after: "' . $cursor . '"';
                }
                $query = <<<QUERY
query MyQuery {
  products($params) {
    pageInfo {
      endCursor
      hasNextPage
      hasPreviousPage
      startCursor
    }
    edges {
      cursor
      node {
        id
        variants(first: 180) {
          edges {
            node {
              id
              inventoryItem {
                id
                sku
                tracked
                requiresShipping
                unitCost {
                  amount
                  currencyCode
                }
                duplicateSkuCount
              }
              title
              price
              inventoryQuantity
              barcode
              displayName
              compareAtPrice
              availableForSale
              inventoryPolicy
              sku
            }
          }
        }
        collections(first: 250) {
            edges {
                node {
                    id
                }
            }
        }
        isGiftCard
        handle
        tags
        status
        productType
        featuredMedia {
          ... on MediaImage {
            id
            image {
              url
            }
          }
        }
        vendor
        createdAt
        updatedAt
        title
        descriptionHtml
      }
    }
  }
}
QUERY;

                $res = $this->helper->getShopLatestApi_2025_1($session->shop)->graph($query);

                if ($res['errors'] == false) {
                    $res = json_decode(json_encode($res['body']['data']), false);
                    if (isset($res) && isset($res->products)) {
                        if (isset($res->products->pageInfo) && isset($res->products->pageInfo->hasNextPage)) {
                            $nextPageInfo = $res->products->pageInfo->hasNextPage;
                        } else {
                            $nextPageInfo = false;
                        }

                        $products = isset($res->products->edges) && !empty($res->products->edges) ? $res->products->edges : null;
                        if (isset($products) && !empty($products)) {
                            foreach ($products as $product) {
                                $cursor = $product->cursor;
                                $this->createUpdateProductGraph($product->node,$session);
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

            dispatch(new syncCollectionJob($session->shop))->onConnection('database')->onQueue('high');

            return response()->json([
                'status' => 'success',
                'message' => 'Products will be synchronize with in some time!'
            ]);
        } else {
            return response()->json([
                'status' => 'error',
                'message' => "This shop not found!"
            ]);
        }

    }

    public function createUpdateProduct($product, $session = null)
    {

        if (isset($product->variants) && count($product->variants) > 0) {
            $variant = $product->variants[0];
            $price = $variant->price;
        } else {
            $price = 0;
        }

        $qty = 0;
        foreach ($product->variants as $variant) {
            $qty = $qty + $variant->inventory_quantity;
        }

        $is_gifted = 0;

        try {
            $query = <<<QUERY
{
  product(id: "gid://shopify/Product/$product->id") {
    isGiftCard
  }
}
QUERY;
            $client = new Graphql($session->shop, $session->access_token);
            $response = $client->query($query);
            $response = $response->getDecodedBody();
            if (isset($response['data']) && isset($response['data']['product']) && isset($response['data']['product']['isGiftCard'])) {
                $is_gifted = $response['data']['product']['isGiftCard'] == true ? 1 : 0;
            }
        } catch (\Exception $exception) {

        }

        $db_product = Product::updateOrCreate([
            'shopify_product_id' => $product->id,
        ], [
            'title' => $product->title,
            'product_status' => $product->status,
            'shopify_variant_id' => $product->variants[0]->id,
            'is_gifted' => $is_gifted,
            'handle' => optional($product)->handle,
            'price' => $price,
            'description' => isset($product->body_html) && $product->body_html != "" ? $product->body_html : null,
            'type' => isset($product->product_type) && $product->product_type != "" ? $product->product_type : null,
            'vendor' => isset($product->vendor) && $product->vendor != "" ? $product->vendor : null,
            'tags' => isset($product->tags) && $product->tags != "" ? $product->tags : null,
            'image' => (isset($product->images) && count($product->images) > 0) ? $product->images[0]->src : null,
            'session_id' => optional($session)->id,
            'inventory' => $qty,
            'created_at' => Carbon::createFromTimeString($product->created_at)->format('Y-m-d H:i:s'),
            'updated_at' => Carbon::createFromTimeString($product->updated_at)->format('Y-m-d H:i:s'),
        ]);
        $existing_variant_ids = [];

        if (!empty($product->variants)) {
            foreach ($product->variants as $variant) {
                array_push($existing_variant_ids,$variant->id);
                $db_variant = Variant::where('shopify_variant_id', $variant->id)->first();
                if ($db_variant == null) {
                    $db_variant = new Variant();
                }
                $db_variant->session_id = $session->id;
                $db_variant->shopify_variant_id = $variant->id;
                $db_variant->shopify_product_id = $product->id;
                $db_variant->product_id = $db_product->id;
                $db_variant->inventory_item_id = $variant->inventory_item_id;
                $db_variant->title = $variant->title;
                $db_variant->price = $variant->price;
                $db_variant->inventory_quantity = $variant->inventory_quantity;
                $db_variant->sku = $variant->sku;
                $db_variant->barcode = $variant->barcode;
                $db_variant->save();
            }
        }

        try {
            $not_existing_variants = Variant::where('session_id',$session->id)
                ->where('shopify_product_id',$product->id)
                ->whereNotIn('shopify_variant_id',$existing_variant_ids)->get();
            if(!empty($not_existing_variants)){
                foreach ($not_existing_variants as $not_existing_variant){
                    $not_existing_variant->forceDelete();
                }
            }
        }catch (\Exception $exception){

        }
    }

    public function createUpdateProductGraph($product, $session = null)
    {

        if (isset($product->variants) && count($product->variants->edges) > 0) {
            $price = $product->variants->edges[0]->node->price;
        } else {
            $price = 0;
        }

        $qty = 0;
        foreach ($product->variants->edges as $variant) {
            $qty = $qty + $variant->node->inventoryQuantity;
        }

        $shopify_product_id = intval(explode('gid://shopify/Product/',$product->id)[1]);

        $db_product = Product::updateOrCreate([
            'shopify_product_id' => $shopify_product_id,
        ], [
            'title' => $product->title,
            'product_status' => strtolower($product->status),
            'shopify_variant_id' => intval(explode('gid://shopify/ProductVariant/',$product->variants->edges[0]->node->id)[1]),
            'is_gifted' => $product->isGiftCard,
            'handle' => optional($product)->handle,
            'price' => $price,
            'description' => isset($product->descriptionHtml) && $product->descriptionHtml != "" ? $product->descriptionHtml : null,
            'type' => isset($product->productType) && $product->productType != "" ? $product->productType : null,
            'vendor' => isset($product->vendor) && $product->vendor != "" ? $product->vendor : null,
            'tags' => isset($product->tags) && $product->tags != "" && !empty($product->tags) ? implode(', ', $product->tags) : null,
            'image' => (isset($product->featuredMedia) && isset($product->featuredMedia->image) && isset($product->featuredMedia->image->url)) ? $product->featuredMedia->image->url : null,
            'session_id' => optional($session)->id,
            'inventory' => $qty,
            'created_at' => Carbon::createFromTimeString($product->createdAt)->format('Y-m-d H:i:s'),
            'updated_at' => Carbon::createFromTimeString($product->updatedAt)->format('Y-m-d H:i:s'),
        ]);

        $collections = isset($product->collections) && isset($product->collections->edges) ? $product->collections->edges : [];
        $collection_array = [];

        if(!empty($collections)){
            foreach ($collections as $key => $collection) {
                $collectionId = $collection->node->id;
                $numericCollectionId = substr($collectionId, strrpos($collectionId, '/') + 1);

                array_push($collection_array,intval($numericCollectionId));
            }
        }

        $db_product->has_collection()->sync($collection_array);
        $existing_variant_ids = [];
        if (!empty($product->variants->edges)) {
            foreach ($product->variants->edges as $variant) {
                $variant = $variant->node;
                $shopify_variant_id = intval(explode('gid://shopify/ProductVariant/',$variant->id)[1]);
                array_push($existing_variant_ids,$shopify_variant_id);

                $shopify_inventory_item_id = intval(explode('gid://shopify/InventoryItem/',$variant->inventoryItem->id)[1]);

                $db_variant = Variant::where('shopify_variant_id', $shopify_variant_id)->first();
                if ($db_variant == null) {
                    $db_variant = new Variant();
                }
                $db_variant->session_id = $session->id;
                $db_variant->shopify_variant_id = $shopify_variant_id;
                $db_variant->shopify_product_id = $shopify_product_id;
                $db_variant->product_id = $db_product->id;
                $db_variant->inventory_item_id = $shopify_inventory_item_id;
                $db_variant->title = $variant->title;
                $db_variant->price = $variant->price;
                $db_variant->inventory_quantity = $variant->inventoryQuantity;
                $db_variant->sku = $variant->inventoryItem->sku;
                $db_variant->barcode = $variant->barcode;
                $db_variant->save();
            }
        }

        try {
            $not_existing_variants = Variant::where('session_id',$session->id)
                ->where('shopify_product_id',$shopify_product_id)
                ->whereNotIn('shopify_variant_id',$existing_variant_ids)->get();
            if(!empty($not_existing_variants)){
                foreach ($not_existing_variants as $not_existing_variant){
                    $not_existing_variant->forceDelete();
                }
            }
        }catch (\Exception $exception){

        }
    }

    public function product_recommendations(Request $request)
    {
        $session = $this->helper->getShop($request);

        $this->auto_generated_products($session);

        return response()->json([
            'status' => 'success',
            'message' => 'Auto generated products synced successfully!'
        ]);
    }

    public function sync_product_recommendations(Request $request)
    {

        $session = Session::where('shop', $request->shop)->first();

        $this->auto_generated_products($session);

        return response()->json([
            'status' => 'success',
            'message' => 'Auto generated products synced successfully!'
        ]);
    }

    public function auto_generated_products($session)
    {
        $products = Product::where('session_id', $session->id)->where('product_status', 'active')->orderBy('created_at', 'desc')->get();

        if ($products->count()) {
            foreach ($products as $product) {
                if (isset($product) && (isset($product->tags) || isset($product->type) || isset($product->vendor))) {
                    $baseProductId = $product->id;

                    $baseProduct = Product::find($baseProductId);

                    if (isset($baseProduct) && (isset($baseProduct->tags) || isset($baseProduct->type) || isset($baseProduct->vendor))) {
                        // Extract tags, type, and vendor from the base product
                        $baseProductTags = explode(', ', $baseProduct->tags);
                        $baseProductType = $baseProduct->type;
                        $baseProductVendor = $baseProduct->vendor;

                        // Query products with similar tags, type, and vendor
                        $recommendedProducts = Product::select('*')
                            ->where(function ($query) use ($baseProductTags) {
                                // Tags similarity check
                                foreach ($baseProductTags as $tag) {
                                    $query->orWhere('tags', 'LIKE', '%' . $tag . '%');
                                }
                            })
                            ->where('type', $baseProductType) // Type similarity check
                            ->where('vendor', $baseProductVendor) // Vendor similarity check
                            ->where('id', '!=', $baseProductId)
                            ->where('product_status', 'active')
                            ->where('session_id', $session->id)
                            ->take(5) // Limit the number of recommendations to 5
                            ->get();

                        $recommendation = Recommendation::where('session_id', $session->id)->where('product_id', $baseProduct->id)->first();
                        if (isset($recommendation)) {
                            $recommendation->title = $baseProduct->title;
                            $recommendation->vendor = $baseProduct->vendor;
                            $recommendation->type = $baseProduct->type;
                            $recommendation->inventory = $baseProduct->inventory;
                            $recommendation->shopify_product_created_at = $baseProduct->created_at;
                            $recommendation->shopify_product_updated_at = $baseProduct->updated_at;
                            $recommendation->save();
                        } else {
                            $recommendation = new Recommendation();
                            $recommendation->session_id = $session->id;
                            $recommendation->product_id = $baseProduct->id;

                            $recommendation->title = $baseProduct->title;
                            $recommendation->vendor = $baseProduct->vendor;
                            $recommendation->type = $baseProduct->type;
                            $recommendation->inventory = $baseProduct->inventory;
                            $recommendation->shopify_product_created_at = $baseProduct->created_at;
                            $recommendation->shopify_product_updated_at = $baseProduct->updated_at;

                            $recommendation->save();
                        }


                        if ($recommendedProducts->count()) {


                            $recommendedProductIds = [];
                            foreach ($recommendedProducts as $recommendedProduct) {
                                array_push($recommendedProductIds, $recommendedProduct->id);
                                $this->create_update_recommended_product($recommendation, $recommendedProduct);
                            }
                            if (!empty($recommendedProductIds)) {
                                $related_products_delete = RelatedProduct::where('generation_type', 'Auto-generated')
                                    ->where('recommendation_id', $recommendation->id)
                                    ->whereNotIn('product_id', $recommendedProductIds)->get();
                                if ($related_products_delete->count()) {
                                    foreach ($related_products_delete as $related_products_del) {
                                        $related_products_del->delete();
                                    }
                                }
                            }

                        } else {
                            $recommendation = Recommendation::where('session_id', $session->id)->where('product_id', $product->id)->first();
                            if (isset($recommendation)) {
                                //                            If product have no auto generated products found then remove the old auto generated related products
                                $related_products_delete = RelatedProduct::where('generation_type', 'Auto-generated')
                                    ->where('recommendation_id', $recommendation->id)->get();
                                if ($related_products_delete->count()) {
                                    foreach ($related_products_delete as $related_products_del) {
                                        $related_products_del->delete();
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    }

    public function create_update_recommended_product($recommendation, $recommendedProduct)
    {
        $related_product = RelatedProduct::where('generation_type', 'Auto-generated')->where('product_id', $recommendedProduct->id)->where('recommendation_id', $recommendation->id)->first();
        if ($related_product == null) {
            $related_product = new RelatedProduct();
        }
        $related_product->recommendation_id = $recommendation->id;
        $related_product->product_id = $recommendedProduct->id;
        $related_product->generation_type = 'Auto-generated';
        $related_product->sort = null;
        $related_product->save();
    }

    public function product_vendors(Request $request)
    {

        $session = $this->helper->getShop($request);

        $all_vendors = Product::where('session_id', $session->id)->whereNotNull('vendor')
            ->where('vendor', '<>', '') // Exclude empty strings
            ->select('vendor')
            ->distinct()
            ->pluck('vendor')
            ->toArray();

        $data = [
            'all_vendors' => $all_vendors,
        ];

        return response()->json($data);
    }

    public function product_types(Request $request)
    {

        $session = $this->helper->getShop($request);

        $all_types = Product::where('session_id', $session->id)->whereNotNull('type')
            ->where('type', '<>', '') // Exclude empty strings
            ->select('type')
            ->distinct()
            ->pluck('type')
            ->toArray();

        $data = [
            'all_types' => $all_types,
        ];

        return response()->json($data);
    }

    public function all_collections(Request $request)
    {

        $session = $this->helper->getShop($request);

        $all_collections = Collection::where('session_id', $session->id)->newQuery();
        if (isset($request->search) && $request->search != "") {
            $all_collections->where('title', 'like', '%' . $request->search . '%');
        }
        $all_collections = $all_collections->get();

        $data = [
            'all_collections' => $all_collections,
        ];

        return response()->json($data);
    }

    public function collections(Request $request)
    {

        $session = $this->helper->getShop($request);

        $all_collections = Collection::withCount('has_products')->where('session_id', $session->id)->newQuery();
        if (isset($request->search) && $request->search != "") {
            $all_collections->where('title', 'like', '%' . $request->search . '%');
        }
        $all_collections = $all_collections->paginate(30);
        $data = [
            'all_collections' => $all_collections,
        ];

        return response()->json($data);
    }

}
