import { Head, useForm } from '@inertiajs/react';
import AuthSimpleLayout from '@/layouts/auth/auth-simple-layout';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function Register() {
    const form = useForm({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
    });

    function submit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        form.post('/register');
    }

    return (
        <AuthSimpleLayout
            title="Crear cuenta"
            description="Regístrate para empezar a usar Lifters"
            icon="/images/lifter_favicon.png"
        >
            <Head title="Registro" />

            <form onSubmit={submit} className="flex flex-col gap-6">

                <div className="grid gap-2">
                    <Label htmlFor="name">Nombre completo</Label>
                    <Input
                        id="name"
                        type="text"
                        placeholder="Tu nombre"
                        value={form.data.name}
                        onChange={(e) => form.setData('name', e.target.value)}
                    />
                    <InputError message={form.errors.name} />
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="email">Correo electrónico</Label>
                    <Input
                        id="email"
                        type="email"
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

                <div className="grid gap-2">
                    <Label htmlFor="password_confirmation">Confirmar contraseña</Label>
                    <Input
                        id="password_confirmation"
                        type="password"
                        placeholder="Repite la contraseña"
                        value={form.data.password_confirmation}
                        onChange={(e) =>
                            form.setData('password_confirmation', e.target.value)
                        }
                    />
                    <InputError message={form.errors.password_confirmation} />
                </div>

                <Button
                    type="submit"
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                    disabled={form.processing}
                >
                    Crear cuenta
                </Button>

                <Button
                    type="button"
                    variant="outline"
                    className="w-full flex items-center gap-3 justify-center bg-white text-black border border-neutral-300 hover:bg-neutral-100"
                    onClick={() => (window.location.href = '/auth/google')}
                >
                    <img src="/images/auth/google-logo.png" className="w-5 h-5" />
                    Continuar con Google
                </Button>
            </form>
        </AuthSimpleLayout>
    );
}
