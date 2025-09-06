<?php

namespace App\Models;


use Illuminate\Database\Eloquent\Model;

class Collection extends Model
{

//    public function has_products()
//    {
//        return $this->belongsToMany(Product::class, 'collection_products');
//    }

    public function has_products()
    {
        return $this->belongsToMany(Product::class, 'collection_products','collection_id','product_id','shopify_collection_id','shopify_product_id');
    }
}
