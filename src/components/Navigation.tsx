'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function Navigation() {
  const pathname = usePathname();

  const navItems = [
    { href: '/', label: 'Submit Agent', icon: '🚀' },
    { href: '/agents', label: 'View Agents', icon: '🤖' },
  ];

  return (
    <nav className="bg-slate-900/70 backdrop-blur border-b border-slate-800 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-14">
          {/* Logo */}
          <div className="flex items-center">
            <Link href="/" className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-md bg-emerald-500/80 flex items-center justify-center">
                <span className="text-white font-bold text-sm">B</span>
              </div>
              <div>
                <span className="text-xl font-bold text-slate-100">Bio.xyz</span>
                <span className="text-sm text-slate-400 ml-2">Launchpad Portal</span>
              </div>
            </Link>
          </div>

          <div className="flex space-x-2 sm:space-x-4">
            {navItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : 'text-slate-300 hover:text-slate-100 hover:bg-slate-800'
                  }`}
                >
                  <span>{item.icon}</span>
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>

          <div className="flex items-center space-x-3">
            <a
              href="https://docs.bio.xyz/bio"
              target="_blank"
              rel="noopener noreferrer"
              className="text-slate-300 hover:text-slate-100 text-sm font-medium"
            >
              Docs
            </a>
            <a
              href="https://bio.xyz"
              target="_blank"
              rel="noopener noreferrer"
              className="bg-emerald-600 text-white px-3 py-2 rounded-md text-sm font-medium hover:bg-emerald-700 transition-colors"
            >
              Visit Bio.xyz
            </a>
          </div>
        </div>
      </div>
    </nav>
  );
}
