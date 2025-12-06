"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { redirectToSpotifyAuthorize } from "@/lib/spotify";

// Animated Nav Link with vertical slide effect
const AnimatedNavLink = ({ href, children }: { href: string; children: React.ReactNode }) => {
  return (
    <a href={href} className="group relative inline-block overflow-hidden h-5 flex items-center text-sm">
      <div className="flex flex-col transition-transform duration-300 ease-out transform group-hover:-translate-y-1/2">
        <span className="text-gray-300">{children}</span>
        <span className="text-white">{children}</span>
      </div>
    </a>
  );
};

export default function LandingPage() {
  const [isConnecting, setIsConnecting] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [headerShapeClass, setHeaderShapeClass] = useState('rounded-full');
  const shapeTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const handleConnect = async () => {
    setIsConnecting(true);
    try {
      await redirectToSpotifyAuthorize();
    } catch (error) {
      console.error('Failed to initiate Spotify auth:', error);
      setIsConnecting(false);
    }
  };

  const toggleMenu = () => {
    setIsOpen(!isOpen);
  };

  // Navbar shape morphing effect
  useEffect(() => {
    if (shapeTimeoutRef.current) {
      clearTimeout(shapeTimeoutRef.current);
    }

    if (isOpen) {
      setHeaderShapeClass('rounded-xl');
    } else {
      shapeTimeoutRef.current = setTimeout(() => {
        setHeaderShapeClass('rounded-full');
      }, 300);
    }

    return () => {
      if (shapeTimeoutRef.current) {
        clearTimeout(shapeTimeoutRef.current);
      }
    };
  }, [isOpen]);

  const logoElement = (
    <div className="relative w-5 h-5 flex items-center justify-center">
      <span className="absolute w-1.5 h-1.5 rounded-full bg-gray-200 top-0 left-1/2 transform -translate-x-1/2 opacity-80"></span>
      <span className="absolute w-1.5 h-1.5 rounded-full bg-gray-200 left-0 top-1/2 transform -translate-y-1/2 opacity-80"></span>
      <span className="absolute w-1.5 h-1.5 rounded-full bg-gray-200 right-0 top-1/2 transform -translate-y-1/2 opacity-80"></span>
      <span className="absolute w-1.5 h-1.5 rounded-full bg-gray-200 bottom-0 left-1/2 transform -translate-x-1/2 opacity-80"></span>
    </div>
  );

  const navLinksData = [
    { label: 'About', href: '#about' },
    { label: 'Features', href: '#features' },
    { label: 'GitHub', href: 'https://github.com' },
  ];

  return (
    <div className="flex w-full flex-col min-h-screen bg-black relative overflow-hidden">
      {/* Dot Matrix Background */}
      <div className="absolute inset-0 z-0">
        <div
          className="absolute inset-0 opacity-30 animate-fadeIn"
          style={{
            backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.8) 1px, transparent 1px)',
            backgroundSize: '30px 30px',
          }}
        />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(0,0,0,0.9)_0%,_transparent_100%)]" />
        <div className="absolute top-0 left-0 right-0 h-1/3 bg-gradient-to-b from-black to-transparent" />
      </div>

      {/* Content */}
      <div className="relative z-10 flex flex-col flex-1">
        {/* Navbar with shape morphing */}
        <header className={`fixed top-6 left-1/2 transform -translate-x-1/2 z-20 flex flex-col items-center pl-6 pr-6 py-3 backdrop-blur-sm ${headerShapeClass} border border-[#333] bg-[#1f1f1f57] w-[calc(100%-2rem)] sm:w-auto transition-[border-radius] duration-300 ease-in-out`}>
          <div className="flex items-center justify-between w-full gap-x-6 sm:gap-x-8">
            {/* Logo */}
            <div className="flex items-center">
              {logoElement}
            </div>

            {/* Nav Links - Desktop with animation */}
            <nav className="hidden sm:flex items-center space-x-6 text-sm">
              {navLinksData.map((link) => (
                <AnimatedNavLink key={link.href} href={link.href}>
                  {link.label}
                </AnimatedNavLink>
              ))}
            </nav>

            {/* Connect Button with glow effect */}
            <div className="hidden sm:block relative group">
              <div className="absolute inset-0 -m-2 rounded-full bg-gray-100 opacity-40 filter blur-lg pointer-events-none transition-all duration-300 ease-out group-hover:opacity-60 group-hover:blur-xl group-hover:-m-3"></div>
              <button
                onClick={handleConnect}
                disabled={isConnecting}
                className="relative z-10 px-4 py-2 text-xs sm:text-sm font-semibold text-black bg-gradient-to-br from-gray-100 to-gray-300 rounded-full hover:from-gray-200 hover:to-gray-400 transition-all duration-200 disabled:opacity-50">
                {isConnecting ? 'Connecting...' : 'Connect Spotify'}
              </button>
            </div>

            {/* Mobile Menu Button */}
            <button className="sm:hidden flex items-center justify-center w-8 h-8 text-gray-300 focus:outline-none" onClick={toggleMenu} aria-label={isOpen ? 'Close Menu' : 'Open Menu'}>
              {isOpen ? (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
              ) : (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16"></path></svg>
              )}
            </button>
          </div>

          {/* Mobile Menu */}
          <div className={`sm:hidden flex flex-col items-center w-full transition-all ease-in-out duration-300 overflow-hidden ${isOpen ? 'max-h-[1000px] opacity-100 pt-4' : 'max-h-0 opacity-0 pt-0 pointer-events-none'}`}>
            <nav className="flex flex-col items-center space-y-4 text-base w-full">
              {navLinksData.map((link) => (
                <a key={link.href} href={link.href} className="text-gray-300 hover:text-white transition-colors w-full text-center">
                  {link.label}
                </a>
              ))}
            </nav>
            <div className="flex flex-col items-center space-y-4 mt-4 w-full">
              <button
                onClick={handleConnect}
                disabled={isConnecting}
                className="px-4 py-2 text-sm font-semibold text-black bg-gradient-to-br from-gray-100 to-gray-300 rounded-full hover:from-gray-200 hover:to-gray-400 transition-all duration-200 w-full disabled:opacity-50">
                {isConnecting ? 'Connecting...' : 'Connect Spotify'}
              </button>
            </div>
          </div>
        </header>

        {/* Hero Section */}
        <div className="flex flex-1 items-center justify-center">
          <div className="w-full max-w-sm px-4 text-center">
            <div className="space-y-6">
              <div className="space-y-1">
                <h1 className="text-[2.5rem] font-bold leading-[1.1] tracking-tight text-white">
                  Welcome to
                </h1>
                <h1 className="text-[2.5rem] font-bold leading-[1.1] tracking-tight">
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-emerald-600">
                    Prism
                  </span>
                </h1>
                <p className="text-[1.25rem] text-white/70 font-light pt-2">
                  Visualize your audio dimension
                </p>
              </div>

              <div className="pt-4">
                <button
                  onClick={handleConnect}
                  disabled={isConnecting}
                  className="w-full rounded-full bg-white text-black font-medium py-3 hover:bg-white/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {isConnecting ? (
                    <>
                      <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Connecting...
                    </>
                  ) : (
                    <>Connect Music Library →</>
                  )}
                </button>
              </div>

              <p className="text-xs text-white/40 pt-10">
                Open source music visualization. By connecting, you agree to Spotify's{' '}
                <Link href="https://www.spotify.com/legal/privacy-policy/" className="underline text-white/40 hover:text-white/60 transition-colors">
                  Privacy Policy
                </Link>.
              </p>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 0.3; }
        }
        .animate-fadeIn {
          animation: fadeIn 2s ease-in-out;
        }
      `}</style>
    </div>
  );
}