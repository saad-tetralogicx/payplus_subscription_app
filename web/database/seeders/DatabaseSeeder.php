<?php

namespace Database\Seeders;


use App\Models\Customer;
use App\Models\CustomerAddress;
use App\Models\Lineitem;
use App\Models\Order;
use App\Models\Product;
use App\Models\Variant;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     *
     * @return void
     */
    public function run()
    {
        $this->call(CountriesSeeder::class);
        $this->call(ProvinceSeeder::class);
        $this->call(DeliveryOptionsSeeder::class);
        $this->call(PaymentOptionsSeeder::class);
        $this->call(DefaultTranslationSeeder::class);


        // Generate 100,000 products and their variants
//        Product::factory(100000)->create()->each(function ($product) {
//            // Generate exactly 5 variants for each product
//            Variant::factory(5)->create([
//                'product_id' => $product->id,  // Link variant to the product
//            ]);
//        });

//        Variant::factory(500000)->create();

        // Generate 100000 customers, each with 4 associated addresses
//        Customer::factory(100000)->create()->each(function ($customer) {
//            CustomerAddress::factory(4)->create([
//                'customer_id' => $customer->id,  // Link address to the customer
//            ]);
//        });

        // Generate 20,000 orders with 3 line items each
//        Order::factory(20000)->create()->each(function ($order) {
//            Lineitem::factory(3)->create([
//                'order_id' => $order->id,  // Link address to the customer
//            ]);
//        });
    }
}
