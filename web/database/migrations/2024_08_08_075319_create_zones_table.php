<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateZonesTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::create('zones', function (Blueprint $table) {
            $table->id();
            $table->bigInteger('session_id')->nullable();
            $table->bigInteger('shopify_zone_id')->nullable();
            $table->string('zone_type')->default('custom')->nullable();
            $table->string('zone_name')->nullable();
            $table->boolean('advanced_validations')->default(1)->nullable();
            $table->longText('data')->nullable();
            $table->longText('custom_rules')->nullable();
            $table->integer('sort')->default(0)->nullable();
            $table->timestamps();
            $table->index('session_id');
        });
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        Schema::dropIfExists('zones');
    }
}
