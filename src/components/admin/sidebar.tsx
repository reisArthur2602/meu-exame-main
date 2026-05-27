'use client';

import { logoutAction } from '@/app/login/actions';
import { cn } from '@/lib/utils';
import { FileText, LayoutDashboard, LogOut, Plus, ScrollText, Users } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

type NavItem = {
    href: string;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    adminOnly?: boolean;
};

const items: NavItem[] = [
    { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/admin/exames', label: 'Exames', icon: FileText },
    { href: '/admin/exames/novo', label: 'Novo upload', icon: Plus },
    { href: '/admin/membros', label: 'Membros', icon: Users, adminOnly: true },
    { href: '/admin/logs', label: 'Logs', icon: ScrollText, adminOnly: true },
];

export function Sidebar({
    userName,
    userEmail,
    role,
}: {
    userName: string;
    userEmail: string;
    role: 'ADMIN' | 'DEFAULT';
}) {
    const pathname = usePathname();

    return (
        <aside className="hidden lg:flex w-72 shrink-0 bg-dark text-text-inverse flex-col shadow-sidebar sticky top-0 h-screen">
            <div className="px-7 py-7">
                <Link href="/admin" className="font-sans text-2xl font-bold text-text-inverse">
                    MeuExame<span className="text-accent ml-1 text-base -tracking-wider">+</span>
                </Link>
                <p className="mt-1 text-[10px] uppercase tracking-[0.22em] text-white/40">
                    Painel interno
                </p>
            </div>

            <nav className="flex-1 px-4">
                <ul className="flex flex-col gap-1">
                    {items
                        .filter((item) => !item.adminOnly || role === 'ADMIN')
                        .map((item) => {
                            const active =
                                item.href === '/admin'
                                    ? pathname === '/admin'
                                    : pathname.startsWith(item.href);
                            const Icon = item.icon;
                            return (
                                <li key={item.href}>
                                    <Link
                                        href={item.href}
                                        className={cn(
                                            'flex items-center gap-3 px-4 py-3 rounded-md text-sm font-medium transition',
                                            active
                                                ? 'bg-white/8 text-text-inverse'
                                                : 'text-white/60 hover:bg-white/5 hover:text-white'
                                        )}
                                    >
                                        <Icon className="h-4 w-4" />
                                        <span>{item.label}</span>
                                    </Link>
                                </li>
                            );
                        })}
                </ul>
            </nav>

            <div className="px-4 pb-6">
                <div className="bg-dark-soft border border-dark-border rounded-md p-4">
                    <p className="text-xs font-semibold text-text-inverse truncate">{userName}</p>
                    <p className="text-[11px] text-white/50 truncate">{userEmail}</p>
                    <p className="text-[10px] uppercase tracking-[0.18em] text-accent mt-2">
                        {role}
                    </p>
                    <form action={logoutAction} className="mt-3">
                        <button
                            type="submit"
                            className="w-full inline-flex items-center justify-center gap-2 h-9 rounded-full bg-white/5 hover:bg-white/10 text-xs font-semibold text-text-inverse transition"
                        >
                            <LogOut className="h-3.5 w-3.5" />
                            Sair
                        </button>
                    </form>
                </div>
            </div>
        </aside>
    );
}
