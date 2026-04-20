<?php

namespace App\Http\Responses;

use Illuminate\Http\Request;
use Inertia\Inertia;
use Laravel\Fortify\Contracts\RegisterResponse as RegisterResponseContract;

class RegisterResponse implements RegisterResponseContract
{
    public function toResponse($request)
    {
        /** @var Request $request */
        $target = '/entrenamiento';

        if ($request->user()) {
            $request->user()->update([
                'unidad_peso' => session('unidad_peso', $request->user()->unidad_peso ?? 'kg'),
                'unidad_distancia' => session('unidad_distancia', $request->user()->unidad_distancia ?? 'km'),
                'unidad_medida' => session('unidad_medida', $request->user()->unidad_medida ?? 'cm'),
            ]);
        }

        if ($request->header('X-Inertia')) {
            return Inertia::location($target);
        }

        return redirect()->intended($target);
    }
}
