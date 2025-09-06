<?php


use App\Http\Controllers\AdvancedCustomerPortalController;
use App\Http\Controllers\CustomerPortalUpsellController;
use App\Http\Controllers\BlockController;
use App\Http\Controllers\BrevoController;
use App\Http\Controllers\CancellationFlowController;
use App\Http\Controllers\CollectionController;
use App\Http\Controllers\CustomerController;
use App\Http\Controllers\CustomerPortalController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\GorgiasController;
use App\Http\Controllers\HelperController;
use App\Http\Controllers\KlaviyoController;
use App\Http\Controllers\LocationController;
use App\Http\Controllers\MailchimpController;
use App\Http\Controllers\OrderController;
use App\Http\Controllers\PaymentSettingController;
use App\Http\Controllers\PlanController;
use App\Http\Controllers\ProductController;
use App\Http\Controllers\ProductgroupController;
use App\Http\Controllers\RecommendationController;
use App\Http\Controllers\SellingCollectionController;
use App\Http\Controllers\SellingPlanController;
use App\Http\Controllers\SellingProductController;
use App\Http\Controllers\SendlaneController;
use App\Http\Controllers\SendpulseController;
use App\Http\Controllers\SettingController;
use App\Http\Controllers\ShopifyFlowController;
use App\Http\Controllers\SlackController;
use App\Http\Controllers\StoreFrontController;
use App\Http\Controllers\SubscriptionAnalyticsController;
use App\Http\Controllers\SubscriptionBundleController;
use App\Http\Controllers\SubscriptionInventoryController;
use App\Http\Controllers\SubscriptionNotificationController;
use App\Http\Controllers\SubscriptionOrderController;
use App\Http\Controllers\SubscriptionPaymentController;
use App\Http\Controllers\SubscriptionTranslationController;
use App\Http\Controllers\SubscriptionWidgetController;
use App\Http\Controllers\TranslationController;
use App\Http\Controllers\WebhookController;
use App\Http\Controllers\WidgetController;
use App\Http\Controllers\ZendeskController;
use App\Http\Controllers\ZoneController;
use App\Jobs\gorgiasNotificationJob;
use App\Jobs\sendgridMailJob;
use App\Jobs\sendpulseEmailJob;
use App\Jobs\slackNotificationJob;
use App\Jobs\subscriptionMailJob;
use App\Jobs\subscriptionPyamentRetryJob;
use App\Jobs\unistallAppJob;
use App\Mail\subscriptionCommonMail;
use App\Models\Customer;
use App\Models\ErrorMessage;
use App\Models\PaymentRetry;
use App\Models\Product;
use App\Models\Session;
use App\Models\Setting;
use App\Models\SlackNotification;
use App\Models\SubscriptionContract;
use App\Models\SubscriptionWebNotification;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Route;
use Shopify\Clients\Rest;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Here is where you can register API routes for your application. These
| routes are loaded by the RouteServiceProvider within a group which
| is assigned the "api" middleware group. Enjoy building your API!
|
*/

Route::get('/', function () {
    return "Hello API";
});


