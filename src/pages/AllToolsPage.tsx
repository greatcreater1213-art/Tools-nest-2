import React, { useState, useEffect } from 'react';
import { useNavigation } from '../context/NavigationContext';
import { SITE_CONFIG, TOOLS, CATEGORIES } from '../config/siteConfig';
import { IconHelper } from '../components/common/IconHelper';
import { SEO } from '../components/common/SEO';
import { AdSlot } from '../components/common/AdSlot';
import { Breadcrumbs } from '../components/common/Breadcrumbs';
import { Search, Grid, ArrowRight, Layers, ShieldCheck } from 'lucide-react';

export const AllToolsPage: React.FC = () => {
  const { navigateTool, currentRoute } = useNavigation();
  const initialCategory =
    currentRoute.type === 'all-tools' && currentRoute.category
      ? currentRoute.category
      : 'all';
  const [selectedCat, setSelectedCat] = useState<string>(initialCategory);
  const [search, setSearch] = useState<string>('');

  useEffect(() => {
    if (currentRoute.type === 'all-tools') {
      setSelectedCat(currentRoute.category || 'all');
    }
  }, [currentRoute]);

  const filtered = TOOLS.filter(t => {
    const matchCat = selectedCat === 'all' || t.category === selectedCat;
    const matchSearch = 
      t.name.toLowerCase().includes(search.toLowerCase()) ||
      t.shortDescription.toLowerCase().includes(search.toLowerCase()) ||
      t.keywords.some(k => k.toLowerCase().includes(search.toLowerCase()));
    return matchCat && matchSearch;
  });

  const directorySchema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: `All ${TOOLS.length} Free Online Utility Tools Directory`,
    description: `Complete directory of ${TOOLS.length} browser-based tools on ToolNest across image editing, PDF conversion, text formatting, calculators, and generators.`,
    url: `${SITE_CONFIG.baseUrl}/all-tools`,
  };

  return (
    <>
      <SEO
        title={`All ${TOOLS.length} Free Online Utility Tools Directory - ToolNest`}
        description={`Explore the complete ToolNest directory of ${TOOLS.length} free, privacy-first browser utilities. Compress images, convert PDFs, format JSON, calculate metrics, and generate QR codes safely with zero server uploads.`}
        keywords={['all tools', 'online tools directory', 'free web utilities', 'browser tools', 'pdf tools', 'json formatter', 'image tools', 'calculators']}
        canonicalUrl={`${SITE_CONFIG.baseUrl}/all-tools`}
        schema={directorySchema}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        <Breadcrumbs items={[{ label: 'All Tools Directory', active: true }]} />

        <AdSlot type="TopAd" />

        {/* Header & Meaningful Directory Introduction */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-bold border border-blue-200">
            <Grid className="w-3.5 h-3.5" />
            <span>Complete Tools Directory ({TOOLS.length} Utilities)</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            All {TOOLS.length} Free Online Utility Tools
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            Welcome to the full ToolNest directory. Search or filter all {TOOLS.length} browser-based utilities across {CATEGORIES.length} organized categories—including image optimizers, PDF converters, text and developer formatters, math and health calculators, and instant generators. Every tool runs locally in your browser with zero file uploads or signups.
          </p>
        </div>

        {/* Filter & Search Bar */}
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 sm:p-5 flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Category Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto max-w-full w-full md:w-auto pb-1 md:pb-0">
            <button
              onClick={() => setSelectedCat('all')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition ${
                selectedCat === 'all'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              All ({TOOLS.length})
            </button>
            {CATEGORIES.map(cat => (
              <button
                key={cat.id}
                onClick={() => setSelectedCat(cat.id)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition ${
                  selectedCat === cat.id
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          {/* Search Box */}
          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search directory..."
              className="w-full bg-white border border-slate-300 rounded-xl pl-9 pr-3 py-1.5 text-xs sm:text-sm text-slate-800 focus:outline-blue-600"
            />
          </div>
        </div>

        {/* Directory Status Heading */}
        <div className="flex items-center justify-between">
          <h2 className="text-lg sm:text-xl font-extrabold text-slate-900">
            {selectedCat === 'all'
              ? 'Complete Directory Listing'
              : `${CATEGORIES.find(c => c.id === selectedCat)?.name || 'Filtered'} Tools`}
          </h2>
          <span className="text-xs sm:text-sm text-slate-500 font-medium">
            Showing {filtered.length} of {TOOLS.length} tools
          </span>
        </div>

        {/* Tools Grid */}
        {filtered.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map(tool => (
              <div
                key={tool.id}
                onClick={() => navigateTool(tool.slug)}
                className="bg-white border border-slate-200/90 hover:border-blue-400 rounded-2xl p-5 shadow-2xs hover:shadow-md transition-all duration-200 cursor-pointer group flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="w-11 h-11 rounded-xl bg-blue-50/80 text-blue-600 flex items-center justify-center group-hover:scale-105 transition">
                      <IconHelper name={tool.icon} className="w-5 h-5" />
                    </div>
                    <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-md bg-slate-100 text-slate-600">
                      {tool.category}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-slate-900 group-hover:text-blue-600 transition">
                      {tool.name}
                    </h3>
                    <p className="text-xs text-slate-500 line-clamp-2 mt-1 leading-relaxed">
                      {tool.shortDescription}
                    </p>
                  </div>
                </div>

                <div className="pt-4 mt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-blue-600">
                  <span>Launch Tool</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-12 text-center space-y-3">
            <Search className="w-8 h-8 text-slate-400 mx-auto" />
            <h3 className="text-base font-bold text-slate-800">No matching tools found</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              No utilities matched "{search}" in the selected category. Reset filters to view all {TOOLS.length} tools.
            </p>
            <button
              onClick={() => { setSelectedCat('all'); setSearch(''); }}
              className="px-4 py-2 bg-blue-600 text-white text-xs font-bold rounded-xl"
            >
              Show All {TOOLS.length} Tools
            </button>
          </div>
        )}

        {/* Directory Category Overview Section (Unique Directory Context) */}
        <section className="bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-8 space-y-5 shadow-2xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                <Layers className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">
                  Tool Categories in This Directory
                </h2>
                <p className="text-xs text-slate-500">
                  Every tool opens on its own dedicated page with instructions and client-side privacy.
                </p>
              </div>
            </div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full self-start sm:self-auto">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>100% Browser-Based Processing</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {CATEGORIES.map(cat => {
              const catTools = TOOLS.filter(t => t.category === cat.id);
              return (
                <div key={cat.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200/70 space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-slate-900">{cat.name}</h3>
                    <span className="text-[11px] font-bold text-blue-600">{catTools.length} tools</span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{cat.description}</p>
                  <button
                    onClick={() => setSelectedCat(cat.id)}
                    className="text-xs font-bold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1 pt-1"
                  >
                    <span>Filter {cat.name}</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        <AdSlot type="ContentAd" />

        {/* Unique 200+ Word Browser-Based Safety & Architecture Overview */}
        <section className="bg-slate-50 border border-slate-200/90 rounded-2xl p-6 sm:p-8 space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-200/70">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h2 className="text-lg sm:text-xl font-extrabold text-slate-900">
              How ToolNest Runs {TOOLS.length} Browser-Based Utilities Safely Without Server Uploads
            </h2>
          </div>

          <div className="space-y-3 text-sm text-slate-600 leading-relaxed">
            <p>
              Every utility listed in the ToolNest directory is engineered to execute directly inside your web browser rather than on a remote cloud server. When you compress an image, crop a photograph, merge PDF documents, format JSON payloads, or generate a cryptographically random password, all computation takes place locally in your device&apos;s temporary memory using modern browser APIs such as HTML5 Canvas, FileReader, client-side PDF processing engines, and the native Web Crypto API.
            </p>
            <p>
              Because there are zero server uploads, your personal photos, financial documents, client contracts, and sensitive text snippets never travel across external networks or touch third-party storage buckets. Once you close or refresh a browser tab, local working memory is automatically cleared, eliminating data retention risks, mandatory account signups, and remote processing queues. That client-side architecture also makes every ToolNest utility noticeably faster: results appear almost instantaneously without waiting for file transfers over slower internet connections.
            </p>
            <p>
              Whether you are preparing high-resolution graphics on a desktop workstation, converting documents on a laptop, or checking unit conversions on a smartphone, ToolNest delivers consistent accuracy and strict privacy across all {TOOLS.length} tools. Bookmark any dedicated tool page from this directory for immediate, reliable browser execution whenever you need trustworthy everyday utilities.
            </p>
          </div>
        </section>
      </div>
    </>
  );
};
