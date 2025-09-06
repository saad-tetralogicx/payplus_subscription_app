<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateSubscriptionCustomerActionsTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::create('subscription_customer_actions', function (Blueprint $table) {
            $table->id();
            $table->bigInteger('session_id')->nullable();
            $table->bigInteger('shopify_customer_id')->nullable();
            $table->string('shopify_contract_id')->nullable();
            $table->string('subscription_line_id')->nullable();
            $table->string('action_type')->nullable(); // swap, apply billing, cancel subscription etc
            $table->string('action_source')->nullable(); // admin or customer
            $table->text('data')->nullable();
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
        Schema::dropIfExists('subscription_customer_actions');
    }
}
