<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateSubscriptionContractLinesTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::create('subscription_contract_lines', function (Blueprint $table) {
            $table->id();
            $table->bigInteger('session_id')->nullable();
            $table->string('subscription_line_id')->nullable();
            $table->bigInteger('subscription_contract_id')->nullable();
            $table->string('shopify_contract_id')->nullable();
            $table->string('selling_plan_id')->nullable();
            $table->bigInteger('shopify_lineitem_id')->nullable();
            $table->bigInteger('shopify_order_id')->nullable();
            $table->bigInteger('shopify_customer_id')->nullable();
            $table->bigInteger('shopify_product_id')->nullable();
            $table->bigInteger('shopify_variant_id')->nullable();

            $table->bigInteger('lineitem_id')->nullable();
            $table->bigInteger('order_id')->nullable();
            $table->bigInteger('customer_id')->nullable();

            $table->string('selling_plan_name')->nullable();

            $table->longText('data')->nullable();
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
        Schema::dropIfExists('subscription_contract_lines');
    }
}
