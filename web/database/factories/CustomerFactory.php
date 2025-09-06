<?php

namespace Database\Factories;

use App\Models\Customer;
use Illuminate\Database\Eloquent\Factories\Factory;

class CustomerFactory extends Factory
{
    /**
     * The name of the factory's corresponding model.
     *
     * @var string
     */
    protected $model = Customer::class;

    /**
     * Define the model's default state.
     *
     * @return array
     */
    public function definition()
    {
        return [
            'session_id' => 99,  // Set session_id to 99
            'shopify_customer_id' => $this->faker->randomNumber(9, true),  // Random 9-digit number
            'first_name' => $this->faker->firstName,
            'last_name' => $this->faker->lastName,
            'name' => $this->faker->name,
            'email' => $this->faker->safeEmail,
            'is_registered' => $this->faker->boolean,
            'phone' => $this->faker->phoneNumber,
            'shipping_address' => $this->faker->address,
            'billing_address' => $this->faker->address,
            'default_address' => $this->faker->address,
            'tags' => $this->faker->words(3, true),  // Generate 3 random tags
            'dummy' => 1,  // Set dummy field to 1
            'created_at' => now(),
            'updated_at' => now(),
        ];
    }
}
