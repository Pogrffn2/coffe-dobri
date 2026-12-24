<?php
namespace App\Http\Controllers\Api;
use App\Http\Controllers\Controller;use App\Models\Setting;use Illuminate\Http\Request;
class SettingController extends Controller { public function index(){return Setting::pluck('value','key');}public function adminIndex(){return Setting::orderBy('key')->get();}public function updateBatch(Request $r){$d=$r->validate(['settings'=>'required|array','settings.*.key'=>'required|string|max:255','settings.*.value'=>'nullable|string','settings.*.label'=>'nullable|string|max:255']);foreach($d['settings'] as $s)Setting::updateOrCreate(['key'=>$s['key']],['value'=>$s['value']??null,'label'=>$s['label']??null]);return $this->adminIndex();} }
