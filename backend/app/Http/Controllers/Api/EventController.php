<?php
namespace App\Http\Controllers\Api;
use App\Http\Controllers\Controller; use App\Http\Controllers\Api\Concerns\StoresImages; use App\Models\Event; use Illuminate\Http\Request; use Illuminate\Support\Str;
class EventController extends Controller { use StoresImages;
 public function index(){return Event::where('is_active',true)->orderBy('sort_order')->orderBy('id')->get();}
 public function adminIndex(){return Event::orderBy('sort_order')->orderBy('id')->get();}
 public function store(Request $r){$d=$r->validate(['title'=>'required|string|max:255','slug'=>'nullable|string|max:255','description'=>'nullable|string','image'=>'nullable|string|max:2048','image_file'=>'nullable|image|max:10240','is_active'=>'boolean','sort_order'=>'integer']); $d['slug']=$d['slug']??Str::slug($d['title']); $d['image']=$this->imagePath($r,'image_file')??($d['image']??null); unset($d['image_file']); return response()->json(Event::create($d),201);}
 public function update(Request $r, Event $event){$d=$r->validate(['title'=>'sometimes|required|string|max:255','slug'=>'nullable|string|max:255','description'=>'nullable|string','image'=>'nullable|string|max:2048','image_file'=>'nullable|image|max:10240','is_active'=>'boolean','sort_order'=>'integer']); if(isset($d['title'])&&!isset($d['slug']))$d['slug']=Str::slug($d['title']); $new=$this->imagePath($r,'image_file')??($d['image']??$event->image); if($new!==$event->image)$this->deleteStoredImage($event->image); $d['image']=$new; unset($d['image_file']); $event->update($d); return $event->fresh();}
 public function destroy(Event $event){$this->deleteStoredImage($event->image);$event->delete();return response()->noContent();}
}
