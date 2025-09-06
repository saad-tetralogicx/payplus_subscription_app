<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Customer extends Model
{
    use HasFactory;

    public function customer_addresses()
    {
        return $this->hasMany(CustomerAddress::class);
    }

    public function has_subscriptions()
    {
        return $this->hasMany(SubscriptionContract::class,'shopify_customer_id','shopify_customer_id');
    }

    public function orders()
    {
        return $this->hasMany(Order::class,'shopify_customer_id','shopify_customer_id');
    }

    public function has_order()
    {
        return $this->belongsTo(Order::class,'shopify_customer_id','shopify_customer_id');
    }
}
