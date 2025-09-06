<?php

namespace Database\Factories;

use App\Models\Lineitem;
use App\Models\Order;
use Illuminate\Database\Eloquent\Factories\Factory;

class LineitemFactory extends Factory
{
    protected $model = Lineitem::class;

    public function definition()
    {
        return [
            'order_id' => Order::factory(), // Link with an order
            'shopify_order_id' => $this->faker->randomNumber(8),
            'shopify_lineitem_id' => $this->faker->randomNumber(8),
            'shopify_product_id' => $this->faker->randomNumber(),
            'shopify_variant_id' => $this->faker->randomNumber(),
            'shopify_contract_id' => $this->faker->uuid,
            'isSubscriptionLineitem' => $this->faker->boolean,
            'selling_plan_id' => $this->faker->randomNumber(5),
            'selling_plan_name' => $this->faker->word,
            'title' => $this->faker->words(3, true),
            'quantity' => $this->faker->numberBetween(1, 5),
            'variant_title' => $this->faker->words(2, true),
            'sku' => $this->faker->word,
            'vendor' => $this->faker->company,
            'price' => $this->faker->randomFloat(2, 5, 100),
            'cost' => $this->faker->randomFloat(2, 2, 50),
            'discountedTotal' => $this->faker->randomFloat(2, 5, 80),
            'discountedUnitPrice' => $this->faker->randomFloat(2, 1, 20),
            'originalUnitPrice' => $this->faker->randomFloat(2, 5, 100),
            'totalDiscount' => $this->faker->randomFloat(2, 1, 15),
            'requires_shipping' => $this->faker->boolean ? 'yes' : 'no',
            'taxable' => $this->faker->boolean,
            'name' => $this->faker->word,
            'image' => $this->faker->imageUrl(),
            'properties' => json_encode([['name' => $this->faker->word, 'value' => $this->faker->sentence]]),
            'fulfillable_quantity' => $this->faker->numberBetween(1, 5),
            'fulfillment_status' => $this->faker->randomElement(['fulfilled', 'unfulfilled', 'partial']),
            'dummy' => 1,
            'created_at' => now(),
            'updated_at' => now(),
        ];

    }
}
