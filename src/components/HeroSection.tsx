import React, { useState } from 'react';
import { ArrowRight, Search, MapPin, Sparkles } from 'lucide-react';
import { Button } from './ui/button';
import { AnimatedGroup } from './ui/animated-group';
import { motion } from 'motion/react';
import { cn } from './ui/utils';

interface HeroSectionProps {
  onUploadClick: () => void;
  onReportClick: () => void;
  onMapClick: () => void;
}

const transitionVariants = {
  item: {
    hidden: {
      opacity: 0,
      filter: 'blur(12px)',
      y: 12,
    },
    visible: {
      opacity: 1,
      filter: 'blur(0px)',
      y: 0,
      transition: {
        type: 'spring',
        bounce: 0.3,
        duration: 1.5,
      },
    },
  },
};

// Demo data - zgubione przedmioty i właściciele
const lostItems = [
  { id: 1, name: 'Portfel skórzany', icon: '👛', color: '#ec4899' }, // pink
  { id: 2, name: 'Klucze', icon: '🔑', color: '#f59e0b' }, // amber
  { id: 3, name: 'Telefon iPhone', icon: '📱', color: '#8b5cf6' }, // purple
  { id: 4, name: 'Plecak', icon: '🎒', color: '#ef4444' }, // red
];

const owners = [
  { id: 1, name: 'Anna K.', matchId: 1 },
  { id: 2, name: 'Marek P.', matchId: 2 },
  { id: 3, name: 'Kasia M.', matchId: 3 },
  { id: 4, name: 'Tomasz W.', matchId: 4 },
];

