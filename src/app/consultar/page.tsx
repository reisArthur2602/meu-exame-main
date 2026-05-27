import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { ConsultForm } from './consult-form';

export default function ConsultarPage() {
    return (
        <main className="min-h-screen bg-background">
            <header className="container py-5 flex items-center justify-between">
                <Link href="/" className="font-sans text-2xl font-bold text-text-primary">
                    Clínica<span className="text-accent ml-1 text-base">+</span>
                </Link>
                <Link
                    href="/"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-text-secondary hover:text-text-primary"
                >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    VOLTAR
                </Link>
            </header>

            <section className="container py-16 sm:py-24">
                <div className="max-w-xl mx-auto">
                    <span className="eyebrow mb-6">Área do paciente</span>
                    <h1 className="heading-xl">
                        Acesse seu <em>exame</em>
                    </h1>
                    <p className="mt-6 text-text-secondary">
                        Informe o CPF do paciente e o número de protocolo entregue na clínica para
                        visualizar e baixar o resultado.
                    </p>

                    <div className="mt-12 p-8 sm:p-10 rounded-lg bg-surface border border-border-soft shadow-card">
                        <ConsultForm />
                    </div>

                    <p className="mt-8 text-xs text-text-muted text-center">
                        Em caso de dúvidas, entre em contato com a clínica.
                    </p>
                </div>
            </section>
        </main>
    );
}
