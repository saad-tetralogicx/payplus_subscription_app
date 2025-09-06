<?php

namespace App\Http\Controllers;

use App\Models\Location;
use Illuminate\Http\Request;

class LocationController extends Controller
{
    public $helper;
    public $shopify_function_controller;
    public $setting_controller;

    function __construct()
    {
        $this->helper = new HelperController();
        $this->shopify_function_controller = new ShopifyFunctionController();
        $this->setting_controller = new SettingController();
    }

    public function locations(Request $request)
    {

        $session = $this->helper->getShop($request);
        $locations = Location::where('session_id', $session->id)->orderBy('sort','asc')->get();

        $setup_data = $this->setting_controller->setupSettingData($session, 'Locations');
        $this->setting_controller->setupSettingSave($session, $setup_data);

        $data = [
            'locations' => $locations
        ];
        return response()->json($data);
    }

    public function save_location(Request $request)
    {
        $session = $this->helper->getShop($request);

        $location = new Location();
        $location->session_id = $session->id;
        $location->location_name = $request->location_name;
        $location->location_type = $request->location_type;
        $location->data = isset($request->data) && !empty($request->data) ? json_encode($request->data) : null;
        $location->save();
        $setup_data = $this->setting_controller->setupSettingData($session, 'Locations');
        $this->setting_controller->setupSettingSave($session, $setup_data);
        $data = [
            'status' => 'success',
            'message' => 'Location save successfully!',
        ];
        return response()->json($data);
    }

    public function edit_location(Request $request, $id)
    {
        $location = Location::find($id);

        $data = [
            'location' => $location,
        ];
        return response()->json($data);
    }

    public function save_edit_location(Request $request, $id)
    {
        $session = $this->helper->getShop($request);

        $location = Location::find($id);
        if (isset($location)) {
            $location->session_id = $session->id;
            $location->location_name = $request->location_name;
            $location->location_type = $request->location_type;
            $location->data = isset($request->data) && !empty($request->data) ? json_encode($request->data) : null;
            $location->save();

            $data = [
                'status' => 'success',
                'message' => 'Location save successfully!',
            ];
             $setup_data = $this->setting_controller->setupSettingData($session, 'Locations');
            $this->setting_controller->setupSettingSave($session, $setup_data);
            return response()->json($data);
        } else {
            $data = [
                'status' => 'error',
                'message' => 'Location not saved!'
            ];
            return response()->json($data);
        }
    }

    public function save_clone_location(Request $request, $id)
    {
        $session = $this->helper->getShop($request);

        $prev_location = Location::find($id);
        if (isset($prev_location)) {
            $location = new Location();
            $location->session_id = $session->id;
            $location->location_name = $request->location_name;
            $location->location_type = $prev_location->location_type;
            $location->shopify_location_id = $prev_location->shopify_location_id;

            $location->data = isset($prev_location->data) ? $prev_location->data : null;
            $location->save();
            $setup_data = $this->setting_controller->setupSettingData($session, 'Locations');
            $this->setting_controller->setupSettingSave($session, $setup_data);
            $data = [
                'status' => 'success',
                'message' => 'Location copy save successfully!',
            ];
            return response()->json($data);
        } else {
            $data = [
                'status' => 'error',
                'message' => 'Location copy not saved!'
            ];
            return response()->json($data);
        }
    }

    public function sorting_save_location(Request $request)
    {
        if(isset($request->ids) && !empty($request->ids)){
            foreach ($request->ids as $key => $id){
                $location = Location::find(intval($id));
                $location->sort = $key;
                $location->save();
            }

            return response()->json([
                'status' => 'success',
                'message' => 'Location sort successfully!',
            ]);
        }else{
            return response()->json([
                'status' => 'error',
                'message' => 'Location index failed!',
            ]);
        }
    }

    public function delete_location(Request $request, $id)
    {
        $location = Location::find($id);

        $session = $this->helper->getShop($request);
        if (isset($location) && isset($session)) {

            $location->delete();
             $setup_data = $this->setting_controller->setupSettingData($session, 'Locations');
            $this->setting_controller->setupSettingSave($session, $setup_data);
            return response()->json([
                'status' => 'success',
                'message' => 'Location delete successfully!',

            ]);
        } else {
            return response()->json([
                'status' => 'error',
                'message' => 'This location not found!',
            ]);
        }
    }

    public function import_locations(Request $request)
    {

        $session = $this->helper->getShop($request);
        return $this->syncLocationCommon($session);
    }

    public function syncLocationCommon($session)
    {
        $query = <<<QUERY
query MyQuery {
  locations(first: 30) {
    nodes {
      id
      activatable
      name
      address {
        address1
        address2
        city
        country
        zip
        province
      }
    }
  }
}
QUERY;

        $locations_response = $this->helper->getShopLatestApi_2025_1($session->shop)->graph($query);

        if ($locations_response['errors'] == false) {
            $locations_response = json_decode(json_encode($locations_response['body']['data']), false);
            if (isset($locations_response)
                && isset($locations_response->locations)
                && isset($locations_response->locations->nodes)
                && !empty($locations_response->locations->nodes)
            ) {
                foreach ($locations_response->locations->nodes as $locations_res) {
                    $locationId = intval(explode('gid://shopify/Location/',$locations_res->id)[1]);
                    $db_location = Location::where('session_id', $session->id)->where('shopify_location_id', $locationId)->first();
                    $locations_res_array = json_decode(json_encode($locations_res), true);

                    $newLocation = [
                        'name' => isset($locations_res_array['name']) ? $locations_res_array['name'] : null,
                        'address1' => isset($locations_res_array['address']) && isset($locations_res_array['address']['address1']) ? $locations_res_array['address']['address1'] : null,
                        'address2' => isset($locations_res_array['address']) && isset($locations_res_array['address']['address2']) ? $locations_res_array['address']['address2'] : null,
                        'city' => isset($locations_res_array['address']) && isset($locations_res_array['address']['city']) ? $locations_res_array['address']['city'] : null,
                        'country' => isset($locations_res_array['address']) && isset($locations_res_array['address']['country']) ? $locations_res_array['address']['country'] : null,
                        'zip' => isset($locations_res_array['address']) && isset($locations_res_array['address']['zip']) ? $locations_res_array['address']['zip'] : null,
                        'province' => isset($locations_res_array['address']) && isset($locations_res_array['address']['province']) ? $locations_res_array['address']['province'] : null,
                        'location_is_residential' => false,
                    ];

                    if ($db_location == null) {
                        $db_location = new Location();
                    }
                    $db_location->session_id = $session->id;
                    $db_location->shopify_location_id = $locationId;
                    $db_location->location_type = 'shopify';
                    $db_location->location_name = $locations_res->name;
                    $db_location->data = json_encode($newLocation);
                    $db_location->save();
                }
            }

            $setup_data = $this->setting_controller->setupSettingData($session, 'Locations');
            $this->setting_controller->setupSettingSave($session, $setup_data);
            return response()->json([
                'status' => 'success',
                'message' => "Locations imported successfully!"
            ]);
        } else {
            return response()->json([
                'status' => 'error',
                'message' => "Error in get location API."
            ]);
        }
    }
}
