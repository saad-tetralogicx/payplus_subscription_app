<?php

namespace App\Http\Controllers;

use App\Models\DefaultPortalTemplate;
use App\Models\GeneralSubscriptionTranslation;
use App\Models\LanguageSubscriptionTranslation;
use App\Models\PortalTemplate;
use App\Models\ReturnGeneralSetting;
use App\Models\ReturnPageCustomization;
use App\Models\ReturnReason;
use App\Models\ReturnReasonGroup;
use App\Models\SubscriptionTranslation;
use Illuminate\Support\Facades\DB;

class DefaultDataController extends Controller
{
    public function saveDefaultReturnSettings($session)
    {

        $data = [
            "formDataGeneral" => [
                "startFrom" => "order_date",
                "endIn" => "7",
                "preventReturnRequestsForUnfulfilledOrders" => false,
                "giftReturns" => false,
            ]
        ];

        $existing = ReturnGeneralSetting::where('session_id',$session->id)->first();

        if ($existing == null) {
            $dataSave = new ReturnGeneralSetting();
            $dataSave->session_id = $session->id;
            $dataSave->general_settings = json_encode($data);
            $dataSave->save();
        }
    }

    public function saveSubscriptionDefaultTranslationData($session)
    {
        $general_translation_language = GeneralSubscriptionTranslation::first();
        $data = $general_translation_language->quick_action;
        $data = json_decode($data,false);
        $existing = SubscriptionTranslation::where('session_id',$session->id)->first();

        if ($existing == null) {
            $existing = new SubscriptionTranslation();
            $existing->session_id = $session->id;
            $existing->quick_action = json_encode($data);
            $existing->customer_portal_themes = null;
            $existing->save();
        }

        $tempArrays = [
            'en'=>'[{"id":1,"heading":"General","type":"general","types":[{"key":"general_labels_buttons","display":false,"title":"Labels & Buttons","fields":[{"id":1,"label":"Select a new next order date","value":"Select a new next order date"},{"id":2,"label":"Ok button ( Modal )","value":"Ok"},{"id":3,"label":"Cancel button ( Modal )","value":"Cancel"}]},{"key":"general_navigation","display":false,"title":"Navigation","fields":[{"id":1,"label":"My Orders","value":"Orders"},{"id":2,"label":"Address Book","value":"Addresses"},{"id":3,"label":"Subscription","value":"Subscription"},{"id":4,"label":"Back","value":"Back"},{"id":5,"label":"Back to shop","value":"Back to shop"},{"id":6,"label":"Logout","value":"Log out"}]},{"key":"general_form","display":false,"title":"Form","fields":[{"id":1,"label":"First name","value":"First name"},{"id":2,"label":"Last name","value":"Last name"},{"id":3,"label":"Company","value":"Company"},{"id":4,"label":"Address 1","value":"Address 1"},{"id":5,"label":"Address 2","value":"Address 2"},{"id":6,"label":"Country","value":"Country"},{"id":7,"label":"City","value":"City"},{"id":8,"label":"Postal\/ZIP code","value":"Postal\/ZIP code"},{"id":9,"label":"Phone","value":"Phone"},{"id":10,"label":"Set as Default Address","value":"Set as Default Address"}]}]},{"id":2,"heading":"Orders","type":"orders","types":[{"key":"orders_tabs","display":false,"title":"Tabs","fields":[{"id":1,"label":"Previous Orders","value":"Previous"},{"id":2,"label":"Upcoming Orders","value":"Upcoming"}]},{"key":"orders_general","display":false,"title":"General","fields":[{"id":1,"label":"Order","value":"Order"},{"id":2,"label":"Date","value":"Date"},{"id":3,"label":"Total","value":"Total"},{"id":4,"label":"Payment","value":"Payment"},{"id":5,"label":"Fulfillment","value":"Fulfillment"},{"id":6,"label":"Items","value":"Items"},{"id":7,"label":"Status","value":"Status"},{"id":8,"label":"Action","value":"Action"},{"id":9,"label":"Product","value":"Product"},{"id":10,"label":"Sku","value":"Sku"},{"id":11,"label":"Quantity","value":"Quantity"},{"id":12,"label":"Price","value":"Price"},{"id":13,"label":"Subtotal","value":"Subtotal"},{"id":14,"label":"Total","value":"Total"},{"id":15,"label":"Discount","value":"Discount"},{"id":16,"label":"Shipping","value":"Shipping"},{"id":17,"label":"Billing address","value":"Billing address"},{"id":18,"label":"Payment status:","value":"Payment status:"},{"id":19,"label":"Shipping address","value":"Shipping address"},{"id":20,"label":"Fulfillment status:","value":"Fulfillment status:"}]},{"key":"orders_actions","display":false,"title":"Actions","fields":[{"id":1,"label":"Skip order","value":"Skip order"},{"id":2,"label":"Order attributes","value":"Order attributes"},{"id":3,"label":"Order note","value":"Order note"},{"id":4,"label":"Process order","value":"Process order"},{"id":5,"label":"Add discount ( Upcoming orders Details )","value":"Add discount"},{"id":6,"label":"Add order attribute ( Modal )","value":"Add order attribute"}]},{"key":"orders_modals","display":false,"title":"Modals","fields":[{"id":1,"label":"Skip order","value":"Skip order"},{"id":2,"label":"Skip order message","value":"Are you sure you want to skip this order?"},{"id":3,"label":"Order attributes","value":"Order attributes"},{"id":4,"label":"Order note","value":"Order note"},{"id":5,"label":"Process order","value":"Process order"},{"id":6,"label":"Process order message","value":"Are you sure you want to process this Shopify order?"},{"id":7,"label":"Apply discount ( Upcoming orders Details )","value":"Apply discount"},{"id":8,"label":"Remove discount ( Upcoming orders Details )","value":"Remove discount"},{"id":9,"label":"Remove discount message","value":"Are you sure you want to remove this discount?"}]}]},{"id":3,"heading":"Addresses","type":"addresses","types":[{"key":"address_general","display":false,"title":"General","fields":[{"id":1,"label":"Default","value":"Default"}]},{"key":"address_actions","display":false,"title":"Actions","fields":[{"id":1,"label":"Add new address","value":"Add new address"},{"id":2,"label":"Edit","value":"Edit"},{"id":3,"label":"Delete","value":"Delete"}]},{"key":"address_modals","display":false,"title":"Modals","fields":[{"id":1,"label":"Add new address","value":"Add new address"},{"id":2,"label":"Edit Address","value":"Edit address"},{"id":3,"label":"Delete Address","value":"Delete Address"},{"id":4,"label":"Delete Address Message","value":"Are you sure you want to delete this address?"}]}]},{"id":4,"heading":"Subscription","type":"subscriptions","types":[{"key":"subscription_tabs","display":false,"title":"Tabs","fields":[{"id":1,"label":"Active","value":"Active"},{"id":2,"label":"Inactive","value":"Inactive"}]},{"key":"subscription_general","display":false,"title":"General","fields":[{"id":1,"label":"Subscription id","value":"Subscription id"},{"id":2,"label":"Product\/Variant","value":"Product\/Variant"},{"id":3,"label":"Price","value":"Price"},{"id":4,"label":"Quantity","value":"Quantity"},{"id":5,"label":"Next billing date","value":"Next billing date"},{"id":6,"label":"Frequency","value":"Frequency"},{"id":7,"label":"Status","value":"Status"},{"id":8,"label":"Action","value":"Action"},{"id":9,"label":"Next billing:","value":"Next billing:"},{"id":10,"label":"Shipping Details","value":"Shipping Details"},{"id":11,"label":"Payment Method","value":"Payment Method"}]},{"key":"subscription_actions","display":false,"title":"Actions","fields":[{"id":1,"label":"Skip order","value":"Skip order"},{"id":2,"label":"Reschedule next order","value":"Reschedule next order"},{"id":3,"label":"Order attributes","value":"Order attributes"},{"id":4,"label":"Order note","value":"Order note"},{"id":5,"label":"Edit line item properties","value":"Edit line item properties"},{"id":6,"label":"Edit subscription product","value":"Edit subscription product"},{"id":7,"label":"Remove subscription product","value":"Remove subscription product"},{"id":8,"label":"Swap product","value":"Swap product"},{"id":9,"label":"Pause subscription","value":"Pause subscription"},{"id":10,"label":"Active subscription","value":"Active subscription"},{"id":11,"label":"Cancel subscription","value":"Cancel subscription"},{"id":12,"label":"Move address","value":"Move address"},{"id":13,"label":"Edit address","value":"Edit address"}]},{"key":"subscription_modals","display":false,"title":"Modals","fields":[{"id":1,"label":"Skip order","value":"Skip order"},{"id":2,"label":"Skip order message","value":"Are you sure you want to skip this order?"},{"id":3,"label":"Reschedule next order","value":"Reschedule next order"},{"id":4,"label":"Order attributes","value":"Order attributes"},{"id":5,"label":"Order note","value":"Order note"},{"id":6,"label":"Edit line item properties","value":"Edit line item properties"},{"id":7,"label":"Edit subscription product","value":"Edit subscription product"},{"id":8,"label":"Remove subscription product","value":"Remove subscription product"},{"id":9,"label":"Remove subscription product message","value":"Are you sure you want to remove this product?"},{"id":10,"label":"Select a product to swap","value":"Select a product to swap"},{"id":11,"label":"Paused Subscription","value":"Paused Subscription"},{"id":12,"label":"Paused subscription message","value":"Are you sure you want to paused this Subscription?"},{"id":13,"label":"Active Subscription","value":"Active Subscription"},{"id":14,"label":"Active subscription message","value":"Are you sure you want to activate this Subscription?"},{"id":15,"label":"Cancel Subscription","value":"Cancel Subscription"},{"id":16,"label":"Cancel subscription message","value":"Are you sure you want to cancel this Subscription?"},{"id":17,"label":"Move address","value":"Move address"},{"id":18,"label":"Edit address","value":"Edit address"},{"id":19,"label":"Other ( Reason )","value":"Other"}]}]}]',
            'fr'=>'[{"id":1,"heading":"General","type":"general","types":[{"key":"general_labels_buttons","display":false,"title":"Labels & Buttons","fields":[{"id":1,"label":"Select a new next order date","value":"Select a new next order date"},{"id":2,"label":"Ok button ( Modal )","value":"Ok"},{"id":3,"label":"Cancel button ( Modal )","value":"Cancel"}]},{"key":"general_navigation","display":false,"title":"Navigation","fields":[{"id":1,"label":"My Orders","value":"My Orders"},{"id":2,"label":"Address Book","value":"Address Book"},{"id":3,"label":"Subscription","value":"Subscription"},{"id":4,"label":"Back","value":"Back"},{"id":5,"label":"Back to shop","value":"Back to shop"},{"id":6,"label":"Logout","value":"Log out"}]},{"key":"general_form","display":false,"title":"Form","fields":[{"id":1,"label":"First name","value":"First name"},{"id":2,"label":"Last name","value":"Last name"},{"id":3,"label":"Company","value":"Company"},{"id":4,"label":"Address 1","value":"Address 1"},{"id":5,"label":"Address 2","value":"Address 2"},{"id":6,"label":"Country","value":"Country"},{"id":7,"label":"City","value":"City"},{"id":8,"label":"Postal\/ZIP code","value":"Postal\/ZIP code"},{"id":9,"label":"Phone","value":"Phone"},{"id":10,"label":"Set as Default Address","value":"Set as Default Address"}]}]},{"id":2,"heading":"My Orders","type":"orders","types":[{"key":"orders_tabs","display":false,"title":"Tabs","fields":[{"id":1,"label":"Previous Orders","value":"Previous Orders"},{"id":2,"label":"Upcoming Orders","value":"Upcoming Orders"}]},{"key":"orders_general","display":false,"title":"General","fields":[{"id":1,"label":"Order","value":"Order"},{"id":2,"label":"Date","value":"Date"},{"id":3,"label":"Total","value":"Total"},{"id":4,"label":"Payment","value":"Payment"},{"id":5,"label":"Fulfillment","value":"Fulfillment"},{"id":6,"label":"Items","value":"Items"},{"id":7,"label":"Status","value":"Status"},{"id":8,"label":"Action","value":"Action"},{"id":9,"label":"Product","value":"Product"},{"id":10,"label":"Sku","value":"Sku"},{"id":11,"label":"Quantity","value":"Quantity"},{"id":12,"label":"Price","value":"Price"},{"id":13,"label":"Subtotal","value":"Subtotal"},{"id":14,"label":"Total","value":"Total"},{"id":15,"label":"Discount","value":"Discount"},{"id":16,"label":"Shipping","value":"Shipping"},{"id":17,"label":"Billing address","value":"Billing address"},{"id":18,"label":"Payment status:","value":"Payment status:"},{"id":19,"label":"Shipping address","value":"Shipping address"},{"id":20,"label":"Fulfillment status:","value":"Fulfillment status:"}]},{"key":"orders_actions","display":false,"title":"Actions","fields":[{"id":1,"label":"Skip order","value":"Skip order"},{"id":2,"label":"Order attributes","value":"Order attributes"},{"id":3,"label":"Order note","value":"Order note"},{"id":4,"label":"Process order","value":"Process order"},{"id":5,"label":"Add discount ( Upcoming orders Details )","value":"Add discount"},{"id":6,"label":"Add order attribute ( Modal )","value":"Add order attribute"}]},{"key":"orders_modals","display":false,"title":"Modals","fields":[{"id":1,"label":"Skip order","value":"Skip order"},{"id":2,"label":"Skip order message","value":"Are you sure you want to skip this order?"},{"id":3,"label":"Order attributes","value":"Order attributes"},{"id":4,"label":"Order note","value":"Order note"},{"id":5,"label":"Process order","value":"Process order"},{"id":6,"label":"Process order message","value":"Are you sure you want to process this Shopify order?"},{"id":7,"label":"Apply discount ( Upcoming orders Details )","value":"Apply discount"},{"id":8,"label":"Remove discount ( Upcoming orders Details )","value":"Remove discount"},{"id":9,"label":"Remove discount message","value":"Are you sure you want to remove this discount?"}]}]},{"id":3,"heading":"Address Book","type":"addresses","types":[{"key":"address_general","display":false,"title":"General","fields":[{"id":1,"label":"Default","value":"Default"}]},{"key":"address_actions","display":false,"title":"Actions","fields":[{"id":1,"label":"Add new address","value":"Add new address"},{"id":2,"label":"Edit","value":"Edit"},{"id":3,"label":"Delete","value":"Delete"}]},{"key":"address_modals","display":false,"title":"Modals","fields":[{"id":1,"label":"Add new address","value":"Add new address"},{"id":2,"label":"Edit Address","value":"Edit address"},{"id":3,"label":"Delete Address","value":"Delete Address"},{"id":4,"label":"Delete Address Message","value":"Are you sure you want to delete this address?"}]}]},{"id":4,"heading":"Subscription","type":"subscriptions","types":[{"key":"subscription_tabs","display":false,"title":"Tabs","fields":[{"id":1,"label":"Active","value":"Active"},{"id":2,"label":"Inactive","value":"Inactive"}]},{"key":"subscription_general","display":false,"title":"General","fields":[{"id":1,"label":"Subscription id","value":"Subscription id"},{"id":2,"label":"Product\/Variant","value":"Product\/Variant"},{"id":3,"label":"Price","value":"Price"},{"id":4,"label":"Quantity","value":"Quantity"},{"id":5,"label":"Next billing date","value":"Next billing date"},{"id":6,"label":"Frequency","value":"Frequency"},{"id":7,"label":"Status","value":"Status"},{"id":8,"label":"Action","value":"Action"},{"id":9,"label":"Next billing:","value":"Next billing:"},{"id":10,"label":"Shipping Details","value":"Shipping Details"},{"id":11,"label":"Payment Method","value":"Payment Method"}]},{"key":"subscription_actions","display":false,"title":"Actions","fields":[{"id":1,"label":"Skip order","value":"Skip order"},{"id":2,"label":"Reschedule next order","value":"Reschedule next order"},{"id":3,"label":"Order attributes","value":"Order attributes"},{"id":4,"label":"Order note","value":"Order note"},{"id":5,"label":"Edit line item properties","value":"Edit line item properties"},{"id":6,"label":"Edit subscription product","value":"Edit subscription product"},{"id":7,"label":"Remove subscription product","value":"Remove subscription product"},{"id":8,"label":"Swap product","value":"Swap product"},{"id":9,"label":"Pause subscription","value":"Pause subscription"},{"id":10,"label":"Active subscription","value":"Active subscription"},{"id":11,"label":"Cancel subscription","value":"Cancel subscription"},{"id":12,"label":"Move address","value":"Move address"},{"id":13,"label":"Edit address","value":"Edit address"}]},{"key":"subscription_modals","display":false,"title":"Modals","fields":[{"id":1,"label":"Skip order","value":"Skip order"},{"id":2,"label":"Skip order message","value":"Are you sure you want to skip this order?"},{"id":3,"label":"Reschedule next order","value":"Reschedule next order"},{"id":4,"label":"Order attributes","value":"Order attributes"},{"id":5,"label":"Order note","value":"Order note"},{"id":6,"label":"Edit line item properties","value":"Edit line item properties"},{"id":7,"label":"Edit subscription product","value":"Edit subscription product"},{"id":8,"label":"Remove subscription product","value":"Remove subscription product"},{"id":9,"label":"Remove subscription product message","value":"Are you sure you want to remove this product?"},{"id":10,"label":"Select a product to swap","value":"Select a product to swap"},{"id":11,"label":"Paused Subscription","value":"Paused Subscription"},{"id":12,"label":"Paused subscription message","value":"Are you sure you want to paused this Subscription?"},{"id":13,"label":"Active Subscription","value":"Active Subscription"},{"id":14,"label":"Active subscription message","value":"Are you sure you want to activate this Subscription?"},{"id":15,"label":"Cancel Subscription","value":"Cancel Subscription"},{"id":16,"label":"Cancel subscription message","value":"Are you sure you want to cancel this Subscription?"},{"id":17,"label":"Move address","value":"Move address"},{"id":18,"label":"Edit address","value":"Edit address"},{"id":19,"label":"Other ( Reason )","value":"Other"}]}]}]',
            'es'=>'[{"id":1,"heading":"General","type":"general","types":[{"key":"general_labels_buttons","display":false,"title":"Labels & Buttons","fields":[{"id":1,"label":"Select a new next order date","value":"Select a new next order date"},{"id":2,"label":"Ok button ( Modal )","value":"Ok"},{"id":3,"label":"Cancel button ( Modal )","value":"Cancel"}]},{"key":"general_navigation","display":false,"title":"Navigation","fields":[{"id":1,"label":"My Orders","value":"My Orders"},{"id":2,"label":"Address Book","value":"Address Book"},{"id":3,"label":"Subscription","value":"Subscription"},{"id":4,"label":"Back","value":"Back"},{"id":5,"label":"Back to shop","value":"Back to shop"},{"id":6,"label":"Logout","value":"Log out"}]},{"key":"general_form","display":false,"title":"Form","fields":[{"id":1,"label":"First name","value":"First name"},{"id":2,"label":"Last name","value":"Last name"},{"id":3,"label":"Company","value":"Company"},{"id":4,"label":"Address 1","value":"Address 1"},{"id":5,"label":"Address 2","value":"Address 2"},{"id":6,"label":"Country","value":"Country"},{"id":7,"label":"City","value":"City"},{"id":8,"label":"Postal\/ZIP code","value":"Postal\/ZIP code"},{"id":9,"label":"Phone","value":"Phone"},{"id":10,"label":"Set as Default Address","value":"Set as Default Address"}]}]},{"id":2,"heading":"My Orders","type":"orders","types":[{"key":"orders_tabs","display":false,"title":"Tabs","fields":[{"id":1,"label":"Previous Orders","value":"Previous Orders"},{"id":2,"label":"Upcoming Orders","value":"Upcoming Orders"}]},{"key":"orders_general","display":false,"title":"General","fields":[{"id":1,"label":"Order","value":"Order"},{"id":2,"label":"Date","value":"Date"},{"id":3,"label":"Total","value":"Total"},{"id":4,"label":"Payment","value":"Payment"},{"id":5,"label":"Fulfillment","value":"Fulfillment"},{"id":6,"label":"Items","value":"Items"},{"id":7,"label":"Status","value":"Status"},{"id":8,"label":"Action","value":"Action"},{"id":9,"label":"Product","value":"Product"},{"id":10,"label":"Sku","value":"Sku"},{"id":11,"label":"Quantity","value":"Quantity"},{"id":12,"label":"Price","value":"Price"},{"id":13,"label":"Subtotal","value":"Subtotal"},{"id":14,"label":"Total","value":"Total"},{"id":15,"label":"Discount","value":"Discount"},{"id":16,"label":"Shipping","value":"Shipping"},{"id":17,"label":"Billing address","value":"Billing address"},{"id":18,"label":"Payment status:","value":"Payment status:"},{"id":19,"label":"Shipping address","value":"Shipping address"},{"id":20,"label":"Fulfillment status:","value":"Fulfillment status:"}]},{"key":"orders_actions","display":false,"title":"Actions","fields":[{"id":1,"label":"Skip order","value":"Skip order"},{"id":2,"label":"Order attributes","value":"Order attributes"},{"id":3,"label":"Order note","value":"Order note"},{"id":4,"label":"Process order","value":"Process order"},{"id":5,"label":"Add discount ( Upcoming orders Details )","value":"Add discount"},{"id":6,"label":"Add order attribute ( Modal )","value":"Add order attribute"}]},{"key":"orders_modals","display":false,"title":"Modals","fields":[{"id":1,"label":"Skip order","value":"Skip order"},{"id":2,"label":"Skip order message","value":"Are you sure you want to skip this order?"},{"id":3,"label":"Order attributes","value":"Order attributes"},{"id":4,"label":"Order note","value":"Order note"},{"id":5,"label":"Process order","value":"Process order"},{"id":6,"label":"Process order message","value":"Are you sure you want to process this Shopify order?"},{"id":7,"label":"Apply discount ( Upcoming orders Details )","value":"Apply discount"},{"id":8,"label":"Remove discount ( Upcoming orders Details )","value":"Remove discount"},{"id":9,"label":"Remove discount message","value":"Are you sure you want to remove this discount?"}]}]},{"id":3,"heading":"Address Book","type":"addresses","types":[{"key":"address_general","display":false,"title":"General","fields":[{"id":1,"label":"Default","value":"Default"}]},{"key":"address_actions","display":false,"title":"Actions","fields":[{"id":1,"label":"Add new address","value":"Add new address"},{"id":2,"label":"Edit","value":"Edit"},{"id":3,"label":"Delete","value":"Delete"}]},{"key":"address_modals","display":false,"title":"Modals","fields":[{"id":1,"label":"Add new address","value":"Add new address"},{"id":2,"label":"Edit Address","value":"Edit address"},{"id":3,"label":"Delete Address","value":"Delete Address"},{"id":4,"label":"Delete Address Message","value":"Are you sure you want to delete this address?"}]}]},{"id":4,"heading":"Subscription","type":"subscriptions","types":[{"key":"subscription_tabs","display":false,"title":"Tabs","fields":[{"id":1,"label":"Active","value":"Active"},{"id":2,"label":"Inactive","value":"Inactive"}]},{"key":"subscription_general","display":false,"title":"General","fields":[{"id":1,"label":"Subscription id","value":"Subscription id"},{"id":2,"label":"Product\/Variant","value":"Product\/Variant"},{"id":3,"label":"Price","value":"Price"},{"id":4,"label":"Quantity","value":"Quantity"},{"id":5,"label":"Next billing date","value":"Next billing date"},{"id":6,"label":"Frequency","value":"Frequency"},{"id":7,"label":"Status","value":"Status"},{"id":8,"label":"Action","value":"Action"},{"id":9,"label":"Next billing:","value":"Next billing:"},{"id":10,"label":"Shipping Details","value":"Shipping Details"},{"id":11,"label":"Payment Method","value":"Payment Method"}]},{"key":"subscription_actions","display":false,"title":"Actions","fields":[{"id":1,"label":"Skip order","value":"Skip order"},{"id":2,"label":"Reschedule next order","value":"Reschedule next order"},{"id":3,"label":"Order attributes","value":"Order attributes"},{"id":4,"label":"Order note","value":"Order note"},{"id":5,"label":"Edit line item properties","value":"Edit line item properties"},{"id":6,"label":"Edit subscription product","value":"Edit subscription product"},{"id":7,"label":"Remove subscription product","value":"Remove subscription product"},{"id":8,"label":"Swap product","value":"Swap product"},{"id":9,"label":"Pause subscription","value":"Pause subscription"},{"id":10,"label":"Active subscription","value":"Active subscription"},{"id":11,"label":"Cancel subscription","value":"Cancel subscription"},{"id":12,"label":"Move address","value":"Move address"},{"id":13,"label":"Edit address","value":"Edit address"}]},{"key":"subscription_modals","display":false,"title":"Modals","fields":[{"id":1,"label":"Skip order","value":"Skip order"},{"id":2,"label":"Skip order message","value":"Are you sure you want to skip this order?"},{"id":3,"label":"Reschedule next order","value":"Reschedule next order"},{"id":4,"label":"Order attributes","value":"Order attributes"},{"id":5,"label":"Order note","value":"Order note"},{"id":6,"label":"Edit line item properties","value":"Edit line item properties"},{"id":7,"label":"Edit subscription product","value":"Edit subscription product"},{"id":8,"label":"Remove subscription product","value":"Remove subscription product"},{"id":9,"label":"Remove subscription product message","value":"Are you sure you want to remove this product?"},{"id":10,"label":"Select a product to swap","value":"Select a product to swap"},{"id":11,"label":"Paused Subscription","value":"Paused Subscription"},{"id":12,"label":"Paused subscription message","value":"Are you sure you want to paused this Subscription?"},{"id":13,"label":"Active Subscription","value":"Active Subscription"},{"id":14,"label":"Active subscription message","value":"Are you sure you want to activate this Subscription?"},{"id":15,"label":"Cancel Subscription","value":"Cancel Subscription"},{"id":16,"label":"Cancel subscription message","value":"Are you sure you want to cancel this Subscription?"},{"id":17,"label":"Move address","value":"Move address"},{"id":18,"label":"Edit address","value":"Edit address"},{"id":19,"label":"Other ( Reason )","value":"Other"}]}]}]'
        ];

        if(isset($tempArrays) && !empty($tempArrays)){
            foreach ($tempArrays as $language_code => $tempArray){
                $language_translation = LanguageSubscriptionTranslation::where('session_id', $session->id)
                    ->where('language_code', $language_code)
                    ->where('subscription_translation_id', $existing->id)
                    ->first();
                if ($language_translation == null) {
                    $language_translation = new LanguageSubscriptionTranslation();
                    $language_translation->session_id = $session->id;
                    $language_translation->subscription_translation_id = $existing->id;
                    $language_translation->language_code = $language_code;
                    $data = json_decode($tempArray,false);
                    $language_translation->data = isset($data) && !empty($data) ? json_encode($data) : null;
                    $language_translation->save();
                }
            }
        }

    }

