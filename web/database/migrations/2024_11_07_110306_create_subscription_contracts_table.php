<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateSubscriptionContractsTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::create('subscription_contracts', function (Blueprint $table) {
            $table->id();
            $table->bigInteger('session_id')->nullable();
            $table->string('shopify_contract_id')->nullable();
            $table->bigInteger('lineitem_id')->nullable();
            $table->bigInteger('shopify_lineitem_id')->nullable();
            $table->bigInteger('order_id')->nullable();
            $table->bigInteger('shopify_order_id')->nullable();
            $table->bigInteger('customer_id')->nullable();
            $table->bigInteger('shopify_customer_id')->nullable();
            $table->bigInteger('shopify_product_id')->nullable();
            $table->bigInteger('shopify_variant_id')->nullable();

            $table->bigInteger('cancellation_discount_code_id')->nullable();

            $table->string('selling_plan_id')->nullable();
            $table->string('selling_plan_name')->nullable();
            $table->string('contractStatus')->nullable();
            $table->text('cancel_reason')->nullable();

            $table->boolean('triggeredPausedMail')->default(0)->nullable();
            $table->boolean('triggeredOutOfStockMail')->default(0)->nullable();
            $table->boolean('triggeredOutOfStockEvent')->default(0)->nullable();
            $table->boolean('triggered3dayAgoMail')->default(0)->nullable();
            $table->boolean('triggered30dayAgoMail')->default(0)->nullable();

            $table->timestamp('nextBillingDate')->nullable();
            $table->timestamp('shopifyCreatedAt')->nullable();
            $table->timestamp('inActiveAt')->nullable();

            $table->longText('data')->nullable();
            $table->timestamps();

            $table->index('session_id');
            $table->index('order_id');
            $table->index('shopify_order_id');
            $table->index('lineitem_id');
            $table->index('shopify_lineitem_id');
            $table->index('customer_id');
            $table->index('shopify_customer_id');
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
        Schema::dropIfExists('subscription_contracts');
    }
}
