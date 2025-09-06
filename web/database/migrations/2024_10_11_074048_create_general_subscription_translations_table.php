<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateGeneralSubscriptionTranslationsTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::create('general_subscription_translations', function (Blueprint $table) {
            $table->id();
            $table->longText('customer_portal_themes')->nullable();
            $table->longText('quick_action')->nullable();
            $table->longText('customer_portal_affinity')->nullable();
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
        Schema::dropIfExists('general_subscription_translations');
    }
}
