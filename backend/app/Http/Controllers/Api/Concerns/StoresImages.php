<?php
namespace App\Http\Controllers\Api\Concerns;
use Illuminate\Http\Request; use Illuminate\Support\Facades\Storage;
trait StoresImages { protected function imagePath(Request $request, string $field='image'): ?string { if ($request->hasFile($field)) return $request->file($field)->store('uploads','public'); return $request->input($field) ?: null; } protected function deleteStoredImage(?string $path): void { if ($path && !str_starts_with($path,'http') && Storage::disk('public')->exists($path)) Storage::disk('public')->delete($path); } }
