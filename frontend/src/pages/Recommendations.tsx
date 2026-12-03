import React, { useState } from 'react';
import { PageHeader } from '../components/layout/PageHeader';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { studioToast } from '../components/ui/Toast';
import { MOCK_RECOMMENDATIONS, MOCK_GARMENTS } from '../data/mockData';
import { Sparkles, ArrowRight, RefreshCw, Compass } from 'lucide-react';
import { Link } from 'react-router-dom';

export const Recommendations: React.FC = () => {
  const [whatIfLayer, setWhatIfLayer] = useState<'coat' | 'knit' | 'trouser'>('coat');

  const handleWhatIf = (layer: 'coat' | 'knit' | 'trouser') => {
    setWhatIfLayer(layer);
    studioToast.info(`Recalculated silhouette based on alternative ${layer} option`);
  };

  return (
    <div className="space-y-12">
      <PageHeader
        category="Editorial Curation"
        title="Personalized Recommendations"
        subtitle="AI-curated garments and ensembles designed around your posture proportions, color harmony, and aesthetic archetype."
        actions={
          <Button
            variant="secondary"
            size="md"
            leftIcon={<RefreshCw className="w-4 h-4" />}
            onClick={() => studioToast.success('Re-evaluated atelier recommendations based on latest fits')}
          >
            Refresh Suggestions
          </Button>
        }
      />

      {/* Main Curated Spotlight Cards */}
      <div className="space-y-6">
        <h2 className="font-serif text-xl font-medium text-zinc-100 flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-[#C9A96E]" />
          <span>Curated For Your Silhouette</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {MOCK_RECOMMENDATIONS.map((rec) => (
            <Card
              key={rec.id}
              padding="none"
              hoverable
              className="p-6 bg-zinc-900/40 border-zinc-800 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Badge variant="accent">{rec.score}% Match Score</Badge>
                  <span className="text-[10px] uppercase font-mono text-zinc-500">
                    {rec.type.toUpperCase()}
                  </span>
                </div>

                <h3 className="font-serif text-base font-medium text-zinc-100 leading-snug">
                  {rec.headline}
                </h3>

                <p className="text-xs text-zinc-400 leading-relaxed font-light">
                  {rec.narrative}
                </p>

                {rec.garment && (
                  <div className="aspect-[4/3] rounded-sm bg-zinc-950 overflow-hidden border border-zinc-800 mt-2">
                    <img
                      src={rec.garment.primaryImageUrl}
                      alt={rec.garment.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-zinc-800/80 flex items-center justify-between">
                <span className="font-mono text-xs text-zinc-300">
                  {rec.garment ? `$${rec.garment.price}` : 'Full Ensemble'}
                </span>
                <Link to={rec.garment ? `/studio?garmentId=${rec.garment.id}` : '/studio'}>
                  <Button variant="accent" size="sm" rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
                    Try In Studio
                  </Button>
                </Link>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* "What-If" Exploration Sandbox */}
      <section className="p-8 rounded-sm bg-gradient-to-br from-zinc-900/70 via-zinc-950 to-zinc-900/40 border border-zinc-800 space-y-6">
        <div className="max-w-xl space-y-2">
          <span className="editorial-subheading">Stylistic Simulation</span>
          <h2 className="font-serif text-2xl font-medium text-zinc-100">
            &ldquo;What-If&rdquo; Wardrobe Exploration
          </h2>
          <p className="text-xs text-zinc-400 leading-relaxed">
            Test how exchanging a single garment completely shifts the visual balance and formality of an ensemble.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => handleWhatIf('coat')}
            className={`px-4 py-2 rounded-sm text-xs font-medium uppercase tracking-wider transition-all cursor-pointer ${
              whatIfLayer === 'coat'
                ? 'bg-[#C9A96E] text-zinc-950 font-semibold'
                : 'bg-zinc-900 border border-zinc-800 text-zinc-300 hover:border-zinc-700'
            }`}
          >
            What if I swapped the Outerwear?
          </button>
          <button
            type="button"
            onClick={() => handleWhatIf('knit')}
            className={`px-4 py-2 rounded-sm text-xs font-medium uppercase tracking-wider transition-all cursor-pointer ${
              whatIfLayer === 'knit'
                ? 'bg-[#C9A96E] text-zinc-950 font-semibold'
                : 'bg-zinc-900 border border-zinc-800 text-zinc-300 hover:border-zinc-700'
            }`}
          >
            What if I changed the Underlayer?
          </button>
          <button
            type="button"
            onClick={() => handleWhatIf('trouser')}
            className={`px-4 py-2 rounded-sm text-xs font-medium uppercase tracking-wider transition-all cursor-pointer ${
              whatIfLayer === 'trouser'
                ? 'bg-[#C9A96E] text-zinc-950 font-semibold'
                : 'bg-zinc-900 border border-zinc-800 text-zinc-300 hover:border-zinc-700'
            }`}
          >
            What if I shifted to Denim?
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-zinc-800/80">
          <div className="p-4 bg-zinc-950 rounded-sm border border-zinc-800 space-y-2">
            <span className="text-[10px] uppercase tracking-wider text-[#C9A96E] font-mono">
              Hypothetical Shift
            </span>
            <p className="text-xs text-zinc-200 font-medium">
              Replacing Virgin Wool with Japanese Selvedge Carpenter Jacket
            </p>
            <p className="text-xs text-zinc-400 leading-relaxed font-light">
              Reduces formality index by 35% while increasing tactile utilitarian presence. Pairs exceptionally with raw leather footwear.
            </p>
          </div>

          <div className="p-4 bg-zinc-950 rounded-sm border border-zinc-800 space-y-2">
            <span className="text-[10px] uppercase tracking-wider text-[#C9A96E] font-mono">
              Silhouette Impact
            </span>
            <p className="text-xs text-zinc-200 font-medium">
              Boxy Cropped Drop vs Extended Tailored Lapel
            </p>
            <p className="text-xs text-zinc-400 leading-relaxed font-light">
              Elevates waistline focus and emphasizes leg length when paired with high-rise pleated slate trousers.
            </p>
          </div>
        </div>
      </section>

      {/* "Try Something New" Section */}
      <section className="space-y-4">
        <div>
          <h2 className="font-serif text-xl font-medium text-zinc-100 flex items-center gap-2">
            <Compass className="w-5 h-5 text-[#C9A96E]" />
            <span>Try Something New: Style Expansion</span>
          </h2>
          <p className="text-xs text-zinc-400">
            Curated outside your usual archetype to expand your personal sartorial vocabulary.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {MOCK_GARMENTS.slice(3, 6).map((garment) => (
            <Card key={garment.id} hoverable padding="none" className="overflow-hidden group">
              <div className="aspect-[4/5] bg-zinc-900 overflow-hidden">
                <img
                  src={garment.primaryImageUrl}
                  alt={garment.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="p-4 space-y-2">
                <h3 className="font-serif text-sm font-medium text-zinc-100 truncate">
                  {garment.name}
                </h3>
                <div className="flex items-center justify-between pt-1">
                  <span className="font-mono text-xs text-zinc-300">${garment.price}</span>
                  <Link to={`/studio?garmentId=${garment.id}`}>
                    <Button variant="accent" size="sm">
                      Try Novel Silhouette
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
