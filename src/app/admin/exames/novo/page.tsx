import { UploadForm } from './upload-form';

export default function NewExamPage() {
    return (
        <div>
            <div>
                <span className="eyebrow mb-4">Cadastro de exame</span>
                <h1 className="heading-admin mt-3">
                    Carregar novo <em>exame</em>
                </h1>
                <p className="mt-3 text-text-secondary max-w-xl">
                    Preencha os dados do paciente, informe o protocolo único e selecione o arquivo
                    PDF. Após o envio, o paciente poderá acessar o resultado pela área pública
                    usando CPF e protocolo.
                </p>
            </div>

            <div className="mt-12  bg-surface border border-border-soft rounded-lg p-8 sm:p-10 shadow-card">
                <UploadForm />
            </div>
        </div>
    );
}