Route::middleware(['shopify.auth'])->group(function () {
Route::any('/dashboard', [DashboardController::class, 'index'])->name('dashboard');
Route::any('/app-setup-detail', [DashboardController::class, 'app_setup_detail']);

Route::any('/all-blocks', [BlockController::class, 'index'])->name('widget.index');
Route::any('/block-create', [BlockController::class, 'create'])->name('block.create');
Route::any('/deleteBlock/{id}', [BlockController::class, 'deleteBlock'])->name('deleteBlock');

//      widgets routes

Route::any('/all-widgets', [WidgetController::class, 'index'])->name('all.widgets');
Route::any('/shop-widgets', [WidgetController::class, 'shop_widgets'])->name('shop.widgets');
Route::any('/active-widget/{id}', [WidgetController::class, 'active_widget'])->name('active.widget');
Route::any('/enable-widget/{id}', [WidgetController::class, 'enable_widget'])->name('enable.widget');

Route::any('/settings', [SettingController::class, 'settings'])->name('settings');
Route::any('/setting-create', [SettingController::class, 'setting_create'])->name('settings.create');

Route::any('/setup-setting', [SettingController::class, 'setup_setting'])->name('setup-setting');
Route::any('/setup-setting-save', [SettingController::class, 'setup_settings_save'])->name('setup-setting-save');
Route::any('/hide-setup-setting-save', [SettingController::class, 'hide_setup_settings_save'])->name('hide-setup-setting-save');

Route::any('/translations', [TranslationController::class, 'translations'])->name('translations');
Route::any('/translation_detail/{category}', [TranslationController::class, 'translation_detail'])->name('translation_detail');
Route::any('/translation-save', [TranslationController::class, 'createUpdateTranslation'])
    ->name('createUpdate.Translation');

Route::any('/sync_scopes', [TranslationController::class, 'sync_scopes'])->name('sync_scopes');
Route::any('/data-privacy', [TranslationController::class, 'data_privacy'])->name('data_privacy');

Route::any('/module-status-update', [DashboardController::class, 'module_status_update'])->name('module-status-update');

Route::any('/plans', [PlanController::class, 'plans'])->name('plans');

//      product recommendation routes
Route::any('/recommendations', [RecommendationController::class, 'recommendations'])->name('recommendations');
Route::any('/product-list', [RecommendationController::class, 'product_list'])->name('product.list');
Route::any('/find-product-recommendation/{product_id}', [RecommendationController::class, 'find_product_recommendation'])->name('find.product.recommendation');
Route::any('/save-add-recommendation', [RecommendationController::class, 'save_add_recommendation'])->name('save.add.recommendation');
Route::any('/edit-product-recommendation/{recommendation_id}', [RecommendationController::class, 'edit_product_recommendation'])->name('edit.product.recommendation');
Route::any('/save-edit-recommendation', [RecommendationController::class, 'save_edit_recommendation'])->name('save.edit.recommendation');
Route::any('/delete-bulk-recommendation', [RecommendationController::class, 'delete_bulk_recommendation'])->name('delete.bulk.recommendation');
Route::any('/product-recommendations', [ProductController::class, 'product_recommendations'])->name('product_recommendations');

//      insurance and warranty routes
Route::any('/all-services', [ServicesController::class, 'all_services'])->name('all.services');
Route::any('/shop-services', [ServicesController::class, 'shop_services'])->name('shop.services');
Route::any('/shop-service/{serviceid}', [ServicesController::class, 'shop_service'])->name('shop.service');
Route::any('/edit-shop-service-save/{serviceid}', [ServicesController::class, 'edit_shop_service_save'])
    ->name('edit.shop.service.save');
Route::any('/session-service-enable/{session_service_id}', [RecommendationController::class, 'session_service_enable'])
    ->name('session_service_enable');

Route::any('/get-product-vendors', [ProductController::class, 'product_vendors'])->name('product.vendors');
Route::any('/get-product-types', [ProductController::class, 'product_types'])->name('product.types');
Route::any('/get-all-collections', [ProductController::class, 'all_collections'])->name('all.collections');
Route::any('/entire-store-products', [RecommendationController::class, 'entire_store_products']);

// product group routes
Route::any('/all-product-groups', [ProductgroupController::class, 'product_groups'])
    ->name('product-groups');
Route::any('/general-setting-product-groups', [ProductgroupController::class, 'general_setting_product_groups'])
    ->name('general-setting-product-groups');
Route::any('/save-product-group', [ProductgroupController::class, 'save_product_group'])
    ->name('save-product-group');
Route::any('/edit-product-group/{id}', [ProductgroupController::class, 'edit_product_group'])
    ->name('edit-product-group');
Route::any('/save-edit-product-group/{id}', [ProductgroupController::class, 'save_edit_product_group'])
    ->name('save-edit-product-group');
Route::any('/sorting-save-product-group', [ProductgroupController::class, 'sorting_save_product_group'])
    ->name('sorting-save-product-group');
Route::any('/save-clone-product-group/{id}', [ProductgroupController::class, 'save_clone_product_group'])
    ->name('save-clone-product-group');
Route::any('/delete-product-group/{id}', [ProductgroupController::class, 'delete_product_group'])
    ->name('delete-product-group');

// locations routes
Route::any('/all-locations', [LocationController::class, 'locations'])
    ->name('locations');
Route::any('/save-location', [LocationController::class, 'save_location'])
    ->name('save-location');
Route::any('/edit-location/{id}', [LocationController::class, 'edit_location'])
    ->name('edit-location');
Route::any('/save-edit-location/{id}', [LocationController::class, 'save_edit_location'])
    ->name('save-edit-location');
Route::any('/sorting-save-location', [LocationController::class, 'sorting_save_location'])
    ->name('sorting-save-location');
Route::any('/save-clone-location/{id}', [LocationController::class, 'save_clone_location'])
    ->name('save-clone-location');
Route::any('/delete-location/{id}', [LocationController::class, 'delete_location'])
    ->name('delete-location');
Route::any('/import-locations', [LocationController::class, 'import_locations'])
    ->name('import-locations');


// locations routes
Route::any('/all-zones', [ZoneController::class, 'zones'])
    ->name('zones');
Route::any('/save-zone', [ZoneController::class, 'save_zone'])
    ->name('save-zone');
Route::any('/edit-zone/{id}', [ZoneController::class, 'edit_zone'])
    ->name('edit-zone');
Route::any('/save-edit-zone/{id}', [ZoneController::class, 'save_edit_zone'])
    ->name('save-edit-zone');
Route::any('/sorting-save-zone', [ZoneController::class, 'sorting_save_zone'])
    ->name('sorting-save-zone');
Route::any('/save-clone-zone/{id}', [ZoneController::class, 'save_clone_zone'])
    ->name('save-clone-zone');
Route::any('/delete-zone/{id}', [ZoneController::class, 'delete_zone'])
    ->name('delete-zone');
Route::any('/import-zones', [ZoneController::class, 'import_zones'])
    ->name('import-zones');


Route::any('/shipping-setting', [SettingController::class, 'shipping_setting'])
    ->name('shipping-setting');
Route::any('/save-shipping-setting', [SettingController::class, 'save_shipping_setting'])
    ->name('save-shipping-setting');

/* Subscription Modules */
// selling plans routes
Route::any('/all-selling-plans', [SellingPlanController::class, 'selling_plans'])
    ->name('selling-plans');
Route::any('/save-selling-plan', [SellingPlanController::class, 'save_selling_plan'])
    ->name('save-selling-plan');
Route::any('/edit-selling-plan/{id}', [SellingPlanController::class, 'edit_selling_plan'])
    ->name('edit-selling-plan');
Route::any('/save-edit-selling-plan/{id}', [SellingPlanController::class, 'save_edit_selling_plan'])
    ->name('save-edit-selling-plan');
Route::any('/delete-selling-plan/{id}', [SellingPlanController::class, 'delete_selling_plan'])
    ->name('delete-selling-plan');

// selling product routes
Route::any('/all-selling-products', [SellingProductController::class, 'selling_products'])
    ->name('selling-products');
Route::any('/save-selling-product', [SellingProductController::class, 'save_selling_product'])
    ->name('save-selling-product');
Route::any('/edit-selling-product/{id}', [SellingProductController::class, 'edit_selling_product'])
    ->name('edit-selling-product');
Route::any('/save-edit-selling-product', [SellingProductController::class, 'save_edit_selling_product'])
    ->name('save-edit-selling-product');
Route::any('/delete-selling-product/{id}', [SellingProductController::class, 'delete_selling_product'])
    ->name('delete-selling-product');

// selling collections routes
Route::any('/all-selling-collections', [SellingCollectionController::class, 'selling_collections'])
    ->name('selling-collections');
Route::any('/save-selling-collection', [SellingCollectionController::class, 'save_selling_collection'])
    ->name('save-selling-collection');
Route::any('/edit-selling-collection/{id}', [SellingCollectionController::class, 'edit_selling_collection'])
    ->name('edit-selling-collection');
Route::any('/save-edit-selling-collection/{id}', [SellingCollectionController::class, 'save_edit_selling_collection'])
    ->name('save-edit-selling-collection');
Route::any('/delete-selling-collection/{id}', [SellingCollectionController::class, 'delete_selling_collection'])
    ->name('delete-selling-collection');

// subscription widget routes
Route::any('/subscription-widget', [SubscriptionWidgetController::class, 'subscription_widget'])
    ->name('subscription-widget');
Route::any('/save-subscription-widget', [SubscriptionWidgetController::class, 'save_subscription_widget'])
    ->name('save-subscription-widget');

// subscription widget routes
Route::any('/cancellation-flow', [CancellationFlowController::class, 'cancellation_flow'])
    ->name('cancellation-flow');
Route::any('/save-cancellation-flow', [CancellationFlowController::class, 'save_cancellation_flow'])
    ->name('save-cancellation-flow');

// customer portal routes
Route::any('/customer-portal', [CustomerPortalController::class, 'customer_portal'])
    ->name('customer-portal');
Route::any('/save-customer-portal', [CustomerPortalController::class, 'save_customer_portal'])
    ->name('save-customer-portal');

// payment settings routes
Route::any('/payment-settings', [PaymentSettingController::class, 'payment_setting'])
    ->name('payment-settings');
Route::any('/save-payment-settings', [PaymentSettingController::class, 'save_payment_setting'])
    ->name('save-payment-settings');

//      subscription dashboard
Route::any('/subscription-dashboard', [DashboardController::class, 'subscription_dashboard'])
    ->name('subscription-dashboard');

// subscription customers
Route::any('/subscription-customers', [CustomerController::class, 'subscription_customers'])
    ->name('subscription-customers');
Route::any('/subscription-customer-detail/{id}', [CustomerController::class, 'subscription_customer_detail'])
    ->name('subscription-customer-detail');

//  subscription klaviyo intgeration routes
Route::any('klaviyo-settings', [KlaviyoController::class, 'general_settings'])->name('klaviyo-settings');
Route::any('klaviyo-api-save', [KlaviyoController::class, 'klaviyo_api_save'])->name('klaviyo-api-save');
Route::any('klaviyo-status', [KlaviyoController::class, 'klaviyo_api_status'])->name('klaviyo-status');
Route::get('/createEvent', [KlaviyoController::class, 'createEvent']);

Route::any('omnisend-settings', [KlaviyoController::class, 'general_settings'])->name('omnisend-settings');
Route::any('omnisend-api-save', [KlaviyoController::class, 'omnisend_api_save'])->name('omnisend-api-save');
Route::any('omnisend-status', [KlaviyoController::class, 'omnisend_api_status'])->name('omnisend-status');

Route::any('shopify-flow-status', [ShopifyFlowController::class, 'shopify_flow_status']);

Route::get('/createOmniSendEvent', [KlaviyoController::class, 'createOmniSendEvent']);

Route::any('sendgrid-api-save', [KlaviyoController::class, 'sendgrid_api_save'])->name('sendgrid-api-save');
Route::any('sendgrid-status', [KlaviyoController::class, 'sendgrid_api_status'])->name('sendgrid-status');
Route::any('/test-sendgrid', [KlaviyoController::class, 'test_sendgrid']);

Route::any('/test-triggerShopifyFlow', [ShopifyFlowController::class, 'triggerShopifyFlow']);

Route::any('/get-slack-notifications',[SlackController::class,'get_slack_notifications'])->name('get-slack-notifications');
Route::any('/slack-notification-detail/{id}', [SlackController::class, 'slack_notification_detail'])->name('slack_notification_detail');
Route::any('/slack-notification-save/{id}', [SlackController::class, 'slack_notification_save'])->name('slack_notification_save');
Route::any('/slack-notification-status-save/{id}', [SlackController::class, 'slack_notification_status_save'])->name('slack_notification_status_save');
Route::any('/slack-status', [SlackController::class, 'slack_api_status'])->name('slack-status');

Route::any('/connect-slack',[SlackController::class,'connect_slack'])->name('connect-slack');
Route::any('/disconnect-slack-app',[SlackController::class,'discountSlackApp'])->name('disconnect-slack-app');

Route::any('/mailchimp-subscribe', [MailchimpController::class, 'subscribe']);
Route::any('/mailchimp-track-event', [MailchimpController::class, 'trackEvent']);
Route::any('/mailchimp-api-save', [MailchimpController::class, 'mailchimp_api_save'])->name('mailchimp-api-save');
Route::any('/mailchimp-status', [MailchimpController::class, 'mailchimp_api_status'])->name('mailchimp-status');

Route::any('gorgias-settings', [KlaviyoController::class, 'general_settings']);
Route::any('gorgias-users-list', [GorgiasController::class, 'get_gorgias_users_list']);
Route::any('gorgias-api-save', [GorgiasController::class, 'gorgias_api_save'])->name('gorgias-api-save');
Route::any('gorgias-status', [GorgiasController::class, 'gorgias_api_status'])->name('gorgias-status');

Route::any('sendpulse-api-save', [SendpulseController::class, 'sendpulse_api_save'])->name('sendpulse-api-save');
Route::any('sendpulse-status', [SendpulseController::class, 'sendpulse_api_status'])->name('sendpulse-status');
Route::get('/sendSendpulseEmail', [SendpulseController::class, 'sendSendpulseEmail']);

Route::any('brevo-api-save', [BrevoController::class, 'brevo_api_save'])->name('brevo-api-save');
Route::any('brevo-status', [BrevoController::class, 'brevo_api_status'])->name('brevo-status');
Route::any('test-brevo-email', [BrevoController::class, 'test_sendBrevoEmail']);

Route::any('zendesk-api-save', [ZendeskController::class, 'zendesk_api_save'])->name('zendesk-api-save');
Route::any('zendesk-status', [ZendeskController::class, 'zendesk_api_status'])->name('zendesk-status');


// Main actions
Route::any('/welcome-sequence', [SendlaneController::class, 'addUserToWelcomeSequence']);
Route::any('/password-reset', [SendlaneController::class, 'triggerPasswordReset']);
Route::any('/notification', [SendlaneController::class, 'sendNotification']);

// List management
Route::any('/subscribe', [SendlaneController::class, 'subscribeToList']);
Route::any('/unsubscribe', [SendlaneController::class, 'unsubscribeFromList']);

// Subscriber data
Route::any('/subscriber/{email}', [SendlaneController::class, 'getSubscriberInfo']);

// Tags and events
Route::any('/add-tag', [SendlaneController::class, 'addTagToSubscriber']);
Route::any('/track-event', [SendlaneController::class, 'trackCustomEvent']);

Route::any('test-create-gorgias-ticket', [GorgiasController::class, 'test_createGorgiasTicket']);
Route::any('test_createGorgiasCustomer', [GorgiasController::class, 'test_createGorgiasCustomer']);


//  subscription notifications routes
Route::any('/subscription-notifications', [SubscriptionNotificationController::class, 'subscription_notifications'])->name('subscription-notifications');
Route::any('/subscription-notification-detail/{id}', [SubscriptionNotificationController::class, 'subscription_notification_detail'])
    ->name('subscription-notification-detail');
Route::any('/subscription-notification-save/{id}', [SubscriptionNotificationController::class, 'subscription_notification_save'])
    ->name('subscription_notification-save');
Route::any('/subscription-notification-status-save/{id}', [SubscriptionNotificationController::class, 'subscription_notification_status_save'])
    ->name('web-notification_status-save');

//  subscription translation routes
Route::any('/subscription-translation', [SubscriptionTranslationController::class, 'subscription_translation'])
    ->name('subscription-translations');
Route::any('/subscription-translation-save', [SubscriptionTranslationController::class, 'subscription_translation_save'])
    ->name('subscription-translation-save');

//  subscription orders
Route::any('/all-subscription-orders', [SubscriptionOrderController::class, 'all_orders']);
Route::any('/subscription-order-detail/{id}', [SubscriptionOrderController::class, 'order_detail']);

//  subscription bundles routes
Route::any('/all-subscription-bundles', [SubscriptionBundleController::class, 'all_bundles'])
    ->name('all-subscription-bundles');
Route::any('/subscription-bundle-detail/{id}', [SubscriptionBundleController::class, 'bundle_detail'])
    ->name('subscription-bundle-detail');
Route::any('/subscription-bundle-detail-delete/{id}', [SubscriptionBundleController::class, 'bundle_delete']);
Route::any('/subscription-bundle-create-save', [SubscriptionBundleController::class, 'bundle_create_save'])
    ->name('subscription-bundle-create-save');
Route::any('/subscription-bundle-update-save', [SubscriptionBundleController::class, 'bundle_update_save'])
    ->name('subscription-bundle-update-save');

//  subscription customer portal upsell routes
Route::any('/all-subscription-upsells', [CustomerPortalUpsellController::class, 'all_subscription_upsell'])
    ->name('all-subscription-upsells');
Route::any('/subscription-upsell-permission-save', [CustomerPortalUpsellController::class, 'upsell_permission_save'])
    ->name('subscription-upsell-permission-save');
Route::any('/subscription-upsell-general-save', [CustomerPortalUpsellController::class, 'upsell_general_save'])
    ->name('subscription-upsell-general-save');
Route::any('/subscription-upsell-general-detail', [CustomerPortalUpsellController::class, 'upsell_general_detail'])
    ->name('subscription-upsell-general-detail');
Route::any('/subscription-upsell-profile-detail/{id}', [CustomerPortalUpsellController::class, 'upsell_profile_detail'])
    ->name('subscription-upsell-profile-detail');
Route::any('/subscription-upsell-profile-save', [CustomerPortalUpsellController::class, 'upsell_profile_save'])
    ->name('subscription-upsell-profile-save');
Route::any('/subscription-upsell-profile-update-save/{id}', [CustomerPortalUpsellController::class, 'upsell_profile_update_save'])
    ->name('subscription-upsell-profile-update-save');
Route::any('/subscription-upsell-profile-delete/{id}', [CustomerPortalUpsellController::class, 'upsell_profile_delete'])
    ->name('subscription-upsell-profile-delete');
Route::any('/subscription-upsell-profile-priority-save', [CustomerPortalUpsellController::class, 'profile_priority_save'])
    ->name('subscription-upsell-profile-priority-save');

Route::any('/test-bundle-discount', [SubscriptionBundleController::class, 'createUpdateBundleDiscount'])
    ->name('test-bundle-discount');

Route::any('/test-gorgias', [KlaviyoController::class, 'test_gorgias']);


Route::any('/get-selling-groups/', [SubscriptionBundleController::class, 'get_selling_groups'])
    ->name('get-selling-groups');

Route::any('/get-product-selling-groups', [SubscriptionBundleController::class, 'get_product_selling_groups'])
    ->name('get-product-selling-groups');

Route::any('/get-payment-setting', [SubscriptionPaymentController::class, 'get_payment_setting'])
    ->name('get-payment-setting');
Route::any('/save-payment-setting', [SubscriptionPaymentController::class, 'save_payment_setting'])
    ->name('save-payment-setting');

Route::any('/get-inventory-setting', [SubscriptionInventoryController::class, 'get_inventory_setting'])
    ->name('get-inventory-setting');
Route::any('/save-inventory-setting', [SubscriptionInventoryController::class, 'save_inventory_setting'])
    ->name('save-inventory-setting');

Route::any('/get-advanced-customer-portal', [AdvancedCustomerPortalController::class, 'get_advanced_customer_portal']);
Route::any('/save-advanced-customer-portal', [AdvancedCustomerPortalController::class, 'save_advanced_customer_portal']);

Route::any('/get-portal-templates', [AdvancedCustomerPortalController::class, 'get_portal_templates']);
Route::any('/get-portal-template/{id}', [AdvancedCustomerPortalController::class, 'get_portal_template']);
Route::any('/delete-portal-template/{id}', [AdvancedCustomerPortalController::class, 'delete_portal_template']);
Route::any('/save-portal-template', [AdvancedCustomerPortalController::class, 'save_portal_template']);
Route::any('/save-edit-portal-template/{id}', [AdvancedCustomerPortalController::class, 'save_edit_portal_template']);
Route::any('/save-portal-general-settings', [AdvancedCustomerPortalController::class, 'save_edit_portal_template']);
Route::any('/general-customer-portal', [CustomerPortalController::class, 'customer_portal'])
    ->name('general-customer-portal');
Route::any('/save-general-customer-portal', [CustomerPortalController::class, 'save_general_customer_portal'])
    ->name('save-general-customer-portal');


//  Subscription Contracts
Route::any('/subscription-contracts', [SubscriptionOrderController::class, 'all_subscription_contracts'])
    ->name('all-subscription-contracts');
Route::any('/subscription-contract-detail/{id}', [SubscriptionOrderController::class, 'subscription_contract_detail'])
    ->name('subscription-contract-detail');

Route::any('/subscription-swap-product', [SubscriptionOrderController::class, 'subscription_swap_product'])->name('subscription-swap-product');
Route::any('/subscription-skip-order', [SubscriptionOrderController::class, 'subscription_skip_order'])->name('subscription-skip-order');
Route::any('/subscription-edit-product', [SubscriptionOrderController::class, 'subscription_edit_product'])->name('subscription-edit-product');
Route::any('/subscription-move-address', [SubscriptionOrderController::class, 'subscription_move_address'])->name('subscription-move-address');
Route::any('/subscription-discount-remove', [SubscriptionOrderController::class, 'subscription_discount_remove'])->name('subscription-discount-remove');
Route::any('/subscription-edit-address', [SubscriptionOrderController::class, 'subscription_edit_address'])->name('subscription-edit-address');
Route::any('/subscription-reschedule-order', [SubscriptionOrderController::class, 'subscription_reschedule_order'])->name('subscription-reschedule-order');
Route::any('/customer-delay-subscription', [StoreFrontController::class, 'customerDelaySubscriptionStoreFront']);
Route::any('/customer-apply-discount-subscription', [StoreFrontController::class, 'customerApplyDiscountToCancellationFlowStoreFront']);
Route::any('/subscription-note-attributes', [SubscriptionOrderController::class, 'subscription_note_attributes'])->name('subscription-note-attributes');
Route::any('/subscription-notes', [SubscriptionOrderController::class, 'subscription_notes'])->name('subscription-notes');
Route::any('/subscription-cancel', [SubscriptionOrderController::class, 'subscription_cancel'])->name('subscription-cancel');
Route::any('/subscription-activate', [SubscriptionOrderController::class, 'subscription_activate'])->name('subscription-activate');
Route::any('/subscription-paused', [SubscriptionOrderController::class, 'subscription_paused'])->name('subscription-paused');
Route::any('/subscription-edit-frequency', [SubscriptionOrderController::class, 'subscription_edit_frequency'])->name('subscription-edit-frequency');
Route::any('/subscription-line-properties-edit', [SubscriptionOrderController::class, 'subscription_line_properties_edit'])->name('subscription-line-properties-edit');
Route::any('/subscription-payment-api', [SubscriptionOrderController::class, 'subscription_payment_api'])->name('subscription-payment-api');
Route::any('/subscription-order-process', [SubscriptionOrderController::class, 'subscription_order_process'])->name('subscription-order-process');
Route::any('/subscription-order-get-billing-attempt', [SubscriptionOrderController::class, 'subscriptionBillingAttempt'])->name('subscription-order-get-billing-attempt');

Route::any('/sync-subscription-contracts', [SubscriptionOrderController::class, 'sync_subscription_contracts'])->name('subscription-contracts');
Route::any('/sync-subscription-contract', [SubscriptionOrderController::class, 'sync_subscription_contract'])->name('subscription-contract');
Route::any('/sync-subscription-billing-cycles', [SubscriptionOrderController::class, 'sync_subscription_billing_cycles'])->name('subscription-billing-cycles');


Route::any('/subscription-check-upcoming-order', [SubscriptionOrderController::class, 'subscription_check_upcoming_order'])
    ->name('subscription-check-upcoming-order');

//  Subscription Analytics
Route::any('/subscription-checkout-analytics', [SubscriptionAnalyticsController::class, 'subscription_checkout_analytics']);
Route::any('/subscription-lifetime-revenue', [SubscriptionAnalyticsController::class, 'subscription_lifetime_revenue']);
Route::any('/subscription-revenue', [SubscriptionAnalyticsController::class, 'subscription_revenue']);
Route::any('/subscription-upcoming-orders-analytics', [SubscriptionAnalyticsController::class, 'subscription_upcoming_orders']);
Route::any('/subscription-customer-overview-analytics', [SubscriptionAnalyticsController::class, 'subscription_customer_overview']);
Route::any('/subscription-overview-analytics', [SubscriptionAnalyticsController::class, 'subscription_overview']);
Route::any('/subscription-customer-actions', [SubscriptionAnalyticsController::class, 'subscription_customer_action']);

Route::any('/customer-type/{id}', [SubscriptionAnalyticsController::class, 'customer_type']);


/* B2B Module */
// customer groups routes
Route::any('/all-customer-groups', [CustomerGroupController::class, 'customer_groups'])
    ->name('customer-groups');
Route::any('/save-customer-group', [CustomerGroupController::class, 'save_customer_group'])
    ->name('save-customer-group');
Route::any('/edit-customer-group/{id}', [CustomerGroupController::class, 'edit_customer_group'])
    ->name('edit-customer-group');
Route::any('/save-edit-customer-group/{id}', [CustomerGroupController::class, 'save_edit_customer_group'])
    ->name('save-edit-customer-group');
Route::any('/delete-customer-group/{id}', [CustomerGroupController::class, 'delete_customer_group'])
    ->name('delete-customer-group');

Route::any('/customer-tags', [CustomerGroupController::class, 'customer_tags'])
    ->name('customer-tags');
Route::any('/shopify-customers', [CustomerGroupController::class, 'shopify_customers'])
    ->name('shopify-customers');
Route::any('/save-customer-manage-tags', [CustomerGroupController::class, 'save_customer_manage_tags'])
    ->name('save-customer-manage-tags');


//  b2b notifications routes
Route::any('/b2b-notifications', [SubscriptionNotificationController::class, 'b2b_notifications'])->name('b2b-notifications');
Route::any('/b2b-notification-detail/{id}', [SubscriptionNotificationController::class, 'b2b_notification_detail'])
    ->name('b2b-notification-detail');
Route::any('/b2b-notification-save/{id}', [SubscriptionNotificationController::class, 'b2b_notification_save'])
    ->name('b2b_notification-save');
Route::any('/b2b-notification-status-save/{id}', [SubscriptionNotificationController::class, 'b2b_notification_status_save']);


// product variants 30 record with search on basics of product title
Route::any('/product-variants', [SellingProductController::class, 'product_variants'])
    ->name('product-variants');

Route::any('/collections', [ProductController::class, 'collections'])->name('collections');

// B2b Dashboard
Route::any('/b2b-dashboard', [DashboardController::class, 'b2b_dashboard'])->name('b2b_dashboard');

// orders routes

Route::any('/all-orders', [OrderController::class, 'all_orders'])->name('all-orders');
Route::any('/order-detail/{id}', [OrderController::class, 'order_detail'])->name('order-detail');

//      sync routes
Route::any('/sync-store-products', [ProductController::class, 'sync_store_products'])->name('sync.store.products');

});


