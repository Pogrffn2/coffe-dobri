<?php
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\{AdminAuthController,BookingController,EventController,FaqController,GalleryController,HealthController,MenuController,SeatingController,SettingController};
Route::get('/health', HealthController::class);
Route::get('/events',[EventController::class,'index']);
Route::get('/seating-options',[SeatingController::class,'index']);
Route::get('/menus',[MenuController::class,'index']);
Route::get('/gallery',[GalleryController::class,'index']);
Route::get('/faqs',[FaqController::class,'index']);
Route::get('/settings',[SettingController::class,'index']);
Route::post('/bookings',[BookingController::class,'store'])->middleware('throttle:10,1');
Route::post('/admin/login',[AdminAuthController::class,'login'])->middleware('throttle:8,1');
Route::middleware(['auth:sanctum','admin'])->prefix('admin')->group(function(){
 Route::post('/logout',[AdminAuthController::class,'logout']);Route::get('/me',[AdminAuthController::class,'me']);
 Route::get('/events',[EventController::class,'adminIndex']);Route::post('/events',[EventController::class,'store']);Route::put('/events/{event}',[EventController::class,'update']);Route::post('/events/{event}',[EventController::class,'update']);Route::delete('/events/{event}',[EventController::class,'destroy']);
 Route::get('/seating-options',[SeatingController::class,'adminIndex']);Route::post('/seating-options',[SeatingController::class,'store']);Route::post('/seating-options/{seatingOption}',[SeatingController::class,'update']);Route::delete('/seating-options/{seatingOption}',[SeatingController::class,'destroy']);
 Route::get('/menus',[MenuController::class,'adminIndex']);Route::post('/menus',[MenuController::class,'store']);Route::put('/menus/{menu}',[MenuController::class,'update']);Route::post('/menus/{menu}',[MenuController::class,'update']);Route::delete('/menus/{menu}',[MenuController::class,'destroy']);Route::post('/menus/{menu}/items',[MenuController::class,'storeItem']);Route::post('/menu-items/{menuItem}',[MenuController::class,'updateItem']);Route::delete('/menu-items/{menuItem}',[MenuController::class,'destroyItem']);
 Route::get('/gallery',[GalleryController::class,'adminIndex']);Route::post('/gallery',[GalleryController::class,'store']);Route::post('/gallery/{gallery}',[GalleryController::class,'update']);Route::delete('/gallery/{gallery}',[GalleryController::class,'destroy']);
 Route::get('/faqs',[FaqController::class,'adminIndex']);Route::post('/faqs',[FaqController::class,'store']);Route::put('/faqs/{faq}',[FaqController::class,'update']);Route::post('/faqs/{faq}',[FaqController::class,'update']);Route::delete('/faqs/{faq}',[FaqController::class,'destroy']);
 Route::get('/settings',[SettingController::class,'adminIndex']);Route::put('/settings',[SettingController::class,'updateBatch']);
 Route::get('/bookings',[BookingController::class,'index']);Route::put('/bookings/{booking}',[BookingController::class,'update']);
});
