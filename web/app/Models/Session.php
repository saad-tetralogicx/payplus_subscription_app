<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Session extends Model
{
    use HasFactory;

    public function session_widgets()
    {
        return $this->hasMany(SessionWidget::class);
    }

    public function session_services()
    {
        return $this->hasMany(SessionService::class);
    }

    public function custom_checkouts()
    {
        return $this->hasMany(CustomCheckout::class);
    }

    public function gift_wraps()
    {
        return $this->hasMany(GiftWrap::class);
    }

    public function address_validation_components()
    {
        return $this->hasMany(AddressValidatorComponent::class);
    }

    public function delivery_date()
    {
        return $this->hasMany(DeliveryDate::class);
    }
    public function age_verification()
    {
        return $this->hasMany(AgeVerif::class);
    }
    public function dynamics()
    {
        return $this->hasMany(Dynamic::class);
    }

    public function blocks()
    {
        return $this->hasMany(Block::class);
    }

    public function setting()
    {
        return $this->hasOne(Setting::class);
    }
}