    public function saveSubscriptionDefaultPortalTemplatesData($session)
    {

        $default_portal_templates = DefaultPortalTemplate::get();
        if(isset($default_portal_templates) && !empty($default_portal_templates)){
            foreach ($default_portal_templates as $language_code => $default_portal_template){
                $portal_template = PortalTemplate::where('session_id', $session->id)
                    ->where('template_name', $default_portal_template->template_name)
                    ->where('template_type', $default_portal_template->template_type)
                    ->where('is_custom_template', $default_portal_template->is_custom_template)
                    ->where('is_hide_template', $default_portal_template->is_hide_template)
                    ->first();
                if ($portal_template == null) {

                    $portal_template = new PortalTemplate();
                    $portal_template->session_id = $session->id;
                    $portal_template->template_name = $default_portal_template->template_name;
                    $portal_template->template_type = $default_portal_template->template_type;
                    $portal_template->is_hide_template = $default_portal_template->is_hide_template;
                    $portal_template->priority = $default_portal_template->priority;
                    $portal_template->is_custom_template = isset($default_portal_template->is_custom_template) ? $default_portal_template->is_custom_template : 1;
                    $data = json_decode($default_portal_template->data,false);
                    $portal_template->data = isset($data) && !empty($data) ? json_encode($data) : null;
                    $dataDefaultSection = json_decode($default_portal_template->default_sections,false);
                    $portal_template->default_sections = isset($dataDefaultSection) && !empty($dataDefaultSection) ? json_encode($dataDefaultSection) : null;
                    $portal_template->save();
                }
            }
        }

    }

