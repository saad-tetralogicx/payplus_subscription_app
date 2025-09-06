<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateCustomerAddressesTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::create('customer_addresses', function (Blueprint $table) {
            $table->id();
            $table->bigInteger('session_id')->nullable();
            $table->bigInteger('shopify_address_id')->nullable();
            $table->bigInteger('customer_id')->nullable();
            $table->bigInteger('shopify_customer_id')->nullable();

            $table->text('data')->nullable();

            $table->boolean('default')->default(0)->nullable();

            $table->timestamps();
            $table->index('session_id');
            $table->index('customer_id');
            $table->index('shopify_address_id');
            $table->index('shopify_customer_id');
        });
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        Schema::dropIfExists('customer_addresses');
    }
}