Route::get('check-charge', [PlanController::class, 'CheckCharge']);

Route::any('/slack-redirect',[SlackController::class,'slack_redirect'])->name('slack-redirect');
Route::any('/send-slack-message',[SlackController::class,'sendMessageToSlack'])->name('send-slack-message');

Route::any('/test_getDiscountCodeDetail', [SubscriptionOrderController::class, 'test_getDiscountCodeDetail']);
Route::any('/test_createDiscountCodeDetail', [SubscriptionOrderController::class, 'test_createDiscountCodeDetail']);

// subscription module store front routes
Route::any('/customer-orders', [StoreFrontController::class, 'subscriptionCustomerOrderStoreFront']);
Route::any('/customer-order-details/{id}', [StoreFrontController::class, 'subscriptionCustomerOrderDetailStoreFront']);
Route::any('/customer-subscriptions', [StoreFrontController::class, 'customerSubscriptionsStoreFront']);
Route::any('/customer-advanced-account-subscriptions', [StoreFrontController::class, 'customerAdvancedAccountSubscriptions']);
Route::any('/customer-advanced-account-subscription-detail', [StoreFrontController::class, 'customerAdvancedAccountSubscriptionDetail']);
Route::any('/customer-advanced-account-order-subscriptions', [StoreFrontController::class, 'customerAdvancedAccountOrderSubcription']);
Route::any('/customer-addresses-and-payment-methods', [StoreFrontController::class, 'customerAddressesStoreFront']);
Route::any('/customer-order-process-now', [StoreFrontController::class, 'customerOrderProcessNowStoreFront']);
Route::any('/customer-order-reschedule', [StoreFrontController::class, 'customerOrderRescheduleStoreFront']);
Route::any('/customer-payment-method-update', [StoreFrontController::class, 'customerPaymentMethodUpdateStoreFront']);
Route::any('/customer-discount-remove', [StoreFrontController::class, 'customerDiscountRemoveStoreFront']);
Route::any('/customer-product-edit-quantity', [StoreFrontController::class, 'customerProductEditQuantityStoreFront']);
Route::any('/customer-detail-update', [StoreFrontController::class, 'customerDetailUpdateStoreFront']);

Route::any('/customer-addresses-create', [StoreFrontController::class, 'customerAddressesCreateStoreFront']);
Route::any('/customer-addresses-update', [StoreFrontController::class, 'customerAddressesUpdateStoreFront']);
Route::any('/customer-addresses-delete', [StoreFrontController::class, 'customerAddressesDeleteStoreFront']);

Route::any('/customer-send-payment-method-email', [StoreFrontController::class, 'customerSendPaymentMethodEmailStoreFront']);

Route::any('/customer-cancel-subscription', [StoreFrontController::class, 'customerCancelSubscriptionStoreFront']);
Route::any('/customer-active-subscription', [StoreFrontController::class, 'customerActiveSubscriptionStoreFront']);
Route::any('/customer-pause-subscription', [StoreFrontController::class, 'customerPauseSubscriptionStoreFront']);

Route::any('/customer-order-skip', [StoreFrontController::class, 'customerOrderSkipStoreFront']);
Route::any('/customer-subscription-move-address', [StoreFrontController::class, 'customerSubscriptionMoveAddress'])
    ->name('customer-subscription-move-address');
Route::any('/customer-subscription-edit-properties', [StoreFrontController::class, 'subscriptionLinePropertiesEdit'])
    ->name('customer-subscription-edit-properties');
Route::any('/customer-subscription-note-attributes', [StoreFrontController::class, 'subscriptionNoteAttributes'])
    ->name('customer-subscription-note-attributes');
Route::any('/customer-subscription-notes', [StoreFrontController::class, 'subscriptionNotes'])
    ->name('customer-subscription-notes');
Route::any('/customer-discount-apply', [StoreFrontController::class, 'customerDiscountApplyStoreFront']);
Route::any('/customer-subscription-line-remove', [StoreFrontController::class, 'customerSubscriptionLineRemove']);
Route::any('/customer-subscription-edit-address', [StoreFrontController::class, 'subscriptionEditAddress']);
Route::any('/customer-subscription-add-line', [StoreFrontController::class, 'subscriptionAddLine']);
Route::any('/customer-subscription-swap-line', [StoreFrontController::class, 'subscriptionSwapLine']);

Route::any('/customer-subscription-customer-portal', [StoreFrontController::class,'customer_subscription_customer_portal']);

Route::any('/customer-subscription-upsell', [StoreFrontController::class,'customer_subscription_upsell']);
Route::any('/customer-subscription-add-upsell-product', [StoreFrontController::class, 'subscription_add_upsell_product']);


// product variants 30 record with search on basics of product title
Route::any('/customer-subscription-product-variants', [StoreFrontController::class, 'customer_subscription_product_variants']);


// customer portal routes
Route::any('/customer-portal-storefront', [CustomerPortalController::class, 'customer_portal_storefront'])
    ->name('customer-portal-storefront');

Route::any('/save-customer-portal-storefront', [CustomerPortalController::class, 'save_customer_portal_storefront'])
    ->name('save-customer-portal-storefront');
Route::any('/customer-address-delete', [CustomerController::class, 'customerAddressDelete'])
    ->name('customer-address-delete');
Route::any('/customer-address-update', [CustomerController::class, 'customerAddressUpdate'])
    ->name('customer-address-update');


Route::any('/translation-api', [TranslationController::class, 'translation_api'])
    ->name('translation_api');
Route::any('/general-setting-api', [SettingController::class, 'general_setting'])
    ->name('general_setting');
Route::any('/recommended_products', [RecommendationController::class, 'recommended_products'])->name('recommended_products');
Route::any('/shop-widget-statuses-api', [WidgetController::class, 'shop_widget_statuses_api'])
    ->name('shop_widget_statuses_api');


Route::any('/sync-collections/{shopName}/{cursor}', [CollectionController::class, 'syncGraphqlCollections'])->name('sync.collection');
Route::any('/graph-sync-products/{shop}/{next}', [ProductController::class, 'graph_sync_products'])->name('graph.sync.products');
Route::any('/sync-customers/{id}', [CustomerController::class, 'syncStoreCustomersGraphql'])->name('sync.customers');
Route::any('/sync-orders/{id}', [OrderController::class, 'syncStoreOrdersGraphql'])->name('sync-orders');
Route::any('/sync-segments', [CustomerController::class, 'sync_segments'])->name('sync.segments');
Route::any('/all-customers', [CustomerController::class, 'all_customers'])->name('all.customers');
Route::any('/all-segments', [CustomerController::class, 'all_segments'])->name('all.segments');

Route::any('/sync-recommended-products', [ProductController::class, 'sync_product_recommendations']);

Route::any('/bundle/{id}',[SubscriptionBundleController::class,'bundle_detail_storefront']);
Route::any('/bundle-discount', [SubscriptionBundleController::class, 'bundle_discount']);

Route::any('/redirect-sellingPlanGroup/{id}', [SellingPlanController::class, 'redirect_selling_plan_group']);

/* Webhooks */
Route::post('/webhooks/app-uninstall', function (Request $request) {
    try {
        $shop_name = $request->header('x-shopify-shop-domain');
        $session = Session::where('shop', $shop_name)->first();

        dispatch(new unistallAppJob($session->id))->onConnection('database')->onQueue('high');

        \Illuminate\Support\Facades\DB::table('sessions')->where('shop', $shop_name)->delete();
    } catch (\Exception $e) {
        $error_log = new \App\Models\ErrorMessage();
        $error_log->message = 'Uninstall catch' . json_encode($e->getMessage());
        $error_log->save();
    }
});

Route::post('/webhooks/product-create', function (Request $request) {
    try {

        $product_controler = new ProductController();
        $shop = $request->header('x-shopify-shop-domain');
        $session = Session::where('shop', $shop)->first();
        $data = $request->getContent();
        $data = json_decode($data);
        $product_controler->createUpdateProduct($data, $session);
    } catch (\Exception $e) {
        $error_log = new \App\Models\ErrorMessage();
        $error_log->message = 'product create res catch' . json_encode($e->getMessage());
        $error_log->save();
    }
});

Route::post('/webhooks/product-update', function (Request $request) {
    try {

        $product_controler = new ProductController();
        $shop = $request->header('x-shopify-shop-domain');

        $session = Session::where('shop', $shop)->first();
        $data = $request->getContent();
        $data = json_decode($data);

        $product_controler->createUpdateProduct($data, $session);

    } catch (\Exception $e) {
        $error_log = new \App\Models\ErrorMessage();
        $error_log->message = 'product update res catch' . json_encode($e->getMessage());
        $error_log->save();
    }
});

Route::post('/webhooks/product-delete', function (Request $request) {
    try {

        $shop_name = $request->header('x-shopify-shop-domain');

        $response = $request->getContent();
        $response = json_decode($response);
        $product = Product::where('shopify_product_id', $response->id)->first();
        $recommendations = \App\Models\Recommendation::where('product_id', $product->id)->get();
        if ($recommendations->count()) {
            foreach ($recommendations as $recommendation) {
                if ($recommendation->complementary_products()->count()) {
                    foreach ($recommendation->complementary_products as $com_pro) {
                        $com_pro->delete();
                    }
                }

                if ($recommendation->related_products()->count()) {
                    foreach ($recommendation->related_products as $rel_pro) {
                        $rel_pro->delete();
                    }
                }

                $recommendation->delete();
            }
        }


        if (isset($product) && $product->session_service_id == null) {
            if ($product->variants->count()) {
                foreach ($product->variants as $variant) {
                    $variant->forceDelete();
                }
            }
        } else { // for service product if product status is enable or disable
            if (isset($product)) {
                if ($product->variants->count()) {
                    foreach ($product->variants as $variant) {
                        $variant->shopify_variant_id = null;
                        $variant->shopify_product_id = null;
                        $variant->save();
                    }
                }
            }
        }

        if ($product->session_service_id == null) {
            $product->forceDelete();
        } elseif (isset($product)) { // for service product if product status is enable or disable
            $product->shopify_variant_id = null;
            $product->shopify_product_id = null;
            $product->save();
        }


    } catch (\Exception $e) {

        $error_log = new \App\Models\ErrorMessage();
        $error_log->message = 'product delete res catch' . json_encode($e->getMessage());
        $error_log->save();
    }


});

Route::post('/webhooks/order-create', function (Request $request) {
    try {

        $shop_name = $request->header('x-shopify-shop-domain');
        $shop = Session::where('shop', $shop_name)->first();

        $response = $request->getContent();
        $response = json_decode($response);


//        $order_controller = new OrderController();
//        $order_controller->createUpdateOrder($response, $shop);

    } catch (\Exception $e) {
        $error_log = new \App\Models\ErrorMessage();
        $error_log->message = 'order create res catch' . json_encode($e->getMessage()) . "Line#" . json_encode($e->getLine()) . "Line#" . json_encode($e->getFile());
        $error_log->save();
    }
});

