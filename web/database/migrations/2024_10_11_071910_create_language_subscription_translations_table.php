<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateLanguageSubscriptionTranslationsTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::create('language_subscription_translations', function (Blueprint $table) {
            $table->id();
            $table->bigInteger('session_id')->nullable();
            $table->string('subscription_translation_id')->nullable();
            $table->string('metafield_id')->nullable();
            $table->string('language')->nullable();
            $table->string('language_code')->nullable();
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
        Schema::dropIfExists('language_subscription_translations');
    }
}
