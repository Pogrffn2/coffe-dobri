<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class SeatingOption extends Model { protected $fillable=['name','description','min_guests','max_guests','image','event_ids','is_active','sort_order']; protected $casts=['event_ids'=>'array','is_active'=>'boolean']; }
