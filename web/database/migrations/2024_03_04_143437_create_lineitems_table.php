<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateLineitemsTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::create('lineitems', function (Blueprint $table) {
            $table->id();
            $table->bigInteger('order_id')->nullable();
            $table->bigInteger('shopify_order_id')->nullable();
            $table->bigInteger('shopify_lineitem_id')->nullable();
            $table->bigInteger('shopify_product_id')->nullable();
            $table->bigInteger('shopify_variant_id')->nullable();

            $table->string('shopify_contract_id')->nullable();

            $table->boolean('isSubscriptionLineitem')->default(0)->nullable();
            $table->string('selling_plan_id')->nullable();
            $table->string('selling_plan_name')->nullable();

            $table->text('title')->nullable();
            $table->integer('quantity')->nullable();
            $table->string('variant_title')->nullable();
            $table->string('sku')->nullable();
            $table->string('vendor')->nullable();
            $table->string('price')->nullable();
            $table->string('cost')->nullable();

            $table->double('discountedTotal')->nullable();
            $table->double('discountedUnitPrice')->nullable();
            $table->double('originalUnitPrice')->nullable();
            $table->double('totalDiscount')->nullable();

            $table->string('requires_shipping')->nullable();
            $table->boolean('taxable')->nullable();
            $table->string('name')->nullable();
            $table->text('image')->nullable();
            $table->text('properties')->nullable();
            $table->integer('fulfillable_quantity')->nullable();
            $table->string('fulfillment_status')->nullable();
            $table->timestamps();
            $table->index('order_id');
            $table->index('shopify_order_id');
            $table->index('shopify_lineitem_id');
            $table->index('shopify_product_id');
            $table->index('shopify_variant_id');

        });
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        Schema::dropIfExists('lineitems');
    }
}
