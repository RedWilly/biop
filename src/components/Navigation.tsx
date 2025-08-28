'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

/**
 * Navigation component for the Bio.xyz Launchpad Portal
 */
export default function Navigation() {
  const pathname = usePathname();

  const navItems = [
    { href: '/', label: 'Submit Agent', icon: '🚀' },
    { href: '/agents', label: 'View Agents', icon: '🤖' },
  ];

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo and Brand */}
          <div className="flex items-center">
            <Link href="/" className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">B</span>
              </div>
              <div>
                <span className="text-xl font-bold text-gray-900">Bio.xyz</span>
                <span className="text-sm text-gray-500 ml-2">Launchpad Portal</span>
              </div>
            </Link>
          </div>

          {/* Navigation Links */}
          <div className="flex space-x-8">
            {navItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-blue-100 text-blue-700'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  }`}
                >
                  <span>{item.icon}</span>
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>

          {/* External Links */}
          <div className="flex items-center space-x-4">
            <a
              href="https://docs.bio.xyz/bio"
              target="_blank"
              rel="noopener noreferrer"
              className="text-gray-600 hover:text-gray-900 text-sm font-medium"
            >
              Docs
            </a>
            <a
              href="https://bio.xyz"
              target="_blank"
              rel="noopener noreferrer"
              className="bg-blue-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-blue-700 transition-colors"
            >
              Visit Bio.xyz
            </a>
          </div>
        </div>
      </div>
    </nav>
  );
}