Route::post('/webhooks/order-update', function (Request $request) {
    try {

        $shop_name = $request->header('x-shopify-shop-domain');
        $shop = Session::where('shop', $shop_name)->first();

        $response = $request->getContent();
        $response = json_decode($response);

        $order_controller = new OrderController();
        $order_controller->createUpdateOrder($response, $shop);

    } catch (\Exception $e) {
        $error_log = new \App\Models\ErrorMessage();
        $error_log->message = 'order update res catch' . json_encode($e->getMessage());
        $error_log->save();
    }
});

Route::post('/webhooks/collection-create', function (Request $request) {
    try {

        $shop_name = $request->header('x-shopify-shop-domain');
        $session = Session::where('shop', $shop_name)->first();

        $response = $request->getContent();
        $response = json_decode($response);
        $collection_controller = new CollectionController();
        $collection_controller->CreateUpdateCollection($response, $session->shop);
    } catch (\Exception $e) {

        $error_log = new \App\Models\ErrorMessage();
        $error_log->message = 'collection create res catch' . json_encode($e->getMessage());
        $error_log->save();
    }


});

Route::post('/webhooks/collection-update', function (Request $request) {
    try {

        $shop_name = $request->header('x-shopify-shop-domain');
        $session = Session::where('shop', $shop_name)->first();

        $response = $request->getContent();
        $response = json_decode($response);
        $collection_controller = new CollectionController();
        $collection_controller->CreateUpdateCollection($response, $session->shop);
    } catch (\Exception $e) {

        $error_log = new \App\Models\ErrorMessage();
        $error_log->message = 'collection update res catch' . json_encode($e->getMessage());
        $error_log->save();
    }


});

Route::post('/webhooks/customers-create', function (Request $request) {
    try {

        $customer = $request->getContent();
        $shop_name = $request->header('x-shopify-shop-domain');
        $session = Session::where('shop', $shop_name)->first();
        $customer = json_decode($customer);

        $sync_controller = new CustomerController();
        $sync_controller->createUpdateCustomer($customer, $session);

    } catch (\Exception $e) {

        $error_log = new ErrorMessage();
        $error_log->message = 'customer Create catch: ' . ($e->getMessage());
        $error_log->save();
    }
});

Route::post('/webhooks/customers-update', function (Request $request) {
    try {

        $customer = $request->getContent();
        $shop_name = $request->header('x-shopify-shop-domain');
        $session = Session::where('shop', $shop_name)->first();
        $customer = json_decode($customer);

        $sync_controller = new CustomerController();
        $sync_controller->createUpdateCustomer($customer, $session);

    } catch (\Exception $e) {

        $error_log = new ErrorMessage();
        $error_log->message = 'customer update catch' . json_encode($e->getMessage());
        $error_log->save();
    }
});

Route::post('/webhooks/customers-delete', function (Request $request) {
    try {

        $data = json_decode($request->getContent());
        $db_customer = Customer::where('shopify_customer_id', $data->id)->first();
        if (isset($db_customer)) {
            DB::table('customers')->where('id', $db_customer->id)->delete();
        }
    } catch (\Exception $e) {

    }
});

Route::post('/webhooks/subscription_contracts/create', function (Request $request) {
    try {

        $shop_name = $request->header('x-shopify-shop-domain');

        $session = Session::where('shop', $shop_name)->first();
        $subscriptionOrderController = new SubscriptionOrderController();

        $data = json_decode($request->getContent());

        $contractResponse = $subscriptionOrderController->getSubscriptionContract($session, $data->admin_graphql_api_id);

        try {
            $subscriptionOrderController->subscriptionContractUpdateInDB($session, $contractResponse);

            $subscription_contract = SubscriptionContract::where('session_id', $session->id)
                ->where('shopify_contract_id', $data->admin_graphql_api_id)->first();
            if (isset($subscription_contract)) {
//          update the subscription upcoming order pricings if discount rule is applicable after number of payments
                $subscriptionOrderController->subscriptionBillingDiscountAfterCycle($subscription_contract, $session);
            }

//            trigger mail
            $mail_title = 'Subscription activation';
            $subscriptionWebNotification = SubscriptionWebNotification::where('session_id', $session->id)
                ->where('title', $mail_title)->first();
            if (isset($subscription_contract->customer_data)) {
                $email = optional($subscription_contract->customer_data)->email;
                if (isset($subscriptionWebNotification) && $subscriptionWebNotification->active_status == 1) {
                    $orderId = $data->origin_order_id;
                    $contractId = $data->admin_graphql_api_id;
                    try {
                        if (isset($contractId) && isset($email)) {
                            dispatch(new subscriptionMailJob($session, $email, $orderId, $contractId,
                                $subscriptionWebNotification, $mail_title))
                                ->onConnection('database')->onQueue('high');
                        }
                    } catch (\Exception $exception) {
//                    dd($exception->getMessage());
                    }

                    try {

                        if (isset($contractId) && isset($email)) {
                            //                                                trigger sendgrid mail
                            dispatch(new sendgridMailJob($session, $email, $orderId, $contractId,
                                $subscriptionWebNotification, $mail_title))
                                ->onConnection('database')->onQueue('high');
                        }
                    } catch (\Exception $exception) {
//                    dd($exception->getMessage());
                    }

                    //            trigger sendpulse mail (app integration)
                    try {
                        dispatch(new sendpulseEmailJob($session, $email, $orderId, $contractId, $subscriptionWebNotification, $mail_title))
                            ->onConnection('database')->onQueue('high');
                        //            trigger brevo mail (app integration)
                        dispatch(new \App\Jobs\brevoEmailJob($session,$email, $orderId, $contractId, $subscriptionWebNotification, $mail_title))
                            ->onConnection('database')->onQueue('high');
                    } catch (\Exception $exception) {
                    }
                }
            }

            //           gorgias create ticket and send email
            $mail_title = 'Subscription activation';
            $gorgiasSetting = Setting::where('session_id', $session->id)
                ->whereNotNull('gorgias_api_keys')
                ->whereNotNull('gorgias_domain')
                ->whereNotNull('gorgias_email')
                ->whereNotNull('gorgias_ticket_sender_id')
                ->whereNotNull('gorgias_from_sender_name')
                ->whereNotNull('gorgias_from_email')
                ->where('gorgias_status', 1)->first();

            $subscriptionNotification = SubscriptionWebNotification::where('session_id', $session->id)
                ->where('title', $mail_title)->where('active_status',1)->first();

            if(isset($gorgiasSetting) && isset($subscriptionNotification)){
                $orderId = $data->origin_order_id;
                $contractId = $data->admin_graphql_api_id;
                dispatch(new gorgiasNotificationJob($session, $orderId, $contractId, $subscriptionNotification, $mail_title))
                    ->onConnection('database')->onQueue('high');
            }



            //            trigger klaviyo event
            $setting = Setting::where('session_id', $session->id)->where('klaviyo_status',1)->whereNotNull('klaviyo_api_keys')->first();
            if (isset($setting) && isset($setting->klaviyo_api_keys) && $setting->klaviyo_api_keys != "") {
                $mail_title = "Subscription activation";
                try {
                    $klaviyo_controller = new KlaviyoController();
                    $data2 = $klaviyo_controller->klaviyoData($session, $data->admin_graphql_api_id, $data->origin_order_id, $mail_title);
                    if(!empty($data2)){
                        $klaviyo_controller->triggerKlaviyoEvent($data2, $setting);
                    }
                } catch (\Exception $exception) {

                }
            }

            //            omnisend event
            $setting = Setting::where('session_id', $session->id)->where('omnisend_status',1)->whereNotNull('omnisend_api_keys')->first();
            if (isset($setting) && isset($setting->omnisend_api_keys) && $setting->omnisend_api_keys != "") {
                $mail_title = "Subscription activation";
                try {
                    $klaviyo_controller = new KlaviyoController();
                    $data2 = $klaviyo_controller->OmniSendData($session, $data->admin_graphql_api_id, $data->origin_order_id, $mail_title);
                    if(!empty($data2)){
                        $klaviyo_controller->triggerOmniSendEvent($data2, $setting);
                    }
                } catch (\Exception $exception) {

                }
            }

//           slack send message
            $mail_title = 'Subscription activation';
            $slackNotification = SlackNotification::where('session_id', $session->id)
                ->where('title', $mail_title)->where('active_status',1)->first();
            if(isset($slackNotification)){
                $orderId = $data->origin_order_id;
                $contractId = $data->admin_graphql_api_id;
                dispatch(new slackNotificationJob($session, $orderId, $contractId, $slackNotification, $mail_title))
                    ->onConnection('database')->onQueue('high');
            }

//          trigger shopify flow
            $mail_title = 'Subscription activation';
            $shopifyFlowSetting = Setting::where('session_id', $session->id)->where('shopify_flow_status',1)->first();
            if(isset($shopifyFlowSetting)){
                $contractId = $data->admin_graphql_api_id;
                dispatch(new \App\Jobs\shopifyFlowJob($session, $contractId, $mail_title))
                    ->onConnection('database')->onQueue('high');
            }

        } catch (\Exception $e) {

        }

    } catch (\Exception $e) {
        $error_log = new ErrorMessage();
        $error_log->message = 'subscription_contracts/create catch' . json_encode($e->getMessage());
        $error_log->save();
    }
});

Route::post('/webhooks/subscription_contracts/update', function (Request $request) {
    try {

        $shop_name = $request->header('x-shopify-shop-domain');

        $session = Session::where('shop', $shop_name)->first();
        $subscriptionOrderController = new SubscriptionOrderController();

        $data = json_decode($request->getContent());

        $contractResponse = $subscriptionOrderController->getSubscriptionContract($session, $data->admin_graphql_api_id);
        $subscriptionOrderController->subscriptionContractUpdateInDB($session, $contractResponse);

        $subscription_contract = SubscriptionContract::where('session_id', $session->id)
            ->where('shopify_contract_id', $data->admin_graphql_api_id)->first();

        if (isset($subscription_contract) && isset($data->status) && strtoupper($data->status) == "PAUSED" && isset($subscription_contract->triggeredPausedMail)
            && $subscription_contract->triggeredPausedMail == 0) {
//            trigger mail admin
            $mail_title = 'Subscription paused';
            $subscriptionWebNotification = SubscriptionWebNotification::where('session_id', $session->id)
                ->where('title', $mail_title)->first();
            if (isset($subscription_contract) && isset($subscription_contract->customer_data)) {
                $email = optional($session)->user_email;
                if (isset($subscriptionWebNotification) && $subscriptionWebNotification->active_status == 1) {
                    $orderId = $data->origin_order_id;
                    $contractId = $data->admin_graphql_api_id;

                    try {

                        if (isset($contractId) && isset($email)) {
                            dispatch(new subscriptionMailJob($session, $email, $orderId, $contractId,
                                $subscriptionWebNotification, $mail_title))
                                ->onConnection('database')->onQueue('high');
                            $subscription_contract->triggeredPausedMail = 1;
                            $subscription_contract->save();
                        }
                    } catch (\Exception $exception) {
//                    dd($exception->getMessage());
                    }

                    try {
                        if (isset($contractId) && isset($email)) {
                            //                                                trigger sendgrid mail
                            dispatch(new sendgridMailJob($session, $email, $orderId, $contractId,
                                $subscriptionWebNotification, $mail_title))
                                ->onConnection('database')->onQueue('high');
                        }
                    } catch (\Exception $exception) {
//                    dd($exception->getMessage());
                    }

                    //            trigger sendpulse mail (app integration)
                    try {
                        if (isset($contractId) && isset($email)) {
                            dispatch(new sendpulseEmailJob($session, $email, $orderId, $contractId, $subscriptionWebNotification, $mail_title))
                                ->onConnection('database')->onQueue('high');
                            //            trigger brevo mail (app integration)
                            dispatch(new \App\Jobs\brevoEmailJob($session,$email, $orderId, $contractId, $subscriptionWebNotification, $mail_title))
                                ->onConnection('database')->onQueue('high');
                        }
                    } catch (\Exception $exception) {
                    }
                }
            }


            //           slack send message
            $mail_title = 'Subscription paused';
            $slackNotification = SlackNotification::where('session_id', $session->id)
                ->where('title', $mail_title)->where('active_status', 1)->first();
            if (isset($slackNotification)) {
                $orderId = $data->origin_order_id;
                $contractId = $data->admin_graphql_api_id;
                dispatch(new slackNotificationJob($session, $orderId,
                    $contractId, $slackNotification, $mail_title))
                    ->onConnection('database')->onQueue('high');
                $subscription_contract->triggeredPausedMail = 1;
                $subscription_contract->save();
            }

            //          trigger shopify flow
            $mail_title = 'Subscription paused';
            $shopifyFlowSetting = Setting::where('session_id', $session->id)->where('shopify_flow_status',1)->first();
            if(isset($shopifyFlowSetting)){
                $contractId = $data->admin_graphql_api_id;
                dispatch(new \App\Jobs\shopifyFlowJob($session, $contractId, $mail_title))
                    ->onConnection('database')->onQueue('high');
            }
        }

        if (isset($subscription_contract) && isset($data->status) && strtoupper($data->status) != "PAUSED") {
            $subscription_contract->triggeredPausedMail = 0;
            $subscription_contract->save();
        }

    } catch (\Exception $e) {

        $error_log = new ErrorMessage();
        $error_log->message = 'subscription_contracts/update catch' . json_encode($e->getMessage());
        $error_log->save();
    }
});

