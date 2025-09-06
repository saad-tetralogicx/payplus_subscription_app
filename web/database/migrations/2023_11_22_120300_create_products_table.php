<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateProductsTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::create('products', function (Blueprint $table) {
            $table->id();
            $table->bigInteger('session_id')->nullable();
            $table->bigInteger('shopify_product_id')->nullable();
            $table->bigInteger('shopify_variant_id')->nullable();
            $table->bigInteger('session_service_id')->nullable();
            $table->bigInteger('product_recommendation_meta_field_id')->nullable();
            $table->text('title')->nullable();
            $table->text('handle')->nullable();
            $table->longText('description')->nullable();
            $table->boolean('is_gifted')->default(0)->nullable();
            $table->text('image')->nullable();
            $table->float('price')->nullable();
            $table->string('product_status')->nullable();
            $table->string('vendor')->nullable();
            $table->bigInteger('inventory')->nullable();
            $table->text('tags')->nullable();
            $table->string('type')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        Schema::dropIfExists('products');
    }
}
