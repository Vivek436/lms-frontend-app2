'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
    BookOpen, Users, GraduationCap, ClipboardList, LayoutDashboard, Layers, FileText, TrendingUp,
    BookMarked, LogOut, User, Menu, X, BarChart3, ChevronDown, PlusCircle, Compass, MoreHorizontal, type LucideIcon,
} from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { NotificationBell } from '@/components/NotificationBell'
import { cn } from '@/lib/utils'

type NavItem = { href: string; label: string; icon: LucideIcon }

const adminNavItems: NavItem[] = [
    { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/courses', label: 'Courses', icon: BookOpen },
    { href: '/students', label: 'Students', icon: Users },
    { href: '/instructors', label: 'Instructors', icon: GraduationCap },
    { href: '/enrollments', label: 'Enrollments', icon: ClipboardList },
    { href: '/sections', label: 'Sections', icon: Layers },
    { href: '/lessons', label: 'Lessons', icon: BookMarked },
    { href: '/resources', label: 'Resources', icon: FileText },
    { href: '/progress', label: 'Progress', icon: TrendingUp },
]

const studentNavItems: NavItem[] = [
    { href: '/learn', label: 'My Learning', icon: BookOpen },
    { href: '/learn/dashboard', label: 'Dashboard', icon: BarChart3 },
    { href: '/learn/browse', label: 'Browse Courses', icon: Compass },
]

const instructorNavItems: NavItem[] = [
    { href: '/instructor', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/courses', label: 'My Courses', icon: BookOpen },
    { href: '/courses/new', label: 'Create Course', icon: PlusCircle },
    { href: '/sections', label: 'Sections', icon: Layers },
    { href: '/lessons', label: 'Lessons', icon: BookMarked },
    { href: '/enrollments', label: 'My Students', icon: Users },
]

/** How many links fit in the desktop bar before the rest go into "More" */
const MAX_VISIBLE = 5

/**
 * The active link is the one whose href is the longest prefix of the current path,
 * so /courses/123/edit highlights "Courses" but /courses/new highlights "Create Course".
 */
function getActiveHref(pathname: string, items: NavItem[]) {
    let best: string | null = null
    for (const item of items) {
        const matches = pathname === item.href || pathname.startsWith(item.href + '/')
        if (matches && (!best || item.href.length > best.length)) best = item.href
    }
    return best
}

function profileHref(role?: string) {
    if (role === 'admin') return '/admin/profile'
    if (role === 'instructor') return '/instructor/profile'
    return '/learn/profile'
}

function homeHref(role?: string) {
    if (role === 'admin') return '/admin'
    if (role === 'instructor') return '/instructor'
    if (role === 'student') return '/learn'
    return '/'
}

function initials(first?: string, last?: string) {
    return `${first?.[0] ?? ''}${last?.[0] ?? ''}`.toUpperCase() || '?'
}

/** Closes a popover when clicking outside it or pressing Escape */
function useDismiss(open: boolean, close: () => void) {
    const ref = useRef<HTMLDivElement>(null)
    useEffect(() => {
        if (!open) return
        const onClick = (e: MouseEvent) => {
            if (ref.current && !ref.current.contains(e.target as Node)) close()
        }
        const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close()
        document.addEventListener('mousedown', onClick)
        document.addEventListener('keydown', onKey)
        return () => {
            document.removeEventListener('mousedown', onClick)
            document.removeEventListener('keydown', onKey)
        }
    }, [open, close])
    return ref
}

export function Navbar() {
    const pathname = usePathname() || '/'
    const { user, logout, isLoading } = useAuth()
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
    const [userMenuOpen, setUserMenuOpen] = useState(false)
    const [moreOpen, setMoreOpen] = useState(false)
    const [scrolled, setScrolled] = useState(false)

    const userMenuRef = useDismiss(userMenuOpen, () => setUserMenuOpen(false))
    const moreRef = useDismiss(moreOpen, () => setMoreOpen(false))

    // Close every menu when the route changes
    useEffect(() => {
        setMobileMenuOpen(false)
        setUserMenuOpen(false)
        setMoreOpen(false)
    }, [pathname])

    // Subtle shadow once the page scrolls
    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 4)
        onScroll()
        window.addEventListener('scroll', onScroll, { passive: true })
        return () => window.removeEventListener('scroll', onScroll)
    }, [])

    // Lock scroll and allow Escape while the mobile menu is open
    useEffect(() => {
        if (!mobileMenuOpen) return
        const previous = document.body.style.overflow
        document.body.style.overflow = 'hidden'
        const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMobileMenuOpen(false)
        document.addEventListener('keydown', onKey)
        return () => {
            document.body.style.overflow = previous
            document.removeEventListener('keydown', onKey)
        }
    }, [mobileMenuOpen])

    const navItems: NavItem[] = !user
        ? []
        : user.role === 'admin'
            ? adminNavItems
            : user.role === 'instructor'
                ? instructorNavItems
                : studentNavItems

    const activeHref = getActiveHref(pathname, navItems)
    const visibleItems = navItems.slice(0, MAX_VISIBLE)
    const overflowItems = navItems.slice(MAX_VISIBLE)
    const overflowActive = overflowItems.some((i) => i.href === activeHref)

    return (
        <header
            className={cn(
                'sticky top-0 z-50 border-b bg-white/85 backdrop-blur-lg supports-[backdrop-filter]:bg-white/75 transition-shadow',
                scrolled ? 'border-slate-200 shadow-soft' : 'border-transparent'
            )}
        >
            <nav className="mx-auto w-full max-w-7xl px-3 sm:px-6 lg:px-8">
                <div className="flex h-16 items-center justify-between gap-4">
                    {/* Logo */}
                    <Link href={homeHref(user?.role)} className="flex items-center gap-2.5 shrink-0 group">
                        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 text-white shadow-glow transition-transform group-hover:scale-105">
                            <GraduationCap className="h-5 w-5" />
                        </span>
                        <span className="text-lg font-bold tracking-tight text-slate-900">
                            Learn<span className="text-primary-600">Hub</span>
                        </span>
                    </Link>

                    {/* Desktop navigation */}
                    {navItems.length > 0 && (
                        <div className="hidden lg:flex flex-1 items-center justify-center gap-1">
                            {visibleItems.map((item) => (
                                <DesktopLink key={item.href} item={item} active={item.href === activeHref} />
                            ))}

                            {overflowItems.length > 0 && (
                                <div className="relative" ref={moreRef}>
                                    <button
                                        type="button"
                                        onClick={() => setMoreOpen((o) => !o)}
                                        aria-expanded={moreOpen}
                                        aria-haspopup="menu"
                                        className={cn(
                                            'flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                                            overflowActive || moreOpen
                                                ? 'bg-primary-50 text-primary-700'
                                                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                                        )}
                                    >
                                        <MoreHorizontal className="h-4 w-4" />
                                        More
                                        <ChevronDown className={cn('h-3.5 w-3.5 transition-transform', moreOpen && 'rotate-180')} />
                                    </button>
                                    {moreOpen && (
                                        <div role="menu" className="absolute right-0 top-full mt-2 w-52 rounded-xl border border-slate-200 bg-white p-1.5 shadow-card animate-slide-down">
                                            {overflowItems.map((item) => {
                                                const Icon = item.icon
                                                const active = item.href === activeHref
                                                return (
                                                    <Link
                                                        key={item.href}
                                                        href={item.href}
                                                        role="menuitem"
                                                        className={cn(
                                                            'flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors',
                                                            active ? 'bg-primary-50 text-primary-700 font-medium' : 'text-slate-700 hover:bg-slate-50'
                                                        )}
                                                    >
                                                        <Icon className="h-4 w-4 text-slate-400" />
                                                        {item.label}
                                                    </Link>
                                                )
                                            })}
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    )}

                    {/* Right side */}
                    <div className="flex items-center gap-2">
                        {/* Notifications (all screen sizes) */}
                        {user && !isLoading && <NotificationBell />}
                        {isLoading ? (
                            <div className="h-9 w-24 rounded-xl bg-slate-100 animate-pulse" />
                        ) : user ? (
                            <div className="relative hidden lg:block" ref={userMenuRef}>
                                <button
                                    type="button"
                                    onClick={() => setUserMenuOpen((o) => !o)}
                                    aria-expanded={userMenuOpen}
                                    aria-haspopup="menu"
                                    className="flex items-center gap-2.5 rounded-xl py-1.5 pl-1.5 pr-2.5 hover:bg-slate-100 transition-colors"
                                >
                                    <Avatar first={user.firstName} last={user.lastName} />
                                    <span className="hidden xl:flex flex-col items-start leading-tight">
                                        <span className="text-sm font-semibold text-slate-800 max-w-[140px] truncate">
                                            {user.firstName} {user.lastName}
                                        </span>
                                        <span className="text-xs text-slate-500 capitalize">{user.role}</span>
                                    </span>
                                    <ChevronDown className={cn('h-4 w-4 text-slate-400 transition-transform', userMenuOpen && 'rotate-180')} />
                                </button>

                                {userMenuOpen && (
                                    <div role="menu" className="absolute right-0 top-full mt-2 w-64 rounded-xl border border-slate-200 bg-white p-1.5 shadow-card animate-slide-down">
                                        <div className="flex items-center gap-3 px-3 py-3">
                                            <Avatar first={user.firstName} last={user.lastName} size="lg" />
                                            <div className="min-w-0">
                                                <p className="text-sm font-semibold text-slate-900 truncate">{user.firstName} {user.lastName}</p>
                                                <p className="text-xs text-slate-500 truncate">{user.email}</p>
                                            </div>
                                        </div>
                                        <div className="my-1 h-px bg-slate-100" />
                                        <Link
                                            href={profileHref(user.role)}
                                            role="menuitem"
                                            className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
                                        >
                                            <User className="h-4 w-4 text-slate-400" />
                                            My profile
                                        </Link>
                                        <button
                                            type="button"
                                            role="menuitem"
                                            onClick={logout}
                                            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                                        >
                                            <LogOut className="h-4 w-4" />
                                            Log out
                                        </button>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div className="flex items-center gap-2">
                                <Link
                                    href="/login"
                                    className="hidden sm:inline-flex h-9 items-center rounded-xl px-4 text-sm font-medium text-slate-700 hover:bg-slate-100 transition-colors"
                                >
                                    Log in
                                </Link>
                                <Link
                                    href="/register"
                                    className="inline-flex h-9 items-center rounded-xl bg-primary-600 px-4 text-sm font-medium text-white shadow-sm hover:bg-primary-700 transition-colors"
                                >
                                    Get started
                                </Link>
                            </div>
                        )}

                        {/* Mobile menu button */}
                        {user && (
                            <button
                                type="button"
                                onClick={() => setMobileMenuOpen((o) => !o)}
                                className="lg:hidden flex h-10 w-10 items-center justify-center rounded-xl text-slate-600 hover:bg-slate-100 transition-colors"
                                aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
                                aria-expanded={mobileMenuOpen}
                            >
                                {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                            </button>
                        )}
                    </div>
                </div>
            </nav>

            {/* Mobile drawer */}
            {mobileMenuOpen && user && (
                <div className="lg:hidden">
                    <div
                        className="fixed inset-0 top-16 z-40 bg-slate-900/40 backdrop-blur-sm animate-fade-in"
                        onClick={() => setMobileMenuOpen(false)}
                        aria-hidden="true"
                    />
                   <div
  className="fixed inset-x-0 top-16 z-40 flex flex-col bg-white animate-slide-down overflow-hidden"
  style={{
    height: 'calc(100dvh - 4rem)',
    maxWidth: '100vw',
  }}
>
                        <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4">
                            <Avatar first={user.firstName} last={user.lastName} size="lg" />
                            <div className="min-w-0">
                                <p className="font-semibold text-slate-900 truncate">{user.firstName} {user.lastName}</p>
                                <p className="text-sm text-slate-500 truncate">{user.email}</p>
                            </div>
                            <span className="ml-auto rounded-full bg-primary-50 px-2.5 py-0.5 text-xs font-medium capitalize text-primary-700">
                                {user.role}
                            </span>
                        </div>

                        <div className="flex-1 overflow-y-auto p-3">
                            {navItems.map((item) => {
                                const Icon = item.icon
                                const active = item.href === activeHref
                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        className={cn(
                                            'flex items-center gap-3 rounded-xl px-4 py-3 text-[15px] transition-colors',
                                            active ? 'bg-primary-50 text-primary-700 font-semibold' : 'text-slate-700 hover:bg-slate-50'
                                        )}
                                    >
                                        <Icon className={cn('h-5 w-5', active ? 'text-primary-600' : 'text-slate-400')} />
                                        {item.label}
                                    </Link>
                                )
                            })}
                        </div>

                        <div className="border-t border-slate-100 p-3 space-y-1">
                            <Link
                                href={profileHref(user.role)}
                                className="flex items-center gap-3 rounded-xl px-4 py-3 text-slate-700 hover:bg-slate-50 transition-colors"
                            >
                                <User className="h-5 w-5 text-slate-400" />
                                My profile
                            </Link>
                            <button
                                type="button"
                                onClick={logout}
                                className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-red-600 hover:bg-red-50 transition-colors"
                            >
                                <LogOut className="h-5 w-5" />
                                Log out
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </header>
    )
}

function DesktopLink({ item, active }: { item: NavItem; active: boolean }) {
    const Icon = item.icon
    return (
        <Link
            href={item.href}
            aria-current={active ? 'page' : undefined}
            className={cn(
                'flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                active ? 'bg-primary-50 text-primary-700' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            )}
        >
            <Icon className={cn('h-4 w-4', active ? 'text-primary-600' : 'text-slate-400')} />
            {item.label}
        </Link>
    )
}

function Avatar({ first, last, size = 'md' }: { first?: string; last?: string; size?: 'md' | 'lg' }) {
    return (
        <span
            className={cn(
                'relative flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary-500 to-violet-600 font-semibold text-white',
                size === 'lg' ? 'h-10 w-10 text-sm' : 'h-8 w-8 text-xs'
            )}
        >
            {initials(first, last)}
        </span>
    )
}