Route::post('/webhooks/subscription_contracts/failed', function (Request $request) {
    try {
        $shop_name = $request->header('x-shopify-shop-domain');
        $session = Session::where('shop', $shop_name)->first();
        $subscriptionOrderController = new SubscriptionOrderController();
        $data = json_decode($request->getContent());
        $contractResponse = $subscriptionOrderController->getSubscriptionContract($session, $data->admin_graphql_api_id);
        $subscriptionOrderController->subscriptionContractUpdateInDB($session, $contractResponse);
        $subscription_contract = SubscriptionContract::where('session_id', $session->id)
            ->where('shopify_contract_id', $data->admin_graphql_api_id)->first();
        /* add the inactive at date into subscription contract */
        if (isset($subscription_contract)) {
            if (isset($contractResponse)) {
                $contractResponse = json_decode(json_encode($contractResponse), false);
                if (isset($contractResponse->subscriptionContract)) {
                    $subscription_contract->inActiveAt = isset($contractResponse->subscriptionContract) && isset($contractResponse->subscriptionContract->updatedAt) ? Carbon::createFromTimeString($contractResponse->subscriptionContract->updatedAt)->format('Y-m-d H:i:s') : null;
                    $subscription_contract->save();
                }
            }
        }
        //            trigger mail admin
        $mail_title = 'Subscription expired';
        $subscriptionWebNotification = SubscriptionWebNotification::where('session_id', $session->id)
            ->where('title', $mail_title)->first();
        if (isset($subscription_contract) && isset($subscription_contract->customer_data)) {
            $email = optional($session)->user_email;
            if (isset($subscriptionWebNotification) && $subscriptionWebNotification->active_status == 1) {
                $orderId = $data->origin_order_id;
                $contractId = $data->admin_graphql_api_id;
                try {

                    if (isset($contractId) && isset($email)) {
                        dispatch(new subscriptionMailJob($session, $email, $orderId, $contractId,
                            $subscriptionWebNotification, $mail_title))
                            ->onConnection('database')->onQueue('high');
                    }
                } catch (\Exception $exception) {
//                    dd($exception->getMessage());
                }
                try {

                    if (isset($contractId) && isset($email)) {
                        //                                                trigger sendgrid mail
                        dispatch(new sendgridMailJob($session, $email, $orderId, $contractId,
                            $subscriptionWebNotification, $mail_title))
                            ->onConnection('database')->onQueue('high');
                    }
                } catch (\Exception $exception) {
//                    dd($exception->getMessage());
                }

                //  trigger sendpulse mail (app integration)
                try {
                    dispatch(new sendpulseEmailJob($session, $email, $orderId, $contractId, $subscriptionWebNotification, $mail_title))
                        ->onConnection('database')->onQueue('high');
                    //            trigger brevo mail (app integration)
                    dispatch(new \App\Jobs\brevoEmailJob($session,$email, $orderId, $contractId, $subscriptionWebNotification, $mail_title))
                        ->onConnection('database')->onQueue('high');
                } catch (\Exception $exception) {
                }
            }
        }


        //           slack send message
        $mail_title = 'Order skipped';
        $slackNotification = SlackNotification::where('session_id', $session->id)
            ->where('title', $mail_title)->where('active_status', 1)->first();
        if (isset($slackNotification)) {
            $orderId = $data->origin_order_id;
            $contractId = $data->admin_graphql_api_id;
            dispatch(new slackNotificationJob($session, $orderId,
                $contractId, $slackNotification, $mail_title))
                ->onConnection('database')->onQueue('high');
        }

        //          trigger shopify flow
        $mail_title = 'Order skipped';
        $shopifyFlowSetting = Setting::where('session_id', $session->id)->where('shopify_flow_status',1)->first();
        if(isset($shopifyFlowSetting)){
            $contractId = $data->admin_graphql_api_id;
            dispatch(new \App\Jobs\shopifyFlowJob($session, $contractId, $mail_title))
                ->onConnection('database')->onQueue('high');
        }
    } catch (\Exception $e) {
        $error_log = new ErrorMessage();
        $error_log->message = 'subscription_contracts/expire catch' . json_encode($e->getMessage());
        $error_log->save();
    }
});

Route::post('/webhooks/subscription_contracts/expire', function (Request $request) {
    try {

        $shop_name = $request->header('x-shopify-shop-domain');
        $session = Session::where('shop', $shop_name)->first();
        $subscriptionOrderController = new SubscriptionOrderController();

        $data = json_decode($request->getContent());

        $contractResponse = $subscriptionOrderController->getSubscriptionContract($session, $data->admin_graphql_api_id);
        $subscriptionOrderController->subscriptionContractUpdateInDB($session, $contractResponse);

        $subscription_contract = SubscriptionContract::where('session_id', $session->id)
            ->where('shopify_contract_id', $data->admin_graphql_api_id)->first();

        /* add the inactive at date into subscription contract */
        if (isset($subscription_contract)) {
            if (isset($contractResponse)) {
                $contractResponse = json_decode(json_encode($contractResponse), false);
                if (isset($contractResponse->subscriptionContract)) {
                    $subscription_contract->inActiveAt = isset($contractResponse->subscriptionContract) && isset($contractResponse->subscriptionContract->updatedAt) ? Carbon::createFromTimeString($contractResponse->subscriptionContract->updatedAt)->format('Y-m-d H:i:s') : null;
                    $subscription_contract->save();
                }
            }
        }

        //            trigger mail admin
        $mail_title = 'Subscription expired';
        $subscriptionWebNotification = SubscriptionWebNotification::where('session_id', $session->id)
            ->where('title', $mail_title)->first();
        if (isset($subscription_contract) && isset($subscription_contract->customer_data)) {
            $email = optional($session)->user_email;
            if (isset($subscriptionWebNotification) && $subscriptionWebNotification->active_status == 1) {
                $orderId = $data->origin_order_id;
                $contractId = $data->admin_graphql_api_id;

                try {
                    if (isset($contractId) && isset($email)) {
                        dispatch(new subscriptionMailJob($session, $email, $orderId, $contractId,
                            $subscriptionWebNotification, $mail_title))
                            ->onConnection('database')->onQueue('high');
                    }
                } catch (\Exception $exception) {
//                    dd($exception->getMessage());
                }

                try {

                    if (isset($contractId) && isset($email)) {
                        //                                                trigger sendgrid mail
                        dispatch(new sendgridMailJob($session, $email, $orderId, $contractId,
                            $subscriptionWebNotification, $mail_title))
                            ->onConnection('database')->onQueue('high');
                    }
                } catch (\Exception $exception) {
//                    dd($exception->getMessage());
                }

                //            trigger sendpulse mail (app integration)
                try {
                    dispatch(new sendpulseEmailJob($session, $email, $orderId, $contractId, $subscriptionWebNotification, $mail_title))
                        ->onConnection('database')->onQueue('high');
                    //            trigger brevo mail (app integration)
                    dispatch(new \App\Jobs\brevoEmailJob($session,$email, $orderId, $contractId, $subscriptionWebNotification, $mail_title))
                        ->onConnection('database')->onQueue('high');
                } catch (\Exception $exception) {
                }
            }
        }

    } catch (\Exception $e) {

        $error_log = new ErrorMessage();
        $error_log->message = 'subscription_contracts/expire catch' . json_encode($e->getMessage());
        $error_log->save();
    }
});

Route::post('/webhooks/subscription_contracts/cancel', function (Request $request) {
    try {

        $shop_name = $request->header('x-shopify-shop-domain');
        $session = Session::where('shop', $shop_name)->first();
        $subscriptionOrderController = new SubscriptionOrderController();

        $data = json_decode($request->getContent());

        $contractResponse = $subscriptionOrderController->getSubscriptionContract($session, $data->admin_graphql_api_id);
        $subscriptionOrderController->subscriptionContractUpdateInDB($session, $contractResponse);

        $subscription_contract = SubscriptionContract::where('session_id', $session->id)
            ->where('shopify_contract_id', $data->admin_graphql_api_id)->first();

        /* add the inactive at date into subscription contract */
        if (isset($subscription_contract)) {
            if (isset($contractResponse)) {
                $contractResponse = json_decode(json_encode($contractResponse), false);
                if (isset($contractResponse->subscriptionContract)) {
                    $subscription_contract->inActiveAt = isset($contractResponse->subscriptionContract) && isset($contractResponse->subscriptionContract->updatedAt) ? Carbon::createFromTimeString($contractResponse->subscriptionContract->updatedAt)->format('Y-m-d H:i:s') : null;
                    $subscription_contract->save();
                }
            }
        }


        $error_log = new ErrorMessage();
        $error_log->message = 'subscription_contracts/cancel: '.json_encode($subscription_contract);
        $error_log->save();

        //            trigger mail
        $mail_title = 'Subscription cancellation';
        $subscriptionWebNotification = SubscriptionWebNotification::where('session_id', $session->id)
            ->where('title', $mail_title)->first();
        if (isset($subscription_contract) && isset($subscription_contract->customer_data)) {
            $email = optional($subscription_contract->customer_data)->email;
            if (isset($subscriptionWebNotification) && $subscriptionWebNotification->active_status == 1) {
                $orderId = $data->origin_order_id;
                $contractId = $data->admin_graphql_api_id;
                try {
                    if (isset($contractId) && isset($email)) {
                        dispatch(new subscriptionMailJob($session, $email, $orderId, $contractId,
                            $subscriptionWebNotification, $mail_title))
                            ->onConnection('database')->onQueue('high');
                    }
                } catch (\Exception $exception) {
                }

                try {
                    if (isset($contractId) && isset($email)) {
                        //                                                trigger sendgrid mail
                        dispatch(new sendgridMailJob($session, $email, $orderId, $contractId,
                            $subscriptionWebNotification, $mail_title))
                            ->onConnection('database')->onQueue('high');
                    }
                } catch (\Exception $exception) {
//                    dd($exception->getMessage());
                }
            }
        }


        //            trigger sendpulse mail (app integration)
        $mail_title = 'Subscription cancellation';
        $subscriptionWebNotification = SubscriptionWebNotification::where('session_id', $session->id)
            ->where('title', $mail_title)->where('active_status',1)->first();
        if (isset($subscription_contract) && isset($subscription_contract->customer_data)) {
            $email = optional($subscription_contract->customer_data)->email;
            $orderId = $data->origin_order_id;
            $contractId = $data->admin_graphql_api_id;

            try {
                dispatch(new sendpulseEmailJob($session,$email, $orderId, $contractId, $subscriptionWebNotification, $mail_title))
                    ->onConnection('database')->onQueue('high');

                //            trigger brevo mail (app integration)
                dispatch(new \App\Jobs\brevoEmailJob($session,$email, $orderId, $contractId, $subscriptionWebNotification, $mail_title))
                    ->onConnection('database')->onQueue('high');
            } catch (\Exception $exception) {
            }
        }


        //           gorgias create ticket and send email
        $mail_title = 'Subscription cancellation';
        $gorgiasSetting = Setting::where('session_id', $session->id)
            ->whereNotNull('gorgias_api_keys')
            ->whereNotNull('gorgias_domain')
            ->whereNotNull('gorgias_email')
            ->whereNotNull('gorgias_ticket_sender_id')
            ->whereNotNull('gorgias_from_sender_name')
            ->whereNotNull('gorgias_from_email')
            ->where('gorgias_status', 1)->first();

        $subscriptionNotification = SubscriptionWebNotification::where('session_id', $session->id)
            ->where('title', $mail_title)->where('active_status',1)->first();

        if(isset($gorgiasSetting) && isset($subscriptionNotification)){
            $orderId = $data->origin_order_id;
            $contractId = $data->admin_graphql_api_id;
            dispatch(new gorgiasNotificationJob($session, $orderId, $contractId, $subscriptionNotification, $mail_title))
                ->onConnection('database')->onQueue('high');
        }

        //            trigger mail admin
        $mail_title = 'Cancellation alert';
        $subscriptionWebNotification = SubscriptionWebNotification::where('session_id', $session->id)
            ->where('title', $mail_title)->first();
        if (isset($subscription_contract) && isset($subscription_contract->customer_data)) {
            $email = optional($session)->user_email;
            if (isset($subscriptionWebNotification) && $subscriptionWebNotification->active_status == 1) {
                $orderId = $data->origin_order_id;
                $contractId = $data->admin_graphql_api_id;
                try {
                    if (isset($contractId) && isset($email)) {
                        dispatch(new subscriptionMailJob($session, $email, $orderId, $contractId,
                            $subscriptionWebNotification, $mail_title))
                            ->onConnection('database')->onQueue('high');
                    }
                } catch (\Exception $exception) {
//                    dd($exception->getMessage());
                }

                try {
                    if (isset($contractId) && isset($email)) {
                        //                                                trigger sendgrid mail
                        dispatch(new sendgridMailJob($session, $email, $orderId, $contractId,
                            $subscriptionWebNotification, $mail_title))
                            ->onConnection('database')->onQueue('high');
                    }
                } catch (\Exception $exception) {
//                    dd($exception->getMessage());
                }
                    //            trigger sendpulse mail (app integration)
                    try {
                        if (isset($contractId) && isset($email)) {
                            dispatch(new sendpulseEmailJob($session,$email, $orderId, $contractId, $subscriptionWebNotification, $mail_title))
                                ->onConnection('database')->onQueue('high');
                            //            trigger brevo mail (app integration)
                            dispatch(new \App\Jobs\brevoEmailJob($session,$email, $orderId, $contractId, $subscriptionWebNotification, $mail_title))
                                ->onConnection('database')->onQueue('high');
                        }
                    } catch (\Exception $exception) {
                    }
            }
        }

        //            trigger klaviyo event
        $setting = Setting::where('session_id', $session->id)->where('klaviyo_status',1)->whereNotNull('klaviyo_api_keys')->first();
        if (isset($setting) && isset($setting->klaviyo_api_keys) && $setting->klaviyo_api_keys != "") {
            $mail_title = "Subscription cancellation";
            try {
                $klaviyo_controller = new KlaviyoController();
                $data2 = $klaviyo_controller->klaviyoData($session, $data->admin_graphql_api_id, $data->origin_order_id, $mail_title);
                if(!empty($data2)){
                    $klaviyo_controller->triggerKlaviyoEvent($data2, $setting);
                }
            } catch (\Exception $exception) {

            }
        }

        //            omnisend event
        $setting = Setting::where('session_id', $session->id)->where('omnisend_status',1)->whereNotNull('omnisend_api_keys')->first();
        if (isset($setting) && isset($setting->omnisend_api_keys) && $setting->omnisend_api_keys != "") {
            $mail_title = "Subscription cancellation";
            try {
                $klaviyo_controller = new KlaviyoController();
                $data2 = $klaviyo_controller->OmniSendData($session, $data->admin_graphql_api_id, $data->origin_order_id, $mail_title);
                if(!empty($data2)){
                    $res = $klaviyo_controller->triggerOmniSendEvent($data2, $setting);
                }
            } catch (\Exception $exception) {
            }
        }

        //           slack send message
        $mail_title = 'Cancellation alert';
        $slackNotification = SlackNotification::where('session_id', $session->id)
            ->where('title', $mail_title)->where('active_status',1)->first();
        if(isset($slackNotification)){
            $orderId = $data->origin_order_id;
            $contractId = $data->admin_graphql_api_id;
            dispatch(new slackNotificationJob($session, $orderId, $contractId, $slackNotification, $mail_title))
                ->onConnection('database')->onQueue('high');
        }


        //          trigger shopify flow
        $mail_title = 'Cancellation alert';
        $shopifyFlowSetting = Setting::where('session_id', $session->id)->where('shopify_flow_status',1)->first();
        if(isset($shopifyFlowSetting)){
            $contractId = $data->admin_graphql_api_id;
            dispatch(new \App\Jobs\shopifyFlowJob($session, $contractId, $mail_title))
                ->onConnection('database')->onQueue('high');
        }

        //          trigger shopify flow
        $mail_title = 'Cancellation alert';
        $mailChimpSetting = Setting::where('session_id', $session->id)->where('mailchimp_status', 1)
            ->whereNotNull('mailchimp_audience_id')
            ->whereNotNull('mailchimp_api_key')->first();
        if(isset($mailChimpSetting)){
            $contractId = $data->admin_graphql_api_id;
            dispatch(new \App\Jobs\mailChimpJob($session, $contractId, $mail_title))
                ->onConnection('database')->onQueue('high');
        }


    } catch (\Exception $e) {

        $error_log = new ErrorMessage();
        $error_log->message = 'subscription_contracts/cancel catch' . json_encode($e->getMessage());
        $error_log->save();
    }
});

