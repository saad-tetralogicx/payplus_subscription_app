<?php

namespace App\Http\Controllers;

use App\Jobs\CreateUpdateCollectionProductsJob;
use App\Models\Collection;
use App\Models\ErrorMessage;
use App\Models\Session;
use App\Models\User;
use Illuminate\Http\Request;

class CollectionController extends Controller
{
    public $helper;

    function __construct()
    {
        $this->helper = new HelperController();
    }

    public function CreateUpdateCollection($collection, $domain)
    {
        try {
            $shop = Session::where('shop', $domain)->first();
            $syncCollection = Collection::where('shopify_collection_id', $collection->id)->first();
            if ($syncCollection == null) {
                $syncCollection = new Collection();
            }
            $syncCollection->shopify_collection_id = $collection->id;
            $syncCollection->title = $collection->title;
            $syncCollection->handle = $collection->handle;
            $syncCollection->session_id = $shop->id;
            if (isset($collection->image)) {
                $syncCollection->image = $collection->image->src;
            }
            $syncCollection->save();
        } catch (\Exception $exception) {
            $msg = new ErrorMessage();
            $msg->message = "CreateUpdateCollection Error:" . json_encode($exception->getMessage()."  Line#: ".$exception->getLine());
            $msg->save();
        }

    }

    public function syncGraphqlCollections($shop = null, $endCursor = null)
    {
        if ($shop == null) {
            $shop = Session::first();
        }else{
            if(isset($shop) && isset($shop->shop)){

            }else{
                $shop = Session::where('shop',$shop)->first();
            }

        }
        if(isset($shop)){
            if(isset($endCursor) && $endCursor == 1){
                $endCursor = null;
            }

            $pagination = null;
            if ($endCursor) {
                $pagination = ', after: "' . $endCursor . '"';
            }
            $api = $this->helper->getShopLatestApi($shop->shop);
            $query = <<<GRAPHQL
                query {
                    collections(first: 250$pagination) {
                        edges {
                            node {
                                id
                                handle
                                title
                                description
                                image{
                                    url
                                }
                            }
                        }
                        pageInfo {
                            startCursor
                            hasPreviousPage
                            hasNextPage
                            endCursor
                        }
                    }
                }
GRAPHQL;
            $response = $api->graph($query);

            if ($response['errors'] == false) {
                $paginfo = optional($response['body']['data']['collections'])['pageInfo'];
                if ($response['body']['data']['collections']['edges']) {
                    $collections = $response['body']['data']['collections']['edges'];
                    foreach ($collections as $collectionData) {
                        $this->CreateUpdateGraphqlCollection($collectionData, $shop);
                    }
                }
                if ($paginfo['hasNextPage']) {
                    $endCursor = $paginfo['endCursor'];
                    return $this->syncGraphqlCollections($shop, $endCursor);
                }
            }
        }

    }


    function CreateUpdateGraphqlCollection($collectionData, $shop)
    {
        $collectionNode = $collectionData['node']['container'];

        $shop_id = $shop->id;
        $pId = $collectionNode['id'];
        $numericPId = substr($pId, strrpos($pId, '/') + 1);
        $collection = Collection::where('shopify_collection_id', $numericPId)->first();
        if (!$collection) {
            $collection = new Collection();
        }
        $collection->shopify_collection_id = $numericPId;
        $collection->session_id = $shop_id;
        $collection->title = $collectionNode['title'];
        $collection->handle = $collectionNode['handle'];
        $collection->image = isset($collectionNode['image']) && isset($collectionNode['image']['url']) ? $collectionNode['image']['url'] : null;

        $collection->save();

        return true;
    }
}
