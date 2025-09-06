<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use App\Models\Order;
use App\Models\Zone;
class ReturnOrder extends Model
{
    use HasFactory;

    protected $fillable = [
        'shopify_order_id',
        'order_id',
        'session_id',
        'customer_id',
        'request_date',
        'receive_date',
        'order_number',
        'email',
        'rma_number',
        'reason',
        'rma_status',
        'shipping_status',
        'refund_status',
        'resolution',
        'credit_incentive_amount',
        'items',
        'shipping',
        'resolution_details',
        'approval_date',
        'completion_date',
        'tracking_number',
        'customer_notes',
        'admin_notes',
        'refund_amount',
        'total_exchange_amount',
        'total_return_amount',
        'store_credit_incentive',
        'remaining_refundable_amount',
        'shopify_draft_order_created_at',
        'draft_order_status',
        'draft_order_invoice_url',
        'shopify_draft_order_id',
        'exchange_variant',
        'refund_currency',
        'refund_method',
        'refund_receipt',
        'original_items',
        'exchange_items',
        'carrier',
        'selected_rule_id',
        'routing_type',
        'selection_source',
        'zone_id',
        'exchange_shipping_address',
        'exchange_comment',
        'return_method',
        'is_shipping_label_added',
        'label_doc_path',
        'is_flaged',
        'payable_amount',
        'cost_of_return'
    ];

    protected $casts = [
        'items' => 'array',
        'shipping' => 'array',
        'resolution_details' => 'array'
    ];

    public function order()
    {
        return $this->belongsTo(Order::class,'order_id','id');
    }

    public function customer()
    {
        return $this->belongsTo(Customer::class,'customer_id','id');
    }

    public function zone()
    {
        return $this->belongsTo(Zone::class,'zone_id','id');
    }

    public function returnMedia()
    {
        return $this->hasMany(ReturnMedia::class,'return_order_id','id');
    }

    public function returnTags()
    {
        return $this->hasMany(ReturnItemTag::class,'return_order_id','id');
    }

    public function refunds()
    {
        return $this->hasOne(ReturnRefund::class,'return_id','id');
    }
}
