import { getSession } from '@/lib/auth';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { LoginForm } from './login-form';

export default async function LoginPage() {
    const session = await getSession();
    if (session) redirect('/admin');

    return (
        <main className="min-h-screen bg-background flex flex-col">
            <header className="container py-5 flex items-center">
                <Link
                    href="/"
                    className="font-sans text-2xl font-bold text-text-primary -tracking-wider"
                >
                    MeuExame<span className="text-accent ml-1 text-base">+</span>
                </Link>
            </header>

            <section className="flex-1 flex items-center justify-center px-4 py-12">
                <div className="w-full max-w-md">
                    <div className="bg-surface border border-border-soft shadow-soft rounded-lg p-8 sm:p-10">
                        <div className="mb-8">
                            <span className="eyebrow mb-4">Equipe interna</span>
                            <h1 className="heading-lg mt-3">
                                Painel <em>admin</em>
                            </h1>
                            <p className="mt-3 text-sm text-text-secondary">
                                Acesso restrito a funcionários autorizados.
                            </p>
                        </div>

                        <LoginForm />
                    </div>

                    <p className="mt-6 text-center text-xs text-text-muted">
                        É paciente?{' '}
                        <Link
                            href="/consultar"
                            className="text-accent font-semibold hover:underline "
                        >
                            Consultar meu exame
                        </Link>
                    </p>
                </div>
            </section>
        </main>
    );
}
