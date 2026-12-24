<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class Event extends Model { protected $fillable=['title','slug','description','image','event_date','event_time','location','is_active','sort_order']; protected $casts=['is_active'=>'boolean','event_date'=>'date:Y-m-d']; }
