<?php

namespace App\Http\Controllers;

use App\Models\AdvancedCustomerPortal;
use App\Models\CustomerPortal;
use App\Models\PortalTemplate;
use Illuminate\Http\Request;

class AdvancedCustomerPortalController extends Controller
{
    public $helper;

    function __construct()
    {
        $this->helper = new HelperController();
    }

    public function get_portal_templates(Request $request)
    {

        $session = $this->helper->getShop($request);
        $portal_templates = PortalTemplate::where('session_id', $session->id)
            ->orderBy('priority', 'asc')->get();
        $advanced_customer_portal = AdvancedCustomerPortal::where('session_id', $session->id)->first();

        return response()->json([
            'portal_templates' => $portal_templates,
            'advanced_customer_portal' => $advanced_customer_portal
        ]);
    }

    public function get_portal_template(Request $request, $id)
    {

        $session = $this->helper->getShop($request);
        $portal_template = PortalTemplate::find($id);
        $advanced_customer_portal = AdvancedCustomerPortal::where('session_id', $session->id)->first();
        $customer_portal = CustomerPortal::where('session_id', $session->id)->first();

        return response()->json([
            'portal_template' => $portal_template,
            'customer_portal' => $customer_portal,
            'advanced_customer_portal' => $advanced_customer_portal
        ]);
    }

    public function delete_portal_template(Request $request, $id)
    {

        $session = $this->helper->getShop($request);
        $portal_template = PortalTemplate::find($id);
        $portal_template->delete();

        return response()->json([
            'status' => 'success',
            'message' => 'Successfully Deleted!',
        ]);
    }

    public function save_portal_template(Request $request)
    {
        $session = $this->helper->getShop($request);
        try {
            $portal_template = new PortalTemplate();
            $portal_template->session_id = $session->id;
            $portal_template->template_name = $request->template_name;
            $portal_template->template_type = $request->template_type;
            $portal_template->is_hide_template = $request->is_hide_template;
            $portal_template->priority = $request->priority;
            $portal_template->is_custom_template = isset($request->is_custom_template) ? $request->is_custom_template : 1;
            $portal_template->data = isset($request->data) && !empty($request->data) ? json_encode($request->data) : null;
            $portal_template->default_sections = isset($request->default_sections) && !empty($request->default_sections) ? json_encode($request->default_sections) : null;
            $portal_template->save();

            return response()->json([
                'status' => 'success',
                'message' => 'Successfully saved!',
                'portal_template' => $portal_template,
            ]);
        } catch (\Exception $exception) {
            return response()->json([
                'status' => 'error',
                'message' => "Error: " . $exception->getMessage()
            ]);
        }
    }


    public function save_edit_portal_template(Request $request,$id)
    {

        $session = $this->helper->getShop($request);
        try {
            $portal_template = PortalTemplate::find($id);
            $portal_template->session_id = $session->id;
            $portal_template->template_name = $request->template_name;
            $portal_template->template_type = $request->template_type;
            $portal_template->is_hide_template = $request->is_hide_template;
            $portal_template->priority = $request->priority;
            $portal_template->is_custom_template = isset($request->is_custom_template) ? $request->is_custom_template : 1;
            $portal_template->data = isset($request->data) && !empty($request->data) ? json_encode($request->data) : null;
            $portal_template->default_sections = isset($request->default_sections) && !empty($request->default_sections) ? json_encode($request->default_sections) : null;
            $portal_template->save();

            $customer_portal = CustomerPortal::where('session_id', $session->id)->first();
            if ($customer_portal == null) {
                $customer_portal = new CustomerPortal();
            }
            $customer_portal->session_id = $session->id;
            $customer_portal->general_data = isset($request->general_data) && !empty($request->general_data) ? json_encode($request->general_data) : null;
            $customer_portal->save();

            $payment_setting_controller = new PaymentSettingController();
            $payment_setting_controller->createUpdateSubscriptionGeneralMetaFields($session);

            return response()->json([
                'status' => 'success',
                'message' => 'Successfully saved!',
                'portal_template' => $portal_template,
            ]);
        } catch (\Exception $exception) {
            return response()->json([
                'status' => 'error',
                'message' => "Error: " . $exception->getMessage()
            ]);
        }
    }

    public function get_advanced_customer_portal(Request $request)
    {

        $session = $this->helper->getShop($request);
        $advanced_customer_portal = AdvancedCustomerPortal::where('session_id', $session->id)->first();

        return response()->json([
            'advanced_customer_portal' => $advanced_customer_portal
        ]);
    }

    public function save_advanced_customer_portal(Request $request)
    {

        $session = $this->helper->getShop($request);
        try {
            $advanced_customer_portal = AdvancedCustomerPortal::where('session_id', $session->id)->first();
            if ($advanced_customer_portal == null) {
                $advanced_customer_portal = new AdvancedCustomerPortal();
            }
            $advanced_customer_portal->session_id = $session->id;
            $advanced_customer_portal->data = isset($request->data) && !empty($request->data) ? json_encode($request->data) : null;
            $advanced_customer_portal->save();

            return response()->json([
                'status' => 'success',
                'message' => 'Successfully saved!',
                'advanced_customer_portal' => $advanced_customer_portal
            ]);
        } catch (\Exception $exception) {
            return response()->json([
                'status' => 'error',
                'message' => "Error: " . $exception->getMessage()
            ]);
        }
    }


}
