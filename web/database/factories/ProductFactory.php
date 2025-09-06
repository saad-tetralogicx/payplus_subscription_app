<?php

namespace Database\Factories;

use App\Models\Product;
use Illuminate\Database\Eloquent\Factories\Factory;

class ProductFactory extends Factory
{
    /**
     * The name of the factory's corresponding model.
     *
     * @var string
     */
    protected $model = Product::class;

    /**
     * Define the model's default state.
     *
     * @return array
     */
    public function definition()
    {
        return [
            'session_id' => 99, // Set session_id to 99
            'title' => $this->faker->sentence,
            'handle' => $this->faker->slug,
            'description' => $this->faker->paragraph,
            'is_gifted' => $this->faker->boolean,
            'image' => $this->faker->imageUrl(),
            'price' => $this->faker->randomFloat(2, 10, 100),  // Random price between 10 and 100
            'product_status' => $this->faker->randomElement(['active', 'inactive', 'archived']),
            'vendor' => $this->faker->company,
            'inventory' => $this->faker->numberBetween(0, 1000),
            'tags' => $this->faker->words(3, true),  // Generate 3 random tags
            'type' => $this->faker->word,
            'dummy' => 1, // Set dummy field to 1
            'created_at' => now(),
            'updated_at' => now(),
        ];
    }
}
