<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateLineitemEditUpsellsTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::create('lineitem_edit_upsells', function (Blueprint $table) {
            $table->id();
            $table->bigInteger('session_id')->nullable();
            $table->bigInteger('widget_id')->nullable();
//            $table->bigInteger('session_widget_id')->nullable();
            $table->string('name')->nullable();
            $table->text('component_code')->nullable();
            $table->string('display_rule')->nullable();
            $table->boolean('status')->default(0)->nullable();
            $table->longText('validation_rule')->nullable();
            $table->longText('content_data')->nullable();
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
        Schema::dropIfExists('lineitem_edit_upsells');
    }
}
