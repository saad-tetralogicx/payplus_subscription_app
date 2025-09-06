<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class SellingProduct extends Model
{
    use HasFactory;


    public function has_selling_plans()
    {
        return $this->hasMany(SellingPlan::class);
    }

    public function has_product()
    {
        return $this->hasOne(Product::class,'shopify_product_id','product_id');
    }
}
