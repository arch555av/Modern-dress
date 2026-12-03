import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Camera, Sparkles, Box, Wand2, ArrowRight, ShieldCheck, Check } from 'lucide-react';
import { Button } from '../components/ui/Button';

export const Landing: React.FC = () => {
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 selection:bg-[#C9A96E]/20 selection:text-[#C9A96E]">
      {/* Editorial Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-zinc-950/70 backdrop-blur-md border-b border-zinc-800/40">
        <div className="max-w-7xl mx-auto px-6 h-18 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-7 h-7 bg-gradient-to-br from-[#C9A96E] to-[#b76e79] flex items-center justify-center rounded-sm text-zinc-950 font-serif font-bold text-sm">
              M
            </div>
            <span className="font-serif tracking-widest text-lg font-medium text-zinc-100">
              MODERN DRESS
            </span>
          </Link>
          <div className="flex items-center gap-6">
            <Link
              to="/catalog"
              className="hidden sm:inline-block text-xs uppercase tracking-widest text-zinc-400 hover:text-zinc-200 transition-colors"
            >
              Collection
            </Link>
            <Link
              to="/login"
              className="text-xs uppercase tracking-widest text-zinc-300 hover:text-white transition-colors"
            >
              Sign In
            </Link>
            <Link to="/register">
              <Button variant="accent" size="sm">
                Enter Atelier
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 sm:pt-40 sm:pb-32 overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 space-y-6"
          >
            <span className="editorial-subheading">Digital Haute Couture & Fitting</span>
            <h1 className="editorial-heading text-4xl sm:text-6xl lg:text-7xl font-normal text-zinc-50">
              Your Digital <br />
              <span className="italic font-normal text-[#dfc491]">Fitting Room</span>
            </h1>
            <p className="text-zinc-400 text-sm sm:text-base max-w-xl leading-relaxed font-light">
              Experience flawless fabric drape, precise silhouette mapping, and real-time garment interaction. Modern Dress replaces static sizing charts with physics-informed digital tailoring.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-4">
              <Link to="/studio">
                <Button
                  variant="accent"
                  size="lg"
                  rightIcon={<ArrowRight className="w-4 h-4" />}
                >
                  Enter Studio
                </Button>
              </Link>
              <Link to="/catalog">
                <Button variant="secondary" size="lg">
                  Explore Garments
                </Button>
              </Link>
            </div>
            <div className="pt-8 border-t border-zinc-800/60 flex items-center gap-8 text-xs text-zinc-500">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#C9A96E]" />
                <span>Zero sizing ambiguity</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="w-4 h-4 text-[#C9A96E]" />
                <span>Sub-millimeter drape precision</span>
              </div>
            </div>
          </motion.div>

          {/* Hero Visual Display */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 relative"
          >
            <div className="relative rounded-sm overflow-hidden aspect-[3/4] border border-zinc-800 shadow-2xl bg-zinc-900 group">
              <img
                src="https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1200&q=85"
                alt="Editorial Fitting Model"
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/20 to-transparent" />
              <div className="absolute bottom-6 left-6 right-6 p-4 bg-zinc-900/80 backdrop-blur-md border border-zinc-800/80 rounded-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[10px] uppercase tracking-wider text-[#C9A96E] font-mono">
                      Current Fitting
                    </span>
                    <p className="font-serif text-sm font-medium text-zinc-200">
                      Structured Wool Blazer & Slate Trouser
                    </p>
                  </div>
                  <span className="text-xs font-mono text-zinc-400">98% Fit Accuracy</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Core Studio Modalities */}
      <section className="py-24 border-t border-zinc-800/80 bg-zinc-950">
        <div className="max-w-7xl mx-auto px-6">
          <div className="max-w-xl mb-16 space-y-2">
            <span className="editorial-subheading">Atelier Capabilities</span>
            <h2 className="font-serif text-3xl sm:text-4xl font-normal text-zinc-100">
              Four Pillars of Digital Dressing
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="p-8 rounded-sm bg-zinc-900/40 border border-zinc-800 hover:border-zinc-700 transition-all space-y-4">
              <div className="w-10 h-10 rounded-sm bg-[#C9A96E]/10 border border-[#C9A96E]/20 flex items-center justify-center text-[#C9A96E]">
                <Camera className="w-5 h-5" />
              </div>
              <h3 className="font-serif text-lg font-medium text-zinc-100">Photo Try-On</h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Upload any full-length portrait. Our neural pipeline analyzes natural posture, light angles, and anatomical contours for realistic drape rendering.
              </p>
            </div>

            <div className="p-8 rounded-sm bg-zinc-900/40 border border-zinc-800 hover:border-zinc-700 transition-all space-y-4">
              <div className="w-10 h-10 rounded-sm bg-[#C9A96E]/10 border border-[#C9A96E]/20 flex items-center justify-center text-[#C9A96E]">
                <Box className="w-5 h-5" />
              </div>
              <h3 className="font-serif text-lg font-medium text-zinc-100">3D Mesh Viewport</h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Rotate, zoom, and inspect full 360-degree garment construction. Examine seam tension, fabric elasticity, and motion behavior in real time.
              </p>
            </div>

            <div className="p-8 rounded-sm bg-zinc-900/40 border border-zinc-800 hover:border-zinc-700 transition-all space-y-4">
              <div className="w-10 h-10 rounded-sm bg-[#C9A96E]/10 border border-[#C9A96E]/20 flex items-center justify-center text-[#C9A96E]">
                <Sparkles className="w-5 h-5" />
              </div>
              <h3 className="font-serif text-lg font-medium text-zinc-100">Live Camera Mirror</h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Step in front of your webcam. Live keypoint tracking projects apparel onto your frame dynamically as you move and turn.
              </p>
            </div>

            <div className="p-8 rounded-sm bg-zinc-900/40 border border-zinc-800 hover:border-zinc-700 transition-all space-y-4">
              <div className="w-10 h-10 rounded-sm bg-[#C9A96E]/10 border border-[#C9A96E]/20 flex items-center justify-center text-[#C9A96E]">
                <Wand2 className="w-5 h-5" />
              </div>
              <h3 className="font-serif text-lg font-medium text-zinc-100">Smart Styling</h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Receive nuanced wardrobe recommendations that respect your skin undertone, aesthetic archetype, and the specific dress code of your event.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works (3 Steps) */}
      <section className="py-24 border-t border-zinc-800/80 bg-zinc-900/30">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-2">
            <span className="editorial-subheading">The Process</span>
            <h2 className="font-serif text-3xl sm:text-4xl font-normal text-zinc-100">
              Three Steps to Effortless Precision
            </h2>
            <p className="text-xs sm:text-sm text-zinc-400">
              A frictionless transition from inspiration to digital fitting.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-8 bg-zinc-950 border border-zinc-800 rounded-sm relative">
              <span className="text-3xl font-serif text-[#C9A96E]/40 font-light block mb-4">
                01
              </span>
              <h3 className="font-serif text-lg font-medium text-zinc-100 mb-2">Capture or Upload</h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Provide a single standing portrait or allow live webcam detection to initialize your personalized anatomical proportions.
              </p>
            </div>

            <div className="p-8 bg-zinc-950 border border-zinc-800 rounded-sm relative">
              <span className="text-3xl font-serif text-[#C9A96E]/40 font-light block mb-4">
                02
              </span>
              <h3 className="font-serif text-lg font-medium text-zinc-100 mb-2">Curate Pieces</h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Select from our curated designer catalog or compose multi-layer garments into customized cohesive looks.
              </p>
            </div>

            <div className="p-8 bg-zinc-950 border border-zinc-800 rounded-sm relative">
              <span className="text-3xl font-serif text-[#C9A96E]/40 font-light block mb-4">
                03
              </span>
              <h3 className="font-serif text-lg font-medium text-zinc-100 mb-2">Instant Visualization</h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Receive high-resolution visual fittings, compare against original looks, and store approved ensembles in your private atelier wardrobe.
              </p>
            </div>
          </div>

          <div className="mt-16 text-center">
            <Link to="/studio">
              <Button variant="accent" size="lg">
                Experience the Studio Now
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Editorial Footer */}
      <footer className="py-12 border-t border-zinc-800 bg-zinc-950">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-6 text-xs text-zinc-500">
          <div className="flex items-center gap-2">
            <span className="font-serif font-medium tracking-wider text-zinc-300">MODERN DRESS</span>
            <span>&mdash; Virtual Fashion Atelier</span>
          </div>
          <div className="flex items-center space-x-6">
            <Link to="/catalog" className="hover:text-zinc-300 transition-colors">Catalog</Link>
            <Link to="/studio" className="hover:text-zinc-300 transition-colors">Studio</Link>
            <Link to="/login" className="hover:text-zinc-300 transition-colors">Sign In</Link>
            <Link to="/register" className="hover:text-zinc-300 transition-colors">Register</Link>
          </div>
        </div>
      </footer>
    </div>
  );
};
