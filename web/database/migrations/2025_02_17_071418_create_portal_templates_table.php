<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreatePortalTemplatesTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::create('portal_templates', function (Blueprint $table) {
            $table->id();
            $table->bigInteger('session_id')->nullable();
            $table->string('template_name')->nullable();
            $table->string('template_type')->nullable(); // to find which modules this template is belongs
            $table->boolean('is_custom_template')->default(0)->nullable(); // 0 -> no custom page, 1 -> yes customer page
            $table->boolean('is_hide_template')->default(0)->nullable(); // 1 -> hide, 0 -> no hide
            $table->integer('priority')->nullable(); // 1 -> hide, 0 -> no hide
            $table->text('data')->nullable();
            $table->text('default_sections')->nullable();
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
        Schema::dropIfExists('portal_templates');
    }
}
