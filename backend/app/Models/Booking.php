<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class Booking extends Model { protected $fillable=['name','phone','email','event_title','guests','event_date','date_unknown','preferred_time','seating_option_id','seating_title','menu_id','menu_title','menu_subtotal','comment','church_help','personal_data_consent','status']; protected $casts=['event_date'=>'date:Y-m-d','date_unknown'=>'boolean','church_help'=>'boolean','personal_data_consent'=>'boolean','menu_subtotal'=>'decimal:2']; }
