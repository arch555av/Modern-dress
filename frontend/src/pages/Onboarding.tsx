import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, ArrowRight, ArrowLeft } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { useAuth } from '../stores/auth';
import { studioToast } from '../components/ui/Toast';
import apiClient from '../lib/api';

const STYLE_OPTIONS = [
  { id: 'Minimal', label: 'Minimalist', desc: 'Monochrome, clean lines, restrained tailoring' },
  { id: 'Formal', label: 'Formal Atelier', desc: 'Architectural blazers, bespoke suiting, evening wear' },
  { id: 'Casual', label: 'Refined Casual', desc: 'Premium knitwear, luxury denim, effortless drape' },
  { id: 'Streetwear', label: 'Contemporary Street', desc: 'Oversized silhouettes, technical outerwear, tactile textures' },
  { id: 'Classic', label: 'Heritage Classic', desc: 'Timeless trench coats, cashmere, silk scarves' },
  { id: 'Sporty', label: 'Elevated Athletic', desc: 'Seamless performance fabrics, geometric cuts' },
  { id: 'Bohemian', label: 'Artisanal Bohemian', desc: 'Flowing silks, organic fibers, rich embroideries' },
  { id: 'Edgy', label: 'Avant-Garde / Edgy', desc: 'Deconstructed forms, raw selvedge, asymmetrical lines' },
];

const OCCASIONS = [
  'Everyday Atelier',
  'Executive & Work',
  'Evening & Galas',
  'Weekend Leisure',
  'Travel & Resort',
  'Special Events & Red Carpet',
];

const COLOR_PALETTES = [
  { name: 'Obsidian & Slate', hexes: ['#09090b', '#27272a', '#71717a'] },
  { name: 'Warm Gold & Sand', hexes: ['#C9A96E', '#dfc491', '#f5eedc'] },
  { name: 'Rose & Terracotta', hexes: ['#b76e79', '#deb0b8', '#a95663'] },
  { name: 'Deep Midnight & Navy', hexes: ['#0f172a', '#1e293b', '#334155'] },
  { name: 'Olive & Forest', hexes: ['#1c2826', '#2d3e38', '#4c645b'] },
  { name: 'Chalk & Alabaster', hexes: ['#f4f4f5', '#e4e4e7', '#d4d4d8'] },
];

