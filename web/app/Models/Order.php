<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use App\Models\ReturnOrder;
class Order extends Model
{
    use HasFactory;
    public function line_items(){
        return $this->hasMany(Lineitem::class);
    }

    public function customerData(){
        return $this->hasOne(Customer::class,'shopify_customer_id','shopify_customer_id');
    }

    public function subscription(){
        return $this->hasOne(SubscriptionContract::class,'shopify_order_id','shopify_order_id');
    }

    public function returns(){
        return $this->hasMany(ReturnOrder::class,'order_id','id');
    }

}
