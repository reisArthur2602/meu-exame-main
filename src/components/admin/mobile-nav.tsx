'use client';

import { logoutAction } from '@/app/login/actions';
import { cn } from '@/lib/utils';
import { FileText, LayoutDashboard, LogOut, Menu, Plus, ScrollText, Users, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';

const items = [
    { href: '/admin', label: 'Dashboard', icon: LayoutDashboard, adminOnly: false },
    { href: '/admin/exames', label: 'Exames', icon: FileText, adminOnly: false },
    { href: '/admin/exames/novo', label: 'Novo upload', icon: Plus, adminOnly: false },
    { href: '/admin/membros', label: 'Membros', icon: Users, adminOnly: true },
    { href: '/admin/logs', label: 'Logs', icon: ScrollText, adminOnly: true },
];

export function MobileNav({
    userName,
    userEmail,
    role,
}: {
    userName: string;
    userEmail: string;
    role: 'ADMIN' | 'DEFAULT';
}) {
    const [open, setOpen] = useState(false);
    const pathname = usePathname();

    return (
        <>
            <div className="lg:hidden bg-dark text-text-inverse">
                <div className="flex items-center justify-between px-5 py-4">
                    <Link href="/admin" className="font-sans text-xl font-bold">
                        Clínica<span className="text-accent ml-1 text-sm">+</span>
                    </Link>
                    <button
                        onClick={() => setOpen((v) => !v)}
                        className="p-2 hover:bg-white/10 rounded-full transition"
                        aria-label="Menu"
                    >
                        {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                    </button>
                </div>
                {open && (
                    <div className="border-t border-dark-border p-4 space-y-1">
                        {items
                            .filter((i) => !i.adminOnly || role === 'ADMIN')
                            .map((item) => {
                                const active =
                                    item.href === '/admin'
                                        ? pathname === '/admin'
                                        : pathname.startsWith(item.href);
                                const Icon = item.icon;
                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        onClick={() => setOpen(false)}
                                        className={cn(
                                            'flex items-center gap-3 px-4 py-3 rounded-md text-sm',
                                            active
                                                ? 'bg-white/10 text-text-inverse'
                                                : 'text-white/70 hover:bg-white/5'
                                        )}
                                    >
                                        <Icon className="h-4 w-4" />
                                        {item.label}
                                    </Link>
                                );
                            })}
                        <div className="pt-3 border-t border-dark-border mt-3">
                            <p className="px-4 text-xs font-semibold">{userName}</p>
                            <p className="px-4 text-[11px] text-white/50">{userEmail}</p>
                            <form action={logoutAction} className="mt-2 px-4">
                                <button
                                    type="submit"
                                    className="w-full inline-flex items-center justify-center gap-2 h-9 rounded-full bg-white/5 hover:bg-white/10 text-xs font-semibold"
                                >
                                    <LogOut className="h-3.5 w-3.5" />
                                    Sair
                                </button>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </>
    );
}
