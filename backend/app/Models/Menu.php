<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class Menu extends Model { protected $fillable=['name','slug','description','image','price_per_person','event_type','sort_order','is_active']; protected $casts=['price_per_person'=>'decimal:2','is_active'=>'boolean']; public function items(){return $this->hasMany(MenuItem::class)->orderBy('sort_order')->orderBy('id');} }
