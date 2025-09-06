<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class SubscriptionContract extends Model
{
    use HasFactory;

    public function order()
    {
        return $this->hasOne(Order::class, 'shopify_order_id', 'shopify_order_id');
    }

    public function has_lineitems()
    {
        return $this->hasMany(Lineitem::class, 'shopify_contract_id', 'shopify_contract_id');
    }

    public function line_item()
    {
        return $this->hasOne(Lineitem::class, 'shopify_lineitem_id', 'shopify_lineitem_id');
    }

    public function customer_data()
    {
        return $this->hasOne(Customer::class, 'shopify_customer_id', 'shopify_customer_id');
    }

    public function has_variant()
    {
        return $this->hasOne(Variant::class, 'shopify_variant_id', 'shopify_variant_id');
    }

    public function has_product()
    {
        return $this->hasOne(Product::class, 'shopify_product_id', 'shopify_product_id');
    }

    public function subscription_lines()
    {
        return $this->hasMany(SubscriptionContractLine::class, 'shopify_contract_id', 'shopify_contract_id');
    }

}
