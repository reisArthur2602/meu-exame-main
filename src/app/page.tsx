import { Button } from '@/components/ui/button';
import { ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default function HomePage() {
    return (
        <main className="min-h-screen bg-background">
            {/* Header */}
            <header className="container py-5 flex items-center justify-between">
                <Link
                    href="/"
                    className="font-sans text-2xl font-bold text-text-primary -tracking-wider"
                >
                    MeuExame<span className="text-accent ml-1 text-base">+</span>
                </Link>
            </header>

            {/* Hero */}
            <section className="container py-20 sm:py-28  gap-16  text-center">
                <div>
                    <span className="eyebrow mb-6">Clínica + Exames</span>
                    <h1 className="heading-hero">
                        Seus exames, <em>quando</em> e onde você quiser.
                    </h1>
                    <p className="mt-8 text-text-secondary  text-xl leading-relaxed">
                        Acesse seus resultados de exames diretamente do seu celular ou computador.
                        Sem filas, sem espera. Tudo o que você precisa é o seu CPF e o protocolo
                        entregue na clínica.
                    </p>
                    <div className="mt-10 flex flex-wrap gap-3 mx-auto w-fit">
                        <Button asChild variant="accent" size="lg">
                            <Link href="/consultar">
                                Consultar exame <ArrowRight className="h-4 w-4" />
                            </Link>
                        </Button>
                        <Button asChild variant="secondary" size="lg">
                            <Link href="#como-funciona">Como funciona</Link>
                        </Button>
                    </div>
                </div>
            </section>

            {/* Como funciona */}
            <section id="como-funciona" className="container py-20 sm:py-28">
                <div className="max-w-2xl">
                    <span className="eyebrow mb-6">Em três passos</span>
                    <h2 className="heading-lg">
                        Como <em>funciona</em>
                    </h2>
                    <p className="mt-6 text-text-secondary max-w-md">
                        Um fluxo simples, pensado para que você não precise voltar à clínica apenas
                        para retirar um papel.
                    </p>
                </div>

                <div className="mt-14 grid md:grid-cols-3 gap-4">
                    {[
                        {
                            n: '01',
                            t: 'Realize seu exame',
                            d: 'Compareça à clínica para a coleta. Você receberá um número de protocolo único.',
                        },
                        {
                            n: '02',
                            t: 'Aguarde o processamento',
                            d: 'Nossa equipe sobe seu resultado em PDF para a plataforma assim que o exame fica pronto.',
                        },
                        {
                            n: '03',
                            t: 'Acesse de qualquer lugar',
                            d: 'Informe seu CPF e o protocolo na página de consulta para baixar o seu exame.',
                        },
                    ].map((step) => (
                        <div
                            key={step.n}
                            className="p-7 rounded-md border border-border-soft bg-surface shadow-card"
                        >
                            <p className="font-sans italic font-bold text-4xl text-accent leading-none">
                                {step.n}
                            </p>
                            <p className="mt-5 font-sans text-xl font-bold leading-none">
                                {step.t}
                            </p>
                            <p className="mt-3 text-sm text-text-secondary leading-relaxed">
                                {step.d}
                            </p>
                        </div>
                    ))}
                </div>
            </section>

            {/* CTA */}
            <section className="container pb-24">
                <div className="rounded-xl bg-dark text-text-inverse p-10 sm:p-16 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
                    <div className="max-w-xl">
                        <h3 className="text-3xl sm:text-4xl font-bold leading-tight">
                            Pronto para acessar <em className="italic text-accent">seu exame</em>?
                        </h3>
                        <p className="mt-3 text-white/70 text-sm">
                            Tenha em mãos seu CPF e o protocolo entregue pela clínica.
                        </p>
                    </div>
                    <Button asChild variant="accent" size="lg">
                        <Link href="/consultar">
                            Consultar agora <ArrowRight className="h-4 w-4" />
                        </Link>
                    </Button>
                </div>
            </section>

            {/* Footer */}
            <footer className="bg-dark text-text-inverse">
                <div className="container py-12 flex flex-col sm:flex-row gap-6 items-start sm:items-center justify-between">
                    <div>
                        <p className="font-sans text-2xl -tracking-wider">
                            MeuExame<span className="text-accent ml-1 text-sm ">+</span>
                        </p>
                        <p className="text-xs text-white/60 mt-2">
                            © {new Date().getFullYear()} Clínica + Exames. Todos os direitos
                            reservados.
                        </p>
                    </div>
                    <div className="flex gap-6 text-xs text-white/60">
                        <Link href="/consultar" className="hover:text-white">
                            Consultar exame
                        </Link>
                        <Link href="/login" className="hover:text-white">
                            Acesso interno
                        </Link>
                    </div>
                </div>
            </footer>
        </main>
    );
}
