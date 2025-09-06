<?php

namespace App\Http\Controllers;

use App\Models\ComplementaryProduct;
use App\Models\HiddenProduct;
use App\Models\Product;
use App\Models\Recommendation;
use App\Models\RelatedProduct;
use App\Models\Session;
use App\Models\SessionService;
use Illuminate\Http\Request;

class RecommendationController extends Controller
{
    public $helper;

    function __construct()
    {
        $this->helper = new HelperController();
    }

    public function recommendations(Request $request)
    {
        $session = $this->helper->getShop($request);

        $search = $request->search;
        $status = $request->status;
        $sort_by = $request->sort_by;
        $order_by = $request->order_by;
        $type = $request->type;
        $vendor = $request->vendor;
        $tag = $request->tag;
        $is_gift_card = $request->gift_card;

        $all_types = Product::where('session_id', $session->id)->whereNull('session_service_id')->whereNotNull('type')
            ->where('type', '<>', '') // Exclude empty strings
            ->select('type')
            ->distinct()
            ->pluck('type')
            ->toArray();
        $all_vendors = Product::where('session_id', $session->id)->whereNull('session_service_id')->whereNotNull('vendor')
            ->where('vendor', '<>', '') // Exclude empty strings
            ->select('vendor')
            ->distinct()
            ->pluck('vendor')
            ->toArray();


        $product_tags = Product::where('session_id', $session->id)->whereNull('session_service_id')->select('tags')->get();

        $all_tags = $product_tags->flatMap(function ($product) {
            return explode(', ', $product->tags);
        })->reject(function ($tag) {
            return empty($tag) && $tag !== '0'; // Reject empty strings and null values
        })->unique()->values()->toArray();

        $product_recommendations = Recommendation::with([
            'product' => function ($query) {
                $query->where('product_status', 'active')->whereNull('session_service_id')
                    ->select('id', 'shopify_product_id', 'title', 'image', 'price');
            },
            'complementary_products' => function ($query) {
                $query->select('id', 'recommendation_id', 'sort', 'product_id', 'generation_type')->orderBy('generation_type', 'asc');
            },
            'complementary_products.product' => function ($query) {
                $query->where('product_status', 'active')->whereNull('session_service_id')->select('id', 'shopify_product_id', 'title', 'image', 'price');
            },
            'related_products' => function ($query) {
                $query->select('id', 'recommendation_id', 'product_id', 'sort', 'generation_type')->orderBy('generation_type', 'asc');
            },
            'related_products.product' => function ($query) {
                $query->where('product_status', 'active')->whereNull('session_service_id')->select('id', 'shopify_product_id', 'title', 'image', 'price');
            }
        ]);

        if (isset($search) && $search != '') {
            $product_recommendations = $product_recommendations->whereHas('product', function ($query) use ($search) {
                $query->where('title', 'like', '%' . $search . '%');
            });
        }

        if (isset($type) && $type != '') {
            $product_recommendations = $product_recommendations->whereHas('product', function ($query) use ($type) {
                $query->where('type', $type);
            });
        }
        if (isset($vendor) && $vendor != '') {
            $product_recommendations = $product_recommendations->whereHas('product', function ($query) use ($vendor) {
                $query->where('vendor', $vendor);
            });
        }
        if (isset($tag) && $tag != '') {
            $product_recommendations = $product_recommendations->whereHas('product', function ($query) use ($tag) {
                $query->where('tags', 'like', '%' . $tag . '%');
            });
        }
        if (isset($is_gift_card) && $is_gift_card != 0) {
            $product_recommendations = $product_recommendations->whereHas('product', function ($query) use ($is_gift_card) {
                $query->where('is_gifted', $is_gift_card);
            });
        }

        if (isset($search) && $search != '') {
            $product_recommendations = $product_recommendations->whereHas('product', function ($query) use ($search) {
                $query->where('title', 'like', '%' . $search . '%');
            });
        }

        if (isset($status) && $status == 'custom') {
            $product_recommendations = $product_recommendations->where(function ($query) {
                $query->where(function ($q) {
                    $q->whereHas('related_products', function ($query) {
                        $query->whereNull('generation_type');
                    });
                })->orWhere(function ($p) {
                    $p->whereHas('complementary_products', function ($query) {
                        $query->whereNull('generation_type');
                    });
                });
            });
        }
        if (isset($sort_by) && $sort_by != '' && isset($order_by) && $order_by != '') {
            $product_recommendations->whereNotNull($order_by)->orderBy($order_by, $sort_by);

        }
        $product_recommendations = $product_recommendations->where(['session_id' => $session->id])
            ->select('id', 'session_id', 'product_id','widget_id','session_widget_id', 'hide_auto_generated_recommendations')->paginate(20);

//        dd($product_recommendations);
        $data = [
            'shop_domain' => explode('.myshopify.com', $session->shop)[0],
            'all_types' => $all_types,
            'all_vendors' => $all_vendors,
            'all_tags' => $all_tags,
            'product_recommendations' => $product_recommendations,
        ];

        return response()->json($data);

    }

