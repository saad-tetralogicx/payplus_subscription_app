<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateSubscriptionBillingAttemptsTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::create('subscription_billing_attempts', function (Blueprint $table) {
            $table->id();
            $table->bigInteger('session_id')->nullable();
            $table->bigInteger('shopify_billing_attempt_id')->nullable();
            $table->string('shopify_contract_id')->nullable();
            $table->bigInteger('shopify_order_id')->nullable();
            $table->string('idempotency_key')->nullable();
            $table->text('error_message')->nullable();
            $table->string('error_code')->nullable();
            $table->boolean('ready')->default(0)->nullable(); // billing is still proccessing or not
            $table->text('data')->nullable();
            $table->timestamps();
            $table->index('shopify_order_id');
        });
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        Schema::dropIfExists('subscription_billing_attempts');
    }
}