Route::post('/webhooks/subscription_contracts/pause', function (Request $request) {
    try {

        $shop_name = $request->header('x-shopify-shop-domain');
        $session = Session::where('shop', $shop_name)->first();
        $subscriptionOrderController = new SubscriptionOrderController();

        $data = json_decode($request->getContent());

        $contractResponse = $subscriptionOrderController->getSubscriptionContract($session, $data->admin_graphql_api_id);
        $subscriptionOrderController->subscriptionContractUpdateInDB($session, $contractResponse);

        $subscription_contract = SubscriptionContract::where('session_id', $session->id)
            ->where('shopify_contract_id', $data->admin_graphql_api_id)->first();

        /* add the inactive at date into subscription contract */
        if (isset($subscription_contract)) {
            if (isset($contractResponse)) {
                $contractResponse = json_decode(json_encode($contractResponse), false);
                if (isset($contractResponse->subscriptionContract)) {
                    $subscription_contract->inActiveAt = isset($contractResponse->subscriptionContract) && isset($contractResponse->subscriptionContract->updatedAt) ? Carbon::createFromTimeString($contractResponse->subscriptionContract->updatedAt)->format('Y-m-d H:i:s') : null;
                    $subscription_contract->save();
                }
            }
        }

        //            trigger mail admin
        $mail_title = 'Subscription paused';
        $subscriptionWebNotification = SubscriptionWebNotification::where('session_id', $session->id)
            ->where('title', $mail_title)->first();
        if (isset($subscription_contract) && isset($subscription_contract->customer_data)) {
            $email = optional($session)->user_email;
            if (isset($subscriptionWebNotification) && $subscriptionWebNotification->active_status == 1) {
                $orderId = $data->origin_order_id;
                $contractId = $data->admin_graphql_api_id;
                try {
                    if (isset($contractId) && isset($email)) {
                        dispatch(new subscriptionMailJob($session, $email, $orderId, $contractId,
                            $subscriptionWebNotification, $mail_title))
                            ->onConnection('database')->onQueue('high');
                        $subscription_contract->triggeredPausedMail = 1;
                        $subscription_contract->save();
                    }
                } catch (\Exception $exception) {
//                    dd($exception->getMessage());
                }

                try {
                    if (isset($contractId) && isset($email)) {
                        //                                                trigger sendgrid mail
                        dispatch(new sendgridMailJob($session, $email, $orderId, $contractId,
                            $subscriptionWebNotification, $mail_title))
                            ->onConnection('database')->onQueue('high');
                    }
                } catch (\Exception $exception) {
//                    dd($exception->getMessage());
                }

                //            trigger sendpulse mail (app integration)
                try {
                    if (isset($contractId) && isset($email)) {
                        dispatch(new sendpulseEmailJob($session, $email, $orderId, $contractId, $subscriptionWebNotification, $mail_title))
                            ->onConnection('database')->onQueue('high');
                        //            trigger brevo mail (app integration)
                        dispatch(new \App\Jobs\brevoEmailJob($session,$email, $orderId, $contractId, $subscriptionWebNotification, $mail_title))
                            ->onConnection('database')->onQueue('high');
                    }
                } catch (\Exception $exception) {
                }
            }
        }

        //           slack send message
        $mail_title = 'Subscription paused';
        $slackNotification = SlackNotification::where('session_id', $session->id)
            ->where('title', $mail_title)->where('active_status', 1)->first();
        if (isset($slackNotification)) {
            $orderId = $data->origin_order_id;
            $contractId = $data->admin_graphql_api_id;
            dispatch(new slackNotificationJob($session, $orderId,
                $contractId, $slackNotification, $mail_title))
                ->onConnection('database')->onQueue('high');
        }

        //          trigger shopify flow
        $mail_title = 'Subscription paused';
        $shopifyFlowSetting = Setting::where('session_id', $session->id)->where('shopify_flow_status',1)->first();
        if(isset($shopifyFlowSetting)){
            $contractId = $data->admin_graphql_api_id;
            dispatch(new \App\Jobs\shopifyFlowJob($session, $contractId, $mail_title))
                ->onConnection('database')->onQueue('high');
        }

    } catch (\Exception $e) {

        $error_log = new ErrorMessage();
        $error_log->message = 'subscription_contracts/pause catch' . json_encode($e->getMessage());
        $error_log->save();
    }
});

Route::post('/webhooks/subscription_contracts/activate', function (Request $request) {
    try {

        $shop_name = $request->header('x-shopify-shop-domain');
        $session = Session::where('shop', $shop_name)->first();
        $subscriptionOrderController = new SubscriptionOrderController();

        $data = json_decode($request->getContent());

        $contractResponse = $subscriptionOrderController->getSubscriptionContract($session, $data->admin_graphql_api_id);

        try {

            $subscriptionOrderController->subscriptionContractUpdateInDB($session, $contractResponse);

            $subscription_contract = SubscriptionContract::where('session_id', $session->id)
                ->where('shopify_contract_id', $data->admin_graphql_api_id)->first();

            /* add the active at date into subscription contract */
            if (isset($subscription_contract)) {
                if (isset($contractResponse)) {
                    $contractResponse = json_decode(json_encode($contractResponse), false);
                    if (isset($contractResponse->subscriptionContract)) {
                        $subscription_contract->inActiveAt = null;
                        $subscription_contract->save();
                    }
                }
            }
            if (isset($subscription_contract)) {
//          update the subscription upcoming order pricings if discount rule is applicable after number of payments
                $subscriptionOrderController->subscriptionBillingDiscountAfterCycle($subscription_contract, $session);
            }


        } catch (\Exception $e) {

        }

    } catch (\Exception $e) {

        $error_log = new ErrorMessage();
        $error_log->message = 'subscription_contracts/activate catch' . json_encode($e->getMessage());
        $error_log->save();
    }
});

Route::post('/webhooks/subscription_billing_cycle_edits/update', function (Request $request) {});

Route::post('/webhooks/subscription_billing_cycle_edits/delete', function (Request $request) {});

Route::post('/webhooks/subscription_billing_cycle_edits/create', function (Request $request) {
    try {

        $logs = new ErrorMessage();
        $logs->message = 'subscription_billing_cycle_edits/create res: ' . $request->getContent();
        $logs->save();

        $data = json_decode($request->getContent());
//        $db_customer = Customer::where('shopify_customer_id', $data->id)->first();
//        if (isset($db_customer)) {
//            DB::table('customers')->where('id', $db_customer->id)->delete();
//        }

    } catch (\Exception $e) {

        $error_log = new ErrorMessage();
        $error_log->message = 'subscription_billing_cycle_edits/create catch' . json_encode($e->getMessage());
        $error_log->save();
    }
});

Route::post('/webhooks/inventory_items/update', function (Request $request) {
    try {
        $shop_name = $request->header('x-shopify-shop-domain');
        $session = Session::where('shop', $shop_name)->first();

        $logs = new ErrorMessage();
        $logs->message = 'inventory_items/update res: ' . $request->getContent();
        $logs->save();

        $data = json_decode($request->getContent());


    } catch (\Exception $e) {

        $error_log = new ErrorMessage();
        $error_log->message = 'inventory_items/update catch' . json_encode($e->getMessage());
        $error_log->save();
    }
});

Route::post('/webhooks/inventory_levels/update', function (Request $request) {
    try {
        $shop_name = $request->header('x-shopify-shop-domain');
        $session = Session::where('shop', $shop_name)->first();

//        $logs = new ErrorMessage();
//        $logs->message = 'inventory_levels/update res: ' . $request->getContent();
//        $logs->save();

        $data = json_decode($request->getContent());

        $helper = new HelperController();
        $query = <<<QUERY
query MyQuery {
  inventoryLevel(
    id: "$data->admin_graphql_api_id"
  ) {
    id
    item {
      variant {
        inventoryItem {
          tracked
          sku
        }
        inventoryPolicy
        inventoryQuantity
        id
      }
      id
    }
  }
}
QUERY;

        $res = $helper->getShopLatestApi($session->shop)->graph($query);
        if ($res['errors'] == false) {
            $res = json_decode(json_encode($res['body']), false);
            if (isset($res->data) && isset($res->data->inventoryLevel) && isset($res->data->inventoryLevel->item) && isset($res->data->inventoryLevel->item->variant)) {
                $inventoryPolicy = $res->data->inventoryLevel->item->variant->inventoryPolicy; // DENY
                $graphVariantId = $res->data->inventoryLevel->item->variant->id;
                $variantId = null;
                $inventoryManagement = $res->data->inventoryLevel->item->variant->inventoryItem->tracked; // true or false
                $inventoryQuantity = intval($res->data->inventoryLevel->item->variant->inventoryQuantity);
                if (isset($graphVariantId)) {
                    $variantId = intval(explode('gid://shopify/ProductVariant/', $graphVariantId)[1]);
                }
//                $error_log = new ErrorMessage();
//                $error_log->message = 'inventory_levels $res' . $inventoryManagement . $inventoryQuantity . $variantId;
//                $error_log->save();

                if ($inventoryManagement == true && ($inventoryQuantity == null || $inventoryQuantity <= 0) && isset($variantId) && $variantId != 0) {

                    $subscription_contracts = SubscriptionContract::where('session_id', $session->id)
                        ->where('contractStatus', 'ACTIVE')
                        ->where('triggeredOutOfStockMail', 0)->whereHas('subscription_lines', function ($p) use ($variantId) {
                            $p->where('shopify_variant_id', $variantId);
                        })->get();

                    if (!empty($subscription_contracts)) {
                        $mail_title = 'Out of stock';
                        $subscriptionWebNotification = SubscriptionWebNotification::where('session_id', $session->id)
                            ->where('title', $mail_title)->first();
                        foreach ($subscription_contracts as $subscription_contract) {
                            //            trigger mail
                            if (isset($subscription_contract) && isset($subscription_contract->customer_data)) {
                                $email = optional($subscription_contract->customer_data)->email;
                                if (isset($subscriptionWebNotification) && $subscriptionWebNotification->active_status == 1) {
                                    $orderId = $subscription_contract->shopify_order_id;
                                    $contractId = $subscription_contract->shopify_contract_id;
                                    try {

                                        if (isset($contractId) && isset($email)) {
                                            dispatch(new subscriptionMailJob($session, $email, $orderId, $contractId,
                                                $subscriptionWebNotification, $mail_title))
                                                ->onConnection('database')->onQueue('high');
                                            $subscription_contract->triggeredOutOfStockMail = 1;
                                            $subscription_contract->save();
                                        }
                                    } catch (\Exception $exception) {
                                    }

                                    //            trigger sendpulse mail (app integration)
                                    try {
                                        if (isset($contractId) && isset($email)) {
                                            dispatch(new sendpulseEmailJob($session, $email, $orderId, $contractId, $subscriptionWebNotification, $mail_title))
                                                ->onConnection('database')->onQueue('high');
                                            //            trigger brevo mail (app integration)
                                            dispatch(new \App\Jobs\brevoEmailJob($session,$email, $orderId, $contractId, $subscriptionWebNotification, $mail_title))
                                                ->onConnection('database')->onQueue('high');
                                        }
                                    } catch (\Exception $exception) {
                                    }

                                    try {

                                        if (isset($contractId) && isset($email)) {
                                            //                                                trigger sendgrid mail
                                            dispatch(new sendgridMailJob($session, $email, $orderId, $contractId,
                                                $subscriptionWebNotification, $mail_title))
                                                ->onConnection('database')->onQueue('high');
                                        }
                                    } catch (\Exception $exception) {
                                    }
                                }

                                //           gorgias create ticket and send email
                                $mail_title = 'Out of stock';
                                $gorgiasSetting = Setting::where('session_id', $session->id)
                                    ->whereNotNull('gorgias_api_keys')
                                    ->whereNotNull('gorgias_domain')
                                    ->whereNotNull('gorgias_email')
                                    ->whereNotNull('gorgias_ticket_sender_id')
                                    ->whereNotNull('gorgias_from_sender_name')
                                    ->whereNotNull('gorgias_from_email')
                                    ->where('gorgias_status', 1)->first();

                                $subscriptionNotification = SubscriptionWebNotification::where('session_id', $session->id)
                                    ->where('title', $mail_title)->where('active_status',1)->first();

                                if(isset($gorgiasSetting) && isset($subscriptionNotification)){
                                    $orderId = $subscription_contract->shopify_order_id;
                                    $contractId = $subscription_contract->shopify_contract_id;
                                    dispatch(new gorgiasNotificationJob($session, $orderId, $contractId, $subscriptionNotification, $mail_title))
                                        ->onConnection('database')->onQueue('high');
                                }

                            }
                        }
                    }

                    $subscription_contracts = SubscriptionContract::where('session_id', $session->id)
                        ->where('contractStatus', 'ACTIVE')
                        ->where('triggeredOutOfStockEvent', 0)->whereHas('subscription_lines', function ($p) use ($variantId) {
                            $p->where('shopify_variant_id', $variantId);
                        })->get();

                    if (!empty($subscription_contracts)) {
                        $mail_title = 'Out of stock';
                        $setting = Setting::where('session_id', $session->id)->first();
                        $klaviyo_controller = new KlaviyoController();
                        foreach ($subscription_contracts as $subscription_contract) {
                            if (isset($subscription_contract) && isset($subscription_contract->customer_data)) {

                                //            trigger klaviyo event

                                if (isset($setting) && isset($setting->klaviyo_status) && $setting->klaviyo_status == 1
                                    && isset($setting->klaviyo_api_keys) && $setting->klaviyo_api_keys != "") {

                                    try {
                                        $orderId = $subscription_contract->shopify_order_id;
                                        $contractId = $subscription_contract->shopify_contract_id;

                                        $klaviyoData = $klaviyo_controller->klaviyoData($session, $contractId
                                            , $orderId, $mail_title);
                                        if (!empty($klaviyoData)) {
                                            $klaviyo_controller->triggerKlaviyoEvent($klaviyoData, $setting);
                                            $subscription_contract->triggeredOutOfStockEvent = 1;
                                            $subscription_contract->save();
                                        }
                                    } catch (\Exception $exception) {

                                    }
                                }

                                //           trigger omnisend event
                                if (isset($setting) && isset($setting->omnisend_status) && $setting->omnisend_status == 1
                                    && isset($setting->omnisend_api_keys) && $setting->omnisend_api_keys != "") {

                                    try {
                                        $orderId = $subscription_contract->shopify_order_id;
                                        $contractId = $subscription_contract->shopify_contract_id;

                                        $omniSenddata = $klaviyo_controller->OmniSendData($session, $contractId
                                            , $orderId, $mail_title);
                                        if(!empty($omniSenddata)){
                                            $klaviyo_controller->triggerOmniSendEvent($omniSenddata, $setting);
                                            $subscription_contract->triggeredOutOfStockEvent = 1;
                                            $subscription_contract->save();
                                        }
                                    } catch (\Exception $exception) {

                                    }
                                }
                            }
                        }
                    }
                }elseif(($inventoryQuantity > 0) && isset($variantId) && $variantId != 0){
                    $subscription_contracts = SubscriptionContract::where('session_id', $session->id)
                        ->where('triggeredOutOfStockMail',1)->whereHas('subscription_lines', function ($p) use ($variantId) {
                            $p->where('shopify_variant_id', $variantId);
                        })->get();
                    if (!empty($subscription_contracts)) {
                        foreach ($subscription_contracts as $subscription_contract) {
                            $subscription_contract->triggeredOutOfStockMail = 0;
                            $subscription_contract->save();
                        }
                    }

                    $subscription_contracts = SubscriptionContract::where('session_id', $session->id)
                        ->where('triggeredOutOfStockEvent',1)->whereHas('subscription_lines', function ($p) use ($variantId) {
                            $p->where('shopify_variant_id', $variantId);
                        })->get();
                    if (!empty($subscription_contracts)) {
                        foreach ($subscription_contracts as $subscription_contract) {
                            $subscription_contract->triggeredOutOfStockEvent = 0;
                            $subscription_contract->save();
                        }
                    }
                }
            }
        }
    } catch (\Exception $e) {

        $error_log = new ErrorMessage();
        $error_log->message = 'inventory_levels/update catch' . json_encode($e->getMessage());
        $error_log->save();

    }
});

