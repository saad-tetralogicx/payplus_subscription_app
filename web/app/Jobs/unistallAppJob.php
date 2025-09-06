<?php

namespace App\Jobs;


use App\Models\AddressValidatorComponent;
use App\Models\AddressValidatorComponentCustomRule;
use App\Models\AddressValidatorComponentCustomSubRule;
use App\Models\AddressValidatorComponentCustomSubRuleProduct;
use App\Models\AddressValidatorComponentValidationRule;
use App\Models\AgeVerif;
use App\Models\AgeVerifCustomRule;
use App\Models\AgeVerifCustomSubRule;
use App\Models\AgeVerifCustomSubRuleProduct;
use App\Models\Block;
use App\Models\Collection;
use App\Models\CustomCheckout;
use App\Models\CustomCheckoutCustomRule;
use App\Models\CustomCheckoutCustomSubRule;
use App\Models\CustomCheckoutCustomSubRuleProduct;
use App\Models\CustomCheckoutFormField;
use App\Models\Customer;
use App\Models\DeliveryDate;
use App\Models\DeliveryDateCustomRule;
use App\Models\DeliveryDateCustomSubRule;
use App\Models\DeliveryDateCustomSubRuleProduct;
use App\Models\ErrorMessage;
use App\Models\GiftWrap;
use App\Models\GiftWrapComponent;
use App\Models\GiftWrapCustomRule;
use App\Models\GiftWrapCustomSubRule;
use App\Models\GiftWrapCustomSubRuleProduct;
use App\Models\Product;
use App\Models\Segment;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;

class unistallAppJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public $timeout = 100000000000;

    /**
     * Create a new job instance.
     *
     * @return void
     */

    public $session_id;

    public function __construct($session_id)
    {
        $this->session_id = $session_id;
    }

    /**
     * Execute the job.
     *
     * @return void
     */
    public function handle()
    {
        $session_id = $this->session_id;

        try {
            $address_validator_components = AddressValidatorComponent::where('session_id', $session_id)->get();
            if ($address_validator_components->count() > 0) {
                foreach ($address_validator_components as $address_validator_component) {

                    $delete_vali_com_vali_rules = AddressValidatorComponentValidationRule::
                    where('address_validator_component_id', $address_validator_component->id)->get();

                    if (isset($delete_vali_com_vali_rules) && !empty($delete_vali_com_vali_rules)) {
                        foreach ($delete_vali_com_vali_rules as $delete_vali_com_vali_rule) {
                            $delete_vali_com_vali_rule->forceDelete();
                        }
                    }

                    //            delete prev data related to address validator
                    $del_vali_custom_rules = AddressValidatorComponentCustomRule::
                    where('address_validator_component_id', $address_validator_component->id)->get();

                    if ($del_vali_custom_rules->count()) {
                        foreach ($del_vali_custom_rules as $del_vali_custom_rule) {
                            $del_vali_custom_sub_rules = AddressValidatorComponentCustomSubRule::
                            where('address_validator_component_custom_rule_id', $del_vali_custom_rule->id)->get();

                            if ($del_vali_custom_sub_rules->count()) {
                                foreach ($del_vali_custom_sub_rules as $del_vali_custom_sub_rule) {

                                    $del_vali_custom_sub_rule_products = AddressValidatorComponentCustomSubRuleProduct::
                                    where('address_validator_component_custom_sub_rule_id', $del_vali_custom_sub_rule->id)
                                        ->get();

                                    if ($del_vali_custom_sub_rule_products->count()) {
                                        foreach ($del_vali_custom_sub_rule_products as $del_vali_custom_sub_rule_product) {
                                            $del_vali_custom_sub_rule_product->forceDelete();
                                        }
                                    }
                                    $del_vali_custom_sub_rule->forceDelete();
                                }
                            }
                            $del_vali_custom_rule->forceDelete();
                        }
                    }
                    $address_validator_component->forceDelete();
                }
            }

            //        delete customers
            $customers = Customer::where('session_id', $session_id)->get();
            if ($customers->count()) {
                foreach ($customers as $customer) {
                    $customer->forceDelete();
                }
            }
            //        delete segments
            $segments = Segment::where('session_id', $session_id)->get();
            if ($segments->count()) {
                foreach ($segments as $segment) {
                    $segment->forceDelete();
                }
            }
            //        delete products
            $products = Product::where('session_id', $session_id)->get();
            if ($products->count()) {
                foreach ($products as $product) {
                    if ($product->variants->count()) {
                        foreach ($product->variants as $variant) {
                            $variant->forceDelete();
                        }
                    }
                    $product->forceDelete();
                }
            }

//        delete age verification routes
            $age_verifs = AgeVerif::where('session_id', $session_id)->get();
            if ($age_verifs->count() > 0) {
                foreach ($age_verifs as $age_verif) {
                    $del_age_verif_custom_rules = AgeVerifCustomRule::
                    where('age_verif_id', $age_verif->id)->get();

                    if ($del_age_verif_custom_rules->count()) {
                        foreach ($del_age_verif_custom_rules as $del_age_verif_custom_rule) {
                            $del_age_verif_custom_sub_rules = AgeVerifCustomSubRule::
                            where('age_verif_custom_rule_id', $del_age_verif_custom_rule->id)->get();

                            if ($del_age_verif_custom_sub_rules->count()) {
                                foreach ($del_age_verif_custom_sub_rules as $del_age_verif_custom_sub_rule) {

                                    $del_age_verif_custom_sub_rule_products = AgeVerifCustomSubRuleProduct::
                                    where('age_verif_custom_sub_rule_id', $del_age_verif_custom_sub_rule->id)
                                        ->get();

                                    if ($del_age_verif_custom_sub_rule_products->count()) {
                                        foreach ($del_age_verif_custom_sub_rule_products as $del_age_verif_custom_sub_rule_product) {
                                            $del_age_verif_custom_sub_rule_product->forceDelete();
                                        }
                                    }
                                    $del_age_verif_custom_sub_rule->forceDelete();
                                }
                            }
                            $del_age_verif_custom_rule->forceDelete();
                        }
                    }

                    $age_verif->forceDelete();
                }
            }

//        delete custom checkouts
            $custom_checkouts = CustomCheckout::where('session_id', $session_id)->get();
            if ($custom_checkouts->count() > 0) {
                foreach ($custom_checkouts as $custom_checkout) {
                    $delete_custom_checkout_form_rules = CustomCheckoutFormField::where('custom_checkout_id', $custom_checkout->id)
                        ->where('session_id', $session_id)->get();
                    if (isset($delete_custom_checkout_form_rules) && !empty($delete_custom_checkout_form_rules)) {
                        foreach ($delete_custom_checkout_form_rules as $delete_custom_checkout_form_rule) {
                            $delete_custom_checkout_form_rule->forceDelete();
                        }
                    }
//            delete prev data related to custom checkout fields rules
                    $del_checkout_custom_rules = CustomCheckoutCustomRule::
                    where('custom_checkout_id', $custom_checkout->id)->get();

                    if ($del_checkout_custom_rules->count()) {
                        foreach ($del_checkout_custom_rules as $del_vali_custom_rule) {
                            $del_custom_checkout_custom_sub_rules = CustomCheckoutCustomSubRule::
                            where('custom_checkout_custom_rule_id', $del_vali_custom_rule->id)->get();

                            if ($del_custom_checkout_custom_sub_rules->count()) {
                                foreach ($del_custom_checkout_custom_sub_rules as $del_custom_checkout_custom_sub_rule) {

                                    $del_cus_check_custom_sub_rule_products = CustomCheckoutCustomSubRuleProduct::
                                    where('custom_checkout_custom_sub_rule_id', $del_custom_checkout_custom_sub_rule->id)
                                        ->get();

                                    if ($del_cus_check_custom_sub_rule_products->count()) {
                                        foreach ($del_cus_check_custom_sub_rule_products as $del_cus_check_custom_sub_rule_product) {
                                            $del_cus_check_custom_sub_rule_product->forceDelete();
                                        }
                                    }
                                    $del_custom_checkout_custom_sub_rule->forceDelete();
                                }
                            }
                            $del_vali_custom_rule->forceDelete();
                        }
                    }
                    $custom_checkout->forceDelete();
                }
            }

//        delete delivery date
            $delivery_dates = DeliveryDate::where('session_id', $session_id)->get();
            if ($delivery_dates->count() > 0) {
                foreach ($delivery_dates as $delivery_date) {
                    $del_delivery_date_custom_rules = DeliveryDateCustomRule::
                    where('delivery_date_id', $delivery_date->id)->get();

                    if ($del_delivery_date_custom_rules->count()) {
                        foreach ($del_delivery_date_custom_rules as $del_delivery_date_custom_rule) {
                            $del_delivery_date_custom_sub_rules = DeliveryDateCustomSubRule::
                            where('delivery_date_custom_rule_id', $del_delivery_date_custom_rule->id)->get();

                            if ($del_delivery_date_custom_sub_rules->count()) {
                                foreach ($del_delivery_date_custom_sub_rules as $del_delivery_date_custom_sub_rule) {

                                    $del_delivery_date_custom_sub_rule_products = DeliveryDateCustomSubRuleProduct::
                                    where('delivery_date_custom_sub_rule_id', $del_delivery_date_custom_sub_rule->id)
                                        ->get();

                                    if ($del_delivery_date_custom_sub_rule_products->count()) {
                                        foreach ($del_delivery_date_custom_sub_rule_products as $del_delivery_date_custom_sub_rule_product) {
                                            $del_delivery_date_custom_sub_rule_product->forceDelete();
                                        }
                                    }
                                    $del_delivery_date_custom_sub_rule->forceDelete();
                                }
                            }
                            $del_delivery_date_custom_rule->forceDelete();
                        }
                    }
                    $delivery_date->forceDelete();
                }
            }

//        delete gift wrap data
            $gift_wraps = GiftWrap::where('session_id', $session_id)->get();
            if ($gift_wraps->count() > 0) {
                foreach ($gift_wraps as $gift_wrap) {
                    $delete_gift_wrap_comps = GiftWrapComponent::where('gift_wrap_id', $gift_wrap->id)
                        ->where('session_id', $session_id)->get();
                    if (isset($delete_gift_wrap_comps) && !empty($delete_gift_wrap_comps)) {
                        foreach ($delete_gift_wrap_comps as $delete_gift_wrap_comp) {
                            $delete_gift_wrap_comp->forceDelete();
                        }
                    }

                    //            delete prev data related to gift wrap rules
                    $del_gift_wrap_custom_rules = GiftWrapCustomRule::
                    where('gift_wrap_id', $gift_wrap->id)->get();

                    if ($del_gift_wrap_custom_rules->count()) {
                        foreach ($del_gift_wrap_custom_rules as $del_gift_wrap_custom_rule) {
                            $del_gift_wrap_custom_sub_rules = GiftWrapCustomSubRule::
                            where('gift_wrap_custom_rule_id', $del_gift_wrap_custom_rule->id)->get();

                            if ($del_gift_wrap_custom_sub_rules->count()) {
                                foreach ($del_gift_wrap_custom_sub_rules as $del_gift_wrap_custom_sub_rule) {

                                    $del_gift_wrap_custom_sub_rule_products = GiftWrapCustomSubRuleProduct::
                                    where('gift_wrap_custom_sub_rule_id', $del_gift_wrap_custom_sub_rule->id)
                                        ->get();

                                    if ($del_gift_wrap_custom_sub_rule_products->count()) {
                                        foreach ($del_gift_wrap_custom_sub_rule_products as $del_gift_wrap_custom_sub_rule_product) {
                                            $del_gift_wrap_custom_sub_rule_product->forceDelete();
                                        }
                                    }
                                    $del_gift_wrap_custom_sub_rule->forceDelete();
                                }
                            }
                            $del_gift_wrap_custom_rule->forceDelete();
                        }
                    }
                    if (isset($gift_wrap) && isset($gift_wrap->shopify_product_id)) {
//                    $this->helper->getShopApi($session->shop)->
//                    rest('delete', "/admin/api/2023-10/products/$gift_wrap->shopify_product_id.json");
                    }
                    $gift_wrap->forceDelete();
                }
            }

//        delete session services
            $session_services = \App\Models\SessionService::where('session_id', $session_id)->get();
            if ($session_services->count()) {
                foreach ($session_services as $session_service) {
                    $service_product = \App\Models\ServiceProduct::where('session_service_id', $session_service->id)->first();
                    if (isset($service_product)) {
                        $service_product->forceDelete();
                    }
                    $service_collection = \App\Models\CollectionService::where('session_service_id', $session_service->id)->first();
                    if (isset($service_collection)) {
                        $service_collection->forceDelete();
                    }
                    $product_types = \App\Models\ProductType::where('session_service_id', $session_service->id)->get();
                    if ($product_types->count()) {
                        foreach ($product_types as $product_type) {
                            $product_type->forceDelete();
                        }
                    }
                    $product_vendors = \App\Models\ProductVendor::where('session_service_id', $session_service->id)->get();
                    if ($product_vendors->count()) {
                        foreach ($product_vendors as $product_vendor) {
                            $product_vendor->forceDelete();
                        }
                    }
                    $session_service->forceDelete();
                }
            }

//        delete charges
            $charges = \App\Models\Charge::where('user_id', $session_id)->get();
            if ($charges->count()) {
                foreach ($charges as $charge) {
                    $charge->forceDelete();
                }
            }

//        delete recommendationt
            $recommendations = \App\Models\Recommendation::where('session_id', $session_id)->get();
            if ($recommendations->count()) {
                foreach ($recommendations as $recommendation) {
                    //        delete related products
                    $related_products = \App\Models\RelatedProduct::where('recommendation_id', $recommendation->id)->get();
                    if ($related_products->count()) {
                        foreach ($related_products as $related_product) {
                            $related_product->forceDelete();
                        }
                    }

                    //        delete complementary products
                    $complementry_products = \App\Models\ComplementaryProduct::where('recommendation_id', $session_id)->get();
                    if ($complementry_products->count()) {
                        foreach ($complementry_products as $complementry_product) {
                            $complementry_product->forceDelete();
                        }
                    }


                    $recommendation->forceDelete();
                }
            }


//        delete collections
            $collections = Collection::where('session_id', $session_id)->get();
            if ($collections->count()) {
                foreach ($collections as $collection) {
                    $collection_product = \App\Models\CollectionProduct::where('collection_id', $collection->id)->first();
                    if (isset($collection_product)) {
                        $collection_product->forceDelete();
                    }
                    $collection->forceDelete();
                }
            }


//        delete session widgets
            $session_widgets = \App\Models\SessionWidget::where('session_id', $session_id)->get();
            if ($session_widgets->count()) {
                foreach ($session_widgets as $session_widget) {
                    $session_widget->forceDelete();
                }
            }

            $blocks = Block::where('session_id', $session_id)->get();
            if($blocks->count()){
                foreach ($blocks as $block) {
                    $block->forceDelete();
                }
            }
        } catch (\Exception $e) {
            $error = new ErrorMessage();
            $error->message = "Error Message In APP Unistall, Line#" . $e->getLine() . " Error: " . json_encode($e->getMessage());
            $error->save();
        }

    }
}
