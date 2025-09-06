<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateBundlesTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::create('bundles', function (Blueprint $table) {
            $table->id();
            $table->bigInteger('session_id')->nullable();
            $table->bigInteger('shopify_product_id')->nullable();
            $table->text('bundle_metafield_id')->nullable();

            $table->string('bundle_type')->nullable(); // Build your bundle
            $table->string('bundle_size_type')->nullable(); // Fixed or Range
            $table->string('bundleTemplate')->nullable();

            $table->text('bundle_name')->nullable();
            $table->text('bundle_internal_name')->nullable();

            $table->bigInteger('selling_plan_id')->nullable();

            $table->text('description')->nullable();
            $table->text('footer')->nullable();
            $table->text('bundle_image')->nullable();
            $table->string('purchase_option')->nullable();
            $table->string('item_display_option')->nullable();

            $table->text('bundle_link')->nullable();
            $table->string('cart_redirection')->nullable();
            $table->string('redirection_url')->nullable();

            $table->boolean('status')->default(0)->nullable();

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
        Schema::dropIfExists('bundles');
    }
}