export function HeroSection({ onUploadClick, onReportClick, onMapClick }: HeroSectionProps) {
  const [hoveredItem, setHoveredItem] = useState<number | null>(null);

  return (
    <main className="min-h-screen overflow-hidden bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 dark:from-gray-900 dark:via-blue-950 dark:to-slate-900">
      {/* Animated background gradient */}
      <div
        aria-hidden
        className="fixed inset-0 pointer-events-none opacity-10"
      >
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-400 rounded-full mix-blend-multiply filter blur-3xl animate-blob" />
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-purple-400 rounded-full mix-blend-multiply filter blur-3xl animate-blob animation-delay-2000" />
        <div className="absolute bottom-0 left-1/2 w-96 h-96 bg-pink-400 rounded-full mix-blend-multiply filter blur-3xl animate-blob animation-delay-4000" />
      </div>

      <section className="relative pt-24 md:pt-36 pb-16">
        <div className="mx-auto max-w-7xl px-6">
          <div className="text-center">
            <AnimatedGroup variants={transitionVariants}>
              {/* Badge */}
              <div className="mx-auto flex w-fit items-center gap-3 rounded-full border border-blue-200 dark:border-blue-800 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm p-1 pl-4 shadow-lg">
                <Sparkles className="size-4 text-blue-700" />
                <span className="text-sm">AI-Powered Matching System</span>
                <div className="bg-gradient-to-r from-blue-700 to-blue-900 size-7 rounded-full flex items-center justify-center">
                  <ArrowRight className="size-3 text-white" />
                </div>
              </div>

              {/* Logo & Main Heading */}
              <div className="mt-12">
                <h1 className="text-6xl md:text-8xl lg:text-9xl bg-gradient-to-r from-blue-900 via-blue-700 to-blue-600 bg-clip-text text-transparent">
                  ZNALEZIONE.pl
                </h1>
              </div>

              <h2 className="mt-8 max-w-4xl mx-auto text-balance text-4xl md:text-5xl lg:text-6xl">
                AI łączy zguby z właścicielami
              </h2>

              <p className="mx-auto mt-6 max-w-2xl text-balance text-lg text-gray-600 dark:text-gray-300">
                Upload zdjęcia znalezionego przedmiotu - AI automatycznie rozpoznaje przedmiot, ekstrahuje cechy i znajduje właściciela używając semantic search i geolokalizacji.
              </p>
            </AnimatedGroup>

            {/* CTA Buttons */}
            <AnimatedGroup
              variants={{
                container: {
                  visible: {
                    transition: {
                      staggerChildren: 0.05,
                      delayChildren: 0.75,
                    },
                  },
                },
                ...transitionVariants,
              }}
              className="mt-12 flex flex-col items-center justify-center gap-4 md:flex-row"
            >
              <Button
                size="lg"
                className="rounded-xl px-8 text-base bg-gradient-to-r from-blue-700 to-blue-900 hover:from-blue-800 hover:to-blue-950"
                onClick={onUploadClick}
              >
                <Search className="size-5" />
                <span>Zgłoś znalezisko</span>
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="rounded-xl px-8 text-base border-blue-300 hover:bg-blue-50 dark:border-blue-700 dark:hover:bg-blue-950"
                onClick={onReportClick}
              >
                <MapPin className="size-5" />
                <span>Szukam zguby</span>
              </Button>
            </AnimatedGroup>
          </div>

          {/* Animated Matching Visualization */}
          <AnimatedGroup
            variants={{
              container: {
                visible: {
                  transition: {
                    staggerChildren: 0.1,
                    delayChildren: 1,
                  },
                },
              },
              ...transitionVariants,
            }}
          >
            <div className="mt-24 relative">
              <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-3xl border shadow-2xl p-8 md:p-12">
                {/* Matching Visualization */}
                <div className="relative">
                  <div className="grid grid-cols-3 gap-8 items-center">
                    {/* Left: Lost Items */}
                    <div className="space-y-4">
                      <h3 className="text-sm uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-6">
                        Znalezione przedmioty
                      </h3>
                      {lostItems.map((item, idx) => (
                        <motion.div
                          key={item.id}
                          initial={{ opacity: 0, x: -50 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 1.2 + idx * 0.1 }}
                          onHoverStart={() => setHoveredItem(item.id)}
                          onHoverEnd={() => setHoveredItem(null)}
                          className={cn(
                            'flex items-center gap-3 p-3 rounded-xl border-2 transition-all cursor-pointer',
                            hoveredItem === item.id
                              ? 'border-current shadow-lg scale-105'
                              : 'border-gray-200 dark:border-gray-700'
                          )}
                          style={{
                            borderColor: hoveredItem === item.id ? item.color : undefined,
                            backgroundColor: hoveredItem === item.id ? `${item.color}10` : undefined,
                          }}
                        >
                          <span className="text-2xl">{item.icon}</span>
                          <span className="text-sm">{item.name}</span>
                        </motion.div>
                      ))}
                    </div>

                    {/* Center: AI System */}
                    <div className="flex flex-col items-center justify-center relative">
                      <motion.div
                        initial={{ scale: 0, rotate: -180 }}
                        animate={{ scale: 1, rotate: 0 }}
                        transition={{ delay: 1.5, type: 'spring', stiffness: 200 }}
                        className="relative z-10"
                      >
                        <div className="w-32 h-32 rounded-full bg-gradient-to-br from-blue-600 via-indigo-600 to-blue-800 flex items-center justify-center shadow-2xl">
                          <Sparkles className="size-12 text-white" />
                        </div>
                        <motion.div
                          animate={{
                            scale: [1, 1.2, 1],
                            opacity: [0.5, 0.2, 0.5],
                          }}
                          transition={{
                            duration: 2,
                            repeat: Infinity,
                            ease: 'easeInOut',
                          }}
                          className="absolute inset-0 rounded-full bg-gradient-to-br from-blue-600 via-indigo-600 to-blue-800 blur-xl"
                        />
                      </motion.div>

                      {/* Animated connection lines with glow */}
                      <svg
                        className="absolute inset-0 w-full h-full pointer-events-none"
                        style={{ zIndex: 1 }}
                      >
                        <defs>
                          {lostItems.map((item) => (
                            <React.Fragment key={`defs-${item.id}`}>
                              <linearGradient id={`gradient-${item.id}`} x1="0%" y1="0%" x2="100%" y2="0%">
                                <stop offset="0%" stopColor={item.color} stopOpacity="0" />
                                <stop offset="50%" stopColor={item.color} stopOpacity="1" />
                                <stop offset="100%" stopColor={item.color} stopOpacity="0" />
                              </linearGradient>
                              <filter id={`glow-${item.id}`} x="-50%" y="-50%" width="200%" height="200%">
                                <feGaussianBlur stdDeviation="4" result="coloredBlur"/>
                                <feMerge>
                                  <feMergeNode in="coloredBlur"/>
                                  <feMergeNode in="coloredBlur"/>
                                  <feMergeNode in="SourceGraphic"/>
                                </feMerge>
                              </filter>
                            </React.Fragment>
                          ))}
                        </defs>
                        
                        {lostItems.map((item, idx) => {
                          const isActive = hoveredItem === item.id;
                          const owner = owners.find((o) => o.matchId === item.id);
                          if (!owner) return null;

                          const leftPathId = `path-left-${item.id}`;
                          const rightPathId = `path-right-${item.id}`;

                          return (
                            <g key={item.id}>
                              {/* Define paths for animation */}
                              <path
                                id={leftPathId}
                                d={`M 33% ${25 + idx * 18}% L 50% 50%`}
                                fill="none"
                                stroke="transparent"
                              />
                              <path
                                id={rightPathId}
                                d={`M 50% 50% L 67% ${25 + idx * 18}%`}
                                fill="none"
                                stroke="transparent"
                              />

                              {/* Base lines (subtle) */}
                              <line
                                x1="33%"
                                y1={`${25 + idx * 18}%`}
                                x2="50%"
                                y2="50%"
                                stroke={item.color}
                                strokeWidth={1}
                                strokeDasharray="4,4"
                                opacity={isActive ? 0.3 : 0.15}
                              />
                              <line
                                x1="50%"
                                y1="50%"
                                x2="67%"
                                y2={`${25 + idx * 18}%`}
                                stroke={item.color}
                                strokeWidth={1}
                                strokeDasharray="4,4"
                                opacity={isActive ? 0.3 : 0.15}
                              />

                              {/* Flowing energy effect - LEFT PATH */}
                              {isActive && (
                                <>
                                  {/* Energy flow 1 - Item to Center */}
                                  <motion.circle
                                    r="12"
                                    fill={`url(#gradient-${item.id})`}
                                    filter={`url(#glow-${item.id})`}
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: [0, 1, 1, 0] }}
                                    transition={{
                                      duration: 1.5,
                                      repeat: Infinity,
                                      ease: 'linear',
                                      times: [0, 0.1, 0.9, 1],
                                    }}
                                  >
                                    <animateMotion
                                      dur="1.5s"
                                      repeatCount="indefinite"
                                      path={`M 33% ${25 + idx * 18}% L 50% 50%`}
                                    />
                                  </motion.circle>

                                  {/* Energy flow 2 - Center to Owner */}
                                  <motion.circle
                                    r="12"
                                    fill={`url(#gradient-${item.id})`}
                                    filter={`url(#glow-${item.id})`}
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: [0, 1, 1, 0] }}
                                    transition={{
                                      duration: 1.5,
                                      repeat: Infinity,
                                      ease: 'linear',
                                      times: [0, 0.1, 0.9, 1],
                                      delay: 0.75,
                                    }}
                                  >
                                    <animateMotion
                                      dur="1.5s"
                                      repeatCount="indefinite"
                                      begin="0.75s"
                                      path={`M 50% 50% L 67% ${25 + idx * 18}%`}
                                    />
                                  </motion.circle>

                                  {/* Additional flowing particles for richness */}
                                  <motion.circle
                                    r="8"
                                    fill={item.color}
                                    opacity="0.6"
                                    filter={`url(#glow-${item.id})`}
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: [0, 0.6, 0.6, 0] }}
                                    transition={{
                                      duration: 1.5,
                                      repeat: Infinity,
                                      ease: 'linear',
                                      times: [0, 0.15, 0.85, 1],
                                      delay: 0.3,
                                    }}
                                  >
                                    <animateMotion
                                      dur="1.5s"
                                      repeatCount="indefinite"
                                      begin="0.3s"
                                      path={`M 33% ${25 + idx * 18}% L 50% 50%`}
                                    />
                                  </motion.circle>

                                  <motion.circle
                                    r="8"
                                    fill={item.color}
                                    opacity="0.6"
                                    filter={`url(#glow-${item.id})`}
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: [0, 0.6, 0.6, 0] }}
                                    transition={{
                                      duration: 1.5,
                                      repeat: Infinity,
                                      ease: 'linear',
                                      times: [0, 0.15, 0.85, 1],
                                      delay: 1.05,
                                    }}
                                  >
                                    <animateMotion
                                      dur="1.5s"
                                      repeatCount="indefinite"
                                      begin="1.05s"
                                      path={`M 50% 50% L 67% ${25 + idx * 18}%`}
                                    />
                                  </motion.circle>

                                  {/* Pulse dots at connection points */}
                                  <motion.circle
                                    cx="33%"
                                    cy={`${25 + idx * 18}%`}
                                    r="3"
                                    fill={item.color}
                                    animate={{ 
                                      scale: [1, 1.5, 1],
                                      opacity: [1, 0.4, 1]
                                    }}
                                    transition={{ 
                                      duration: 1.5,
                                      repeat: Infinity
                                    }}
                                  />

                                  <motion.circle
                                    cx="50%"
                                    cy="50%"
                                    r="4"
                                    fill={item.color}
                                    animate={{ 
                                      scale: [1, 2, 1],
                                      opacity: [1, 0.3, 1]
                                    }}
                                    transition={{ 
                                      duration: 1.5,
                                      repeat: Infinity
                                    }}
                                  />

                                  <motion.circle
                                    cx="67%"
                                    cy={`${25 + idx * 18}%`}
                                    r="3"
                                    fill={item.color}
                                    animate={{ 
                                      scale: [1, 1.5, 1],
                                      opacity: [1, 0.4, 1]
                                    }}
                                    transition={{ 
                                      duration: 1.5,
                                      repeat: Infinity,
                                      delay: 0.75
                                    }}
                                  />
                                </>
                              )}
                            </g>
                          );
                        })}
                      </svg>
                    </div>

                    {/* Right: Owners */}
                    <div className="space-y-4">
                      <h3 className="text-sm uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-6">
                        Właściciele
                      </h3>
                      {owners.map((owner, idx) => {
                        const matchedItem = lostItems.find((i) => i.id === owner.matchId);
                        const isActive = hoveredItem === owner.matchId;

                        return (
                          <motion.div
                            key={owner.id}
                            initial={{ opacity: 0, x: 50 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 1.2 + idx * 0.1 }}
                            className={cn(
                              'flex items-center gap-3 p-3 rounded-xl border-2 transition-all',
                              isActive
                                ? 'border-current shadow-lg scale-105'
                                : 'border-gray-200 dark:border-gray-700'
                            )}
                            style={{
                              borderColor: isActive && matchedItem ? matchedItem.color : undefined,
                              backgroundColor: isActive && matchedItem ? `${matchedItem.color}10` : undefined,
                            }}
                          >
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-gray-300 to-gray-400 flex items-center justify-center text-xs">
                              {owner.name.charAt(0)}
                            </div>
                            <span className="text-sm">{owner.name}</span>
                          </motion.div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Info text */}
                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 2.5 }}
                    className="text-center mt-8 text-sm text-gray-500 dark:text-gray-400"
                  >
                    Najedź na przedmiot, aby zobaczyć dopasowanie do właściciela
                  </motion.p>
                </div>
              </div>
            </div>
          </AnimatedGroup>
        </div>
      </section>
    </main>
  );
}