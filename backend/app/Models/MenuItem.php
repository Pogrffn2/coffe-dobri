<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class MenuItem extends Model { protected $fillable=['menu_id','name','description','image','price','unit','sort_order','is_active']; protected $casts=['price'=>'decimal:2','is_active'=>'boolean']; public function menu(){return $this->belongsTo(Menu::class);} }
