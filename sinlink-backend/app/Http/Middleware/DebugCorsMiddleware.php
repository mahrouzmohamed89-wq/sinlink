<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

class DebugCorsMiddleware
{
    public function handle(Request $request, Closure $next)
    {
        $response = $next($request);
        $response->headers->set('X-Debug-Middleware', 'yes');
        return $response;
    }
}
