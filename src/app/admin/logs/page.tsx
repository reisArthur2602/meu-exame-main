import { Badge } from '@/components/ui/badge';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { getSession } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { formatDate } from '@/lib/utils';
import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

const ACTION_LABELS: Record<
    string,
    { label: string; variant: 'default' | 'accent' | 'success' | 'outline' | 'dark' }
> = {
    USER_LOGIN: { label: 'Login', variant: 'success' },
    USER_LOGIN_FAILED: { label: 'Login falhou', variant: 'accent' },
    USER_LOGOUT: { label: 'Logout', variant: 'default' },
    USER_CREATED: { label: 'Usuário criado', variant: 'dark' },
    USER_UPDATED: { label: 'Usuário atualizado', variant: 'outline' },
    USER_DELETED: { label: 'Usuário excluído', variant: 'accent' },
    EXAM_UPLOADED: { label: 'Exame carregado', variant: 'dark' },
    EXAM_DELETED: { label: 'Exame removido', variant: 'accent' },
    EXAM_ACCESSED: { label: 'Exame acessado', variant: 'success' },
    EXAM_ACCESS_DENIED: { label: 'Acesso negado', variant: 'accent' },
};

export default async function LogsPage({
    searchParams,
}: {
    searchParams: Promise<{ action?: string; page?: string }>;
}) {
    const session = await getSession();
    if (!session || session.role !== 'ADMIN') {
        redirect('/admin');
    }

    const { action, page: pageStr } = await searchParams;
    const page = Math.max(1, parseInt(pageStr || '1', 10));
    const perPage = 50;

    const where = action ? { action } : {};

    const [logs, total] = await Promise.all([
        prisma.log.findMany({
            where,
            orderBy: { createdAt: 'desc' },
            include: { user: { select: { name: true, email: true } } },
            skip: (page - 1) * perPage,
            take: perPage,
        }),
        prisma.log.count({ where }),
    ]);

    const totalPages = Math.max(1, Math.ceil(total / perPage));
    const actions = Object.keys(ACTION_LABELS);

    return (
        <div>
            <div>
                <span className="eyebrow mb-4">Auditoria</span>
                <h1 className="heading-admin mt-3">
                    Logs do <em>sistema</em>
                </h1>
                <p className="mt-3 text-text-secondary max-w-xl">
                    Histórico de todas as ações executadas na plataforma. Visível apenas para
                    administradores.
                </p>
            </div>

            <form
                action="/admin/logs"
                method="get"
                className="mt-10 flex flex-wrap gap-3 items-end"
            >
                <div className="flex flex-col gap-2 min-w-[240px]">
                    <label className="text-[11px] font-bold uppercase tracking-[0.18em] text-text-muted">
                        Filtrar por ação
                    </label>
                    <select
                        name="action"
                        defaultValue={action ?? ''}
                        className="h-12 rounded-full border border-border bg-surface/80 pl-5 pr-12 text-sm outline-none focus:border-accent focus:ring-4 focus:ring-accent/10 appearance-none"
                    >
                        <option value="">Todas as ações</option>
                        {actions.map((a) => (
                            <option key={a} value={a}>
                                {ACTION_LABELS[a].label}
                            </option>
                        ))}
                    </select>
                </div>
                <button
                    type="submit"
                    className="inline-flex items-center justify-center h-12 px-5 rounded-full bg-dark text-text-inverse text-[13px] font-bold hover:-translate-y-px transition"
                >
                    Filtrar
                </button>
                {action && (
                    <a
                        href="/admin/logs"
                        className="inline-flex items-center justify-center h-12 px-5 rounded-full bg-surface border border-border-soft text-text-primary text-[13px] font-bold hover:border-border-strong transition"
                    >
                        Limpar
                    </a>
                )}
                <span className="ml-auto text-xs text-text-muted">
                    {total} registro{total === 1 ? '' : 's'}
                </span>
            </form>

            <div className="mt-8">
                {logs.length === 0 ? (
                    <div className="bg-surface border border-border-soft rounded-lg p-14 text-center shadow-card">
                        <p className="font-sans text-xl">Nenhum log encontrado</p>
                        <p className="mt-2 text-sm text-text-muted">
                            Quando uma ação ocorrer na plataforma, ela aparecerá aqui.
                        </p>
                    </div>
                ) : (
                    <>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Quando</TableHead>
                                    <TableHead>Ação</TableHead>
                                    <TableHead>Usuário</TableHead>
                                    <TableHead>Detalhes</TableHead>
                                    <TableHead>IP</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {logs.map((log: (typeof logs)[number]) => {
                                    const meta = ACTION_LABELS[log.action] ?? {
                                        label: log.action,
                                        variant: 'default' as const,
                                    };
                                    return (
                                        <TableRow key={log.id}>
                                            <TableCell>
                                                <span className="text-xs text-text-muted whitespace-nowrap">
                                                    {formatDate(log.createdAt)}
                                                </span>
                                            </TableCell>
                                            <TableCell>
                                                <Badge variant={meta.variant}>{meta.label}</Badge>
                                            </TableCell>
                                            <TableCell>
                                                {log.user ? (
                                                    <div>
                                                        <p className="text-sm font-semibold">
                                                            {log.user.name}
                                                        </p>
                                                        <p className="text-xs text-text-muted">
                                                            {log.user.email}
                                                        </p>
                                                    </div>
                                                ) : (
                                                    <span className="text-xs text-text-muted italic">
                                                        anônimo
                                                    </span>
                                                )}
                                            </TableCell>
                                            <TableCell>
                                                <span className="text-sm text-text-secondary">
                                                    {log.details ?? '—'}
                                                </span>
                                            </TableCell>
                                            <TableCell>
                                                <span className="font-mono text-xs text-text-muted">
                                                    {log.ipAddress ?? '—'}
                                                </span>
                                            </TableCell>
                                        </TableRow>
                                    );
                                })}
                            </TableBody>
                        </Table>

                        {totalPages > 1 && (
                            <div className="mt-6 flex items-center justify-between">
                                <p className="text-xs text-text-muted">
                                    Página {page} de {totalPages}
                                </p>
                                <div className="flex gap-2">
                                    {page > 1 && (
                                        <a
                                            href={`/admin/logs?${new URLSearchParams({
                                                ...(action ? { action } : {}),
                                                page: String(page - 1),
                                            }).toString()}`}
                                            className="inline-flex items-center justify-center h-9 px-4 rounded-full border border-border-soft text-xs font-bold hover:border-border-strong transition"
                                        >
                                            Anterior
                                        </a>
                                    )}
                                    {page < totalPages && (
                                        <a
                                            href={`/admin/logs?${new URLSearchParams({
                                                ...(action ? { action } : {}),
                                                page: String(page + 1),
                                            }).toString()}`}
                                            className="inline-flex items-center justify-center h-9 px-4 rounded-full bg-dark text-text-inverse text-xs font-bold hover:-translate-y-px transition"
                                        >
                                            Próxima
                                        </a>
                                    )}
                                </div>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}
