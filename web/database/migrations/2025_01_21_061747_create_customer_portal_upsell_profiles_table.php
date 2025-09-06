<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateCustomerPortalUpsellProfilesTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::create('customer_portal_upsell_profiles', function (Blueprint $table) {
            $table->id();
            $table->integer('priority')->default(0)->nullable();
            $table->bigInteger('session_id')->nullable();
            $table->longText('data')->nullable();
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
        Schema::dropIfExists('customer_portal_upsell_profiles');
    }
}
