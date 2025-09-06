<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateVariantsTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::create('variants', function (Blueprint $table) {
            $table->id();
            $table->bigInteger('session_id')->nullable();
            $table->bigInteger('shopify_variant_id')->nullable();
            $table->bigInteger('shopify_product_id')->nullable();
            $table->bigInteger('session_service_id')->nullable();
            $table->bigInteger('product_id')->nullable();
            $table->bigInteger('inventory_item_id')->nullable();
            $table->string('title')->nullable();
            $table->float('price')->nullable();
            $table->float('cost')->nullable();
            $table->string('sku')->nullable();
            $table->string('barcode')->nullable();
            $table->integer('inventory_quantity')->nullable();
            $table->binary('taxable')->nullable();
            $table->binary('requires_shipping')->nullable();
            $table->text('image')->nullable();
            $table->float('price_per_item')->nullable();
            $table->string('option1')->nullable();
            $table->string('option2')->nullable();
            $table->string('option3')->nullable();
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
        Schema::dropIfExists('variants');
    }
}
