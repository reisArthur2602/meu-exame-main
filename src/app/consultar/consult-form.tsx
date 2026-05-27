'use client';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { maskCpf } from '@/lib/utils';
import { Download, FileCheck2, Loader2 } from 'lucide-react';
import { useState, useTransition } from 'react';
import { consultExam } from './actions';

type FoundExam = {
    examId: string;
    fileName: string;
    patientName: string;
};

export function ConsultForm() {
    const [cpf, setCpf] = useState('');
    const [protocol, setProtocol] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [exam, setExam] = useState<FoundExam | null>(null);
    const [pending, startTransition] = useTransition();

    function onSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setError(null);
        setExam(null);

        const fd = new FormData();
        fd.set('cpf', cpf);
        fd.set('protocol', protocol);

        startTransition(async () => {
            const res = await consultExam(fd);
            if (!res.ok) {
                setError(res.error);
            } else {
                setExam({
                    examId: res.examId,
                    fileName: res.fileName,
                    patientName: res.patientName,
                });
            }
        });
    }

    if (exam) {
        return (
            <div className="text-center py-2">
                <div className="mx-auto h-14 w-14 rounded-full bg-accent-soft flex items-center justify-center mb-5">
                    <FileCheck2 className="h-7 w-7 text-accent" />
                </div>
                <h2 className="font-sans text-2xl font-bold text-text-primary">
                    Exame <em>encontrado</em>
                </h2>
                <p className="mt-2 text-text-secondary text-sm">
                    Paciente: <strong>{exam.patientName}</strong>
                </p>
                <p className="mt-1 text-xs text-text-muted">Arquivo: {exam.fileName}</p>

                <div className="mt-8">
                    <Button asChild variant="accent" size="lg">
                        <a href={`/exame/${exam.examId}`} target="_blank" rel="noreferrer">
                            <Download className="h-4 w-4" /> Baixar exame
                        </a>
                    </Button>
                </div>

                <button
                    onClick={() => {
                        setExam(null);
                        setCpf('');
                        setProtocol('');
                    }}
                    className="mt-6 text-xs font-semibold text-text-muted hover:text-text-primary"
                >
                    Consultar outro exame
                </button>
            </div>
        );
    }

    return (
        <form onSubmit={onSubmit} className="flex flex-col gap-5">
            <div className="flex flex-col gap-2">
                <Label htmlFor="cpf">CPF do paciente</Label>
                <Input
                    id="cpf"
                    name="cpf"
                    variant="login"
                    placeholder="000.000.000-00"
                    inputMode="numeric"
                    value={cpf}
                    onChange={(e) => setCpf(maskCpf(e.target.value))}
                    maxLength={14}
                    required
                />
            </div>

            <div className="flex flex-col gap-2">
                <Label htmlFor="protocol">Número do protocolo</Label>
                <Input
                    id="protocol"
                    name="protocol"
                    variant="login"
                    placeholder="Ex: EXM-2025-001"
                    value={protocol}
                    onChange={(e) => setProtocol(e.target.value.toUpperCase())}
                    required
                />
            </div>

            {error && (
                <div className="text-sm text-danger bg-accent-soft/60 border border-accent/20 rounded-md px-4 py-3">
                    {error}
                </div>
            )}

            <Button type="submit" variant="primary" size="lg" disabled={pending}>
                {pending ? (
                    <>
                        <Loader2 className="h-4 w-4 animate-spin" /> Consultando...
                    </>
                ) : (
                    'Consultar exame'
                )}
            </Button>
        </form>
    );
}
