'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

interface NavbarProps {
  user: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    role: string;
    status?: string;
  };
}

export default function Navbar({ user }: NavbarProps) {
  const router = useRouter();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      router.push('/');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const canCreateEvent = (user.role === 'ORGANIZER' && user.status === 'ACTIVE') || 
                         user.role === 'ADMIN' || 
                         user.role === 'SUPERADMIN';

  return (
    <header className="sticky top-4 z-40">
      <div className="mx-auto w-full max-w-7xl px-6">
        <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-black/70 px-7 py-3.5 shadow-[0_20px_60px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.18),inset_1px_0_0_rgba(255,255,255,0.12),inset_-1px_0_0_rgba(255,255,255,0.12)] backdrop-blur">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 text-lg font-medium hover:opacity-80 transition">
            <span className="flex h-9 w-9 items-center justify-center rounded-full border-strong text-neon">
              E
            </span>
            <span className="font-display text-xl tracking-tight bg-gradient-to-r from-pink-400 via-red-500 to-orange-400 bg-clip-text text-transparent">
              Eventura
            </span>
          </Link>

          {/* Right Side Nav */}
          <div className="flex items-center gap-4">
            {/* Create Event Button */}
            {canCreateEvent && (
              <Link
                href="/events/create"
                className="text-sm text-muted hover:text-white transition"
              >
                Create Event
              </Link>
            )}

            {/* Notification Bell */}
            <Link href="/notifications" className="text-muted hover:text-white transition">
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
            </Link>

            {/* User Dropdown */}
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-pink-500 via-red-500 to-orange-500 text-sm font-semibold text-white hover:opacity-90 transition"
              >
                {user.firstName.charAt(0).toUpperCase()}
              </button>

              {/* Dropdown Menu */}
              {dropdownOpen && (
                <div className="absolute right-0 mt-3 w-64 rounded-2xl border border-white/10 bg-[#1a1a1a] shadow-[0_20px_60px_rgba(0,0,0,0.7)] backdrop-blur">
                  {/* User Info */}
                  <div className="flex items-center gap-3 border-b border-white/10 p-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-pink-500 via-red-500 to-orange-500 text-sm font-semibold text-white">
                      {user.firstName.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-white truncate">
                        {user.firstName} {user.lastName}
                      </p>
                      <p className="text-xs text-muted truncate">{user.email}</p>
                    </div>
                  </div>

                  {/* Menu Items */}
                  <div className="p-2">
                    <Link
                      href="/profile"
                      className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-white hover:bg-white/10 transition"
                      onClick={() => setDropdownOpen(false)}
                    >
                      View Profile
                    </Link>
                    <Link
                      href="/settings"
                      className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-white hover:bg-white/10 transition"
                      onClick={() => setDropdownOpen(false)}
                    >
                      Settings
                    </Link>
                    <button
                      onClick={() => {
                        setDropdownOpen(false);
                        handleLogout();
                      }}
                      className="w-full flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-white hover:bg-white/10 transition text-left"
                    >
                      Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
