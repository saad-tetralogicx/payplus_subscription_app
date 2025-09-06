<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateSessionsTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::create('sessions', function (Blueprint $table) {
            $table->id();
            $table->string('session_id')->nullable(false)->unique();
            $table->bigInteger('shopify_shop_id')->nullable();
            $table->integer('plan_id')->nullable();
            $table->string('shopifyPlus')->nullable();
            $table->string('partnerDevelopment')->nullable();

            $table->string('currentAppInstallationId')->nullable();

            $table->string('bundleTemplate')->nullable();

            $table->bigInteger('payment_method_metafield_id')->nullable();
            $table->bigInteger('payment_method_function_id')->nullable();
            $table->bigInteger('delivery_method_metafield_id')->nullable();
            $table->bigInteger('delivery_method_function_id')->nullable();
            $table->bigInteger('order_discount_metafield_id')->nullable();
            $table->bigInteger('order_discount_function_id')->nullable();
            $table->bigInteger('shipping_discount_metafield_id')->nullable();
            $table->bigInteger('shipping_discount_function_id')->nullable();

            $table->bigInteger('shop_widgets_metafield_id')->nullable();
            $table->bigInteger('subscription_general_meta_field_id')->nullable();
            $table->bigInteger('subscription_widget_meta_field_id')->nullable();
            $table->bigInteger('customer_portal_meta_field_id')->nullable();
            $table->bigInteger('cancellation_flow_meta_field_id')->nullable();
            $table->bigInteger('warrenty_insurance_metafield_id')->nullable();
            $table->bigInteger('custom_checkout_metafield_id')->nullable();
            $table->bigInteger('gift_wrap_metafield_id')->nullable();
            $table->bigInteger('delivery_date_metafield_id')->nullable();
            $table->bigInteger('address_validation_metafield_id')->nullable();
            $table->bigInteger('age_verif_metafield_id')->nullable();

            $table->bigInteger('b2b_general_meta_field_id')->nullable();
            $table->bigInteger('price_list_meta_field_id')->nullable();

            $table->boolean('checkout_blocks')->default(0)->nullable();
            $table->boolean('advanced_shipping_rules')->default(0)->nullable();
            $table->boolean('subscription')->default(0)->nullable();
            $table->boolean('b2b_wholesale')->default(0)->nullable();
            $table->boolean('order_returns')->default(0)->nullable();

            $table->string('currency')->nullable();
            $table->string('currency_symbol')->nullable();
            $table->string('shop_owner')->nullable();
            $table->string('shop_name')->nullable();
            $table->string('shop')->nullable(false);
            $table->boolean('is_online')->nullable(false);
            $table->string('state')->nullable(false);
            $table->timestamps();
            $table->index('shopify_shop_id');
        });
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        Schema::dropIfExists('sessions');
    }
}
