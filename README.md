# Clínica + Exames

Plataforma web para retirada online de exames médicos. Funcionários da clínica fazem upload de PDFs por um painel administrativo, e os pacientes acessam seus resultados de casa usando CPF + número de protocolo.

## Sumário

- [Stack](#stack)
- [Pré-requisitos](#pré-requisitos)
- [Como rodar](#como-rodar)
- [Usuários padrão (seed)](#usuários-padrão-seed)
- [Estrutura](#estrutura)
- [Variáveis de ambiente](#variáveis-de-ambiente)
- [FTP vs storage local](#ftp-vs-storage-local)
- [RBAC](#rbac)
- [Comandos úteis](#comandos-úteis)
- [Notas técnicas](#notas-técnicas)

---

## Stack

- **Next.js 16.2 LTS** (App Router, Server Actions, Turbopack)
- **React 19.2**
- **TypeScript 5.7**
- **Prisma 5.22** + **PostgreSQL**
- **TailwindCSS 3.4** + componentes estilo **shadcn/ui** (Radix UI + variantes próprias)
- **basic-ftp** para upload/download no FTP
- **jose** para JWT em cookie HttpOnly
- **bcryptjs** para hash de senha
- **zod** para validação

---

## Pré-requisitos

- **Node.js ≥ 20**
- **PostgreSQL ≥ 14** rodando localmente ou remotamente
- (opcional) **Servidor FTP**. Se não tiver, o projeto usa `./storage/exams` como fallback (modo local), e tudo funciona normalmente em dev.

---

## Como rodar

```bash
# 1. Instalar dependências (vai gerar o Prisma Client automaticamente)
npm install

# 2. Configurar variáveis (edite .env conforme necessário)
cp .env.example .env

# 3. Criar o banco e aplicar o schema
npm run db:push

# 4. Popular usuários iniciais
npm run db:seed

# 5. Subir a aplicação em dev
npm run dev
```

Acesse [http://localhost:3000](http://localhost:3000).

Para build de produção:

```bash
npm run build
npm start
```

---

## Usuários padrão (seed)

Após rodar `npm run db:seed`:

| Email                  | Senha          | Role    |
| ---------------------- | -------------- | ------- |
| `admin@clinica.com`    | `admin123`     | ADMIN   |
| `atendente@clinica.com`| `atendente123` | DEFAULT |

**Troque essas senhas em produção.**

---

## Estrutura

```
clinic-exams/
├── prisma/
│   ├── schema.prisma         # User, Exam, Log + enum Role
│   └── seed.ts               # Usuários iniciais
├── src/
│   ├── app/
│   │   ├── page.tsx                  # Landing pública
│   │   ├── consultar/                # Consulta pública (CPF + protocolo)
│   │   ├── exame/[id]/route.ts       # Stream do PDF
│   │   ├── login/                    # Login interno
│   │   └── admin/                    # Painel autenticado
│   │       ├── page.tsx              # Dashboard
│   │       ├── exames/               # Lista, upload, exclusão
│   │       ├── membros/              # CRUD de usuários (ADMIN only)
│   │       └── logs/                 # Logs do sistema (ADMIN only)
│   ├── components/
│   │   ├── admin/                    # Sidebar e mobile-nav
│   │   └── ui/                       # Button, Input, Card, Dialog, etc.
│   ├── lib/
│   │   ├── prisma.ts                 # Cliente singleton
│   │   ├── auth.ts                   # Sessão JWT + cookies
│   │   ├── storage.ts                # FTP + fallback local
│   │   ├── logger.ts                 # Registro de eventos
│   │   ├── validations.ts            # Schemas zod
│   │   └── utils.ts                  # cn, máscara CPF, validação CPF
│   └── proxy.ts                      # Proteção leve de rotas /admin
├── tailwind.config.ts
├── next.config.ts
├── tsconfig.json
└── package.json
```

---

## Variáveis de ambiente

Veja `.env.example`. As principais:

| Variável            | Descrição                                                                  |
| ------------------- | -------------------------------------------------------------------------- |
| `DATABASE_URL`      | Connection string do PostgreSQL                                            |
| `JWT_SECRET`        | String com **no mínimo 32 caracteres**. Troque em produção.                |
| `FTP_HOST`          | Host do FTP. Deixe vazio para usar fallback local `./storage/exams`.       |
| `FTP_PORT`          | Padrão `21`                                                                |
| `FTP_USER` / `FTP_PASSWORD` | Credenciais do FTP                                                |
| `FTP_SECURE`        | `"true"` para FTPS, `"false"` para FTP comum                               |
| `FTP_BASE_DIR`      | Diretório base no FTP onde os exames são gravados (padrão `/exams`)        |

---

## FTP vs storage local

A camada de storage está em `src/lib/storage.ts`. Ela detecta automaticamente o modo:

- **Modo FTP** (quando `FTP_HOST` está preenchido): usa a lib `basic-ftp` para enviar/baixar arquivos no servidor remoto.
- **Modo local** (quando `FTP_HOST` está vazio): grava em `./storage/exams/` na raiz do projeto. Útil para desenvolvimento e testes.

O dashboard do admin mostra qual modo está ativo.

---

## RBAC

Dois papéis, definidos no enum `Role` do Prisma:

| Role      | O que pode fazer                                                          |
| --------- | ------------------------------------------------------------------------- |
| `DEFAULT` | Acessar dashboard, listar exames, fazer upload, baixar e excluir exames.  |
| `ADMIN`   | Tudo de `DEFAULT` + gerenciar membros (CRUD) + visualizar logs.           |

A proteção é em **três camadas**:

1. `src/proxy.ts` redireciona qualquer rota `/admin/*` para `/login` se não houver cookie de sessão.
2. `src/app/admin/layout.tsx` valida a sessão real (JWT) no servidor.
3. As páginas/server actions sensíveis chamam `requireAdmin()` antes de qualquer operação restrita.

---

## Comandos úteis

```bash
npm run dev          # Servidor de desenvolvimento
npm run build        # Build de produção (gera Prisma client antes)
npm start            # Servidor de produção
npm run db:push      # Aplica o schema atual ao banco (sem criar migration)
npm run db:migrate   # Cria/aplica migration nomeada (uso de produção)
npm run db:seed      # Popula usuários padrão
npm run db:reset     # Apaga o banco e recria do zero (cuidado!)
```

---

## Notas técnicas

### Upload de exames

- Apenas arquivos `.pdf` são aceitos (validado por `Content-Type` e extensão).
- Tamanho máximo: **25MB** (configurado em `next.config.ts` via `serverActions.bodySizeLimit`).
- O nome do arquivo é sanitizado (sem acentos, sem caracteres especiais) e prefixado com timestamp para evitar colisão.
- O protocolo é único no banco — não é possível duplicar.

### Consulta pública

- A página `/consultar` pede CPF + protocolo. Tentativas malsucedidas geram log `EXAM_ACCESS_DENIED`.
- Acessos bem-sucedidos geram log `EXAM_ACCESSED`.
- O PDF é servido pela rota `/exame/[id]` apenas para quem já passou pela consulta (a rota não é descobrível sem o ID).

### Logs

A tabela `logs` registra: login (sucesso/falha), logout, criação/edição/exclusão de usuários, upload/exclusão de exames, consulta pública (sucesso/falha). Cada entrada armazena: ação, usuário (se autenticado), detalhes em texto livre, IP, timestamp.

### Design

A interface segue o design system anexado ao projeto (paleta marfim/terracota, tipografia Cormorant Garamond + Inter, componentes com bordas suaves e sombras quase imperceptíveis). Todos os tokens estão definidos em `src/app/globals.css` e mapeados no `tailwind.config.ts`.

### Segurança em produção

- Troque `JWT_SECRET` para uma string aleatória forte (ao menos 32 chars).
- Troque as senhas dos usuários do seed.
- Use HTTPS (o cookie da sessão é `Secure` apenas em produção).
- Considere desativar o usuário "atendente" do seed se não for usá-lo.
- O FTP idealmente deve ser FTPS (`FTP_SECURE=true`).
