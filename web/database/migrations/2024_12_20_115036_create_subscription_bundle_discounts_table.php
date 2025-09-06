<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateSubscriptionBundleDiscountsTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::create('subscription_bundle_discounts', function (Blueprint $table) {
            $table->id();
            $table->bigInteger('session_id')->nullable();
            $table->bigInteger('bundle_id')->nullable();
            $table->bigInteger('bundle_size_id')->nullable();
            $table->bigInteger('shopify_discount_id')->nullable();
            $table->string('discount_title')->nullable();
            $table->string('discount_code')->nullable();
            $table->text('data')->nullable();
            $table->string('status')->nullable();
            $table->timestamps();
            $table->index('session_id');
            $table->index('bundle_id');
            $table->index('bundle_size_id');
            $table->index('shopify_discount_id');
        });
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        Schema::dropIfExists('subscription_bundle_discounts');
    }
}
