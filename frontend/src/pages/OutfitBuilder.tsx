import React, { useState } from 'react';
import { PageHeader } from '../components/layout/PageHeader';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Dialog } from '../components/ui/Dialog';
import { studioToast } from '../components/ui/Toast';
import { MOCK_GARMENTS } from '../data/mockData';
import { Garment, OutfitLayer } from '../types';
import { Sparkles, Plus, Trash2, CheckCircle2 } from 'lucide-react';

interface OutfitSlot {
  layer: OutfitLayer;
  label: string;
  garment: Garment | null;
}

const PRESETS = [
  { name: 'Executive Formal', topId: 'garment-4', outerId: 'garment-1', bottomId: 'garment-3' },
  { name: 'Evening Minimalist', topId: 'garment-2', outerId: 'garment-1', bottomId: null },
  { name: 'Refined Weekend', topId: 'garment-4', outerId: 'garment-5', bottomId: 'garment-3' },
];

export const OutfitBuilder: React.FC = () => {
  const [outfitName, setOutfitName] = useState('My Curated Ensemble');
  const [occasionTag, setOccasionTag] = useState('Evening & Dinner');
  const [slots, setSlots] = useState<OutfitSlot[]>([
    { layer: 'outerwear', label: 'Outerwear Layer', garment: MOCK_GARMENTS[0] },
    { layer: 'top', label: 'Top / Knitwear', garment: MOCK_GARMENTS[3] },
    { layer: 'bottom', label: 'Trousers / Skirt', garment: MOCK_GARMENTS[2] },
    { layer: 'shoes', label: 'Footwear', garment: null },
    { layer: 'accessory', label: 'Accessories', garment: null },
  ]);

  const [activeLayerSlot, setActiveLayerSlot] = useState<OutfitLayer | null>(null);
  const [isSelectModalOpen, setIsSelectModalOpen] = useState(false);

  // Calculate dynamic compatibility score
  const filledCount = slots.filter((s) => s.garment !== null).length;
  const compatibilityScore = Math.min(98, 70 + filledCount * 9);

  const handleOpenPicker = (layer: OutfitLayer) => {
    setActiveLayerSlot(layer);
    setIsSelectModalOpen(true);
  };

  const handleAssignGarment = (garment: Garment) => {
    if (activeLayerSlot) {
      setSlots((prev) =>
        prev.map((s) => (s.layer === activeLayerSlot ? { ...s, garment } : s))
      );
      setIsSelectModalOpen(false);
      studioToast.success(`Added ${garment.name} to ${activeLayerSlot} layer`);
    }
  };

  const handleRemoveLayer = (layer: OutfitLayer) => {
    setSlots((prev) =>
      prev.map((s) => (s.layer === layer ? { ...s, garment: null } : s))
    );
  };

  const handleApplyPreset = (preset: typeof PRESETS[0]) => {
    const top = MOCK_GARMENTS.find((g) => g.id === preset.topId) || null;
    const outer = MOCK_GARMENTS.find((g) => g.id === preset.outerId) || null;
    const bottom = MOCK_GARMENTS.find((g) => g.id === preset.bottomId) || null;

    setOutfitName(preset.name);
    setSlots([
      { layer: 'outerwear', label: 'Outerwear Layer', garment: outer },
      { layer: 'top', label: 'Top / Knitwear', garment: top },
      { layer: 'bottom', label: 'Trousers / Skirt', garment: bottom },
      { layer: 'shoes', label: 'Footwear', garment: null },
      { layer: 'accessory', label: 'Accessories', garment: null },
    ]);
    studioToast.success(`Applied preset: ${preset.name}`);
  };

  const handleSaveOutfit = () => {
    studioToast.success(`Outfit "${outfitName}" preserved in your atelier wardrobe!`);
  };

  return (
    <div className="space-y-8">
      <PageHeader
        category="Atelier Layer Composition"
        title="Outfit Architect"
        subtitle="Stack structured layers, test fabric interplay, and calculate harmonic silhouette compatibility."
        actions={
          <Button
            variant="accent"
            size="md"
            leftIcon={<Sparkles className="w-4 h-4" />}
            onClick={handleSaveOutfit}
          >
            Save Look
          </Button>
        }
      />

      {/* Preset Quick Bar */}
      <div className="flex items-center gap-3 overflow-x-auto pb-2">
        <span className="text-xs uppercase tracking-widest text-zinc-400 font-medium shrink-0">
          Atelier Presets:
        </span>
        {PRESETS.map((p) => (
          <button
            key={p.name}
            type="button"
            onClick={() => handleApplyPreset(p)}
            className="px-3 py-1.5 rounded-sm bg-zinc-900 border border-zinc-800 text-xs text-zinc-300 hover:text-white hover:border-zinc-700 whitespace-nowrap cursor-pointer transition-colors"
          >
            {p.name}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Visual Layer Stack */}
        <div className="lg:col-span-7 space-y-4">
          <div className="p-6 rounded-sm bg-zinc-900/40 border border-zinc-800 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase tracking-widest text-zinc-300 font-medium">
                Layer Stack (Top-to-Base)
              </span>
              <span className="text-xs font-mono text-[#C9A96E]">
                {filledCount} of {slots.length} Layers Styled
              </span>
            </div>

            <div className="space-y-3">
              {slots.map((slot) => {
                const hasGarment = slot.garment !== null;
                return (
                  <div
                    key={slot.layer}
                    className={`p-4 rounded-sm border transition-all ${
                      hasGarment
                        ? 'border-zinc-700 bg-zinc-950 flex items-center justify-between'
                        : 'border-dashed border-zinc-800 bg-zinc-900/20 flex items-center justify-between'
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      {hasGarment ? (
                        <div className="w-14 h-16 rounded-sm bg-zinc-900 overflow-hidden shrink-0 border border-zinc-800">
                          <img
                            src={slot.garment!.primaryImageUrl}
                            alt={slot.garment!.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      ) : (
                        <div className="w-14 h-16 rounded-sm bg-zinc-900/60 border border-zinc-800/80 flex items-center justify-center text-zinc-600 shrink-0">
                          <Plus className="w-5 h-5" />
                        </div>
                      )}

                      <div>
                        <span className="text-[10px] uppercase tracking-wider text-[#C9A96E] font-mono">
                          {slot.label}
                        </span>
                        <p className="font-serif text-sm font-medium text-zinc-200">
                          {hasGarment ? slot.garment!.name : 'Empty Slot'}
                        </p>
                        {hasGarment && (
                          <p className="text-xs font-mono text-zinc-400">
                            ${slot.garment!.price} • {slot.garment!.material}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {hasGarment ? (
                        <>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleOpenPicker(slot.layer)}
                          >
                            Swap
                          </Button>
                          <button
                            type="button"
                            onClick={() => handleRemoveLayer(slot.layer)}
                            className="p-2 text-zinc-500 hover:text-rose-400 transition-colors"
                            title="Remove layer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </>
                      ) : (
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => handleOpenPicker(slot.layer)}
                          leftIcon={<Plus className="w-3.5 h-3.5" />}
                        >
                          Select Piece
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Compatibility Analysis & Actions */}
        <div className="lg:col-span-5 space-y-6">
          <div className="p-6 rounded-sm bg-zinc-900/40 border border-zinc-800 space-y-6">
            <div className="space-y-4">
              <Input
                label="Outfit Title"
                value={outfitName}
                onChange={(e) => setOutfitName(e.target.value)}
              />

              <Input
                label="Intended Occasion"
                value={occasionTag}
                onChange={(e) => setOccasionTag(e.target.value)}
              />
            </div>

            {/* Compatibility Meter */}
            <div className="p-4 bg-zinc-950 rounded-sm border border-zinc-800 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs uppercase tracking-wider text-zinc-300 font-medium">
                  Atelier Harmony Index
                </span>
                <span className="text-lg font-mono font-medium text-[#C9A96E]">
                  {compatibilityScore}%
                </span>
              </div>

              <div className="h-1.5 w-full bg-zinc-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#C9A96E] rounded-full transition-all duration-500"
                  style={{ width: `${compatibilityScore}%` }}
                />
              </div>

              <div className="space-y-2 pt-2 text-xs text-zinc-400">
                <div className="flex items-center gap-2 text-emerald-400">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Textures harmonize across wool and mohair weave</span>
                </div>
                <div className="flex items-center gap-2 text-zinc-400">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#C9A96E]" />
                  <span>Proportion ratio balances upper volume with wide drop</span>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="space-y-3 pt-2">
              <Button
                variant="accent"
                fullWidth
                size="lg"
                leftIcon={<Sparkles className="w-4 h-4" />}
                onClick={() => {
                  window.location.href = `/studio?garmentId=${slots[0].garment?.id || MOCK_GARMENTS[0].id}`;
                }}
              >
                Simulate Entire Outfit Fit
              </Button>

              <Button
                variant="secondary"
                fullWidth
                size="md"
                onClick={handleSaveOutfit}
              >
                Save to Wardrobe Archive
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Garment Selector Modal */}
      <Dialog
        isOpen={isSelectModalOpen}
        onClose={() => setIsSelectModalOpen(false)}
        title={`Select Garment for ${activeLayerSlot?.toUpperCase()} Layer`}
        description="Choose a designer piece from the atelier archive to incorporate."
        maxWidth="2xl"
      >
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 max-h-96 overflow-y-auto p-1">
          {MOCK_GARMENTS.map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => handleAssignGarment(g)}
              className="p-3 bg-zinc-950 border border-zinc-800 hover:border-[#C9A96E] rounded-sm text-left transition-all cursor-pointer group"
            >
              <div className="aspect-[3/4] bg-zinc-900 rounded-sm overflow-hidden mb-2">
                <img
                  src={g.primaryImageUrl}
                  alt={g.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                />
              </div>
              <p className="font-serif text-xs font-medium text-zinc-200 truncate">
                {g.name}
              </p>
              <p className="text-[11px] font-mono text-[#C9A96E] mt-0.5">${g.price}</p>
            </button>
          ))}
        </div>
      </Dialog>
    </div>
  );
};
