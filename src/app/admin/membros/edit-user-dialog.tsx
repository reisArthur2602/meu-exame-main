"use client";

import { useState, useTransition } from "react";
import { Pencil, Loader2 } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { updateUserAction } from "./actions";

type Role = "ADMIN" | "DEFAULT";

export function EditUserDialog({
  user,
}: {
  user: {
    id: string;
    name: string;
    email: string;
    role: Role;
    active: boolean;
  };
}) {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    fd.set("id", user.id);
    startTransition(async () => {
      const res = await updateUserAction(fd);
      if (res.ok) {
        toast.success(res.message);
        setOpen(false);
      } else {
        toast.error(res.error);
      }
    });
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button
          className="inline-flex items-center justify-center h-9 w-9 rounded-full border border-border-soft text-text-secondary hover:border-border-strong transition"
          title="Editar membro"
        >
          <Pencil className="h-3.5 w-3.5" />
        </button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            Editar <em>membro</em>
          </DialogTitle>
          <DialogDescription>
            Atualize os dados de <strong>{user.name}</strong>. Deixe a senha em
            branco para mantê-la.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} className="flex flex-col gap-4 mt-2">
          <div className="flex flex-col gap-2">
            <Label htmlFor={`edit-name-${user.id}`}>Nome</Label>
            <Input
              id={`edit-name-${user.id}`}
              name="name"
              defaultValue={user.name}
              required
              maxLength={120}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor={`edit-email-${user.id}`}>Email</Label>
            <Input
              id={`edit-email-${user.id}`}
              name="email"
              type="email"
              defaultValue={user.email}
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-2">
              <Label htmlFor={`edit-password-${user.id}`}>Nova senha</Label>
              <Input
                id={`edit-password-${user.id}`}
                name="password"
                type="password"
                placeholder="(opcional)"
                minLength={6}
                autoComplete="new-password"
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor={`edit-role-${user.id}`}>Role</Label>
              <Select
                id={`edit-role-${user.id}`}
                name="role"
                defaultValue={user.role}
                required
              >
                <option value="DEFAULT">DEFAULT</option>
                <option value="ADMIN">ADMIN</option>
              </Select>
            </div>
          </div>

          <label className="flex items-center gap-3 mt-1 cursor-pointer select-none">
            <input
              type="checkbox"
              name="active"
              defaultChecked={user.active}
              className="h-4 w-4 rounded border-border accent-accent"
            />
            <span className="text-sm text-text-secondary">Usuário ativo</span>
          </label>

          <DialogFooter className="mt-2">
            <DialogClose asChild>
              <Button type="button" variant="secondary">
                Cancelar
              </Button>
            </DialogClose>
            <Button type="submit" variant="primary" disabled={pending}>
              {pending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Salvando...
                </>
              ) : (
                "Salvar alterações"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