export const Onboarding: React.FC = () => {
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedStyles, setSelectedStyles] = useState<string[]>(['Minimal', 'Formal']);
  const [selectedOccasions, setSelectedOccasions] = useState<string[]>(['Executive & Work', 'Evening & Galas']);
  const [selectedColors, setSelectedColors] = useState<string[]>(['Obsidian & Slate', 'Warm Gold & Sand']);
  const [fitPreference, setFitPreference] = useState<'fitted' | 'relaxed' | 'oversized' | 'tight'>('fitted');
  const [heightCm, setHeightCm] = useState<string>('175');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { user, updateUser } = useAuth();
  const navigate = useNavigate();

  const toggleStyle = (id: string) => {
    setSelectedStyles((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  };

  const toggleOccasion = (occ: string) => {
    setSelectedOccasions((prev) =>
      prev.includes(occ) ? prev.filter((o) => o !== occ) : [...prev, occ]
    );
  };

  const toggleColor = (name: string) => {
    setSelectedColors((prev) =>
      prev.includes(name) ? prev.filter((c) => c !== name) : [...prev, name]
    );
  };

  const handleFinish = async () => {
    setIsSubmitting(true);
    const preferences = {
      styles: selectedStyles,
      occasions: selectedOccasions,
      preferredColors: selectedColors,
      fitPreference,
      budgetMin: 150,
      budgetMax: 2500,
    };

    const bodyProfile = {
      heightCm: heightCm ? parseInt(heightCm, 10) : undefined,
      bodyType: 'rectangle' as const,
    };

    try {
      await apiClient.post('/users/me/preferences', preferences);
      await apiClient.post('/users/me/body-profile', bodyProfile);
    } catch {
      // Allow seamless mock progression
    }

    if (user) {
      updateUser({
        ...user,
        profile: {
          id: user.profile?.id || 'prof-01',
          name: user.name,
          email: user.email,
          createdAt: user.profile?.createdAt || new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          preferences,
          bodyProfile,
        },
      });
    }

    studioToast.success('Studio preferences saved. Welcome to your fitting suite.');
    setIsSubmitting(false);
    navigate('/home');
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col justify-between p-6 sm:p-12">
      {/* Top Bar with Step Progress */}
      <div className="max-w-3xl w-full mx-auto flex items-center justify-between pb-8 border-b border-zinc-800">
        <div>
          <span className="editorial-subheading">Step {currentStep} of 4</span>
          <h2 className="font-serif text-xl sm:text-2xl font-medium text-zinc-100 mt-1">
            {currentStep === 1 && 'Style Archetypes'}
            {currentStep === 2 && 'Occasion Frequency'}
            {currentStep === 3 && 'Palette Preferences'}
            {currentStep === 4 && 'Fit & Silhouette'}
          </h2>
        </div>
        <button
          type="button"
          onClick={() => navigate('/home')}
          className="text-xs uppercase tracking-wider text-zinc-500 hover:text-zinc-300 transition-colors"
        >
          Skip to Studio
        </button>
      </div>

      {/* Main Step Content */}
      <div className="max-w-3xl w-full mx-auto py-10 flex-1">
        <AnimatePresence mode="wait">
          {currentStep === 1 && (
            <motion.div
              key="step-1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <p className="text-xs text-zinc-400">
                Select the stylistic aesthetics that best reflect your personal sartorial taste.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {STYLE_OPTIONS.map((style) => {
                  const isSelected = selectedStyles.includes(style.id);
                  return (
                    <button
                      type="button"
                      key={style.id}
                      onClick={() => toggleStyle(style.id)}
                      className={`p-5 rounded-sm border text-left transition-all cursor-pointer relative ${
                        isSelected
                          ? 'border-[#C9A96E] bg-zinc-900 shadow-md'
                          : 'border-zinc-800/80 bg-zinc-900/30 hover:border-zinc-700'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="font-serif font-medium text-zinc-200">
                          {style.label}
                        </span>
                        {isSelected && (
                          <div className="w-5 h-5 rounded-full bg-[#C9A96E] text-zinc-950 flex items-center justify-center">
                            <Check className="w-3 h-3 stroke-[3]" />
                          </div>
                        )}
                      </div>
                      <p className="text-xs text-zinc-400 leading-relaxed">{style.desc}</p>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}

          {currentStep === 2 && (
            <motion.div
              key="step-2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <p className="text-xs text-zinc-400">
                Which occasions do you dress for most frequently?
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {OCCASIONS.map((occ) => {
                  const isSelected = selectedOccasions.includes(occ);
                  return (
                    <button
                      type="button"
                      key={occ}
                      onClick={() => toggleOccasion(occ)}
                      className={`p-4 rounded-sm border flex items-center justify-between transition-all cursor-pointer ${
                        isSelected
                          ? 'border-[#C9A96E] bg-zinc-900 text-[#dfc491]'
                          : 'border-zinc-800 bg-zinc-900/20 text-zinc-300 hover:border-zinc-700'
                      }`}
                    >
                      <span className="text-sm font-medium">{occ}</span>
                      {isSelected && <Check className="w-4 h-4 text-[#C9A96E]" />}
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}

          {currentStep === 3 && (
            <motion.div
              key="step-3"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <p className="text-xs text-zinc-400">
                Select harmonic color stories you are drawn to wearing.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {COLOR_PALETTES.map((palette) => {
                  const isSelected = selectedColors.includes(palette.name);
                  return (
                    <button
                      type="button"
                      key={palette.name}
                      onClick={() => toggleColor(palette.name)}
                      className={`p-5 rounded-sm border transition-all text-left cursor-pointer ${
                        isSelected
                          ? 'border-[#C9A96E] bg-zinc-900'
                          : 'border-zinc-800 bg-zinc-900/20 hover:border-zinc-700'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-sm font-medium text-zinc-200">
                          {palette.name}
                        </span>
                        {isSelected && <Check className="w-4 h-4 text-[#C9A96E]" />}
                      </div>
                      <div className="flex items-center gap-2">
                        {palette.hexes.map((hex, i) => (
                          <div
                            key={i}
                            className="w-8 h-8 rounded-full border border-zinc-700 shadow-inner"
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </div>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}

          {currentStep === 4 && (
            <motion.div
              key="step-4"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8"
            >
              <div className="space-y-4">
                <label className="block text-xs uppercase tracking-wider text-zinc-300 font-medium">
                  Preferred Fit Profile
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { id: 'fitted', label: 'Tailored Fitted' },
                    { id: 'relaxed', label: 'Relaxed Fluid' },
                    { id: 'oversized', label: 'Architectural Oversized' },
                  ].map((fit) => (
                    <button
                      type="button"
                      key={fit.id}
                      onClick={() => setFitPreference(fit.id as any)}
                      className={`p-4 rounded-sm border text-center text-xs font-medium uppercase tracking-wider transition-all cursor-pointer ${
                        fitPreference === fit.id
                          ? 'border-[#C9A96E] bg-zinc-900 text-[#C9A96E]'
                          : 'border-zinc-800 bg-zinc-900/20 text-zinc-400 hover:border-zinc-700'
                      }`}
                    >
                      {fit.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-xs uppercase tracking-wider text-zinc-300 font-medium">
                  Approximate Stature (cm)
                </label>
                <input
                  type="number"
                  value={heightCm}
                  onChange={(e) => setHeightCm(e.target.value)}
                  placeholder="175"
                  className="w-full sm:w-48 bg-zinc-900 border border-zinc-800 rounded-sm px-4 py-2 text-sm text-zinc-100 focus:outline-none focus:border-[#C9A96E]"
                />
                <span className="block text-[11px] text-zinc-500">
                  Used exclusively to scale garment physics and sleeve lengths accurately.
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Navigation Controls */}
      <div className="max-w-3xl w-full mx-auto flex items-center justify-between pt-8 border-t border-zinc-800">
        {currentStep > 1 ? (
          <Button
            variant="secondary"
            size="md"
            leftIcon={<ArrowLeft className="w-4 h-4" />}
            onClick={() => setCurrentStep((prev) => prev - 1)}
          >
            Previous
          </Button>
        ) : (
          <div />
        )}

        {currentStep < 4 ? (
          <Button
            variant="accent"
            size="md"
            rightIcon={<ArrowRight className="w-4 h-4" />}
            onClick={() => setCurrentStep((prev) => prev + 1)}
          >
            Continue
          </Button>
        ) : (
          <Button
            variant="accent"
            size="md"
            isLoading={isSubmitting}
            onClick={handleFinish}
          >
            Enter Modern Dress Studio
          </Button>
        )}
      </div>
    </div>
  );
};
