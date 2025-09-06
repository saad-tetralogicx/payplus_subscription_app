<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class SellingPlan extends Model
{
    use HasFactory;

    public function bundles()
    {
        return $this->belongsToMany(Bundle::class, 'bundle_selling_plans');
    }

    public function has_bundles()
    {
        return $this->belongsToMany(
            Bundle::class,              // Related model
            'bundle_selling_plans',     // Pivot table name
            'selling_plan_id',          // Foreign key in pivot table for SellingPlan
            'bundle_id'                 // Foreign key in pivot table for Bundle
        );
    }
}
