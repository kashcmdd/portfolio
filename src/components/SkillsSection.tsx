import React, { useState } from 'react';
import { motion } from 'motion/react';
import { HlsVideoBackground } from './HlsVideoBackground';
import { warriorDetails } from '../data/portfolioData';
import {
  Code2,
  Bot,
  Server,
  Database,
  Gauge,
  CalendarClock,
  TestTube,
  Film,
  ChevronDown,
} from 'lucide-react';

interface SkillData {
  id: string;
  icon: React.ElementType;
  tags: string[];
  title: string;
  body: string;
}

/**
 * One skill card. On phones the body is clamped to three lines and a toggle
 * reveals the rest, which keeps eight long cards from becoming an endless
 * scroll; at md and above the copy is always open and the toggle disappears,
 * so the desktop scan is unchanged.
 */
const SkillCard: React.FC<{ item: SkillData; index: number }> = ({ item, index }) => {
  const [expanded, setExpanded] = useState(false);
  const IconComp = item.icon;
  const bodyId = `skill-${item.id}-body`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 30, filter: 'blur(8px)' }}
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={{ once: true }}
      transition={{ duration: 0.7, delay: 0.2 + index * 0.12 }}
      className="liquid-glass panel-accent rounded-[1.25rem] p-6 md:min-h-[350px] flex flex-col justify-between hover:bg-white/10 transition-all duration-300 group border border-white/10 hover:border-white/25"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="w-[44px] h-[44px] rounded-[0.75rem] liquid-glass flex items-center justify-center shrink-0 shadow-inner group-hover:scale-105 transition-transform">
          <IconComp className="h-5 w-5 text-white" />
        </div>

        <div className="flex flex-wrap justify-end gap-1 max-w-[70%]">
          {item.tags.map((tag) => (
            <span
              key={tag}
              className="liquid-glass rounded-full px-2.5 py-0.5 text-[11px] text-neutral-300 font-body whitespace-nowrap"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>

      <div className="flex-1" />

      <div className="mt-6">
        <h3 className="font-display italic text-white text-2xl sm:text-3xl tracking-tight leading-tight mb-2">
          {item.title}
        </h3>

        <p
          id={bodyId}
          className={`text-xs sm:text-sm text-neutral-300 font-body font-light leading-relaxed ${
            expanded ? '' : 'line-clamp-3'
          } md:line-clamp-none`}
        >
          {item.body}
        </p>

        <button
          type="button"
          aria-expanded={expanded}
          aria-controls={bodyId}
          onClick={() => setExpanded((value) => !value)}
          className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-[#89AACC] transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#89AACC] md:hidden"
        >
          {expanded ? 'Show less' : 'Read more'}
          <ChevronDown
            className={`h-3 w-3 transition-transform ${expanded ? 'rotate-180' : ''}`}
          />
        </button>
      </div>
    </motion.div>
  );
};

export const SkillsSection: React.FC = () => {
  const skills = [
    {
      id: 'fullstack-web',
      icon: Code2,
      tags: ['React 19', 'Next.js', 'TypeScript', 'Tailwind CSS'],
      title: 'Full-Stack Web Dev',
      body: 'Building fast, responsive single-page and server-rendered web applications with clean component structure, state management, and pixel-perfect UI execution.',
    },
    {
      id: 'discord-bots',
      icon: Bot,
      tags: ['Discord.js v14', 'Custom Bots', 'Slash Commands', 'Automation'],
      title: 'Discord Bot Dev',
      body: 'Architecting high-uptime Discord bots with modular event handlers, database synchronization, interactive buttons, select menus, and real-time dashboard integrations.',
    },
    {
      id: 'rest-apis',
      icon: Server,
      tags: ['Node.js', 'Express.js', 'REST APIs', 'JWT Auth'],
      title: 'REST API & Backend',
      body: 'Designing scalable backend microservices, secure REST endpoints, middleware auth pipelines, rate limiting, and seamless data payload formatting.',
    },
    {
      id: 'cloud-db',
      icon: Database,
      tags: ['PostgreSQL', 'Redis', 'SQLite', 'Docker'],
      title: 'Databases & Cloud Ops',
      body: 'Configuring relational and caching layers, containerized deployments, automated CI pipelines, and live server health telemetry.',
    },
    {
      id: 'performance',
      icon: Gauge,
      tags: ['Vite', 'Code Splitting', 'WebP', 'Lazy Loading'],
      title: 'Web Performance',
      body: 'Trimming what ships before anyone is asked to look at it: vendor chunking, heavy libraries loaded on demand, modern image formats, and fonts that never block first paint.',
    },
    {
      id: 'python-jobs',
      icon: CalendarClock,
      tags: ['Python', 'FastAPI', 'APScheduler', 'Alembic'],
      title: 'Python & Background Jobs',
      body: 'Services that keep running unattended: concurrency-locked schedulers, versioned schema migrations, and system-attributed writes that stay auditable months later.',
    },
    {
      id: 'testing',
      icon: TestTube,
      tags: ['pytest', 'pytest-asyncio', 'Fixture Design', 'Regression Tests'],
      title: 'Automated Testing',
      body: 'Proof before trust: async test suites around API routes and the scheduled job, shared fixtures instead of copy-pasted setup, and failures that name the assertion first.',
    },
    {
      id: 'motion-media',
      icon: Film,
      tags: ['GSAP', 'Motion', 'HLS Streaming', 'Scroll Animation'],
      title: 'Motion & Media',
      body: 'Interfaces that move without stalling: once-only scroll reveals, transforms kept on the GPU, and video backgrounds streamed in segments instead of loading whole files.',
    },
  ];

  return (
    <section
      id="skills"
      className="relative w-full min-h-screen bg-[#0a0a0a] text-white overflow-hidden flex flex-col justify-between py-24"
    >
      {/* Background Video. Self-hosted and re-encoded: the clip this replaced was
          a 20.7 MB remote mp4, and the HLS source above it was never public. */}
      <HlsVideoBackground
        fallbackSource={`${import.meta.env.BASE_URL}video/skills.mp4`}
        poster={`${import.meta.env.BASE_URL}video/skills.jpg`}
      />

      {/* Dark overlay for text readability */}
      <div className="absolute inset-0 bg-black/40 z-[1] pointer-events-none" />

      {/* Content Layer (z-10) */}
        <div className="relative z-10 px-6 md:px-12 lg:px-20 flex flex-col min-h-screen max-w-7xl mx-auto w-full">
          {/* Header */}
          <div>
          {/* Kicker */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-xs font-body text-neutral-400 mb-6 uppercase tracking-[0.22em] font-medium flex items-center gap-2"
          >
              <span className="w-8 h-px bg-neutral-700" />
              SKILLS & WHAT I DO
            </motion.div>

          {/* Heading */}
          <motion.h2
            initial={{ opacity: 0, y: 20, filter: 'blur(10px)' }}
            whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="font-display italic text-white text-5xl sm:text-6xl md:text-7xl lg:text-[6rem] leading-[0.9] tracking-[-3px]"
          >
            Engineering
            <br />
            evolved
          </motion.h2>
        </div>

        {/* Skill Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-12 mb-6">
          {skills.map((item, idx) => (
            <SkillCard key={item.id} item={item} index={idx} />
          ))}
        </div>

        {/* Footer info line */}
        <div className="mt-auto flex flex-col sm:flex-row items-center justify-between pt-6 border-t border-white/10 text-xs font-body text-neutral-400 gap-4">
          <div>
            {warriorDetails.name.toUpperCase()} · FULL-STACK & DISCORD BOT ARCHITECTURE
          </div>
          <div className="flex items-center gap-6">
            <span className="hover:text-white cursor-pointer transition-colors">Clean Code</span>
            <span className="hover:text-white cursor-pointer transition-colors">High Uptime</span>
            <span className="hover:text-white cursor-pointer transition-colors">Modern UI/UX</span>
          </div>
        </div>
      </div>
    </section>
  );
};
