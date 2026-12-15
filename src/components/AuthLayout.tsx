import Link from 'next/link';
import { BarChart3, CheckCircle2, GraduationCap, PlayCircle, Users } from 'lucide-react';

const highlights = [
    { icon: PlayCircle, text: 'Video lessons organised into clear sections' },
    { icon: BarChart3, text: 'Track your progress lesson by lesson' },
    { icon: Users, text: 'Learn from experienced instructors' },
];

/** Split-screen layout for login/register: brand panel on large screens, form on the right. */
export function AuthLayout({
    title,
    subtitle,
    children,
    footer,
}: {
    title: string;
    subtitle: string;
    children: React.ReactNode;
    footer?: React.ReactNode;
}) {
    return (
        <div className="min-h-screen grid lg:grid-cols-[1fr_1.1fr] bg-white">
            {/* Brand panel */}
            <aside className="relative hidden lg:flex flex-col justify-between overflow-hidden bg-gradient-to-br from-primary-600 via-primary-700 to-violet-800 p-12 text-white">
                <div className="absolute inset-0 opacity-20 [background-image:radial-gradient(white_1px,transparent_1px)] [background-size:22px_22px]" aria-hidden="true" />
                <div className="absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-violet-400/30 blur-3xl" aria-hidden="true" />

                <Link href="/" className="relative flex items-center gap-2.5 w-fit">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/25 backdrop-blur">
                        <GraduationCap className="h-5 w-5" />
                    </span>
                    <span className="text-xl font-bold">LearnHub</span>
                </Link>

                <div className="relative max-w-md">
                    <h2 className="text-4xl font-bold leading-tight">Learning that fits around your life.</h2>
                    <p className="mt-4 text-lg text-primary-100">
                        Pick up where you left off, on any device, at your own pace.
                    </p>
                    <ul className="mt-10 space-y-4">
                        {highlights.map((h) => (
                            <li key={h.text} className="flex items-center gap-3">
                                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 ring-1 ring-white/20">
                                    <h.icon className="h-[18px] w-[18px]" />
                                </span>
                                <span className="text-primary-50">{h.text}</span>
                            </li>
                        ))}
                    </ul>
                </div>

                <p className="relative flex items-center gap-2 text-sm text-primary-200">
                    <CheckCircle2 className="h-4 w-4" />
                    Free to join. No credit card required.
                </p>
            </aside>

            {/* Form side */}
            <div className="flex flex-col px-4 py-8 sm:px-6 lg:px-16">
                <Link href="/" className="flex items-center gap-2 lg:hidden w-fit">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-600 text-white">
                        <GraduationCap className="h-5 w-5" />
                    </span>
                    <span className="text-lg font-bold text-slate-900">LearnHub</span>
                </Link>

                <div className="flex flex-1 items-center justify-center py-10">
                    <div className="w-full max-w-md animate-fade-up">
                        <h1 className="text-3xl font-bold text-slate-900">{title}</h1>
                        <p className="mt-2 text-slate-500">{subtitle}</p>
                        <div className="mt-8">{children}</div>
                        {footer && <div className="mt-8 text-center text-sm text-slate-600">{footer}</div>}
                    </div>
                </div>

                <p className="text-center text-xs text-slate-400">
                    © {new Date().getFullYear()} LearnHub. All rights reserved.
                </p>
            </div>
        </div>
    );
}
