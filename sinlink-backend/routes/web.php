<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return view('welcome');
});

Route::get('/test-db', function () {
    return response()->json([
        'database' => config('database.default'),
        'connection' => config('database.connections.' . config('database.default') . '.driver'),
    ]);
});