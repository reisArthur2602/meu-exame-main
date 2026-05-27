import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { prisma } from '@/lib/prisma';
import { formatDate, maskCpf } from '@/lib/utils';
import { Download, Plus } from 'lucide-react';
import Link from 'next/link';
import { ExamRowActions } from './exam-row-actions';

export const dynamic = 'force-dynamic';

export default async function ExamsPage({
    searchParams,
}: {
    searchParams: Promise<{ q?: string }>;
}) {
    const { q } = await searchParams;
    const search = q?.trim();

    const exams = await prisma.exam.findMany({
        where: search
            ? {
                  OR: [
                      { patientName: { contains: search, mode: 'insensitive' } },
                      { patientCpf: { contains: search.replace(/\D/g, '') } },
                      { protocol: { contains: search, mode: 'insensitive' } },
                  ],
              }
            : undefined,
        orderBy: { createdAt: 'desc' },
        include: { uploadedBy: { select: { name: true } } },
        take: 200,
    });

    return (
        <div>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
                <div>
                    <span className="eyebrow mb-4">Gestão de exames</span>
                    <h1 className="heading-admin mt-3">
                        Todos os <em>exames</em>
                    </h1>
                    <p className="mt-3 text-text-secondary">
                        Lista de todos os exames disponíveis na plataforma.
                    </p>
                </div>
                <Button asChild variant="accent" size="lg">
                    <Link href="/admin/exames/novo">
                        <Plus className="h-4 w-4" /> Novo upload
                    </Link>
                </Button>
            </div>

            <form className="mt-10 max-w-md" action="/admin/exames" method="get">
                <input
                    type="search"
                    name="q"
                    defaultValue={search ?? ''}
                    placeholder="Buscar por paciente, CPF ou protocolo"
                    className="w-full h-12 rounded-full border border-border bg-surface/80 px-5 text-sm outline-none focus:border-accent focus:ring-4 focus:ring-accent/10"
                />
            </form>

            <div className="mt-8">
                {exams.length === 0 ? (
                    <div className="bg-surface border border-border-soft rounded-lg p-14 text-center shadow-card">
                        <p className="font-sans text-xl">Nenhum exame encontrado</p>
                        <p className="mt-2 text-sm text-text-muted">
                            {search
                                ? 'Tente outra busca ou limpe o filtro.'
                                : 'Comece carregando o primeiro exame.'}
                        </p>
                        <Button asChild variant="primary" size="md" className="mt-6">
                            <Link href="/admin/exames/novo">Carregar exame</Link>
                        </Button>
                    </div>
                ) : (
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Paciente</TableHead>
                                <TableHead>CPF</TableHead>
                                <TableHead>Protocolo</TableHead>
                                <TableHead>Enviado por</TableHead>
                                <TableHead>Data</TableHead>
                                <TableHead className="text-right pr-6">Ações</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {exams.map((exam: (typeof exams)[number]) => (
                                <TableRow key={exam.id}>
                                    <TableCell className="font-semibold">
                                        {exam.patientName}
                                    </TableCell>
                                    <TableCell>
                                        <span className="font-mono text-xs">
                                            {maskCpf(exam.patientCpf)}
                                        </span>
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant="accent">{exam.protocol}</Badge>
                                    </TableCell>
                                    <TableCell>
                                        <span className="text-sm text-text-secondary">
                                            {exam.uploadedBy.name}
                                        </span>
                                    </TableCell>
                                    <TableCell>
                                        <span className="text-xs text-text-muted">
                                            {formatDate(exam.createdAt)}
                                        </span>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <div className="flex items-center gap-2 justify-end">
                                            <a
                                                href={`/exame/${exam.id}`}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="inline-flex items-center gap-1.5 h-9 px-3 rounded-full text-xs font-bold border border-border-soft hover:border-border-strong text-text-primary transition"
                                            >
                                                <Download className="h-3.5 w-3.5" /> Baixar
                                            </a>
                                            <ExamRowActions
                                                examId={exam.id}
                                                protocol={exam.protocol}
                                            />
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                )}
            </div>
        </div>
    );
}