    public function product_list(Request $request)
    {
       $session = $this->helper->getShop($request);
        $search = $request->search;

        $products = Product::where('session_id', $session->id)->whereNull('session_service_id')->where('product_status', 'active');
        if (isset($search) && $search != '') {
            $products->where('title', 'like', '%' . $search . '%');
        }
        $products = $products->orderBy('created_at','desc')->take(50)->get();
        $data = [
            'products' => $products
        ];
        return response()->json($data);
    }

    public function product_list_demo(Request $request)
    {

        $session = $this->helper->getShop($request);
        $search = $request->search;

        $products = Product::where('session_id', $session->id)->whereNull('session_service_id')->where('product_status', 'active');
        if (isset($search) && $search != '') {
            $products->where('title', 'like', '%' . $search . '%');
        }
        $products = $products->get();
        $data = [
            'products' => $products
        ];
        return response()->json($data);
    }

    public function entire_store_products(Request $request)
    {

        $session = $this->helper->getShop($request);
        $search = $request->search;

        $products = Product::where('session_id', $session->id)->whereNull('session_service_id')->where('product_status', 'active');
        if (isset($search) && $search != '') {
            $products->where('title', 'like', '%' . $search . '%');
        }
        $products = $products->paginate(10);
        $data = [
            'products' => $products
        ];
        return response()->json($data);
    }

    public function find_product_recommendation(Request $request, $product_id)
    {

        $session = $this->helper->getShop($request);

        $product = Product::find($product_id);
        if (isset($product)) {
            $recommendation = Recommendation::where('session_id', $session->id)->where('product_id', $product->id)->first();
            $auto_generated_related_products = [];
            if (isset($recommendation)) {
                //      recommendation product already exist ot not
                $complementary_products = ComplementaryProduct::where('recommendation_id', $recommendation->id)
                    ->where('product_id', $product->id)->count();

                $related_products = RelatedProduct::where('recommendation_id', $recommendation->id)
                    ->where('product_id', $product->id)
                    ->where('generation_type', '!=', 'Auto-generated')->count();
                if ($complementary_products > 0 || $related_products > 0) {
                    $data = [
                        'status' => 'error',
                        'existing' => '1',
                        'message' => "Product recommendation already exist!"
                    ];
                    return response()->json($data);
                }

                $auto_generated_related_products = $recommendation->related_products()->where('generation_type', 'Auto-generated')->with('product')->get();

            }
            $data = [
                'product' => $product,
                'auto_generated_related_products' => $auto_generated_related_products,
                'shop_domain' => explode('.myshopify.com', $session->shop)[0]
            ];
            return response()->json($data);
        } else {
            return response()->json([
                'status' => 'error',
                'message' => 'Product not found!'
            ]);
        }

    }

