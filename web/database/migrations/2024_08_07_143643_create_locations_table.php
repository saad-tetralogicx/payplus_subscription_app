<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateLocationsTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::create('locations', function (Blueprint $table) {
            $table->id();
            $table->bigInteger('session_id')->nullable();
            $table->bigInteger('shopify_location_id')->nullable();
            $table->string('location_type')->default('custom')->nullable();
            $table->string('location_name')->nullable();
            $table->text('data')->nullable();
            $table->integer('sort')->default(0)->nullable();
            $table->timestamps();
            $table->index('session_id');
            $table->index('shopify_location_id');
        });
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        Schema::dropIfExists('locations');
    }
}
