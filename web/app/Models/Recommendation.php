<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Recommendation extends Model
{
    use HasFactory;

    public function product()
    {
        return $this->hasOne(Product::class,'id','product_id');
    }

    public function complementary_products()
    {
        return $this->hasMany(ComplementaryProduct::class);
    }

    public function related_products()
    {
        return $this->hasMany(RelatedProduct::class);
    }

}
