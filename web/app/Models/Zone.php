<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Zone extends Model
{
    use HasFactory;

    public function hasRates()
    {
        return $this->belongsToMany(Rate::class,'profile_zone_rates');
    }
    public function hasRateGroups()
    {
        return $this->belongsToMany(RateGroup::class,'profile_zone_rate_groups','zone_id');
    }
}
