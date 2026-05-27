'use client';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2 } from 'lucide-react';
import { useState, useTransition } from 'react';
import { loginAction } from './actions';

export function LoginForm() {
    const [error, setError] = useState<string | null>(null);
    const [pending, startTransition] = useTransition();

    function onSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setError(null);
        const fd = new FormData(e.currentTarget);

        startTransition(async () => {
            const result = await loginAction(fd);
            if (result?.error) {
                setError(result.error);
            }
        });
    }

    return (
        <form onSubmit={onSubmit} className="flex flex-col gap-5">
            <div className="flex flex-col gap-2">
                <Label htmlFor="email">Email</Label>
                <Input
                    id="email"
                    name="email"
                    type="email"
                    variant="login"
                    placeholder="seu@email.com"
                    autoComplete="email"
                    required
                />
            </div>

            <div className="flex flex-col gap-2">
                <Label htmlFor="password">Senha</Label>
                <Input
                    id="password"
                    name="password"
                    type="password"
                    variant="login"
                    placeholder="Sua senha"
                    autoComplete="current-password"
                    required
                />
            </div>

            {error && (
                <div className="text-sm text-danger bg-accent-soft/60 border border-accent/20 rounded-md px-4 py-3">
                    {error}
                </div>
            )}

            <Button type="submit" size="lg" disabled={pending} className="bg-text-primary">
                {pending ? (
                    <>
                        <Loader2 className="h-4 w-4 animate-spin" /> Entrando...
                    </>
                ) : (
                    'Entrar no painel'
                )}
            </Button>
        </form>
    );
}