    public function saveReturnCustomizationDefaultSettings($session)
    {
        $jsonString = <<<JSON
    {"customizedata":{"find_order":{"cardTitle":"Returns Center","orderLookupVerificationMethod":["email_address","shipping_postal_code","phone_number"],"orderLookupNumberPlaceholder":"Order number","orderLookupEmailPlaceholder":"Email","orderLookupPostalPlaceholder":"Shipping postal code","orderLookupPhoneNumberPlaceholder":"Phone number","startRegularReturnButtonTitle":"Find your order","startGiftReturnButtonText":"Returning a gift?","returnPolicySummaryText":"We accept returns of unused and undamaged items according to our return policy.","returnPolicySummaryText2":"View return policy","termsAndConditionsCheckboxStatus":["disabled"],"termsAndConditionsCheckboxChecked":"false","termsAndConditionsCheckboxViewDetailsPopup":["disabled"],"termsAndConditionsCheckboxPopupTitle":"Terms and conditions","errorMessageText":"We couldn’t find that order. Please check your \${verification_methods}."},"select_return_item":{"pageTitle":"What would you like to return?","itemSelectedPopupSelectItemQuantityTitle":"How many do you want to return?","itemSelectedPopupChooseReturnReasonTitle":"Why are you returning this item?","itemSelectedPopupGiveDetailedInformationTitle":"Let us know more details","itemSelectedPopupGiveDetailedInformationCommentBoxLabel":"Comments","itemSelectedPopupGiveDetailedInformationImageUploadLabel":"Images","nonReturnableSectionTitle":"Non-returnable items","nonReturnableSectionLinkText":"View return policy","errorMessagesItemUnfulfilledText":"Not yet shipped","errorMessagesOutsideOfReturnWindowText":"Outside of the return window.","errorMessagesBlocklistText":"Does not comply with our returns policy.","errorMessagesDoNotAcceptDiscountedItemsText":"Does not comply with our returns policy.","errorMessagesItemAlreadyRequestedForReturnText":"Already requested return.","errorMessagesLimitOneReturnRequestPerOrderText":"You’ve already submitted a return request for this order."},"select_resolution":{"pageTitle":"How can we resolve it?","resolutionOptionsSkipThisPage":"false","replaceWithSameItemTitle":"What do you want to replace it with?","replaceWithSameItemCommentBoxLabel":"Comments","replaceWithSameItemCommentInstructions":"Leave us your requirements, remarks, or suggestions. (200 characters max.)","replaceWithSameItemInstructions":"Select options you want to replace it with.","exchangeForOtherItemsTitle":"Exchange for other items with \${creditTotal} credit","exchangeForOtherItemsPriceDescription":"After credit","exchangeForOtherItemsPrimaryButton":"Shop now with \${creditTotal}","exchangeForOtherItemsSecondaryButton":"Refund me \${refund} directly","exchangeForOtherItemsProductRecommendations":["enabled"],"exchangeForOtherItemsProductRecommendationsStrategy":["similar_products"],"exchangeForOtherItemsStoreBannerText":"You have \${RemainingCredit} credit to use.","exchangeForOtherItemsStoreBannerBackground":"000000","exchangeForOtherItemsStoreBannerBodyFont":"SF Pro Text"},"select_return_method":{"pageTitle":"How will you return the items?","returnMethodsSkipThisPage":"false"},"review_request":{"pageTitle":"Review your return","exchangeSectionTitle":"Exchange items","returnSectionTitle":"Return items","returnSectionMethodLabel":"Shipping","summarySectionTitle":"Summary","summarySectionReturnFee":"Cost of return","summarySectionRefundDirectlyNote":"The actual refund amount is subject to applied discounts, taxes, shipping costs, and store policy.","summarySectionButton":"Submit"},"view_request_list":{"startAnotherReturnButton":"+ Create","returnStatusPendingApprovalTitle":"Your return request is under review","returnStatusPendingApprovalDescription":"Once your request is approved, we'll notify you via email.","returnStatusRequestRejectedTitle":"Your return request has been rejected","returnStatusRequestApprovedTitle":"Your return request has been approved","returnStatusRequestApprovedGreenReturnsTitle":"Good news, you can keep your items!","returnStatusRequestApprovedGreenReturnsDescription":"We'll handle your return request as normal, but you don't need to send the items back to us.","returnStatusReturnsShippedTitle":"Your package is on the way","returnStatusReturnsReceivedTitle":"Your returned items have been received","returnStatusReturnsReceivedDescription":"Once your return request is marked as resolved, we’ll notify you via email.","returnStatusRequestResolvedTitle":"Your return request has been resolved"},"gift_returns":{"orderLookupCardTitle":"Returning a gift","orderLookupCardDescription":"The following information can be found on the packing slip from the original","orderLookupCardOrderLookupButton":"Start gift return","orderLookupCardNoOrderInfoButton":"Don't have your order information?","returnRequestFormTitle":"Returning a gift","returnRequestFormGiftGiverInfoTitle":"Who gave you this gift?","returnRequestFormProductInfoTitle":"Which product are you returning?","returnRequestFormProductInfoPrompt":"Product name","returnRequestFormExchangeProductTitle":"Which option do you want to replace it with?","returnRequestFormExchangeProductVariantPrompt":"E.g. blue, large, etc.","returnRequestFormAddressInfoTitle":"Your address","returnRequestFormContactInfoTitle":"How do we contact you?","returnRequestFormAdditionalInfoTitle":"Anything else we should know? (optional)","returnRequestFormButtonTitle":"Submit"},"return_policy":{"returnPolicyStatus":"hamzasaleemaftership.aftership.com/return-policy"},"branding":{"color":"3b73af","primaryFont":"SF Pro Text","bodyFont":"SF Pro Text"}}}
    JSON;

        $existing = ReturnPageCustomization::where('session_id', $session->id)->first();

        if ($existing == null) {
            $dataSave = new ReturnPageCustomization();
            $dataSave->session_id = $session->id;
            $dataSave->data = $jsonString;
            $dataSave->save();
        }
    }

