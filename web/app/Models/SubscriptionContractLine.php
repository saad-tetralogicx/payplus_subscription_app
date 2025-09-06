<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class SubscriptionContractLine extends Model
{
    use HasFactory;

    public function subscription_contract()
    {
        return $this->belongsTo(SubscriptionContract::class, 'shopify_contract_id', 'shopify_contract_id');
    }
}
