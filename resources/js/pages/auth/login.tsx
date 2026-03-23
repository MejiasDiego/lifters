import { Head, useForm } from '@inertiajs/react';
import AuthSimpleLayout from '@/layouts/auth/auth-simple-layout';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function Login() {
    const form = useForm({
        email: '',
        password: '',
    });

    function submit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        form.post('/login');
    }

    return (
        <AuthSimpleLayout
            title="Iniciar sesión"
            description="Accede a tu cuenta"
            icon="/images/lifter_favicon.png"
        >
            <Head title="Login" />

            <form onSubmit={submit} className="flex flex-col gap-6">

                <div className="grid gap-2">
                    <Label htmlFor="email">Correo electrónico o nombre de usuario</Label>
                    <Input
                        id="email"
                        type="text"
                        placeholder="ejemplo@gmail.com"
                        value={form.data.email}
                        onChange={(e) => form.setData('email', e.target.value)}
                    />
                    <InputError message={form.errors.email} />
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="password">Contraseña</Label>
                    <Input
                        id="password"
                        type="password"
                        placeholder="mínimo 6 caracteres"
                        value={form.data.password}
                        onChange={(e) => form.setData('password', e.target.value)}
                    />
                    <InputError message={form.errors.password} />
                </div>

                <div className="text-right text-sm text-muted-foreground">
                    <a href="/forgot-password" className="hover:underline">
                        ¿Olvidaste tu contraseña?
                    </a>
                </div>

                <Button
                    type="submit"
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                    disabled={form.processing}
                >
                    Iniciar sesión
                </Button>

                <Button
                    type="button"
                    variant="outline"
                    className="w-full flex items-center gap-3 justify-center bg-white text-black border border-neutral-300 hover:bg-neutral-100"
                    onClick={() => (window.location.href = '/auth/google')}
                >
                    <img src="/images/auth/google-logo.png" className="w-5 h-5" />
                    Iniciar sesión con Google
                </Button>
            </form>
        </AuthSimpleLayout>
    );
}
