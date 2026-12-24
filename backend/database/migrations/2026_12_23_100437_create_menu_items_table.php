<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
return new class extends Migration {
 public function up(): void { Schema::create('menu_items', function(Blueprint $table) { $table->id(); $table->foreignId('menu_id')->constrained()->cascadeOnDelete(); $table->string('name'); $table->text('description')->nullable(); $table->string('image')->nullable(); $table->decimal('price',10,2)->nullable(); $table->string('unit')->default('порция'); $table->unsignedInteger('sort_order')->default(0); $table->boolean('is_active')->default(true); $table->timestamps(); }); }
 public function down(): void { Schema::dropIfExists('menu_items'); }
};
