<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateRatesTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::create('rates', function (Blueprint $table) {
            $table->id();
            $table->bigInteger('session_id')->nullable();
            $table->string('rate_name')->nullable();
            $table->string('rate_type')->nullable();
            $table->string('type')->nullable();
            $table->boolean('rate_is_active')->default(0)->nullable();
            $table->longText('data')->nullable();
            $table->text('table_rate_csv')->nullable();
            $table->text('sub_zone_csv')->nullable();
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
        Schema::dropIfExists('rates');
    }
}