    public function saveReturnReasonsDefault($session)
    {
        $returnReason = ReturnReason::where('session_id',$session->id)->first();
        if($returnReason == null){
            $returnResons = [
                [
                    'name' => 'Incorrect item received',
                    'data' => '{"reasonName":"Incorrect item received","subReasons":[],"displayOptions":[],"commentIs":"optional","imageIs":"optional","commentInstruction":null,"imageInstruction":null}'
                ],
                [
                    'name' => 'Arrived too late',
                    'data' => '{"reasonName":"Arrived too late","subReasons":[],"displayOptions":[],"commentIs":"optional","imageIs":"optional","commentInstruction":null,"imageInstruction":null}'
                ],
                [
                    'name' => 'Poor quality/faulty',
                    'data' => '{"reasonName":"Poor quality\/faulty","subReasons":[],"displayOptions":[],"commentIs":"optional","imageIs":"optional","commentInstruction":null,"imageInstruction":null}'
                ],
                [
                    'name' => "Doesn't suit me",
                    'data' => '{"reasonName":"Does not suit me","subReasons":[],"displayOptions":[],"commentIs":"optional","imageIs":"optional","commentInstruction":null,"imageInstruction":null}'
                ],
                [
                    'name' => "Parcel damaged on arrival",
                    'data' => '{"reasonName":"Parcel damaged on arrival","subReasons":[],"displayOptions":[],"commentIs":"optional","imageIs":"optional","commentInstruction":null,"imageInstruction":null}'
                ],
                [
                    'name' => "Others",
                    'data' => '{"reasonName":"Others","subReasons":[],"displayOptions":["comments","images"],"commentIs":"optional","imageIs":"optional","commentInstruction":"Please write down your return reasons in detail (max. 500 characters).","imageInstruction":"Please upload max. 6 images."}'
                ],
            ];
            foreach ($returnResons as $key => $reason) {

                $returnReason = ReturnReason::create([
                    'session_id' => $session->id,
                    'name' => $reason['name'],
                    'data' => json_encode(json_decode($reason['data'], true))
                ]);

                $returnResonGroup = ReturnReasonGroup::where('session_id', $session->id)->where('name', 'Default')->first();
                if ($returnResonGroup == null) {
                    $jsonData = '{"reasonGroupName":"Default","randomize_reasons":false,"display_rule":"all_conditions_are_met","custom_rules":[{"id":1,"rule_name":"rule_1","custom_sub_rules":[{"id":1,"sub_rule_name":"sub_rule_1","rule_id":1,"rule_name":"product_tag","selected_condition_select_value":null,"selected_condition_input_value":null,"selected_condition_min_input_value":null,"selected_condition_max_input_value":null,"selected_condition_tags":[]}]}]}';
                    $returnResonGroup = new ReturnReasonGroup();
                    $returnResonGroup->session_id = $session->id;
                    $returnResonGroup->data = json_encode(json_decode($jsonData, true));
                    $returnResonGroup->name = 'Default';
                    $returnResonGroup->save();
                }

                $retunReasonGroupPivot = DB::table('return_reason_group_reasons')
                    ->where('return_reason_id', $returnReason->id)
                    ->where('return_reason_group_id', $returnResonGroup->id)
                    ->first();

                if ($retunReasonGroupPivot == null) {
                    DB::table('return_reason_group_reasons')->insert([
                        'return_reason_id' => $returnReason->id,
                        'return_reason_group_id' => $returnResonGroup->id,
                        'priority' => $key,
                    ]);
                }

            }
        }
    }
}
