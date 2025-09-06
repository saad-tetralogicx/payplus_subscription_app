<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Lineitem extends Model
{
    use HasFactory;

    public function subscription_contract()
    {
        return $this->hasOne(SubscriptionContract::class, 'shopify_contract_id', 'shopify_contract_id');
    }

    public function order()
    {
        return $this->belongsTo(Order::class, 'shopify_order_id', 'shopify_order_id');
    }
}
