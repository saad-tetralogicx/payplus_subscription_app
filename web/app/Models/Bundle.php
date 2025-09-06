<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Bundle extends Model
{
    use HasFactory;

    public function has_selling_plan()
    {
        return $this->hasOne(SellingPlan::class,'id','selling_plan_id');
    }

    public function bundle_discounts()
    {
        return $this->hasMany(SubscriptionBundleDiscount::class);
    }

    public function selling_plans()
    {
        return $this->belongsToMany(
            SellingPlan::class,         // Related model
            'bundle_selling_plans',     // Pivot table name
            'bundle_id',                // Foreign key in pivot table for Bundle
            'selling_plan_id'           // Foreign key in pivot table for SellingPlan
        );
    }
}
