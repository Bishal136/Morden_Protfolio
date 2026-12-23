import React, { useState } from 'react';
import {
  Image as ImageIcon,
  Film,
  Plus,
  Trash2,
  Star,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowDown,
  Link2,
} from 'lucide-react';
import MediaUploadField from '../../common/MediaUploadField';
import { resolveMediaUrl } from '../../../config/siteConfig';

export const MediaGallerySection = ({
  coverImageUrl,
  images = [],
  demoVideoUrl,
  videos = [],
  onCoverChange,
  onImagesChange,
  onBatchImagesAdd,
  onDemoVideoChange,
  onVideosChange,
}) => {
  const [quickImageUrl, setQuickImageUrl] = useState('');

  // Ordered full list of unique images with cover first (matches ProjectDetails gallery)
  const additionalImages = images.filter((url) => url && url !== coverImageUrl);
  const allOrderedImages = [
    ...(coverImageUrl ? [coverImageUrl] : []),
    ...additionalImages,
  ];

  const handleBatchUpload = (newUrls = []) => {
    const cleanNew = newUrls.map((u) => (u || '').trim()).filter(Boolean);
    if (cleanNew.length === 0) return;

    if (onBatchImagesAdd) {
      onBatchImagesAdd(cleanNew);
      return;
    }

    if (!coverImageUrl) {
      onCoverChange(cleanNew[0]);
      const rest = Array.from(new Set([...additionalImages, ...cleanNew.slice(1)]));
      onImagesChange(rest);
      return;
    }

    const merged = Array.from(
      new Set([...additionalImages, ...cleanNew.filter((u) => u !== coverImageUrl)])
    );
    onImagesChange(merged);
  };

  const handleAddQuickImageUrl = () => {
    const trimmed = quickImageUrl.trim();
    if (!trimmed) return;
    handleBatchUpload([trimmed]);
    setQuickImageUrl('');
  };

  const handleSetAsCover = (url) => {
    if (!url || url === coverImageUrl) return;
    const nextAdditional = allOrderedImages.filter((item) => item !== url);
    onCoverChange(url);
    onImagesChange(nextAdditional);
  };

  const handleMoveImage = (index, direction) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= allOrderedImages.length) return;
    const reordered = [...allOrderedImages];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIndex, 0, moved);
    onCoverChange(reordered[0] || '');
    onImagesChange(reordered.slice(1));
  };

  const handleRemoveImage = (index) => {
    const remaining = allOrderedImages.filter((_, idx) => idx !== index);
    onCoverChange(remaining[0] || '');
    onImagesChange(remaining.slice(1));
  };

  // Additional videos (excluding primary demo video)
  const handleAddVideoSlot = () => {
    onVideosChange([...videos, '']);
  };

  const handleVideoSlotChange = (index, url) => {
    const updated = [...videos];
    updated[index] = url;
    onVideosChange(updated);
  };

  const handleRemoveVideoSlot = (index) => {
    onVideosChange(videos.filter((_, idx) => idx !== index));
  };

  const handleMoveVideoSlot = (index, direction) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= videos.length) return;
    const reordered = [...videos];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIndex, 0, moved);
    onVideosChange(reordered);
  };

  const totalVideosCount = Array.from(
    new Set([demoVideoUrl, ...videos].map((v) => (v || '').trim()).filter(Boolean))
  ).length;

  return (
    <div className="space-y-6">
      {/* Header Summary Badges */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800">
        <div>
          <h2 className="text-sm font-bold text-slate-100 uppercase tracking-wider font-mono flex items-center gap-2">
            <ImageIcon size={15} className="text-sky-400" />
            <span>02 · Visual Showcase Media</span>
          </h2>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Project Details renders walkthrough videos first, followed by Cover (&quot;Overview&quot;) and Screens in the exact order below.
          </p>
        </div>

        <div className="flex items-center gap-1.5 text-[11px] font-mono">
          <span className="px-2.5 py-1 rounded-full bg-sky-950/70 border border-sky-800/70 text-sky-300">
            {allOrderedImages.length} {allOrderedImages.length === 1 ? 'Screen' : 'Screens'}
          </span>
          <span className="px-2.5 py-1 rounded-full bg-amber-950/70 border border-amber-800/70 text-amber-300">
            {totalVideosCount} {totalVideosCount === 1 ? 'Video' : 'Videos'}
          </span>
        </div>
      </div>

      {/* Primary Cover Image (supports selecting 1 Cover or multiple screenshots at once) */}
      <div className="bg-slate-950/50 border border-slate-800/80 rounded-2xl p-4 space-y-3">
        <MediaUploadField
          type="image"
          multiple={true}
          label="Primary Cover Image (Projects Card & Case Study Overview)"
          value={coverImageUrl}
          onChange={onCoverChange}
          onMultipleUpload={handleBatchUpload}
          placeholderUrl="https://images.unsplash.com/..."
          helpText="Upload 1 cover or select multiple screenshots (first becomes Cover, rest auto-fill the gallery below)."
        />
      </div>

      {/* Batch Upload + Quick URL Bar + Visual Reorderable Screenshot Grid */}
      <div className="bg-slate-950/50 border border-slate-800/80 rounded-2xl p-4 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-xs font-bold text-slate-200">
              Screenshot Gallery ({allOrderedImages.length})
            </h3>
            <p className="text-[11px] text-slate-400">
              Upload multiple screenshots at once, promote any frame to Cover, or reorder the 4-slot thumbnail strip.
            </p>
          </div>
        </div>

        <div className="p-3 bg-slate-900/60 rounded-xl border border-dashed border-sky-800/60">
          <MediaUploadField
            type="image"
            multiple={true}
            label="Batch Upload Multiple Screenshots"
            onMultipleUpload={handleBatchUpload}
            placeholderUrl=""
            helpText="Select or drag & drop multiple images at once. They appear immediately in the visual gallery below."
          />
        </div>

        {/* Inline Direct Image URL Adder */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          <div className="relative flex-1">
            <Link2
              size={13}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none"
            />
            <input
              type="text"
              placeholder="Or paste an additional screenshot URL (https://...) and click Add"
              value={quickImageUrl}
              onChange={(e) => setQuickImageUrl(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddQuickImageUrl();
                }
              }}
              className="w-full pl-8 pr-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-sky-500 font-mono"
            />
          </div>
          <button
            type="button"
            onClick={handleAddQuickImageUrl}
            disabled={!quickImageUrl.trim()}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 disabled:opacity-40 border border-sky-400/30 text-sky-300 text-xs font-semibold transition-colors shrink-0"
          >
            <Plus size={14} />
            <span>Add URL</span>
          </button>
        </div>

        {/* Visual Gallery Grid */}
        {allOrderedImages.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-1">
            {allOrderedImages.map((imgUrl, idx) => {
              const isCover = idx === 0;
              return (
                <div
                  key={`${imgUrl}-${idx}`}
                  className={`rounded-xl overflow-hidden border bg-slate-950 transition-all ${
                    isCover
                      ? 'border-sky-500/60 shadow-md shadow-sky-500/10'
                      : 'border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="relative aspect-[16/10] bg-slate-900 overflow-hidden">
                    <img
                      src={resolveMediaUrl(imgUrl)}
                      alt={isCover ? 'Overview Cover' : `Screen ${idx + 1}`}
                      className="w-full h-full object-cover object-top"
                    />
                    <span
                      className={`absolute top-2 left-2 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold backdrop-blur-md ${
                        isCover
                          ? 'bg-sky-600/90 text-white'
                          : 'bg-slate-950/80 text-slate-200 border border-white/10'
                      }`}
                    >
                      {isCover
                        ? coverImageUrl
                          ? 'Cover · Overview'
                          : 'Auto-Cover · Overview'
                        : `Screen ${idx + 1}`}
                    </span>
                  </div>

                  <div className="p-2 flex items-center justify-between gap-1 bg-slate-950/90 border-t border-slate-800/80">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleMoveImage(idx, -1)}
                        disabled={idx === 0}
                        title="Move left"
                        aria-label={`Move screenshot ${idx + 1} left`}
                        className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 disabled:opacity-30 text-slate-300 border border-slate-800 transition-colors"
                      >
                        <ArrowLeft size={12} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMoveImage(idx, 1)}
                        disabled={idx === allOrderedImages.length - 1}
                        title="Move right"
                        aria-label={`Move screenshot ${idx + 1} right`}
                        className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 disabled:opacity-30 text-slate-300 border border-slate-800 transition-colors"
                      >
                        <ArrowRight size={12} />
                      </button>
                    </div>

                    <div className="flex items-center gap-1">
                      {!isCover && (
                        <button
                          type="button"
                          onClick={() => handleSetAsCover(imgUrl)}
                          title="Set as Primary Cover"
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-sky-950/70 hover:bg-sky-900/80 border border-sky-800/70 text-sky-300 text-[10px] font-semibold transition-colors"
                        >
                          <Star size={11} />
                          <span>Cover</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleRemoveImage(idx)}
                        title="Remove screenshot"
                        aria-label={`Remove screenshot ${idx + 1}`}
                        className="p-1.5 rounded-lg bg-rose-950/50 hover:bg-rose-900/70 border border-rose-900/60 text-rose-300 transition-colors"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="p-4 rounded-xl bg-slate-950/60 border border-dashed border-slate-800 text-center text-xs text-slate-500">
            No screenshots uploaded yet. Upload a Cover Image above or batch-drop screenshots here.
          </div>
        )}
      </div>

      {/* Walkthrough Videos */}
      <div className="bg-slate-950/50 border border-slate-800/80 rounded-2xl p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
              <Film size={14} className="text-amber-400" />
              <span>Walkthrough Videos &amp; Live Demos (Optional)</span>
            </h3>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Supports uploaded MP4/WebM recordings, YouTube links, Loom, or Vimeo URLs.
            </p>
          </div>

          <button
            type="button"
            onClick={handleAddVideoSlot}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-950/60 hover:bg-amber-900/70 border border-amber-800/70 text-amber-300 text-xs font-semibold transition-colors"
          >
            <Plus size={13} />
            <span>Add Extra Video</span>
          </button>
        </div>

        <MediaUploadField
          type="video"
          label="Primary Walkthrough Demo Video"
          value={demoVideoUrl}
          onChange={onDemoVideoChange}
          placeholderUrl="https://www.youtube.com/watch?v=... or direct MP4 URL"
          helpText="Shown first in the Project Details player when set."
        />

        {videos.length > 0 && (
          <div className="space-y-3 pt-2 border-t border-slate-800/80">
            {videos.map((vidUrl, idx) => (
              <div
                key={`extra-video-${idx}`}
                className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-mono text-slate-400 font-semibold">
                    Extra Demo Video #{idx + 1}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleMoveVideoSlot(idx, -1)}
                      disabled={idx === 0}
                      aria-label="Move video up"
                      className="p-1 rounded bg-slate-900 text-slate-400 hover:text-slate-200 disabled:opacity-30"
                    >
                      <ArrowUp size={12} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleMoveVideoSlot(idx, 1)}
                      disabled={idx === videos.length - 1}
                      aria-label="Move video down"
                      className="p-1 rounded bg-slate-900 text-slate-400 hover:text-slate-200 disabled:opacity-30"
                    >
                      <ArrowDown size={12} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemoveVideoSlot(idx)}
                      aria-label="Remove video"
                      className="p-1 rounded text-rose-400 hover:bg-rose-950/60"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
                <MediaUploadField
                  type="video"
                  label=""
                  value={vidUrl}
                  onChange={(url) => handleVideoSlotChange(idx, url)}
                  placeholderUrl="https://www.youtube.com/watch?v=... or MP4"
                  helpText="Upload a walkthrough clip or paste a YouTube/Vimeo link."
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MediaGallerySection;