    public function save_add_recommendation(Request $request)
    {

        try {

            $session = $this->helper->getShop($request);

            $recommendation = Recommendation::where('session_id', $session->id)->where('product_id', $request->recommendation_product_id)->first();
            if ($recommendation == null) {
                $recommendation = new Recommendation();
                $recommendation->session_id = $session->id;
                $recommendation->product_id = $request->recommendation_product_id;
                $recommendation->widget_id = 1;
                $recommendation->hide_auto_generated_recommendations = $request->hide_auto_generated_recommendations;

                $baseProduct = Product::find($request->recommendation_product_id);
                $recommendation->title = isset($baseProduct) ? $baseProduct->title : null;
                $recommendation->vendor = isset($baseProduct) ? $baseProduct->vendor : null;
                $recommendation->type = isset($baseProduct) ? $baseProduct->type : null;
                $recommendation->inventory = isset($baseProduct) ? $baseProduct->inventory : null;
                $recommendation->shopify_product_created_at = isset($baseProduct) ? $baseProduct->created_at : null;
                $recommendation->shopify_product_updated_at = isset($baseProduct) ? $baseProduct->updated_at : null;

                $recommendation->save();
            } else {
                $baseProduct = Product::find($request->recommendation_product_id);
                $recommendation->title = isset($baseProduct) ? $baseProduct->title : null;
                $recommendation->vendor = isset($baseProduct) ? $baseProduct->vendor : null;
                $recommendation->type = isset($baseProduct) ? $baseProduct->type : null;
                $recommendation->inventory = isset($baseProduct) ? $baseProduct->inventory : null;
                $recommendation->shopify_product_created_at = isset($baseProduct) ? $baseProduct->created_at : null;
                $recommendation->shopify_product_updated_at = isset($baseProduct) ? $baseProduct->updated_at : null;
            }

            if (isset($request->complementery_product_ids) && !empty($request->complementery_product_ids)) {

                foreach ($request->complementery_product_ids as $key => $complementery_product_id) {
                    $complementery_product = ComplementaryProduct::where('product_id', $complementery_product_id)
                        ->where('recommendation_id', $recommendation->id)->first();
                    if ($complementery_product == null) {
                        $complementery_product = new ComplementaryProduct();
                    }
                    $complementery_product->recommendation_id = $recommendation->id;
                    $complementery_product->product_id = $complementery_product_id;
                    $complementery_product->sort = $key;
                    $complementery_product->save();
                }
            }

            if (isset($request->related_product_ids) && !empty($request->related_product_ids)) {

                foreach ($request->related_product_ids as $key => $related_product_id) {
                    $related_product = RelatedProduct::where('product_id', $related_product_id)->whereNull('generation_type')
                        ->where('recommendation_id', $recommendation->id)->first();
                    if ($related_product == null) {
                        $related_product = new RelatedProduct();
                    }
                    $related_product->recommendation_id = $recommendation->id;
                    $related_product->product_id = $related_product_id;
                    $related_product->sort = $key;
                    $related_product->save();
                }
            }

            return response()->json([
                'status' => 'success',
                'message' => 'Successfully Save!'
            ]);
        } catch (\Exception $exception) {
            return response()->json([
                'status' => 'error',
                'message' => $exception->getMessage()
            ]);
        }
    }

    public function edit_product_recommendation(Request $request, $recommendation_id)
    {

        $session = $this->helper->getShop($request);
        $recommendation = Recommendation::find($recommendation_id);

        if (isset($recommendation)) {

            $product = Product::find($recommendation->product_id);
            if (isset($product)) {
//      recommendation product already exist ot not
                $complementary_products = ComplementaryProduct::with('product')->where('recommendation_id', $recommendation->id)
                    ->orderBy('sort', 'asc')->get();
                $related_products = RelatedProduct::with('product')->where('recommendation_id', $recommendation->id)
                    ->whereNull('generation_type')->orderBy('sort', 'asc')->get();

                $auto_generated_related_products = $recommendation->related_products()->where('generation_type', 'Auto-generated')->with('product')->get();
                $data = [
                    'product' => $product,
                    'recommendation_id' => $recommendation->id,
                    'complementary_products' => $complementary_products,
                    'related_products' => $related_products,
                    'auto_generated_related_products' => $auto_generated_related_products,
                    'shop_domain' => explode('.myshopify.com', $session->shop)[0],
                    'hide_auto_generated_recommendations' => $recommendation->hide_auto_generated_recommendations
                ];
                return response()->json($data);
            } else {
                return response()->json([
                    'status' => 'error',
                    'message' => 'Product not found!'
                ]);

            }
        } else {
            return response()->json([
                'status' => 'error',
                'message' => 'Product recommendation not found!'
            ]);
        }

    }

