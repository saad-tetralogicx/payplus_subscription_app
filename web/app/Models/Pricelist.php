<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Pricelist extends Model
{
    use HasFactory;

    public function has_customer_group_price_lists()
    {
        return $this->hasMany(CustomerGroupPricelist::class);
    }
}
