import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AuthSimpleLayout from '@/layouts/auth/auth-simple-layout';
import { Head, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';

export default function Login({
    showForgotHint = false,
}: {
    showForgotHint?: boolean;
}) {
    const form = useForm({
        email: '',
        password: '',
    });

    function submit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        form.post('/login');
    }

    return (
        <AuthSimpleLayout
            title="Iniciar sesion"
            description="Accede a tu cuenta"
            icon="/images/lifter_favicon.png"
        >
            <Head title="Iniciar sesion" />

            <form onSubmit={submit} className="flex flex-col gap-6">
                <div className="grid gap-2">
                    <Label htmlFor="email">
                        Correo electronico o nombre de usuario
                    </Label>
                    <Input
                        id="email"
                        type="text"
                        placeholder="usuario o correo"
                        value={form.data.email}
                        onChange={(e) => form.setData('email', e.target.value)}
                    />
                    <InputError message={form.errors.email} />
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="password">Contrasena</Label>
                    <Input
                        id="password"
                        type="password"
                        placeholder="minimo 6 caracteres"
                        value={form.data.password}
                        onChange={(e) =>
                            form.setData('password', e.target.value)
                        }
                    />
                    <InputError message={form.errors.password} />
                </div>

                <div className="text-right text-sm text-muted-foreground">
                    <a href="/forgot-password" className="hover:underline">
                        ¿Has olvidado tu contraseña?
                    </a>
                </div>

                {showForgotHint && (
                    <div className="rounded-md border border-blue-300 bg-blue-50 px-3 py-2 text-sm text-blue-900">
                        <div className="mb-1 font-medium">
                            ¿Has olvidado tu contraseña?
                        </div>
                        <div className="flex items-center justify-between gap-2">
                            <span>Puedes recuperarla en un momento.</span>
                            <a
                                href="/forgot-password"
                                className="font-semibold text-blue-700 underline hover:text-blue-800"
                            >
                                Recuperar contraseña
                            </a>
                        </div>
                    </div>
                )}

                <Button
                    type="submit"
                    className="w-full bg-blue-600 text-white hover:bg-blue-700"
                    disabled={form.processing}
                >
                    Iniciar sesion
                </Button>

                <Button
                    type="button"
                    variant="outline"
                    className="flex w-full items-center justify-center gap-3 border border-neutral-300 bg-white text-black hover:bg-neutral-100"
                    onClick={() => (window.location.href = '/auth/google')}
                >
                    <img
                        src="/images/auth/google-logo.png"
                        className="h-5 w-5"
                    />
                    Iniciar sesion con Google
                </Button>

                <div className="text-center text-sm text-muted-foreground">
                    No tienes cuenta?{' '}
                    <a
                        href="/register"
                        className="font-medium text-blue-600 hover:underline"
                    >
                        Registrate
                    </a>
                </div>
            </form>
        </AuthSimpleLayout>
    );
}