    public function save_edit_recommendation(Request $request)
    {

        try {

            $recommendation = Recommendation::find($request->recommendation_id);

            if (isset($recommendation)) {
                $product = Product::find($recommendation->product_id);
                $recommendation->hide_auto_generated_recommendations = $request->hide_auto_generated_recommendations;
                $recommendation->save();
                if (isset($product)) {
                    $complementeryProductIds = [];
                    if (isset($request->complementery_product_ids) && !empty($request->complementery_product_ids)) {

                        foreach ($request->complementery_product_ids as $key => $complementery_product_id) {
                            array_push($complementeryProductIds, $complementery_product_id);
                            $complementery_product = ComplementaryProduct::where('product_id', $complementery_product_id)
                                ->where('recommendation_id', $recommendation->id)->first();
                            if ($complementery_product == null) {
                                $complementery_product = new ComplementaryProduct();
                            }
                            $complementery_product->recommendation_id = $recommendation->id;
                            $complementery_product->product_id = $complementery_product_id;
                            $complementery_product->sort = $key;
                            $complementery_product->save();
                        }
                    }

                    if (!empty($complementeryProductIds)) {
                        $complementery_products_delete = ComplementaryProduct::where('recommendation_id', $recommendation->id)
                            ->whereNotIn('product_id', $complementeryProductIds)->get();
                        if ($complementery_products_delete->count()) {
                            foreach ($complementery_products_delete as $complementery_products_del) {
                                $complementery_products_del->delete();
                            }
                        }
                    }

                    if ($request->complementery_product_ids == null || empty($request->complementery_product_ids)) {
                        $complementery_products_delete = ComplementaryProduct::where('recommendation_id', $recommendation->id)->get();
                        if ($complementery_products_delete->count()) {
                            foreach ($complementery_products_delete as $complementery_products_del) {
                                $complementery_products_del->delete();
                            }
                        }
                    }

                    $recommendedProductIds = [];
                    if (isset($request->related_product_ids) && !empty($request->related_product_ids)) {

                        foreach ($request->related_product_ids as $key => $related_product_id) {
                            array_push($recommendedProductIds, $related_product_id);
                            $related_product = RelatedProduct::where('product_id', $related_product_id)->whereNull('generation_type')
                                ->where('recommendation_id', $recommendation->id)->first();
                            if ($related_product == null) {
                                $related_product = new RelatedProduct();
                            }
                            $related_product->recommendation_id = $recommendation->id;
                            $related_product->product_id = $related_product_id;
                            $related_product->sort = $key;
                            $related_product->save();
                        }
                    }

                    if (!empty($recommendedProductIds)) {
                        $related_products_delete = RelatedProduct::whereNull('generation_type')
                            ->where('recommendation_id', $recommendation->id)
                            ->whereNotIn('product_id', $recommendedProductIds)->get();
                        if ($related_products_delete->count()) {
                            foreach ($related_products_delete as $related_products_del) {
                                $related_products_del->delete();
                            }
                        }
                    }

                    if ($request->related_product_ids == null || empty($request->related_product_ids)) {
                        $related_products_delete = RelatedProduct::whereNull('generation_type')
                            ->where('recommendation_id', $recommendation->id)->get();
                        if ($related_products_delete->count()) {
                            foreach ($related_products_delete as $related_products_del) {
                                $related_products_del->delete();
                            }
                        }
                    }

                    return response()->json([
                        'status' => 'success',
                        'message' => 'Successfully Save!'
                    ]);

                } else {
                    return response()->json([
                        'status' => 'error',
                        'message' => 'Product not found!'
                    ]);
                }
            } else {
                return response()->json([
                    'status' => 'error',
                    'message' => 'Recommendation not found!'
                ]);
            }


        } catch (\Exception $exception) {
            return response()->json([
                'status' => 'error',
                'message' => $exception->getMessage()
            ]);
        }
    }

