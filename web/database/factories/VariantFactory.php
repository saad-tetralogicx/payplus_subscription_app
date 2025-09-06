<?php
namespace Database\Factories;

use App\Models\Product;
use Illuminate\Database\Eloquent\Factories\Factory;

class VariantFactory extends Factory
{
    /**
     * The name of the factory's corresponding model.
     *
     * @var string
     */
    protected $model = \App\Models\Variant::class;

    /**
     * Define the model's default state.
     *
     * @return array
     */
    public function definition()
    {
        return [
            'product_id' => null, // Creates a new product each time
            'title' => $this->faker->word,
            'price' => $this->faker->randomFloat(2, 5, 50),
            'cost' => $this->faker->randomFloat(2, 2, 30),
            'sku' => 'SKU-' . $this->faker->word . '-' . $this->faker->randomNumber(5),
            'barcode' => $this->faker->ean13,
            'inventory_quantity' => $this->faker->numberBetween(0, 500),
            'taxable' => $this->faker->boolean,
            'requires_shipping' => $this->faker->boolean,
            'image' => $this->faker->imageUrl(),
            'price_per_item' => $this->faker->randomFloat(2, 1, 10),
            'option1' => $this->faker->word,
            'option2' => $this->faker->optional()->word,
            'option3' => $this->faker->optional()->word,
            'dummy' => 1,
            'created_at' => now(),
            'updated_at' => now(),
        ];
    }
}
