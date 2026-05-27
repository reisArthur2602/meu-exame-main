'use client';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { maskCpf } from '@/lib/utils';
import { FileUp, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useRef, useState, useTransition } from 'react';
import { toast } from 'sonner';
import { uploadExamAction } from '../actions';

export function UploadForm() {
    const router = useRouter();
    const formRef = useRef<HTMLFormElement>(null);
    const [fileName, setFileName] = useState<string | null>(null);
    const [cpf, setCpf] = useState('');
    const [pending, startTransition] = useTransition();

    function onSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);

        startTransition(async () => {
            const res = await uploadExamAction(fd);
            if (res.ok) {
                toast.success(res.message);
                formRef.current?.reset();
                setFileName(null);
                setCpf('');
                router.push('/admin/exames');
            } else {
                toast.error(res.error);
            }
        });
    }

    return (
        <form ref={formRef} onSubmit={onSubmit} className="flex flex-col gap-6">
            <div className="flex flex-col gap-2">
                <Label htmlFor="patientName">Nome do paciente</Label>
                <Input
                    id="patientName"
                    name="patientName"
                    placeholder="Nome completo"
                    required
                    maxLength={120}
                />
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-2">
                    <Label htmlFor="patientCpf">CPF</Label>
                    <Input
                        id="patientCpf"
                        name="patientCpf"
                        placeholder="000.000.000-00"
                        inputMode="numeric"
                        value={cpf}
                        onChange={(e) => setCpf(maskCpf(e.target.value))}
                        maxLength={14}
                        required
                    />
                </div>
                <div className="flex flex-col gap-2">
                    <Label htmlFor="protocol">Protocolo único</Label>
                    <Input
                        id="protocol"
                        name="protocol"
                        placeholder="Ex: EXM-2025-001"
                        required
                        maxLength={60}
                        pattern="[A-Za-z0-9\-]+"
                        title="Apenas letras, números e hífen"
                    />
                </div>
            </div>

            <div className="flex flex-col gap-2">
                <Label htmlFor="file">Arquivo PDF do exame</Label>
                <label
                    htmlFor="file"
                    className="cursor-pointer border-2 border-dashed border-border rounded-md px-6 py-10 text-center hover:border-accent transition bg-surface/50"
                >
                    <FileUp className="h-7 w-7 mx-auto text-text-muted" />
                    <p className="mt-3 text-sm font-semibold text-text-primary">
                        {fileName ?? 'Clique para selecionar o PDF'}
                    </p>
                    <p className="mt-1 text-xs text-text-muted">Apenas arquivos .pdf, até 25MB</p>
                    <input
                        id="file"
                        name="file"
                        type="file"
                        accept="application/pdf,.pdf"
                        className="sr-only"
                        onChange={(e) => setFileName(e.target.files?.[0]?.name ?? null)}
                        required
                    />
                </label>
            </div>

            <div className="flex justify-end gap-3 pt-2">
                <Button
                    type="button"
                    variant="secondary"
                    size="lg"
                    onClick={() => router.push('/admin/exames')}
                >
                    Cancelar
                </Button>
                <Button type="submit" size="lg" disabled={pending} className="bg-text-primary">
                    {pending ? (
                        <>
                            <Loader2 className="h-4 w-4 animate-spin" /> Enviando...
                        </>
                    ) : (
                        'Enviar exame'
                    )}
                </Button>
            </div>
        </form>
    );
}