    public function createUpdateProductRecommendationMetafield($session, $session_widget, $db_product)
    {
        $product = Product::with(
            'recommendation', 'recommendation.complementary_products', 'recommendation.complementary_products.product',
            'recommendation.related_products', 'recommendation.related_products.product'
        )->find($db_product->id);

        if(isset($product->shopify_product_id)){

            $Query = <<<QUERY
mutation CreateAppDataMetafield(\$metafieldsSetInput: [MetafieldsSetInput!]!) {
  metafieldsSet(metafields: \$metafieldsSetInput) {
    metafields {
      id
      namespace
      key
      value
    }
    userErrors {
      field
      message
    }
  }
}
QUERY;
            $variable = [
                "metafieldsSetInput" => [
                    [
                        "namespace" => "recurlo_app",
                        "key" => "product_recommendation",
                        "type" => "json_string",
                        "value" => json_encode($product),
                        "ownerId" => 'gid://shopify/Product/'.$product->shopify_product_id
                    ]
                ]
            ];

            $res = $this->helper->getShopLatestApi_2025_1($session->shop)->graph($Query, $variable);

            if ($res['errors'] == false) {
                $res = json_decode(json_encode($res['body']['data']['metafieldsSet']), false);
                if (isset($res->userErrors) && !empty($res->userErrors)) {
                    return [
                        'status' => 'error',
                        'message' => $res->userErrors[0]->message
                    ];
                } else {
                    return [
                        'status' => 'success',
                        'message' => "Data saved successfully!",
                        '$res' => $res
                    ];
                }
            } else {
                return [
                    'status' => 'error',
                    'message' => "Error in metafield!"
                ];
            }
        }
    }

    public function delete_bulk_recommendation(Request $request)
    {

        $session = $this->helper->getShop($request);
        if (!empty($request->recommendation_ids)) {
            foreach ($request->recommendation_ids as $recommendation_id) {
                $recommendation = Recommendation::where('session_id', $session->id)->find($recommendation_id);

                if (isset($recommendation)) {
                    if ($recommendation->complementary_products()->count()) {
                        foreach ($recommendation->complementary_products as $complementery_products_del) {
                            $complementery_products_del->delete();
                        }
                    }
                    if ($recommendation->related_products()->whereNull('generation_type')->count()) {
                        foreach ($recommendation->related_products()->whereNull('generation_type')->get() as $related_products_del) {
                            $related_products_del->delete();
                        }
                    }
                    $recommendation->hide_auto_generated_recommendations = 0;
                    $recommendation->save();
                }
            }
            return response()->json([
                'status' => 'success',
                'message' => 'Custom recommendation delete successfully!'
            ]);
        } else {
            return response()->json([
                'status' => 'error',
                'message' => 'Select atleast one custom recommendation!'
            ]);
        }

    }

    public function session_service_enable(Request $request, $session_service_id)
    {
        $session_service = SessionService::find($session_service_id);
        if (isset($session_service)) {
            $session_service->status = $request->status;
            $session_service->save();

            $service_controller = new ServicesController();
            $session = Session::find($session_service->session_id);

            $product = Product::where('session_service_id', $session_service->id)->where('session_id', $session->id)->first();
            $meta_res = null;
            $api_res = null;
//
            if (isset($session)&& isset($product)) {
                if ($session_service->status == 1) {
                    $api_res = $service_controller->createUpdateServiceProductAndVariantsGraphql($product, $session_service, $session);
                } else { // shopify product delete
                    $api_res = $service_controller->deleteServiceProductAndVariants($product, $session);
                }

            }
            return response()->json([
                'status' => 'success',
                'message' => 'Service status updated!',
                'meta_res' => $meta_res,
                'api_res' => $api_res,
            ]);
        } else {
            return response()->json([
                'status' => 'error',
                'message' => 'No service status found!',
            ]);
        }
    }