Route::post('/webhooks/subscription_billing_attempts/success', function (Request $request) {
    try {
        $shop_name = $request->header('x-shopify-shop-domain');
        $session = Session::where('shop', $shop_name)->first();

        $logs = new ErrorMessage();
        $logs->message = 'subscription_billing_attempts/success res: ' . $request->getContent();
        $logs->save();

        $data = json_decode($request->getContent());

        $subscriptionOrderController = new SubscriptionOrderController();

        $contractResponse = $subscriptionOrderController->getSubscriptionContract($session, $data->admin_graphql_api_subscription_contract_id);

        $subscriptionOrderController->subscriptionBillingAttemptLogs($session, $data);

        $subscriptionOrderController->subscriptionContractUpdateInDB($session, $contractResponse);

        $subscription_contract = SubscriptionContract::where('session_id', $session->id)
            ->where('shopify_contract_id', $data->admin_graphql_api_subscription_contract_id)->first();
        $nextBillingDate = null;

        if (isset($subscription_contract)) {

            //                check subscription order cycle limit validations
            $subscriptionOrderController->checkOrderCycles($subscription_contract, $session);

            //          update the subscription upcoming order pricings if discount rule is applicable after number of payments
            $subscriptionOrderController->subscriptionBillingDiscountAfterCycle($subscription_contract, $session);

            $subData = json_decode($subscription_contract->data);
            $billingPolicy = isset($subData->billingPolicy) && !empty($subData->billingPolicy) ? $subData->billingPolicy : null;
            if (isset($billingPolicy)) {
//                dump($billingPolicy);
            }

//            $currentBillingDate = Carbon::parse($subscription_contract->nextBillingDate); // Example start date

            if (isset($contractResponse)) {
                $contractResponse = json_decode(json_encode($contractResponse), false);
//                $logs = new ErrorMessage();
//                $logs->message = '$contractResponse enter'.json_encode($contractResponse);
//                $logs->save();
                if (isset($contractResponse->subscriptionContract)) {
                    $latestOrderCreatedDate = isset($contractResponse->subscriptionContract->orders)
                    && isset($contractResponse->subscriptionContract->orders->nodes)
                    && isset($contractResponse->subscriptionContract->orders->nodes[0])
                        ? $contractResponse->subscriptionContract->orders->nodes[0]->createdAt :
                        null;
//                    $logs = new ErrorMessage();
//                    $logs->message = '$latestOrderCreatedDate enter'.json_encode($latestOrderCreatedDate);
//                    $logs->save();
                    if (isset($latestOrderCreatedDate)) {
                        $latestOrderCreatedDate = Carbon::parse($latestOrderCreatedDate);
                        $nextBillingDate = $subscriptionOrderController->calculateNextBillingDate($billingPolicy, $latestOrderCreatedDate);
                    }
                }
            }
//            $logs = new ErrorMessage();
//            $logs->message = '$nextBillingDate ddd: ' . $nextBillingDate . json_encode($contractResponse);
//            $logs->save();


            $automateData = [
                'nextBillingDate' => $nextBillingDate->setTimezone('UTC')->toIso8601String(),
                'session' => $session,
                'contractId' => $subscription_contract->shopify_contract_id,
            ];
            $response = $subscriptionOrderController->subscription_reschedule_order($request, $automateData);
            $response = json_decode($response->getContent(), true);

            $subscription_contract->triggered3dayAgoMail = 0;
            $subscription_contract->triggered30dayAgoMail = 0;
            $subscription_contract->save();

        }

        $subscriptionFailed = \App\Models\SubscriptionFailedPayment::where('session_id', $session->id)
            ->where('shopify_contract_id', $data->admin_graphql_api_subscription_contract_id)->first();

        if (isset($subscriptionFailed)) {
            $subscriptionFailed->delete();
        }

        //            trigger mail
        $mail_title = 'Subscription recurring charge confirmation';
        $subscriptionWebNotification = SubscriptionWebNotification::where('session_id', $session->id)
            ->where('title', $mail_title)->first();
        if (isset($subscription_contract) && isset($subscription_contract->customer_data)) {
            $email = optional($subscription_contract->customer_data)->email;
            if (isset($subscriptionWebNotification) && $subscriptionWebNotification->active_status == 1) {
                $orderId = $data->order_id;
                $contractId = $data->admin_graphql_api_subscription_contract_id;
                try {
                    if (isset($contractId) && isset($email)) {
                        dispatch(new subscriptionMailJob($session, $email, $orderId, $contractId,
                            $subscriptionWebNotification, $mail_title))
                            ->onConnection('database')->onQueue('high');
                    }
                } catch (\Exception $exception) {
//                    dd($exception->getMessage());
                    $error_log = new ErrorMessage();
                    $error_log->message = '$$contractResponseerrrrr' . json_encode($exception->getMessage());
                    $error_log->save();
                }

                //            trigger sendpulse mail (app integration)
                try {
                    if (isset($contractId) && isset($email)) {
                        dispatch(new sendpulseEmailJob($session, $email, $orderId, $contractId, $subscriptionWebNotification, $mail_title))
                            ->onConnection('database')->onQueue('high');
                        //            trigger brevo mail (app integration)
                        dispatch(new \App\Jobs\brevoEmailJob($session,$email, $orderId, $contractId, $subscriptionWebNotification, $mail_title))
                            ->onConnection('database')->onQueue('high');
                    }
                } catch (\Exception $exception) {
                }

                try {

                    if (isset($contractId) && isset($email)) {
                        //                                                trigger sendgrid mail
                        dispatch(new sendgridMailJob($session, $email, $orderId, $contractId,
                            $subscriptionWebNotification, $mail_title))
                            ->onConnection('database')->onQueue('high');
                    }
                } catch (\Exception $exception) {
//                    dd($exception->getMessage());
                    $error_log = new ErrorMessage();
                    $error_log->message = '$$contractResponseerrrrr' . json_encode($exception->getMessage());
                    $error_log->save();
                }
            }
        }

        //           gorgias create ticket and send email
        $mail_title = 'Subscription recurring charge confirmation';
        $gorgiasSetting = Setting::where('session_id', $session->id)
            ->whereNotNull('gorgias_api_keys')
            ->whereNotNull('gorgias_domain')
            ->whereNotNull('gorgias_email')
            ->whereNotNull('gorgias_ticket_sender_id')
            ->whereNotNull('gorgias_from_sender_name')
            ->whereNotNull('gorgias_from_email')
            ->where('gorgias_status', 1)->first();

        $subscriptionNotification = SubscriptionWebNotification::where('session_id', $session->id)
            ->where('title', $mail_title)->where('active_status',1)->first();

        if(isset($gorgiasSetting) && isset($subscriptionNotification)){
            $orderId = $data->order_id;
            $contractId = $data->admin_graphql_api_subscription_contract_id;
            dispatch(new gorgiasNotificationJob($session, $orderId, $contractId, $subscriptionNotification, $mail_title))
                ->onConnection('database')->onQueue('high');
        }


        //            trigger mail admin
        $mail_title = 'Charge confirmation';
        $subscriptionWebNotification = SubscriptionWebNotification::where('session_id', $session->id)
            ->where('title', $mail_title)->first();
        if (isset($subscription_contract) && isset($subscription_contract->customer_data)) {
            $email = optional($session)->user_email;
            if (isset($subscriptionWebNotification) && $subscriptionWebNotification->active_status == 1) {
                $orderId = $data->order_id;
                $contractId = $data->admin_graphql_api_subscription_contract_id;

                try {

                    if (isset($contractId) && isset($email)) {
                        dispatch(new subscriptionMailJob($session, $email, $orderId, $contractId,
                            $subscriptionWebNotification, $mail_title))
                            ->onConnection('database')->onQueue('high');
                    }
                } catch (\Exception $exception) {
//                    dd($exception->getMessage());
                    $logs = new ErrorMessage();
                    $logs->message = 'error5:  ' . $exception->getMessage();
                    $logs->save();
                }


                //            trigger sendpulse mail (app integration)
                try {
                    if (isset($contractId) && isset($email)) {
                        dispatch(new sendpulseEmailJob($session, $email, $orderId, $contractId, $subscriptionWebNotification, $mail_title))
                            ->onConnection('database')->onQueue('high');
                        //            trigger brevo mail (app integration)
                        dispatch(new \App\Jobs\brevoEmailJob($session,$email, $orderId, $contractId, $subscriptionWebNotification, $mail_title))
                            ->onConnection('database')->onQueue('high');
                    }
                } catch (\Exception $exception) {
                }

                try {

                    if (isset($contractId) && isset($email)) {
                        //                                                trigger sendgrid mail
                        dispatch(new sendgridMailJob($session, $email, $orderId, $contractId,
                            $subscriptionWebNotification, $mail_title))
                            ->onConnection('database')->onQueue('high');
                    }
                } catch (\Exception $exception) {
//                    dd($exception->getMessage());
                    $logs = new ErrorMessage();
                    $logs->message = 'error5:  ' . $exception->getMessage();
                    $logs->save();
                }
            }
        }

        //           slack send message
        $mail_title = 'Charge confirmation';
        $slackNotification = SlackNotification::where('session_id', $session->id)
            ->where('title', $mail_title)->where('active_status', 1)->first();
        if (isset($slackNotification)) {
            $orderId = $data->order_id;
            $contractId = $data->admin_graphql_api_subscription_contract_id;

            dispatch(new slackNotificationJob($session, $orderId,
                $contractId, $slackNotification, $mail_title))
                ->onConnection('database')->onQueue('high');
        }


        //            trigger klaviyo event
        $setting = Setting::where('session_id', $session->id)->where('klaviyo_status',1)->whereNotNull('klaviyo_api_keys')->first();
        if (isset($setting) && isset($setting->klaviyo_api_keys) && $setting->klaviyo_api_keys != "") {
            $mail_title = "Subscription recurring charge confirmation";
            try {
                $klaviyo_controller = new KlaviyoController();
                $data2 = $klaviyo_controller->klaviyoData($session, $data->admin_graphql_api_subscription_contract_id, $data->order_id, $mail_title);
                if(!empty($data2)){
                    $klaviyo_controller->triggerKlaviyoEvent($data2, $setting);
                }
            } catch (\Exception $exception) {
                $logs = new ErrorMessage();
                $logs->message = 'error6:  ' . $exception->getMessage();
                $logs->save();
            }
        }

        //            omnisend event
        $setting = Setting::where('session_id', $session->id)->where('omnisend_status',1)->whereNotNull('omnisend_api_keys')->first();
        if (isset($setting) && isset($setting->omnisend_api_keys) && $setting->omnisend_api_keys != "") {
            $mail_title = "Subscription recurring charge confirmation";
            try {
                $klaviyo_controller = new KlaviyoController();
                $data2 = $klaviyo_controller->OmniSendData($session, $data->admin_graphql_api_subscription_contract_id, $data->order_id, $mail_title);
                if(!empty($data2)){
                    $klaviyo_controller->triggerOmniSendEvent($data2, $setting);
                }
            } catch (\Exception $exception) {

            }
        }

        //          trigger shopify flow
        $mail_title = 'Charge confirmation';
        $shopifyFlowSetting = Setting::where('session_id', $session->id)->where('shopify_flow_status',1)->first();
        if(isset($shopifyFlowSetting)){
            $contractId = $data->admin_graphql_api_subscription_contract_id;
            dispatch(new \App\Jobs\shopifyFlowJob($session, $contractId, $mail_title))
                ->onConnection('database')->onQueue('high');
        }

    } catch (\Exception $e) {

        $error_log = new ErrorMessage();
        $error_log->message = 'subscription_billing_attempts/success catch' . json_encode($e->getMessage());
        $error_log->save();
    }
});

