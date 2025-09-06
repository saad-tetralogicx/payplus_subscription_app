<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateBundleSellingPlansTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::create('bundle_selling_plans', function (Blueprint $table) {
            $table->id();
            $table->bigInteger('bundle_id')->nullable();
            $table->bigInteger('selling_plan_id')->nullable();
            $table->timestamps();

            $table->index('bundle_id');
            $table->index('selling_plan_id');
        });
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        Schema::dropIfExists('bundle_selling_plans');
    }
}
