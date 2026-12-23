import React, { useState } from 'react';
import { Layers, Plus, X, Check } from 'lucide-react';
import { normalizeTag, normalizeTags } from '../../../utils/tagNormalizer';
import {
  TECH_STACK_PRESET_GROUPS,
  buildProjectMetadataRows,
} from '../../../data/projectPresentation';

export const TechStackPicker = ({
  value = [],
  onChange,
  projectPreview = {},
}) => {
  const [inputValue, setInputValue] = useState('');

  const normalizedSelected = normalizeTags(value);

  const commitInput = (rawText) => {
    const parts = rawText
      .split(',')
      .map((item) => normalizeTag(item))
      .filter(Boolean);
    if (parts.length === 0) return;
    onChange(normalizeTags([...normalizedSelected, ...parts]));
    setInputValue('');
  };

  const handleTogglePreset = (tag) => {
    const canonical = normalizeTag(tag);
    const exists = normalizedSelected.some(
      (item) => item.toLowerCase() === canonical.toLowerCase()
    );
    if (exists) {
      onChange(
        normalizedSelected.filter((item) => item.toLowerCase() !== canonical.toLowerCase())
      );
    } else {
      onChange(normalizeTags([...normalizedSelected, canonical]));
    }
  };

  const handleRemoveTag = (tagToRemove) => {
    onChange(
      normalizedSelected.filter((item) => item.toLowerCase() !== tagToRemove.toLowerCase())
    );
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      if (inputValue.trim()) {
        commitInput(inputValue);
      }
    } else if (e.key === 'Backspace' && !inputValue && normalizedSelected.length > 0) {
      handleRemoveTag(normalizedSelected[normalizedSelected.length - 1]);
    }
  };

  const metadataRows = buildProjectMetadataRows(projectPreview, normalizedSelected);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800">
        <div>
          <h2 className="text-sm font-bold text-slate-100 uppercase tracking-wider font-mono flex items-center gap-2">
            <Layers size={15} className="text-sky-400" />
            <span>03 · Tech Stack &amp; Metadata Mapping</span>
          </h2>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Powers filter pills on Projects, inline stack chips on Project Details, and auto-grouped Project Metadata rows.
          </p>
        </div>
        <span className="px-2.5 py-1 rounded-full bg-slate-950 border border-slate-800 text-[11px] font-mono text-slate-300">
          {normalizedSelected.length} Selected
        </span>
      </div>

      {/* Selected Chips + Freeform Input */}
      <div className="space-y-2">
        <label
          htmlFor="tech-stack-chip-input"
          className="block text-xs font-semibold text-slate-300"
        >
          Selected Technologies (Type &amp; press Enter, or pick below)
        </label>

        <div className="p-2.5 bg-slate-950 border border-slate-800 focus-within:border-sky-500 rounded-2xl transition-colors space-y-2">
          {normalizedSelected.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {normalizedSelected.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1.5 pl-2.5 pr-1.5 py-1 rounded-lg bg-sky-500/15 border border-sky-400/30 text-sky-200 text-xs font-mono font-medium"
                >
                  <span>{tag}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveTag(tag)}
                    aria-label={`Remove ${tag}`}
                    className="p-0.5 rounded hover:bg-sky-400/20 text-sky-300 hover:text-white transition-colors"
                  >
                    <X size={12} />
                  </button>
                </span>
              ))}
            </div>
          )}

          <div className="flex items-center gap-2">
            <input
              id="tech-stack-chip-input"
              type="text"
              placeholder="Add custom tech (e.g. Socket.io, GraphQL, Prisma) and press Enter..."
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              onBlur={() => {
                if (inputValue.trim()) commitInput(inputValue);
              }}
              className="flex-1 min-w-0 bg-transparent px-1.5 py-1 text-xs text-slate-100 placeholder-slate-500 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => commitInput(inputValue)}
              disabled={!inputValue.trim()}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 disabled:opacity-40 border border-slate-700 text-slate-200 text-[11px] font-semibold transition-colors shrink-0"
            >
              <Plus size={12} />
              <span>Add</span>
            </button>
          </div>
        </div>
      </div>

      {/* Quick-Pick Canonical Stack Chips */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {TECH_STACK_PRESET_GROUPS.map((section) => (
          <div
            key={section.group}
            className="p-3.5 rounded-2xl bg-slate-950/50 border border-slate-800/80 space-y-2"
          >
            <span className="text-[10px] font-mono font-semibold uppercase tracking-wider text-slate-400 block">
              {section.group}
            </span>
            <div className="flex flex-wrap gap-1.5">
              {section.tags.map((tag) => {
                const isSelected = normalizedSelected.some(
                  (item) => item.toLowerCase() === tag.toLowerCase()
                );
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => handleTogglePreset(tag)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-all ${
                      isSelected
                        ? 'bg-blue-600/25 border-blue-500/60 text-blue-200 shadow-sm'
                        : 'bg-slate-900/80 border-slate-800 text-slate-400 hover:text-slate-100 hover:border-slate-700'
                    }`}
                  >
                    {isSelected && <Check size={11} className="text-blue-300" />}
                    <span>{tag}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Live Project Details Metadata Mapping Preview */}
      <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800/80 space-y-2">
        <span className="text-[10px] font-mono font-semibold uppercase tracking-wider text-slate-400 block">
          Auto-Mapped Project Details Metadata Preview
        </span>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 divide-y sm:divide-y-0 divide-slate-800/60 text-xs">
          {metadataRows.map((row) => (
            <div
              key={row.label}
              className="flex items-center justify-between gap-3 py-1.5 border-b border-slate-800/60"
            >
              <span className="text-slate-400">{row.label}</span>
              <span className="font-mono text-[11px] text-slate-200 truncate text-right">
                {row.value}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default TechStackPicker;
