import React from 'react';
import { Layers, Bot, Terminal, Trophy, type LucideIcon } from 'lucide-react';
import { SpotlightCard } from './ui/SpotlightCard';
import { statsData } from '../data/portfolioData';
import type { StatMetric } from '../types';

// The content file stores the icon as a name so it stays data: a React component
// in portfolioData.ts would drag the icon set into any consumer that only wants
// the numbers (including the build scripts).
const ICONS: Record<StatMetric['icon'], LucideIcon> = {
  layers: Layers,
  bot: Bot,
  terminal: Terminal,
  trophy: Trophy,
};

export const StatsSection: React.FC = () => {
  return (
    <section className="relative w-full bg-[#0a0a0a] text-white py-16 px-6 md:px-12 lg:px-16 overflow-hidden border-y border-white/5">
      <div className="max-w-[1200px] mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {statsData.map((stat, idx) => {
            const IconComp = ICONS[stat.icon];
            return (
              <SpotlightCard
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: idx * 0.1 }}
                className="liquid-glass panel-accent rounded-3xl border border-white/10"
              >
                <div className="p-6 h-full flex flex-col justify-between">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-[#89AACC]">
                      <IconComp className="w-5 h-5" />
                    </div>
                    <span className="text-[11px] font-mono text-neutral-400 uppercase tracking-wider">Metric 0{idx + 1}</span>
                  </div>

                  <div>
                    <div className="text-4xl sm:text-5xl font-display italic text-white tracking-tight mb-1 accent-text">
                      {stat.value}
                    </div>
                    <div className="text-sm font-body font-semibold text-white mb-1">
                      {stat.label}
                    </div>
                    <p className="text-xs font-body font-light text-neutral-400 leading-relaxed">
                      {stat.description}
                    </p>
                  </div>
                </div>
              </SpotlightCard>
            );
          })}
        </div>
      </div>
    </section>
  );
};
