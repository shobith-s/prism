"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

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
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [headerShapeClass, setHeaderShapeClass] = useState('rounded-full');
  const shapeTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const handleGetStarted = () => {
    router.push('/dashboard/string-theory');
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
      <span className="absolute w-1.5 h-1.5 rounded-full bg-emerald-400 top-0 left-1/2 transform -translate-x-1/2 opacity-80"></span>
      <span className="absolute w-1.5 h-1.5 rounded-full bg-cyan-400 left-0 top-1/2 transform -translate-y-1/2 opacity-80"></span>
      <span className="absolute w-1.5 h-1.5 rounded-full bg-purple-400 right-0 top-1/2 transform -translate-y-1/2 opacity-80"></span>
      <span className="absolute w-1.5 h-1.5 rounded-full bg-pink-400 bottom-0 left-1/2 transform -translate-x-1/2 opacity-80"></span>
    </div>
  );

  const navLinksData = [
    { label: 'About', href: '#about' },
    { label: 'Features', href: '#features' },
    { label: 'GitHub', href: 'https://github.com' },
  ];

  return (
    <div className="flex w-full flex-col min-h-screen bg-black relative overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 z-0">
        <div
          className="absolute inset-0 opacity-20 animate-fadeIn"
          style={{
            backgroundImage: 'radial-gradient(circle, rgba(16,185,129,0.4) 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }}
        />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(0,0,0,0.8)_0%,_transparent_100%)]" />
        <div className="absolute top-0 left-0 right-0 h-1/2 bg-gradient-to-b from-black via-black/50 to-transparent" />

        {/* Floating orbs */}
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl animate-pulse delay-1000"></div>
      </div>

      {/* Content */}
      <div className="relative z-10 flex flex-col flex-1">
        {/* Navbar with shape morphing */}
        <header className={`fixed top-6 left-1/2 transform -translate-x-1/2 z-20 flex flex-col items-center pl-6 pr-6 py-3 backdrop-blur-sm ${headerShapeClass} border border-white/10 bg-black/40 w-[calc(100%-2rem)] sm:w-auto transition-[border-radius] duration-300 ease-in-out`}>
          <div className="flex items-center justify-between w-full gap-x-6 sm:gap-x-8">
            {/* Logo */}
            <div className="flex items-center gap-2">
              {logoElement}
              <span className="text-white font-semibold">String Theory</span>
            </div>

            {/* Nav Links - Desktop with animation */}
            <nav className="hidden sm:flex items-center space-x-6 text-sm">
              {navLinksData.map((link) => (
                <AnimatedNavLink key={link.href} href={link.href}>
                  {link.label}
                </AnimatedNavLink>
              ))}
            </nav>

            {/* Get Started Button with glow effect */}
            <div className="hidden sm:block relative group">
              <div className="absolute inset-0 -m-2 rounded-full bg-emerald-400 opacity-40 filter blur-lg pointer-events-none transition-all duration-300 ease-out group-hover:opacity-60 group-hover:blur-xl group-hover:-m-3"></div>
              <button
                onClick={handleGetStarted}
                className="relative z-10 px-4 py-2 text-xs sm:text-sm font-semibold text-black bg-gradient-to-br from-emerald-400 to-cyan-500 rounded-full hover:from-emerald-300 hover:to-cyan-400 transition-all duration-200">
                Get Started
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
                onClick={handleGetStarted}
                className="px-4 py-2 text-sm font-semibold text-black bg-gradient-to-br from-emerald-400 to-cyan-500 rounded-full hover:from-emerald-300 hover:to-cyan-400 transition-all duration-200 w-full">
                Get Started
              </button>
            </div>
          </div>
        </header>

        {/* Hero Section */}
        <div className="flex flex-1 items-center justify-center">
          <div className="w-full max-w-2xl px-4 text-center">
            <div className="space-y-8">
              <div className="space-y-4">
                <h1 className="text-5xl md:text-7xl font-bold leading-[1.1] tracking-tight">
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-cyan-500 to-purple-600">
                    String Theory
                  </span>
                </h1>
                <p className="text-xl md:text-2xl text-white/70 font-light">
                  Bio-Reactive 11-Dimensional Music Visualization
                </p>
                <p className="text-base text-white/50 max-w-xl mx-auto">
                  Experience Indian music like never before. Advanced audio analysis meets stunning GLSL shaders to create unearthly visualizations.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-4">
                <button
                  onClick={handleGetStarted}
                  className="w-full sm:w-auto px-8 py-4 rounded-full bg-gradient-to-r from-emerald-400 to-cyan-500 text-black font-semibold text-lg hover:from-emerald-300 hover:to-cyan-400 transition-all duration-200 shadow-lg shadow-emerald-500/50">
                  Launch Visualization →
                </button>
                <a
                  href="#features"
                  className="w-full sm:w-auto px-8 py-4 rounded-full border-2 border-white/20 text-white font-semibold text-lg hover:bg-white/10 transition-all duration-200">
                  Learn More
                </a>
              </div>

              {/* Features Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-12">
                <div className="p-6 rounded-xl bg-white/5 border border-white/10 backdrop-blur-sm">
                  <div className="text-3xl mb-2">🎵</div>
                  <h3 className="text-white font-semibold mb-2">JioSaavn Integration</h3>
                  <p className="text-white/60 text-sm">Access 320kbps Indian music. Full songs, not previews.</p>
                </div>
                <div className="p-6 rounded-xl bg-white/5 border border-white/10 backdrop-blur-sm">
                  <div className="text-3xl mb-2">🧠</div>
                  <h3 className="text-white font-semibold mb-2">Essentia.js Analysis</h3>
                  <p className="text-white/60 text-sm">AI-powered spectral analysis. Real-time feature extraction.</p>
                </div>
                <div className="p-6 rounded-xl bg-white/5 border border-white/10 backdrop-blur-sm">
                  <div className="text-3xl mb-2">🌌</div>
                  <h3 className="text-white font-semibold mb-2">GLSL Shaders</h3>
                  <p className="text-white/60 text-sm">11D string physics. GPU-accelerated rendering.</p>
                </div>
              </div>

              <p className="text-xs text-white/40 pt-10">
                Open source music visualization platform. Zero cost, no API limits.{' '}
                <Link href="https://github.com" className="underline text-white/40 hover:text-white/60 transition-colors">
                  View on GitHub
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 0.2; }
        }
        .animate-fadeIn {
          animation: fadeIn 2s ease-in-out;
        }
      `}</style>
    </div>
  );
}