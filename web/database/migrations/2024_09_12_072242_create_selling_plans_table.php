<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateSellingPlansTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::create('selling_plans', function (Blueprint $table) {
            $table->id();
            $table->bigInteger('session_id')->nullable();
            $table->string('sellingPlanGroupId')->nullable();
            $table->text('sellingPlanIds')->nullable();
            $table->string('internal_name')->nullable();
            $table->string('name')->nullable();

            $table->string('selling_type')->nullable(); // selling plan, product, collection
            $table->bigInteger('selling_product_id')->nullable(); // selling plan, product, collection
            $table->bigInteger('selling_collection_id')->nullable(); // selling plan, product, collection

            $table->boolean('remove_one_time')->default(0)->nullable(); // onetime, prepaid, subscription
            $table->bigInteger('removeOneTimeMetafiledId')->default(0)->nullable(); // removeOneTimeMetafiledId metafiled

            $table->string('subscription_type')->nullable(); // onetime, prepaid, subscription

            $table->longText('selected_product_variant_ids')->nullable();
            $table->longText('frequency_data')->nullable();
            $table->boolean('apply_same_configuration_for_all_frequencies')->default(1)->nullable();
            $table->string('max_billing_cycle')->nullable();
            $table->string('min_billing_cycle')->nullable();
            $table->text('selling_plan_description')->nullable();
            $table->timestamps();
            $table->index('session_id');
            $table->index('selling_product_id');
        });
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        Schema::dropIfExists('selling_plans');
    }
}
