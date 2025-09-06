<?php

namespace App\Http\Controllers;

use App\Models\AppSubscription;
use App\Models\Block;
use App\Models\PrivacyData;
use App\Models\Session;
use App\Models\Widget;
use Illuminate\Http\Request;

class BlockController extends Controller
{
    public $helper;
    public $trans_contr;
    function __construct()
    {
        $this->helper = new HelperController();
        $this->trans_contr = new TranslationController();
    }

    public function index(Request $request)
    {

        $session = $this->helper->getShop($request);

        $app_subscription = AppSubscription::where('session_id', $session->id)->first();
        $all_blocks = Block::where('session_id', $session->id)->newQuery();

        $scope_data = PrivacyData::where('session_id',$session->id)->first();
//        if($scope_data == null){
            $this->trans_contr->sync_scopes($session);
//        }

        if (isset($request->search) && $request->search != '') {
            $all_blocks->where('name', 'like', '%' . $request->search . '%');
        }

        $all_blocks = $all_blocks->orderBy('created_at', 'desc')->paginate(20);

        $data = [
            'all_blocks' => $all_blocks,
            'app_subscription' => $app_subscription,
        ];

        return response()->json($data);

    }

    public function create(Request $request)
    {

        $session = $this->helper->getShop($request);

        $block = $this->createUpdateBlock($request->widget_id, $session,null,null,null,null,null,1,null);

        $data = [
            'status' => 'success',
            'block' => $block,
        ];

        return response()->json($data);

    }

    public function createUpdateBlock($widget_id=null, $session=null,$name=null,$block_type=null,$widget_code=null,$has_rule=null,$status=null,$block_widget_id=null)
    {
        $block = null;
        if ($widget_id == 1) { // product recommendations
            $block = Block::where('session_id', $session->id)->where('widget_id', $widget_id)->first();

            if ($block == null) {
                $block = new Block();
            }
            $block->session_id = $session->id;
            $block->widget_id = $widget_id;
            $block->block_type = "Product Recommendations";
            $block->name = "Product Recommendations";
            $block->has_rule = null;
            $block->widget_code = null;
            $block->status = 1;
            $block->save();
        } elseif ($widget_id == 2) {
            $block = Block::where('session_id', $session->id)->where('widget_id', $widget_id)->first();

            if ($block == null) {
                $block = new Block();
            }
            $block->session_id = $session->id;
            $block->widget_id = $widget_id;
            $block->block_type = "Warranty and Insurance";
            $block->name = "Warranty and Insurance";
            $block->has_rule = null;
            $block->widget_code = null;
            $block->status = 1;
            $block->save();
        } elseif ($widget_id == 10) {
            $block = Block::where('session_id', $session->id)->where('widget_id', $widget_id)->first();

            if ($block == null) {
                $block = new Block();
            }
            $block->session_id = $session->id;
            $block->widget_id = $widget_id;
            $block->block_type = "Static Content";
            $block->name = "Static Content";
            $block->has_rule = null;
            $block->widget_code = null;
            $block->status = 1;
            $block->save();
        } elseif ($widget_id == 3 || $widget_id == 4 || $widget_id == 6 || $widget_id == 9
            || $widget_id == 5 || $widget_id == 8 || $widget_id == 11 || $widget_id == 12 || $widget_id == 13
            || $widget_id == 14 || $widget_id == 15
        ) {
            $block = null;
            if(isset($block_widget_id)){
                $block = Block::where('session_id',$session->id)->where('widget_id',$widget_id)->where('block_widget_id',$block_widget_id)->first();
            }
            if ($block == null) {
                $block = new Block();
            }
            $block->session_id = $session->id;
            $block->widget_id = $widget_id;
            $block->block_widget_id = $block_widget_id;
            $block->block_type = $block_type;
            $block->name = $name;
            $block->has_rule = $has_rule;
            $block->widget_code = isset($widget_code)?$widget_code:null;
            $block->status = isset($status) && $status == 1 ? 1 : 0;
            $block->save();

        }
        return $block;

    }


    public function deleteBlock($block_id){
        $block = Block::find($block_id);
        if(isset($block)){
            $block->delete();
        }
        $data = [
          'status'=>'success'
        ];
        return response()->json($data);
    }

}
