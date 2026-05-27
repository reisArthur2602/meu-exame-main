import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import { formatDate } from "@/lib/utils";
import { CreateUserDialog } from "./create-user-dialog";
import { EditUserDialog } from "./edit-user-dialog";
import { DeleteUserDialog } from "./delete-user-dialog";

export const dynamic = "force-dynamic";

export default async function MembrosPage() {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    redirect("/admin");
  }

  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { exams: true } } },
  });

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
        <div>
          <span className="eyebrow mb-4">Equipe interna</span>
          <h1 className="heading-admin mt-3">
            Membros da <em>plataforma</em>
          </h1>
          <p className="mt-3 text-text-secondary max-w-xl">
            Gerencie funcionários com acesso ao painel. Apenas administradores
            podem criar, editar ou excluir membros.
          </p>
        </div>
        <CreateUserDialog />
      </div>

      <div className="mt-12">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nome</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Exames</TableHead>
              <TableHead>Criado</TableHead>
              <TableHead className="text-right pr-6">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.map((user: (typeof users)[number]) => {
              const isSelf = user.id === session.userId;
              return (
                <TableRow key={user.id}>
                  <TableCell className="font-semibold">
                    {user.name}{" "}
                    {isSelf && (
                      <span className="text-[10px] uppercase tracking-[0.18em] text-accent ml-1">
                        (você)
                      </span>
                    )}
                  </TableCell>
                  <TableCell>
                    <span className="text-sm text-text-secondary">
                      {user.email}
                    </span>
                  </TableCell>
                  <TableCell>
                    <Badge variant={user.role === "ADMIN" ? "accent" : "default"}>
                      {user.role}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {user.active ? (
                      <Badge variant="success">Ativo</Badge>
                    ) : (
                      <Badge variant="outline">Inativo</Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    <span className="font-mono text-xs">
                      {user._count.exams}
                    </span>
                  </TableCell>
                  <TableCell>
                    <span className="text-xs text-text-muted">
                      {formatDate(user.createdAt)}
                    </span>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center gap-2 justify-end">
                      <EditUserDialog
                        user={{
                          id: user.id,
                          name: user.name,
                          email: user.email,
                          role: user.role,
                          active: user.active,
                        }}
                      />
                      {!isSelf && user._count.exams === 0 && (
                        <DeleteUserDialog
                          userId={user.id}
                          userName={user.name}
                        />
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
