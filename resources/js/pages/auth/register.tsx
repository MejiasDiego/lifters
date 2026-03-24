import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AuthSimpleLayout from '@/layouts/auth/auth-simple-layout';
import { Head, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';

export default function Register() {
    const form = useForm({
        name: '',
        username: '',
        email: '',
        password: '',
        password_confirmation: '',
    });

    function submit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        form.post('/register');
    }

    return (
        <AuthSimpleLayout
            title="Crear una cuenta"
            description="Registrate para empezar a usar Lifters"
            icon="/images/lifter_favicon.png"
        >
            <Head title="Registrarse" />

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
                    <Label htmlFor="username">Nombre de usuario</Label>
                    <Input
                        id="username"
                        type="text"
                        placeholder="nombre_usuario (obligatorio)"
                        value={form.data.username}
                        onChange={(e) =>
                            form.setData('username', e.target.value)
                        }
                    />
                    <InputError message={form.errors.username} />
                    <p className="text-xs text-muted-foreground">
                        Min. 3 carácteres. Solo letras, números, punto, guión o
                        barra baja.
                    </p>
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="email">Correo electrónico</Label>
                    <Input
                        id="email"
                        type="email"
                        placeholder="exemple@gmail.com"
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
                        placeholder="mínimo 6 carácteres"
                        value={form.data.password}
                        onChange={(e) =>
                            form.setData('password', e.target.value)
                        }
                    />
                    <InputError message={form.errors.password} />
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="password_confirmation">
                        Confirma la contrasenya
                    </Label>
                    <Input
                        id="password_confirmation"
                        type="password"
                        placeholder="Repite la contraseña"
                        value={form.data.password_confirmation}
                        onChange={(e) =>
                            form.setData(
                                'password_confirmation',
                                e.target.value,
                            )
                        }
                    />
                    <InputError message={form.errors.password_confirmation} />
                </div>

                <Button
                    type="submit"
                    className="w-full bg-blue-600 text-white hover:bg-blue-700"
                    disabled={form.processing}
                >
                    Crea el compte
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
                    Continua con Google
                </Button>
            </form>
        </AuthSimpleLayout>
    );
}
