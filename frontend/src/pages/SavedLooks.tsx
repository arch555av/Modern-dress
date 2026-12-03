import React, { useState } from 'react';
import { PageHeader } from '../components/layout/PageHeader';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Dialog } from '../components/ui/Dialog';
import { CompareSlider } from '../components/ui/CompareSlider';
import { studioToast } from '../components/ui/Toast';
import { MOCK_OUTFITS } from '../data/mockData';
import { Outfit } from '../types';
import { Sparkles, Trash2, Columns, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';

export const SavedLooks: React.FC = () => {
  const [looks, setLooks] = useState<Outfit[]>(MOCK_OUTFITS);
  const [compareModalOpen, setCompareModalOpen] = useState(false);
  const [selectedForCompare, setSelectedForCompare] = useState<[string, string] | null>(null);

  const handleDeleteLook = (id: string) => {
    setLooks((prev) => prev.filter((l) => l.id !== id));
    studioToast.info('Look removed from atelier archive');
  };

  const handleLaunchCompare = () => {
    if (looks.length < 2) {
      studioToast.error('At least 2 saved looks are required for comparative analysis.');
      return;
    }
    setSelectedForCompare([looks[0].id, looks[1].id]);
    setCompareModalOpen(true);
  };

  const look1 = looks.find((l) => l.id === selectedForCompare?.[0]) || looks[0];
  const look2 = looks.find((l) => l.id === selectedForCompare?.[1]) || looks[1];

  return (
    <div className="space-y-8">
      <PageHeader
        category="Wardrobe Archive"
        title="Saved Looks"
        subtitle="Your private gallery of completed digital fittings, tailored ensembles, and capsule combinations."
        actions={
          <div className="flex items-center gap-3">
            <Button
              variant="secondary"
              size="md"
              leftIcon={<Columns className="w-4 h-4" />}
              onClick={handleLaunchCompare}
            >
              Side-by-Side Compare
            </Button>
            <Link to="/outfits">
              <Button
                variant="accent"
                size="md"
                leftIcon={<Plus className="w-4 h-4" />}
              >
                Compose New Look
              </Button>
            </Link>
          </div>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {looks.map((outfit) => (
          <Card key={outfit.id} padding="none" hoverable className="overflow-hidden flex flex-col justify-between group">
            <div>
              <div className="relative aspect-[3/4] bg-zinc-900 overflow-hidden">
                <img
                  src={outfit.previewImageUrl}
                  alt={outfit.name}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute top-3 left-3">
                  <Badge variant="accent">{outfit.occasionTag}</Badge>
                </div>
                <div className="absolute top-3 right-3 bg-zinc-900/80 backdrop-blur-sm px-2 py-0.5 rounded-sm text-[10px] font-mono text-[#dfc491]">
                  {outfit.compatibilityScore}% Harmony
                </div>
              </div>

              <div className="p-5 space-y-2">
                <h3 className="font-serif text-lg font-medium text-zinc-100">
                  {outfit.name}
                </h3>
                <p className="text-xs text-zinc-400 line-clamp-2 leading-relaxed">
                  {outfit.description}
                </p>

                <div className="pt-2 flex flex-wrap gap-1">
                  {outfit.items.map((item, idx) => (
                    <span
                      key={idx}
                      className="text-[10px] uppercase font-mono px-2 py-0.5 rounded-sm bg-zinc-800 text-zinc-300"
                    >
                      {item.garment.name.split(' ').slice(0, 2).join(' ')}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-5 pt-0 border-t border-zinc-800/60 mt-4 flex items-center justify-between">
              <Link to={`/studio?garmentId=${outfit.items[0]?.garmentId}`}>
                <Button variant="accent" size="sm" leftIcon={<Sparkles className="w-3.5 h-3.5" />}>
                  Re-Fit
                </Button>
              </Link>

              <button
                type="button"
                onClick={() => handleDeleteLook(outfit.id)}
                className="p-2 text-zinc-500 hover:text-rose-400 transition-colors"
                title="Delete Look"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </Card>
        ))}
      </div>

      {/* Side-by-Side Comparison Dialog */}
      <Dialog
        isOpen={compareModalOpen}
        onClose={() => setCompareModalOpen(false)}
        title="Side-by-Side Silhouette Comparison"
        description="Inspect silhouette volume and color presence between two composed looks."
        maxWidth="4xl"
      >
        {look1 && look2 && (
          <div className="space-y-6 pt-2">
            <CompareSlider
              originalImage={look1.previewImageUrl || ''}
              resultImage={look2.previewImageUrl || ''}
              originalLabel={look1.name}
              resultLabel={look2.name}
              className="aspect-[16/10] max-h-[500px]"
            />
            <div className="grid grid-cols-2 gap-4 text-xs">
              <div className="p-3 bg-zinc-950 rounded-sm border border-zinc-800">
                <p className="font-serif font-medium text-zinc-200">{look1.name}</p>
                <p className="text-zinc-500 mt-1">{look1.occasionTag} • {look1.compatibilityScore}% Score</p>
              </div>
              <div className="p-3 bg-zinc-950 rounded-sm border border-zinc-800">
                <p className="font-serif font-medium text-zinc-200">{look2.name}</p>
                <p className="text-zinc-500 mt-1">{look2.occasionTag} • {look2.compatibilityScore}% Score</p>
              </div>
            </div>
          </div>
        )}
      </Dialog>
    </div>
  );
};
