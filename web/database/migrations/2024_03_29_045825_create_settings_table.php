<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateSettingsTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::create('settings', function (Blueprint $table) {
            $table->id();
            $table->bigInteger('session_id')->nullable();
            $table->text('klaviyo_api_keys')->nullable();
            $table->boolean('klaviyo_status')->default(0)->nullable();
            $table->text('omnisend_api_keys')->nullable();
            $table->boolean('omnisend_status')->default(0)->nullable();
            $table->boolean('sendgrid_status')->default(0)->nullable();
            $table->boolean('shopify_flow_status')->default(0)->nullable();
            $table->text('sendgrid_api_keys')->nullable();
            $table->string('sendgrid_from_mail')->nullable();
            $table->string('sendgrid_from_name')->nullable();

            $table->text('code')->nullable();
            $table->text('slack_access_token')->nullable();
            $table->text('slack_refresh_token')->nullable();
            $table->text('slack_webhook_url')->nullable();
            $table->boolean('slack_status')->default(0)->nullable();

            $table->text('mailchimp_api_key')->nullable();
            $table->string('mailchimp_audience_id')->nullable();
            $table->boolean('mailchimp_status')->default(0)->nullable();

            $table->text('gorgias_email')->nullable(); // // account api key ( settings > Rest API > "Username (your email address)" )
            $table->text('gorgias_api_keys')->nullable(); // account api key ( settings > Rest API > "Password (API Key)" )
            $table->text('gorgias_domain')->nullable(); // account api key ( settings > Rest API > "Base API URL" )
            $table->bigInteger('gorgias_ticket_sender_id')->nullable(); // call get users api and select a admin user
            $table->text('gorgias_from_email')->nullable(); // settings > channels > email > add email address (gmail-then get email)
            $table->text('gorgias_from_sender_name')->nullable(); // settings > channels > email > add email address (gmail-then get Sender Name)
            $table->boolean('gorgias_status')->default(0)->nullable();

            $table->text('sendpulse_id')->nullable();
            $table->text('sendpulse_secret')->nullable();
            $table->text('sendpulse_sender_name')->nullable();
            $table->boolean('sendpulse_status')->default(0)->nullable();

            $table->text('brevo_sender_name')->nullable();
            $table->text('brevo_api_key')->nullable();
            $table->boolean('brevo_status')->default(0)->nullable();

            $table->text('zendesk_domain')->nullable();
            $table->text('zendesk_email')->nullable();
            $table->text('zendesk_api_key')->nullable();
            $table->boolean('zendesk_status')->default(0)->nullable();

            $table->string('channel_id')->nullable();
            $table->string('channel_name')->nullable();

            $table->string('product_image_type')->nullable(); // cover or contain
            $table->string('review_color')->nullable();
            $table->string('review_provider')->nullable();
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
        Schema::dropIfExists('settings');
    }
}
