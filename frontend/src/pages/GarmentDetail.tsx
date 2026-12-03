import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Sparkles, ArrowLeft, ShieldCheck, RefreshCw } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { MOCK_GARMENTS } from '../data/mockData';
import { Garment } from '../types';

export const GarmentDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const garment: Garment =
    MOCK_GARMENTS.find((g) => g.id === id) || MOCK_GARMENTS[0];

  const [activeImage, setActiveImage] = useState(garment.primaryImageUrl);
  const [selectedSize, setSelectedSize] = useState(
    garment.variants[0]?.size || 'M'
  );
  const [selectedColor, setSelectedColor] = useState(
    garment.variants[0]?.colorName || 'Default'
  );

  const relatedGarments = MOCK_GARMENTS.filter((g) => g.id !== garment.id).slice(0, 3);

  return (
    <div className="space-y-12">
      {/* Back button */}
      <div>
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider text-zinc-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Collection</span>
        </button>
      </div>

      {/* Main Product Showcase */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Gallery Column */}
        <div className="lg:col-span-7 space-y-4">
          <div className="aspect-[3/4] bg-zinc-900 rounded-sm overflow-hidden border border-zinc-800 shadow-2xl">
            <img
              src={activeImage}
              alt={garment.name}
              className="w-full h-full object-cover transition-all duration-300"
            />
          </div>

          {garment.galleryImages.length > 1 && (
            <div className="flex items-center gap-3 overflow-x-auto pb-2">
              {garment.galleryImages.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveImage(img)}
                  className={`w-20 aspect-square rounded-sm overflow-hidden border transition-all shrink-0 cursor-pointer ${
                    activeImage === img
                      ? 'border-[#C9A96E] ring-1 ring-[#C9A96E]'
                      : 'border-zinc-800 opacity-60 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt={`View ${idx + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Details & Actions */}
        <div className="lg:col-span-5 space-y-8 flex flex-col justify-between">
          <div className="space-y-6">
            <div className="space-y-2">
              <span className="editorial-subheading">{garment.brand}</span>
              <h1 className="editorial-heading text-2xl sm:text-3xl font-medium text-zinc-100">
                {garment.name}
              </h1>
              <p className="font-mono text-xl text-zinc-200">${garment.price}</p>
            </div>

            <p className="text-xs text-zinc-400 leading-relaxed font-light">
              {garment.description}
            </p>

            {/* Colors */}
            <div className="space-y-2.5">
              <span className="block text-xs uppercase tracking-wider text-zinc-300 font-medium">
                Color & Finish: <span className="text-[#C9A96E]">{selectedColor}</span>
              </span>
              <div className="flex items-center gap-2">
                {garment.variants.map((variant) => (
                  <button
                    key={variant.id}
                    type="button"
                    onClick={() => setSelectedColor(variant.colorName)}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-sm border text-xs transition-all cursor-pointer ${
                      selectedColor === variant.colorName
                        ? 'border-[#C9A96E] bg-zinc-900 text-zinc-100'
                        : 'border-zinc-800 bg-zinc-950 text-zinc-400 hover:border-zinc-700'
                    }`}
                  >
                    <span
                      className="w-3 h-3 rounded-full border border-zinc-700"
                      style={{ backgroundColor: variant.colorHex }}
                    />
                    <span>{variant.colorName}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Sizing */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="block text-xs uppercase tracking-wider text-zinc-300 font-medium">
                  Atelier Size
                </span>
                <span className="text-[11px] text-[#C9A96E] font-mono">
                  Calibrated via Silhouette Profile
                </span>
              </div>
              <div className="flex items-center gap-2">
                {['XS', 'S', 'M', 'L', 'XL'].map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={`w-12 h-10 rounded-sm border text-xs font-medium uppercase tracking-wider transition-all cursor-pointer ${
                      selectedSize === size
                        ? 'border-[#C9A96E] bg-zinc-900 text-[#C9A96E]'
                        : 'border-zinc-800 bg-zinc-950 text-zinc-400 hover:border-zinc-700'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            {/* Fabric & Provenance */}
            <div className="p-4 rounded-sm bg-zinc-900/40 border border-zinc-800/80 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-zinc-500 uppercase tracking-wider text-[10px]">Material</span>
                <span className="text-zinc-300">{garment.material}</span>
              </div>
              {garment.careInstructions && (
                <div className="flex justify-between">
                  <span className="text-zinc-500 uppercase tracking-wider text-[10px]">Care</span>
                  <span className="text-zinc-300">{garment.careInstructions}</span>
                </div>
              )}
            </div>
          </div>

          {/* Fitting Action Buttons */}
          <div className="space-y-3 pt-6 border-t border-zinc-800">
            <Link to={`/studio?garmentId=${garment.id}`} className="block">
              <Button
                variant="accent"
                size="lg"
                fullWidth
                leftIcon={<Sparkles className="w-4 h-4" />}
              >
                Try This On in Studio
              </Button>
            </Link>

            <div className="flex items-center justify-center gap-6 pt-2 text-[11px] text-zinc-500">
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#C9A96E]" />
                <span>Zero-touch drape calculation</span>
              </div>
              <div className="flex items-center gap-1.5">
                <RefreshCw className="w-3.5 h-3.5 text-[#C9A96E]" />
                <span>360° rotational inspection</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Related Garments Section */}
      <section className="space-y-4 pt-12 border-t border-zinc-800">
        <h2 className="font-serif text-xl font-medium text-zinc-100">
          Complementary Silhouettes
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {relatedGarments.map((related) => (
            <Card key={related.id} hoverable padding="none" className="overflow-hidden group">
              <Link to={`/catalog/${related.id}`} className="block aspect-[4/5] bg-zinc-900 overflow-hidden">
                <img
                  src={related.primaryImageUrl}
                  alt={related.name}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </Link>
              <div className="p-4 space-y-2">
                <h3 className="font-serif text-sm font-medium text-zinc-100 truncate">
                  {related.name}
                </h3>
                <div className="flex items-center justify-between pt-1">
                  <span className="font-mono text-xs text-zinc-300">${related.price}</span>
                  <Link to={`/studio?garmentId=${related.id}`}>
                    <Button variant="secondary" size="sm">
                      Try On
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
