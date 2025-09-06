<?php

namespace App\Http\Controllers;

use App\Models\CustomerPortalUpsell;
use App\Models\CustomerPortalUpsellProfile;
use Illuminate\Http\Request;

class CustomerPortalUpsellController extends Controller
{
    public $helper;

    function __construct()
    {
        $this->helper = new HelperController();
    }

    public function all_subscription_upsell(Request $request)
    {

        $session = $this->helper->getShop($request);

        $profiles = CustomerPortalUpsellProfile::where('session_id', $session->id)->orderBy('priority','asc')->get();
        $general_upsell = CustomerPortalUpsell::where('session_id', $session->id)->first();
        $data = [
            'profiles' => $profiles,
            'general_upsell' => $general_upsell,
        ];
        return response()->json($data);
    }

    public function upsell_general_detail(Request $request)
    {

        $session = $this->helper->getShop($request);

        $general_upsell = CustomerPortalUpsell::where('session_id', $session->id)->first();
        $data = [
            'general_upsell' => $general_upsell,
        ];
        return response()->json($data);
    }

    public function upsell_profile_detail(Request $request,$id)
    {

        $session = $this->helper->getShop($request);

        $profile = CustomerPortalUpsellProfile::where('session_id', $session->id)->where('id',$id)->first();

        $data = [
            'profile' => $profile
        ];
        return response()->json($data);
    }

    public function upsell_profile_save(Request $request)
    {
        $session = $this->helper->getShop($request);

        $customer_portal_upsell_profile = new CustomerPortalUpsellProfile();

        $customer_portal_upsell_profile->session_id = $session->id;
        $customer_portal_upsell_profile->data = isset($request->data) ? json_encode($request->data) : null;
        $customer_portal_upsell_profile->save();

        return response()->json([
            'status' => 'success',
            'message' => 'Successfully Saved!',
        ]);
    }

    public function upsell_profile_update_save(Request $request,$id)
    {
        $session = $this->helper->getShop($request);
        $customer_portal_upsell_profile = CustomerPortalUpsellProfile::find($id);
        $customer_portal_upsell_profile->session_id = $session->id;
        $customer_portal_upsell_profile->data = isset($request->data) ? json_encode($request->data) : null;
        $customer_portal_upsell_profile->save();

        return response()->json([
            'status' => 'success',
            'message' => 'Successfully Updated!',
        ]);
    }

    public function upsell_profile_delete(Request $request,$id)
    {
        $session = $this->helper->getShop($request);
        $customer_portal_upsell_profile = CustomerPortalUpsellProfile::find($id);
        $customer_portal_upsell_profile->delete();

        return response()->json([
            'status' => 'success',
            'message' => 'Successfully Deleted!',
        ]);
    }

    public function profile_priority_save(Request $request)
    {
        $session = $this->helper->getShop($request);

        if(isset($request->profile) && !empty($request->profile)){
            foreach ($request->profile as $key => $profile){
                $customer_portal_upsell_profile = CustomerPortalUpsellProfile::find($profile['id']);
                $customer_portal_upsell_profile->priority = $key;
                $customer_portal_upsell_profile->save();
            }
        }

        return response()->json([
            'status' => 'success',
            'message' => 'Successfully Saved!',
        ]);
    }

    public function upsell_permission_save(Request $request)
    {
        $session = $this->helper->getShop($request);
        $customer_portal_upsell = CustomerPortalUpsell::where('session_id', $session->id)->first();
        if ($customer_portal_upsell == null) {
            $customer_portal_upsell = new CustomerPortalUpsell();
        }

        $customer_portal_upsell->session_id = $session->id;
        $customer_portal_upsell->customer_permissions = isset($request->customer_permissions) &&
            !empty($request->customer_permissions) ? json_encode($request->customer_permissions) : null;
        $customer_portal_upsell->save();

        return response()->json([
            'status' => 'success',
            'message' => 'Successfully Saved!',
        ]);
    }

    public function upsell_general_save(Request $request)
    {
        $session = $this->helper->getShop($request);
        $customer_portal_upsell = CustomerPortalUpsell::where('session_id', $session->id)->first();
        if ($customer_portal_upsell == null) {
            $customer_portal_upsell = new CustomerPortalUpsell();
        }

        $customer_portal_upsell->session_id = $session->id;
        $customer_portal_upsell->general_upsell_profile_data = isset($request->general_upsell_profile_data) ?
            json_encode($request->general_upsell_profile_data) : null;
        $customer_portal_upsell->save();

        return response()->json([
            'status' => 'success',
            'message' => 'Successfully Saved!',
        ]);
    }
}
