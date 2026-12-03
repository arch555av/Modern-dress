import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Search, SlidersHorizontal, Sparkles } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { EmptyState } from '../components/ui/EmptyState';
import { PageHeader } from '../components/layout/PageHeader';
import { MOCK_GARMENTS } from '../data/mockData';
import { Garment } from '../types';

const CATEGORIES = [
  { id: 'all', label: 'All Garments' },
  { id: 'outerwear', label: 'Outerwear' },
  { id: 'jackets', label: 'Jackets' },
  { id: 'dresses', label: 'Dresses' },
  { id: 'trousers', label: 'Trousers' },
  { id: 'knitwear', label: 'Knitwear' },
];

const STYLES = ['All Styles', 'Minimal', 'Formal', 'Classic', 'Casual', 'Streetwear'];
const SEASONS = ['All Seasons', 'Fall', 'Winter', 'Spring', 'Summer'];

export const Catalog: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedStyle, setSelectedStyle] = useState('All Styles');
  const [selectedSeason, setSelectedSeason] = useState('All Seasons');
  const [sortBy, setSortBy] = useState('newest');
  const [showFiltersMobile, setShowFiltersMobile] = useState(false);

  const filteredGarments = useMemo(() => {
    return MOCK_GARMENTS.filter((item: Garment) => {
      const matchSearch =
        searchTerm === '' ||
        item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.brand.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.tags.some((t) => t.toLowerCase().includes(searchTerm.toLowerCase()));

      const matchCategory =
        selectedCategory === 'all' || item.category === selectedCategory;

      const matchStyle =
        selectedStyle === 'All Styles' ||
        item.styleCategories.includes(selectedStyle);

      const matchSeason =
        selectedSeason === 'All Seasons' ||
        item.seasons.includes(selectedSeason);

      return matchSearch && matchCategory && matchStyle && matchSeason;
    }).sort((a, b) => {
      if (sortBy === 'price_asc') return a.price - b.price;
      if (sortBy === 'price_desc') return b.price - a.price;
      return 0; // default newest
    });
  }, [searchTerm, selectedCategory, selectedStyle, selectedSeason, sortBy]);

  return (
    <div className="space-y-8">
      <PageHeader
        category="Atelier Archive"
        title="Garment Collection"
        subtitle="Explore luxury tailoring, fluid silks, and architectural outerwear available for immediate virtual fitting."
        actions={
          <Link to="/studio">
            <Button
              variant="accent"
              size="md"
              leftIcon={<Sparkles className="w-4 h-4" />}
            >
              Open Fitting Studio
            </Button>
          </Link>
        }
      />

      {/* Top Search & Filter Toolbar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Input
            placeholder="Search silhouettes, materials, brands..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            icon={<Search className="w-4 h-4" />}
          />
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setShowFiltersMobile(!showFiltersMobile)}
            className="sm:hidden flex items-center gap-2 px-3 py-2 border border-zinc-800 rounded-sm text-xs font-medium text-zinc-300"
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span>Filters</span>
          </button>

          <div className="w-44">
            <Select
              value={sortBy}
              onChange={setSortBy}
              options={[
                { value: 'newest', label: 'Newest Arrivals' },
                { value: 'price_asc', label: 'Price: Low to High' },
                { value: 'price_desc', label: 'Price: High to Low' },
              ]}
            />
          </div>
        </div>
      </div>

      {/* Main Grid with Filter Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Desktop Filter Sidebar */}
        <aside className={`space-y-6 ${showFiltersMobile ? 'block' : 'hidden lg:block'}`}>
          <div className="p-5 rounded-sm bg-zinc-900/40 border border-zinc-800 space-y-6">
            <div>
              <h3 className="text-xs uppercase tracking-widest text-zinc-300 font-medium mb-3">
                Category
              </h3>
              <div className="space-y-1">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`block w-full text-left text-xs py-1.5 px-2 rounded-sm transition-colors cursor-pointer ${
                      selectedCategory === cat.id
                        ? 'bg-[#C9A96E]/15 text-[#dfc491] font-medium'
                        : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/40'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="border-t border-zinc-800 pt-5">
              <h3 className="text-xs uppercase tracking-widest text-zinc-300 font-medium mb-3">
                Style Archetype
              </h3>
              <div className="space-y-1">
                {STYLES.map((style) => (
                  <button
                    key={style}
                    type="button"
                    onClick={() => setSelectedStyle(style)}
                    className={`block w-full text-left text-xs py-1.5 px-2 rounded-sm transition-colors cursor-pointer ${
                      selectedStyle === style
                        ? 'bg-[#C9A96E]/15 text-[#dfc491] font-medium'
                        : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/40'
                    }`}
                  >
                    {style}
                  </button>
                ))}
              </div>
            </div>

            <div className="border-t border-zinc-800 pt-5">
              <h3 className="text-xs uppercase tracking-widest text-zinc-300 font-medium mb-3">
                Season
              </h3>
              <div className="space-y-1">
                {SEASONS.map((season) => (
                  <button
                    key={season}
                    type="button"
                    onClick={() => setSelectedSeason(season)}
                    className={`block w-full text-left text-xs py-1.5 px-2 rounded-sm transition-colors cursor-pointer ${
                      selectedSeason === season
                        ? 'bg-[#C9A96E]/15 text-[#dfc491] font-medium'
                        : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/40'
                    }`}
                  >
                    {season}
                  </button>
                ))}
              </div>
            </div>

            {(selectedCategory !== 'all' || selectedStyle !== 'All Styles' || selectedSeason !== 'All Seasons') && (
              <Button
                variant="ghost"
                size="sm"
                fullWidth
                onClick={() => {
                  setSelectedCategory('all');
                  setSelectedStyle('All Styles');
                  setSelectedSeason('All Seasons');
                }}
              >
                Reset Filters
              </Button>
            )}
          </div>
        </aside>

        {/* Product Catalog Grid */}
        <div className="lg:col-span-3">
          {filteredGarments.length === 0 ? (
            <EmptyState
              title="No garments match criteria"
              description="Adjust your search query or reset filters to explore other designer pieces."
              actionLabel="Reset All Filters"
              onAction={() => {
                setSearchTerm('');
                setSelectedCategory('all');
                setSelectedStyle('All Styles');
                setSelectedSeason('All Seasons');
              }}
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredGarments.map((garment) => (
                <Card
                  key={garment.id}
                  hoverable
                  padding="none"
                  className="overflow-hidden flex flex-col justify-between group"
                >
                  <Link to={`/catalog/${garment.id}`} className="block relative aspect-[4/5] bg-zinc-900 overflow-hidden">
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
                  </Link>

                  <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                    <div>
                      <Link to={`/catalog/${garment.id}`}>
                        <h3 className="font-serif text-sm font-medium text-zinc-100 hover:text-[#dfc491] transition-colors line-clamp-1">
                          {garment.name}
                        </h3>
                      </Link>
                      <p className="text-xs text-zinc-400 mt-1 line-clamp-1">{garment.material}</p>
                      <div className="flex flex-wrap gap-1 mt-2">
                        {garment.tags.slice(0, 2).map((tag) => (
                          <Badge key={tag} variant="muted" size="sm">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    <div className="pt-3 border-t border-zinc-800/60 flex items-center justify-between">
                      <span className="font-mono text-sm text-zinc-200">
                        ${garment.price}
                      </span>
                      <Link to={`/studio?garmentId=${garment.id}`}>
                        <Button variant="accent" size="sm">
                          Try On
                        </Button>
                      </Link>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
