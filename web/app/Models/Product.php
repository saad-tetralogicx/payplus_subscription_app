<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Product extends Model
{
    use HasFactory;
    protected $guarded = [];

    public function recommendation()
    {
        return $this->hasOne(Recommendation::class,'product_id','id');
    }

    public function variants()
    {
        return $this->hasMany(Variant::class);
    }

    public function has_collection()
    {
        return $this->belongsToMany(Collection::class, 'collection_products','product_id','collection_id','shopify_product_id','shopify_collection_id');

    }
}
