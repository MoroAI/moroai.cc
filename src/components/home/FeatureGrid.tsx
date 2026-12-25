import React from 'react';
import MiGuardPlayground from './MiGuardPlayground';
import SbomTamperPlayground from './SbomTamperPlayground';
import SubsystemVault from './SubsystemVault';

export default function FeatureGrid() {
  return (
    <section className="py-24 sm:py-32 bg-dark-950 relative overflow-hidden" id="features">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Sharp Wedge Header */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <span className="text-xs sm:text-sm font-mono font-bold tracking-widest text-cyan-300 uppercase bg-cyan-500/10 border border-cyan-500/25 px-3.5 py-1 rounded-full mb-4 inline-block">
            2 of 19 Subsystems · Live Wedge
          </span>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight mb-5">
            Two Live Wedges.{' '}
            <span className="bg-gradient-to-r from-cyan-400 via-sky-300 to-emerald-400 bg-clip-text text-transparent">
              Seventeen Frozen Until Earned.
            </span>
          </h2>
          <p className="text-base sm:text-lg text-gray-300 leading-relaxed">
            Don&apos;t take our word for it. Drag the MI Guard threshold, tamper with a live SHA-256
            provenance chain, and X-ray why the other 17 subsystems sit behind a scope gate.
          </p>
        </div>

        {/* Side-by-Side Live Interactive Wedge Playgrounds */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 lg:gap-8 items-stretch">
          <MiGuardPlayground />
          <SbomTamperPlayground />
        </div>

        {/* Dramatic 17-of-19 Interactive Scope Vault */}
        <SubsystemVault />
      </div>
    </section>
  );
}
