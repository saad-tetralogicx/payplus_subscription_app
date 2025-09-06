<?php

namespace Database\Factories;

use App\Models\Customer;
use App\Models\CustomerAddress;
use Illuminate\Database\Eloquent\Factories\Factory;

class CustomerAddressFactory extends Factory
{
    /**
     * The name of the factory's corresponding model.
     *
     * @var string
     */
    protected $model = CustomerAddress::class;

    /**
     * Define the model's default state.
     *
     * @return array
     */
    public function definition()
    {
        return [
            'session_id' => 99,  // Set session_id to 99
            'shopify_address_id' => $this->faker->randomNumber(9, true),  // Random 9-digit number
            'customer_id' => null,  // This will be set during association with a customer
            'shopify_customer_id' => $this->faker->randomNumber(9, true),
            'data' => $this->faker->text,  // Random text data
            'default' => $this->faker->boolean,
            'dummy' => 1,  // Set dummy field to 1
            'created_at' => now(),
            'updated_at' => now(),
        ];
    }
}