Route::post('/webhooks/subscription_billing_attempts/failure', function (Request $request) {
    try {

        $logs = new ErrorMessage();
        $logs->message = 'subscription_billing_attempts/failure res: ' . $request->getContent();
        $logs->save();

        $data = json_decode($request->getContent());

        $shop_name = $request->header('x-shopify-shop-domain');
        $session = Session::where('shop', $shop_name)->first();

        $subscriptionOrderController = new SubscriptionOrderController();

        $contractResponse = $subscriptionOrderController->getSubscriptionContract($session, $data->admin_graphql_api_subscription_contract_id);

        $subscriptionOrderController->subscriptionBillingAttemptLogs($session, $data);
        try {
            $subscriptionOrderController->subscriptionContractUpdateInDB($session, $contractResponse);
        } catch (\Exception $exception) {
            $error_log = new ErrorMessage();
            $error_log->message = 'subscription_billing_attempts/failure subscriptionContractUpdateInDB error' . json_encode($exception->getMessage());
            $error_log->save();
        }

//        failed payment log for retry payment start
        try {
            $subscriptionPaymentController = new SubscriptionPaymentController();
            $setting = PaymentRetry::where('session_id', $session->id)->first();
            if (isset($setting) && isset($setting->data)) {
                $settingData = json_decode($setting->data);
                if (isset($settingData->retry_failed_payment) && $settingData->retry_failed_payment > 0) {
                    $contractId = isset($data->admin_graphql_api_subscription_contract_id) ? $data->admin_graphql_api_subscription_contract_id : null;
                    try {
                        $subscriptionFailed = \App\Models\SubscriptionFailedPayment::where('session_id', $session->id)
                            ->where('shopify_contract_id', $contractId)->first();
                        if ($subscriptionFailed == null) {
                            $subscriptionFailed = new \App\Models\SubscriptionFailedPayment();
                            $subscriptionFailed->retry_attempts = 0;
                        } else {
                            $subscriptionFailed->retry_attempts = $subscriptionFailed->retry_attempts + 1;
                        }
                        $subscriptionFailed->session_id = $session->id;
                        $subscriptionFailed->shopify_billing_attempt_id = isset($data->id) ? $data->id : null;
                        $subscriptionFailed->shopify_contract_id = $contractId;
                        $subscriptionFailed->shopify_order_id = isset($data->order_id) ? $data->order_id : null;
                        $subscriptionFailed->idempotency_key = $data->idempotency_key;
                        $subscriptionFailed->error_message = isset($data->error_message) ? $data->error_message : null;
                        $subscriptionFailed->error_code = isset($data->error_code) ? $data->error_code : null;
                        $subscriptionFailed->ready = isset($data->ready) && $data->ready == true ? 1 : 0;
                        $subscriptionFailed->data = json_encode($data);
                        $subscriptionFailed->save();

                        $maxRetries = $settingData->retry_failed_payment ?? 0;
                        $delayDays = $settingData->delay_day_before_retrying_a_failed_payment ?? 0;
                        $tries = $subscriptionFailed->retry_attempts;

                        $configureDelaySettings = $settingData->configure_delay_settings ?? 0;
                        $triesList = $settingData->tries_list ?? [];

                        if ($tries >= $maxRetries) {
                            $subscriptionPaymentController->handleExhaustedRetries($session, $contractId, $settingData->when_all_tries_are_done);
                            return;
                        }

                        // Determine delay based on configuration
                        $nextDelayDays = $subscriptionPaymentController->determineDelayDays($tries, $configureDelaySettings, $delayDays, $triesList);
                        // Schedule next retry if payment failed
                        subscriptionPyamentRetryJob::dispatch($session, $contractId)
                            ->delay(now()->addDays($nextDelayDays))->onConnection('database');

                    } catch (\Exception $exception) {
                        $error_log = new ErrorMessage();
                        $error_log->message = 'subscriptionBillingAttempt error:' . json_encode($exception->getMessage());
                        $error_log->save();
                    }
                }
            }
        } catch (\Exception $exception) {
            $error_log = new ErrorMessage();
            $error_log->message = 'error in failed payment log for retry payment' . json_encode($exception->getMessage());
            $error_log->save();
        }
//        failed payment log for retry payment end

        $subscription_contract = SubscriptionContract::where('session_id', $session->id)
            ->where('shopify_contract_id', $data->admin_graphql_api_subscription_contract_id)->first();
        if (isset($subscription_contract)) {
            //            trigger mail
            $mail_title = 'Card declined';
            $subscriptionWebNotification = SubscriptionWebNotification::where('session_id', $session->id)
                ->where('title', $mail_title)->first();
            if (isset($subscription_contract->customer_data)) {
                $email = optional($subscription_contract->customer_data)->email;
                if (isset($subscriptionWebNotification) && $subscriptionWebNotification->active_status == 1) {
                    $orderId = isset($data->order_id) ? $data->order_id : null;
                    $contractId = $data->admin_graphql_api_id;

                    try {
                        if (isset($contractId) && isset($email)) {
                            dispatch(new subscriptionMailJob($session, $email, $orderId, $contractId,
                                $subscriptionWebNotification, $mail_title))
                                ->onConnection('database')->onQueue('high');
                        }
                    } catch (\Exception $exception) {
//                    dd($exception->getMessage());
                    }

                    //            trigger sendpulse mail (app integration)
                    try {
                        if (isset($contractId) && isset($email)) {
                            dispatch(new sendpulseEmailJob($session, $email, $orderId, $contractId, $subscriptionWebNotification, $mail_title))
                                ->onConnection('database')->onQueue('high');
                            //            trigger brevo mail (app integration)
                            dispatch(new \App\Jobs\brevoEmailJob($session,$email, $orderId, $contractId, $subscriptionWebNotification, $mail_title))
                                ->onConnection('database')->onQueue('high');
                        }
                    } catch (\Exception $exception) {
                    }

                    try {
                        if (isset($contractId) && isset($email)) {
                            //                                                trigger sendgrid mail
                            dispatch(new sendgridMailJob($session, $email, $orderId, $contractId,
                                $subscriptionWebNotification, $mail_title))
                                ->onConnection('database')->onQueue('high');
                        }
                    } catch (\Exception $exception) {
//                    dd($exception->getMessage());
                    }
                }

                //           gorgias create ticket and send email
                $mail_title = 'Card declined';
                $gorgiasSetting = Setting::where('session_id', $session->id)
                    ->whereNotNull('gorgias_api_keys')
                    ->whereNotNull('gorgias_domain')
                    ->whereNotNull('gorgias_email')
                    ->whereNotNull('gorgias_ticket_sender_id')
                    ->whereNotNull('gorgias_from_sender_name')
                    ->whereNotNull('gorgias_from_email')
                    ->where('gorgias_status', 1)->first();

                $subscriptionNotification = SubscriptionWebNotification::where('session_id', $session->id)
                    ->where('title', $mail_title)->where('active_status',1)->first();

                if(isset($gorgiasSetting) && isset($subscriptionNotification)){
                    $orderId = isset($data->order_id) ? $data->order_id : null;
                    $contractId = $data->admin_graphql_api_subscription_contract_id;
                    dispatch(new gorgiasNotificationJob($session, $orderId, $contractId, $subscriptionNotification, $mail_title))
                        ->onConnection('database')->onQueue('high');
                }


                //            trigger mail admin
                $mail_title = 'Payment failed';
                $subscriptionWebNotification = SubscriptionWebNotification::where('session_id', $session->id)
                    ->where('title', $mail_title)->first();
                if (isset($subscription_contract) && isset($subscription_contract->customer_data)) {
                    $email = optional($session)->user_email;
                    if (isset($subscriptionWebNotification) && $subscriptionWebNotification->active_status == 1) {
                        $orderId = isset($data->order_id) ? $data->order_id : null;
                        $contractId = $data->admin_graphql_api_subscription_contract_id;

                        try {
                            if (isset($contractId) && isset($email)) {
                                dispatch(new subscriptionMailJob($session, $email, $orderId, $contractId,
                                    $subscriptionWebNotification, $mail_title))
                                    ->onConnection('database')->onQueue('high');
                            }
                        } catch (\Exception $exception) {
//                    dd($exception->getMessage());
                        }

                        //            trigger sendpulse mail (app integration)
                        try {
                            if (isset($contractId) && isset($email)) {
                                dispatch(new sendpulseEmailJob($session, $email, $orderId, $contractId, $subscriptionWebNotification, $mail_title))
                                    ->onConnection('database')->onQueue('high');
                                //            trigger brevo mail (app integration)
                                dispatch(new \App\Jobs\brevoEmailJob($session,$email, $orderId, $contractId, $subscriptionWebNotification, $mail_title))
                                    ->onConnection('database')->onQueue('high');
                            }
                        } catch (\Exception $exception) {
                        }

                        try {
                            if (isset($contractId) && isset($email)) {
                                //                                                trigger sendgrid mail
                               dispatch(new sendgridMailJob($session, $email, $orderId, $contractId,
                                    $subscriptionWebNotification, $mail_title))
                                    ->onConnection('database')->onQueue('high');
                            }
                        } catch (\Exception $exception) {
//                    dd($exception->getMessage());
                        }
                    }
                }

                //           slack send message
                $mail_title = 'Payment failed';
                $slackNotification = SlackNotification::where('session_id', $session->id)
                    ->where('title', $mail_title)->where('active_status', 1)->first();
                if (isset($slackNotification)) {
                    $orderId = isset($data->order_id) ? $data->order_id : null;
                    $contractId = $data->admin_graphql_api_subscription_contract_id;

                    dispatch(new slackNotificationJob($session, $orderId,
                        $contractId, $slackNotification, $mail_title))
                        ->onConnection('database')->onQueue('high');
                }

                //          trigger shopify flow
                $mail_title = 'Payment failed';
                $shopifyFlowSetting = Setting::where('session_id', $session->id)->where('shopify_flow_status',1)->first();
                if(isset($shopifyFlowSetting)){
                    $contractId = $data->admin_graphql_api_subscription_contract_id;
                    dispatch(new \App\Jobs\shopifyFlowJob($session, $contractId, $mail_title))
                        ->onConnection('database')->onQueue('high');
                }
            }

//            trigger klaviyo event
            $setting = Setting::where('session_id', $session->id)->where('klaviyo_status',1)
                ->whereNotNull('klaviyo_api_keys')->first();
            if (isset($setting) && isset($setting->klaviyo_api_keys) && $setting->klaviyo_api_keys != "") {
                $mail_title = "Card declined";
                try {
                    $klaviyo_controller = new KlaviyoController();
                    $data2 = $klaviyo_controller->klaviyoData($session, $data->admin_graphql_api_subscription_contract_id
                        , isset($data->order_id) ? $data->order_id : null, $mail_title);
                    if(!empty($data2)){
                        $klaviyo_controller->triggerKlaviyoEvent($data2, $setting);
                    }
                } catch (\Exception $exception) {

                }
            }

//            omnisend event
            $setting = Setting::where('session_id', $session->id)->where('omnisend_status',1)->whereNotNull('omnisend_api_keys')->first();
            if (isset($setting) && isset($setting->omnisend_api_keys) && $setting->omnisend_api_keys != "") {
                $mail_title = "Card declined";
                try {
                    $klaviyo_controller = new KlaviyoController();
                    $data2 = $klaviyo_controller->OmniSendData($session, $data->admin_graphql_api_subscription_contract_id
                        , isset($data->order_id) ? $data->order_id : null, $mail_title);
                    if(!empty($data2)){
                        $klaviyo_controller->triggerOmniSendEvent($data2, $setting);
                    }
                } catch (\Exception $exception) {

                }
            }

        }

    } catch (\Exception $e) {
        $error_log = new ErrorMessage();
        $error_log->message = 'subscription_billing_attempts/failure catch' . json_encode($e->getMessage());
        $error_log->save();
    }
});

Route::any('/get/webhooks', function (Request $request) {

    $session = Session::where('shop', $request->shop)->first();
    if (isset($session)) {
        $client = new Rest($session->shop, $session->access_token);
        $webhooks = $client->get('/admin/api/2024-01/webhooks');
        $webhooks = $webhooks->getDecodedBody();
        return response()->json($webhooks);
    } else {
        return response()->json([
            'status' => 'Error',
            'message' => ''
        ]);
    }

});

Route::get('delete-webhooks', [WebhookController::class, 'deleteWebhooks']);
Route::get('create-webhooks', [WebhookController::class, 'createWebhooks']);

// GDPR request routes
Route::any('/webhooks/customers-data-request', [WebhookController::class, 'verifyWebhook']);
Route::any('/webhooks/customers-redact', [WebhookController::class, 'verifyWebhook']);
Route::any('/webhooks/shop-redact', [WebhookController::class, 'verifyWebhook']);


