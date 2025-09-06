<?php

namespace Database\Factories;

use App\Models\Order;
use Illuminate\Database\Eloquent\Factories\Factory;

class OrderFactory extends Factory
{
    protected $model = Order::class;

    public function definition()
    {
        return [
            'session_id' => 99,
            'shopify_order_id' => $this->faker->randomNumber(8),
            'customer_id' => $this->faker->randomDigitNotNull(),
            'shopify_customer_id' => $this->faker->randomNumber(8),
            'shopify_address_id' => $this->faker->randomNumber(8),
            'paid' => $this->faker->boolean ? 1 : 0,
            'status' => $this->faker->randomElement(['pending', 'paid', 'shipped', 'cancelled']),
            'name' => 'Order #' . $this->faker->randomNumber(5),
            'total_price' => $this->faker->randomFloat(2, 20, 500),
            'isSubscriptionOrder' => $this->faker->boolean,
            'financial_status' => $this->faker->randomElement(['paid', 'partially_paid', 'unpaid', 'refunded']),
            'fulfillment_status' => $this->faker->randomElement(['fulfilled', 'unfulfilled', 'partial']),
            'fulfilled_by' => $this->faker->company,
            'email' => $this->faker->safeEmail,
            'phone' => $this->faker->phoneNumber,
            'customer' => json_encode([
                'first_name' => $this->faker->firstName,
                'last_name' => $this->faker->lastName,
                'email' => $this->faker->safeEmail
            ]),
            'subtotalLineItemsQuantity' => $this->faker->numberBetween(1, 10),
            'payment_terms' => $this->faker->sentence,
            'shipping_lines' => json_encode([
                'price' => $this->faker->randomFloat(2, 5, 20),
                'code' => $this->faker->word
            ]),
            'discount_codes' => json_encode([['code' => $this->faker->word, 'amount' => $this->faker->randomFloat(2, 1, 10)]]),
            'note_attributes' => json_encode([['name' => $this->faker->word, 'value' => $this->faker->sentence]]),
            'billing_address' => json_encode([
                'address1' => $this->faker->streetAddress,
                'city' => $this->faker->city,
                'zip' => $this->faker->postcode,
                'country' => $this->faker->country
            ]),
            'shipping_address' => json_encode([
                'address1' => $this->faker->streetAddress,
                'city' => $this->faker->city,
                'zip' => $this->faker->postcode,
                'country' => $this->faker->country
            ]),
            'tags' => implode(', ', $this->faker->words(3)),
            'note' => $this->faker->sentence,
            'totalReceived' => $this->faker->randomFloat(2, 0, 500),
            'totalRefunded' => $this->faker->randomFloat(2, 0, 100),
            'cartDiscountAmount' => $this->faker->randomFloat(2, 0, 20),
            'subtotal_price' => $this->faker->randomFloat(2, 15, 400),
            'total_tax' => $this->faker->randomFloat(2, 1, 50),
            'currency' => $this->faker->currencyCode,
            'country' => $this->faker->countryCode,
            'total_discounts' => $this->faker->randomFloat(2, 0, 50),
            'shipping_price' => $this->faker->randomFloat(2, 5, 30),
            'sync_status' => 1,
            'events' => json_encode([['event' => $this->faker->sentence, 'date' => $this->faker->date()]]),
            'shopify_created_at' => $this->faker->dateTimeThisYear(),
            'shopify_updated_at' => $this->faker->dateTimeThisYear(),
            'dummy' => 1,
            'created_at' => now(),
            'updated_at' => now(),
        ];

    }
}
