<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateOrdersTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::create('orders', function (Blueprint $table) {
            $table->id();
            $table->bigInteger('session_id')->nullable();
            $table->bigInteger('shopify_order_id')->nullable();
            $table->bigInteger('customer_id')->nullable();
            $table->bigInteger('shopify_customer_id')->nullable();
            $table->bigInteger('shopify_address_id')->nullable();
            $table->integer('paid')->nullable()->default(0);
            $table->string('status')->nullable();
            $table->string('name')->nullable();
            $table->double('total_price')->nullable();

            $table->boolean('isSubscriptionOrder')->nullable();
            $table->string('originOrder')->nullable(); // checkout or recurring

            $table->string('financial_status')->nullable();
            $table->string('fulfillment_status')->nullable();
            $table->string('fulfilled_by')->nullable();
            $table->string('email')->nullable();
            $table->string('phone')->nullable();
            $table->text('customer')->nullable();
            $table->integer('subtotalLineItemsQuantity')->nullable();
            $table->text('payment_terms')->nullable();
            $table->text('shipping_lines')->nullable();
            $table->text('discount_codes')->nullable();
            $table->text('note_attributes')->nullable();
            $table->text('billing_address')->nullable();
            $table->text('shipping_address')->nullable();






            $table->text('tags')->nullable();
            $table->text('note')->nullable();
            $table->double('totalReceived')->nullable();
            $table->double('totalRefunded')->nullable();
            $table->double('cartDiscountAmount')->nullable();
            $table->double('subtotal_price')->nullable();
            $table->double('total_tax')->nullable();
            $table->string('currency')->nullable();
            $table->string('country')->nullable();
            $table->double('total_discounts')->nullable();
            $table->double('shipping_price')->nullable();
            $table->boolean('sync_status')->nullable()->default(1);
            $table->text('events')->nullable();
            $table->timestamp('shopify_created_at')->nullable();
            $table->timestamp('shopify_updated_at')->nullable();
            $table->timestamps();

            $table->index('session_id');
            $table->index('shopify_order_id');
            $table->index('customer_id');
            $table->index('shopify_customer_id');
            $table->index('shopify_address_id');
        });
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        Schema::dropIfExists('orders');
    }
}
