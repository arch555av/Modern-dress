import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, ShoppingBag, Layers, ArrowRight, Clock } from 'lucide-react';
import { useAuth } from '../stores/auth';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { MOCK_GARMENTS, MOCK_OUTFITS, MOCK_TRY_ON_HISTORY } from '../data/mockData';

export const Home: React.FC = () => {
  const { user } = useAuth();
  const userName = user?.name || 'Patron';

  return (
    <div className="space-y-12">
      {/* Editorial Welcome Header */}
      <div className="relative rounded-sm overflow-hidden bg-gradient-to-r from-zinc-900 via-zinc-900/80 to-zinc-950 p-8 sm:p-12 border border-zinc-800">
        <div className="max-w-2xl space-y-4">
          <span className="editorial-subheading">Personal Atelier</span>
          <h1 className="editorial-heading text-3xl sm:text-4xl lg:text-5xl font-normal text-zinc-100">
            Welcome, {userName}
          </h1>
          <p className="text-zinc-400 text-xs sm:text-sm leading-relaxed max-w-lg">
            Your virtual fitting suite is primed. Explore new arrivals from the archive, test multi-layer garments, or review your recent try-on fittings.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-3">
            <Link to="/studio">
              <Button
                variant="accent"
                size="md"
                leftIcon={<Sparkles className="w-4 h-4" />}
              >
                Launch Fitting Studio
              </Button>
            </Link>
            <Link to="/catalog">
              <Button
                variant="secondary"
                size="md"
                leftIcon={<ShoppingBag className="w-4 h-4" />}
              >
                Browse Collection
              </Button>
            </Link>
            <Link to="/outfits">
              <Button
                variant="ghost"
                size="md"
                leftIcon={<Layers className="w-4 h-4" />}
              >
                Outfit Builder
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Recent Fittings Section */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-serif text-xl font-medium text-zinc-100">Recent Fittings</h2>
            <p className="text-xs text-zinc-400">High-fidelity virtual trials generated for your silhouette.</p>
          </div>
          <Link
            to="/history"
            className="text-xs uppercase tracking-wider text-[#C9A96E] hover:underline flex items-center gap-1"
          >
            All History <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {MOCK_TRY_ON_HISTORY.map((job) => (
            <Card key={job.id} hoverable padding="none" className="overflow-hidden group">
              <div className="relative aspect-[3/4] bg-zinc-900">
                <img
                  src={job.resultImageUrl}
                  alt={job.garment?.name || 'Fitting trial'}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute top-3 left-3">
                  <Badge variant="accent">
                    Fit Confirmed
                  </Badge>
                </div>
                <div className="absolute bottom-0 inset-x-0 p-4 bg-gradient-to-t from-black/90 via-black/40 to-transparent">
                  <p className="font-serif text-sm font-medium text-zinc-100 truncate">
                    {job.garment?.name}
                  </p>
                  <p className="text-[11px] text-zinc-400 mt-0.5 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    <span>Rendered in {(job.processingTimeMs || 12000) / 1000}s</span>
                  </p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* Curated Recommendations */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-serif text-xl font-medium text-zinc-100">Recommended Garments</h2>
            <p className="text-xs text-zinc-400">Selected according to your palette and fit archetype.</p>
          </div>
          <Link
            to="/catalog"
            className="text-xs uppercase tracking-wider text-[#C9A96E] hover:underline flex items-center gap-1"
          >
            View Collection <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {MOCK_GARMENTS.slice(0, 3).map((garment) => (
            <Card key={garment.id} hoverable padding="none" className="overflow-hidden group flex flex-col justify-between">
              <div>
                <div className="relative aspect-[4/5] bg-zinc-900 overflow-hidden">
                  <img
                    src={garment.primaryImageUrl}
                    alt={garment.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute top-3 left-3">
                    <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-sm bg-zinc-900/80 backdrop-blur-sm text-zinc-300 font-mono">
                      {garment.brand}
                    </span>
                  </div>
                </div>
                <div className="p-4 space-y-1">
                  <h3 className="font-serif text-sm font-medium text-zinc-100 truncate">
                    {garment.name}
                  </h3>
                  <p className="text-xs text-zinc-400 truncate">{garment.material}</p>
                </div>
              </div>

              <div className="p-4 pt-0 flex items-center justify-between border-t border-zinc-800/60 mt-2">
                <span className="font-mono text-sm text-zinc-200">
                  ${garment.price}
                </span>
                <Link to={`/studio?garmentId=${garment.id}`}>
                  <Button variant="accent" size="sm">
                    Try On
                  </Button>
                </Link>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* Saved Looks Preview */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-serif text-xl font-medium text-zinc-100">Saved Looks</h2>
            <p className="text-xs text-zinc-400">Cohesive ensembles styled and stored in your wardrobe.</p>
          </div>
          <Link
            to="/saved-looks"
            className="text-xs uppercase tracking-wider text-[#C9A96E] hover:underline flex items-center gap-1"
          >
            All Outfits <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {MOCK_OUTFITS.map((outfit) => (
            <Card key={outfit.id} padding="none" className="overflow-hidden flex flex-col md:flex-row group border-zinc-800">
              <div className="w-full md:w-48 aspect-square md:aspect-auto shrink-0 relative bg-zinc-900">
                <img
                  src={outfit.previewImageUrl}
                  alt={outfit.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-6 flex flex-col justify-between flex-1 space-y-3">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <Badge variant="muted">{outfit.occasionTag}</Badge>
                    <span className="text-[10px] uppercase tracking-wider text-[#C9A96E] font-mono">
                      {outfit.compatibilityScore}% Compatibility
                    </span>
                  </div>
                  <h3 className="font-serif text-base font-medium text-zinc-100">
                    {outfit.name}
                  </h3>
                  <p className="text-xs text-zinc-400 line-clamp-2 leading-relaxed">
                    {outfit.description}
                  </p>
                </div>

                <div className="pt-2 flex items-center justify-between">
                  <span className="text-xs text-zinc-500 font-mono">
                    {outfit.items.length} garment layers
                  </span>
                  <Link to="/studio">
                    <Button variant="secondary" size="sm">
                      Re-Fit Outfit
                    </Button>
                  </Link>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
};
