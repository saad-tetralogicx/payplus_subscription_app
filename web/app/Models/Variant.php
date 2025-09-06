<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Variant extends Model
{
    use HasFactory;
    protected $guarded = [];

    public function product()
    {
        return $this->belongsTo(Product::class);
    }

    public function detailed_pricing()
    {
        return $this->belongsTo(DetailedPricing::class,'shopify_variant_id','shopify_variant_id');
    }
}
