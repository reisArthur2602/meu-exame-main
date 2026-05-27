import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { getSession } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { getStorageMode } from '@/lib/storage';
import { formatDate } from '@/lib/utils';
import { ArrowRight, FileText, ScrollText, Upload, Users } from 'lucide-react';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

export default async function AdminDashboard() {
    const session = await getSession();
    const isAdmin = session?.role === 'ADMIN';

    const [totalExams, totalUsers, recentExams, lastLogins] = await Promise.all([
        prisma.exam.count(),
        prisma.user.count(),
        prisma.exam.findMany({
            orderBy: { createdAt: 'desc' },
            take: 5,
            include: { uploadedBy: { select: { name: true } } },
        }),
        prisma.log.findMany({
            where: { action: 'USER_LOGIN' },
            orderBy: { createdAt: 'desc' },
            take: 5,
            include: { user: { select: { name: true, email: true } } },
        }),
    ]);

    const storageMode = getStorageMode();

    return (
        <div>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
                <div>
                    <span className="eyebrow mb-4">Visão geral</span>
                    <h1 className="heading-admin mt-3">
                        Olá, <em>{session?.name.split(' ')[0]}</em>
                    </h1>
                    <p className="mt-3 text-text-secondary">
                        Acompanhe os exames disponíveis e a atividade da plataforma.
                    </p>
                </div>
                <Button asChild variant="accent" size="lg">
                    <Link href="/admin/exames/novo">
                        <Upload className="h-4 w-4" /> Novo upload
                    </Link>
                </Button>
            </div>

            <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <StatCard
                    icon={FileText}
                    label="Exames cadastrados"
                    value={totalExams.toString()}
                    href="/admin/exames"
                />
                <StatCard
                    icon={Users}
                    label="Membros da equipe"
                    value={totalUsers.toString()}
                    href={isAdmin ? '/admin/membros' : undefined}
                />
                <StatCard
                    icon={ScrollText}
                    label="Modo de storage"
                    value={storageMode === 'ftp' ? 'FTP remoto' : 'Local (./storage)'}
                    subtle
                />
            </div>

            <div className="mt-12 grid lg:grid-cols-2 gap-6">
                <section className="bg-surface border border-border-soft rounded-lg p-7 shadow-card">
                    <div className="flex items-center justify-between mb-5">
                        <div>
                            <p className="font-sans text-2xl font-bold leading-none">
                                Últimos <em>exames</em>
                            </p>
                            <p className="mt-1 text-xs text-text-muted">
                                As 5 cargas mais recentes
                            </p>
                        </div>
                        <Link
                            href="/admin/exames"
                            className="text-xs font-semibold text-accent hover:underline inline-flex items-center gap-1"
                        >
                            Ver todos <ArrowRight className="h-3 w-3" />
                        </Link>
                    </div>
                    {recentExams.length === 0 ? (
                        <p className="text-sm text-text-muted py-10 text-center">
                            Nenhum exame cadastrado ainda.
                        </p>
                    ) : (
                        <ul className="divide-y divide-border-soft">
                            {recentExams.map((e: (typeof recentExams)[number]) => (
                                <li
                                    key={e.id}
                                    className="py-3.5 flex items-start justify-between gap-3"
                                >
                                    <div className="min-w-0">
                                        <p className="text-sm font-semibold text-text-primary truncate">
                                            {e.patientName}
                                        </p>
                                        <p className="text-xs text-text-muted mt-0.5">
                                            Protocolo {e.protocol} · por {e.uploadedBy.name}
                                        </p>
                                    </div>
                                    <span className="text-xs text-text-muted whitespace-nowrap pt-0.5">
                                        {formatDate(e.createdAt)}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    )}
                </section>

                <section className="bg-surface border border-border-soft rounded-lg p-7 shadow-card">
                    <div className="flex items-center justify-between mb-5">
                        <div>
                            <p className="font-sans text-2xl font-bold leading-none">
                                Últimos <em>acessos</em>
                            </p>
                            <p className="mt-1 text-xs text-text-muted">
                                Logins recentes na equipe
                            </p>
                        </div>
                        {isAdmin && (
                            <Link
                                href="/admin/logs"
                                className="text-xs font-semibold text-accent hover:underline inline-flex items-center gap-1"
                            >
                                Ver logs <ArrowRight className="h-3 w-3" />
                            </Link>
                        )}
                    </div>
                    {lastLogins.length === 0 ? (
                        <p className="text-sm text-text-muted py-10 text-center">
                            Nenhum login registrado.
                        </p>
                    ) : (
                        <ul className="divide-y divide-border-soft">
                            {lastLogins.map((l: (typeof lastLogins)[number]) => (
                                <li
                                    key={l.id}
                                    className="py-3.5 flex items-start justify-between gap-3"
                                >
                                    <div className="min-w-0">
                                        <p className="text-sm font-semibold text-text-primary truncate">
                                            {l.user?.name || 'Usuário removido'}
                                        </p>
                                        <p className="text-xs text-text-muted mt-0.5">
                                            {l.user?.email}
                                        </p>
                                    </div>
                                    <Badge variant="success">{formatDate(l.createdAt)}</Badge>
                                </li>
                            ))}
                        </ul>
                    )}
                </section>
            </div>
        </div>
    );
}

function StatCard({
    icon: Icon,
    label,
    value,
    href,
    subtle,
}: {
    icon: React.ComponentType<{ className?: string }>;
    label: string;
    value: string;
    href?: string;
    subtle?: boolean;
}) {
    const inner = (
        <div className="bg-surface border border-border-soft rounded-lg p-6 shadow-card h-full transition hover:-translate-y-0.5 hover:shadow-soft">
            <div className="flex items-start justify-between">
                <div className="h-10 w-10 rounded-full bg-accent-soft flex items-center justify-center">
                    <Icon className="h-4 w-4 text-accent" />
                </div>
                {href && <ArrowRight className="h-4 w-4 text-text-muted" />}
            </div>
            <p className="mt-5 text-xs uppercase tracking-[0.18em] font-bold text-text-muted">
                {label}
            </p>
            <p
                className={`mt-2 font-sans font-bold ${subtle ? 'text-xl' : 'text-3xl'} text-text-primary leading-none`}
            >
                {value}
            </p>
        </div>
    );
    return href ? <Link href={href}>{inner}</Link> : inner;
}