    public function recommended_products(Request $request)
    {

        $session = Session::where('shop',$request->shop)->first();

        if (isset($session)) {
            $hidden_product_ids = HiddenProduct::where('session_id', $session->id)->pluck('product_id')->toArray();

                if (isset($request->product_ids) && !empty($request->product_ids)) {
                    $product_array = [];
                    foreach ($request->product_ids as $product_id) {
                        $product = Product::with([
                            'recommendation',
                            'recommendation.complementary_products',
                            'recommendation.complementary_products.product' => function ($query) use ($request) {
                                $query->where('product_status', 'active')->whereNotIn('shopify_product_id', $request->product_ids);
                            },
                            'recommendation.related_products' => function($query) use ($request) {
                                $query->orderBy('generation_type', 'asc');
                            },
                            'recommendation.related_products.product' => function ($query) use ($request) {
                                $query->where('product_status', 'active')
                                    ->whereNotIn('shopify_product_id', $request->product_ids);
                            }
                        ])->where('session_id', $session->id)
                            ->whereNull('session_service_id')
                            ->where('product_status', 'active')
                            ->where('shopify_product_id', $product_id)
                            ->first();


                        if (isset($product)) {
                            array_push($product_array, $product);
                        }

                    }

                    $lineitem_product_complementary_products = [];
                    if (count($product_array)) {
                        $line_item_products = $product_array;

                        foreach ($line_item_products as $line_item_product_index => $line_item_product) {

                            $linked_recommendation = $line_item_product->recommendation()->where('session_id',$session->id)->first();

                            if(isset($linked_recommendation)){

                                $complementary_products = $linked_recommendation->complementary_products;
                                if ($complementary_products->count() > 0) {
                                    if(!empty($hidden_product_ids)){
                                        foreach ($complementary_products as $product_index => $complementary_product) {
                                            if (isset($complementary_product->product) && $complementary_product->product()->whereNotIn('shopify_product_id',$hidden_product_ids)->where('session_id',$session->id)->where('product_status', 'active')->whereNotIn('shopify_product_id',$request->product_ids)->first()) {
                                                $lineitem_product_complementary_products[$line_item_product_index][$product_index] = $complementary_product->product()->where('session_id',$session->id)->where('product_status', 'active')
                                                    ->whereNotIn('shopify_product_id',$hidden_product_ids)->whereNotIn('shopify_product_id',$request->product_ids)->first();
                                            }
                                        }
                                    }else{
                                        foreach ($complementary_products as $product_index => $complementary_product) {
                                            if (isset($complementary_product->product) && $complementary_product->product()->where('session_id',$session->id)->where('product_status', 'active')->whereNotIn('shopify_product_id',$request->product_ids)->first()) {
                                                $lineitem_product_complementary_products[$line_item_product_index][$product_index] = $complementary_product->product()->where('session_id',$session->id)->where('product_status', 'active')->whereNotIn('shopify_product_id',$request->product_ids)->first();
                                            }
                                        }
                                    }

                                }
                            }
                        }
                    }

                    $product_limit = intval($request->product_limit);

                    $complementaryProductsArray = [];
                    if(count($lineitem_product_complementary_products)){

                        $complementaryMaxCount = max(array_map('count', $lineitem_product_complementary_products));

                        for ($i = 0; $i < $complementaryMaxCount && count($complementaryProductsArray) < $product_limit; $i++) {
                            foreach ($lineitem_product_complementary_products as $arr) {
                                $arr = array_values($arr);
                                if (isset($arr[$i])) {
                                    $complementaryProductsArray[] = $arr[$i];
                                }

                                if (count($complementaryProductsArray) >= $product_limit) {
                                    break 2; // Exit both loops if the limit is reached
                                }
                            }
                        }

                        if(count($complementaryProductsArray) > 0){
                            $complementaryProductsArray = array_unique($complementaryProductsArray);
                            $complementaryProductsArray = array_values($complementaryProductsArray);
                        }
                    }


                    $lineitem_product_related_products = [];
                    if (count($product_array)) {
                        $line_item_products = $product_array;

                        foreach ($line_item_products as $line_item_product_index => $line_item_product) {
                            $linked_recommendation = '';
                            if (!empty($hidden_product_ids)) {
                                $linked_recommendation = $line_item_product->recommendation()->whereNotIn('product_id',$hidden_product_ids)->where('session_id',$session->id)->first();
                            }else{
                                $linked_recommendation = $line_item_product->recommendation()->where('session_id',$session->id)->first();
                            }

                            if(isset($linked_recommendation) && $linked_recommendation->related_products->count() > 0){
                                $related_products = $linked_recommendation->related_products()->orderBy('generation_type','asc')->get();
                                if($linked_recommendation->hide_auto_generated_recommendations == 1){
                                    $related_products = $linked_recommendation->related_products()->whereNull('generation_type')->get();

                                }

                                if ($related_products->count() > 0) {
                                    if(!empty($hidden_product_ids)){
                                        foreach ($related_products as $product_index => $related_product){
                                            if (isset($related_product->product) && $related_product->product()->whereNotIn('shopify_product_id',$hidden_product_ids)->where('session_id',$session->id)->where('product_status', 'active')->whereNotIn('shopify_product_id',$request->product_ids)->first()) {
                                                $lineitem_product_related_products[$line_item_product_index][$product_index] = $related_product->product()->whereNotIn('shopify_product_id',$hidden_product_ids)->where('session_id',$session->id)->where('product_status', 'active')->whereNotIn('shopify_product_id',$request->product_ids)->first();
                                            }
                                        }
                                    }else{
                                        foreach ($related_products as $product_index => $related_product){
                                            if (isset($related_product->product) && $related_product->product()->where('session_id',$session->id)->where('product_status', 'active')->whereNotIn('shopify_product_id',$request->product_ids)->first()) {
                                                $lineitem_product_related_products[$line_item_product_index][$product_index] = $related_product->product()->where('session_id',$session->id)->where('product_status', 'active')->whereNotIn('shopify_product_id',$request->product_ids)->first();
                                            }
                                        }
                                    }

                                }
                            }
                        }
                    }

                    $relatedProductsArray = [];

                    if(count($lineitem_product_related_products)){

                        $relatedMaxCount = max(array_map('count', $lineitem_product_related_products));

                        for ($i = 0; $i < $relatedMaxCount && count($relatedProductsArray) < $product_limit; $i++) {
                            foreach ($lineitem_product_related_products as $arr) {
                                $arr = array_values($arr);

                                if (isset($arr[$i])) {
                                    $relatedProductsArray[] = $arr[$i];
                                }

                                if (count($relatedProductsArray) >= $product_limit) {
                                    break 2; // Exit both loops if the limit is reached
                                }
                            }
                        }
                        if(count($relatedProductsArray) > 0){
                            $relatedProductsArray = array_unique($relatedProductsArray);
                            $relatedProductsArray = array_values($relatedProductsArray);
                        }

                    }

                    return response()->json([
                        'status' => 'success',
                        'hidden_product_ids'=>$hidden_product_ids,
                        'complementary_products'=>$complementaryProductsArray,
                        'relatedProductsArray'=>$relatedProductsArray,
                    ]);

                }
        } else {
            return response()->json([
                'status' => 'error',
                'message' => 'This domain store is not found!'
            ]);
        }

    }

}
