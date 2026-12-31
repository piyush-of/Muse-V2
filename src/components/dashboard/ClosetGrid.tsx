'use client';

import React, { useState, useRef, useMemo } from 'react';
import { Camera, Trash2, Save, AlertTriangle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Dialog } from '@/components/ui/Dialog';
import { GarmentCard } from '@/components/ui/GarmentCard';
import { addClosetItem, updateClosetItem, deleteClosetItem } from '@/actions/wardrobe';
import { CATEGORIES, SEASONS, FORMALITIES, MAX_IMAGE_PX, MAX_UPLOAD_BYTES } from '@/constants';

export interface ClosetItem {
  id: string;
  photoUrl: string;
  thumbnailUrl: string;
  category: string;
  color: string;
  season: string;
  formality: string;
  createdAt: string;
}

/** Resize & compress any image in the browser to max 1200px and under 1 MB. */
async function resizeImageUnderLimit(file: File): Promise<{ dataUrl: string; mimeType: string }> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose an image file (JPEG, PNG, or WebP).');
  }

  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_IMAGE_PX / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Browser could not prepare image canvas.');

  // Fill with paper white so transparent PNGs convert cleanly to JPEG.
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  const qualities = [0.85, 0.72, 0.58, 0.45, 0.35];
  for (const q of qualities) {
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/jpeg', q)
    );
    if (blob && blob.size < MAX_UPLOAD_BYTES) {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error('Could not read resized image.'));
        reader.readAsDataURL(blob);
      });
      return { dataUrl, mimeType: 'image/jpeg' };
    }
  }

  throw new Error('Photo could not be compressed under 1 MB. Try a simpler photo.');
}

export default function ClosetGrid({ items: initialItems }: { items: ClosetItem[] }) {
  const [items, setItems] = useState<ClosetItem[]>(initialItems);
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const [editItem, setEditItem] = useState<ClosetItem | null>(null);
  const [editNotice, setEditNotice] = useState<string | null>(null);
  const [editCategory, setEditCategory] = useState<string>(CATEGORIES[1]);
  const [editColor, setEditColor] = useState('#4A1D6E');
  const [editSeason, setEditSeason] = useState<string>('All Season');
  const [editFormality, setEditFormality] = useState<string>('Casual');
  const [saving, setSaving] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const openEditDialog = (item: ClosetItem, notice: string | null = null) => {
    setEditItem(item);
    setEditNotice(notice);
    setEditError(null);
    setEditCategory(item.category);
    setEditColor(item.color);
    setEditSeason(item.season);
    setEditFormality(item.formality);
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setUploadError(null);
    setUploading(true);
    try {
      const { dataUrl, mimeType } = await resizeImageUnderLimit(file);
      const res = await addClosetItem(dataUrl, mimeType, file.name);

      if (!res.success || !res.item) {
        setUploadError(res.error || 'Upload failed. Nothing was saved.');
        return;
      }

      const formatted: ClosetItem = {
        id: res.item.id,
        photoUrl: res.item.photoUrl,
        thumbnailUrl: res.item.thumbnailUrl,
        category: res.item.category,
        color: res.item.color,
        season: res.item.season,
        formality: res.item.formality,
        createdAt: String(res.item.createdAt),
      };

      setItems((prev) => [formatted, ...prev]);

      if (res.aiFailed) {
        openEditDialog(
          formatted,
          'Auto-tagging was unavailable. Your photo is saved — please pick its tags manually.'
        );
      }
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Upload failed. Nothing was saved.');
    } finally {
      setUploading(false);
    }
  };

  const handleUpdate = async () => {
    if (!editItem) return;
    setSaving(true);
    setEditError(null);
    try {
      const payload = {
        category: editCategory,
        color: editColor,
        season: editSeason,
        formality: editFormality,
      };
      const res = await updateClosetItem(editItem.id, payload);
      if (!res.success) {
        setEditError(res.error || 'Could not update tags.');
        return;
      }
      setItems((prev) => prev.map((i) => (i.id === editItem.id ? { ...i, ...payload } : i)));
      setEditItem(null);
      setEditNotice(null);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Remove this piece from your closet?')) return;
    setSaving(true);
    try {
      const res = await deleteClosetItem(id);
      if (!res.success) {
        setEditError(res.error || 'Could not delete garment.');
        return;
      }
      setItems((prev) => prev.filter((i) => i.id !== id));
      setEditItem(null);
      setEditNotice(null);
    } finally {
      setSaving(false);
    }
  };

  const visibleCategories = useMemo(
    () =>
      categoryFilter === 'All'
        ? CATEGORIES.filter((cat) => items.some((i) => i.category === cat))
        : [categoryFilter],
    [categoryFilter, items]
  );

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl font-bold text-ink">Your Closet</h1>
          <p className="text-sm font-semibold text-ink/70 mt-1">
            {items.length} {items.length === 1 ? 'piece' : 'pieces'} hanging on your rails.
          </p>
        </div>

        <div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleUpload}
            className="hidden"
          />
          <Button
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="flex items-center gap-2"
          >
            {uploading ? <Loader2 size={16} className="animate-spin" /> : <Camera size={16} />}
            <span>{uploading ? 'Uploading & tagging...' : 'Add piece'}</span>
          </Button>
        </div>
      </div>

      {/* Real upload loading state */}
      {uploading && (
        <div
          role="status"
          className="doodle-box-sm bg-marigold/30 p-4 flex items-center gap-3 text-sm font-bold text-ink"
        >
          <Loader2 size={18} className="animate-spin shrink-0 text-plum" />
          <span>Resizing, uploading your photo, and asking Gemini for tags...</span>
        </div>
      )}

      {/* Upload error banner */}
      {uploadError && (
        <div
          role="alert"
          className="doodle-box-sm bg-raspberry/15 p-4 flex items-start gap-3 text-sm font-bold text-ink"
        >
          <AlertTriangle size={18} className="shrink-0 text-raspberry mt-0.5" />
          <div>
            <p>{uploadError}</p>
            <button
              onClick={() => setUploadError(null)}
              className="text-xs underline text-plum mt-1 cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* Category filter pills */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {(['All', ...CATEGORIES] as const).map((cat) => (
          <button
            key={cat}
            onClick={() => setCategoryFilter(cat)}
            className={`shrink-0 px-3.5 py-1.5 font-display text-xs font-bold doodle-btn cursor-pointer ${
              categoryFilter === cat ? 'bg-teal text-paper' : 'bg-paper text-ink'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Hanging rails grouped by category */}
      {items.length === 0 ? (
        <Card className="text-center py-14 space-y-4">
          <div className="doodle-rail max-w-xs mx-auto" />
          <h2 className="font-display text-2xl font-bold text-ink">Your rail is empty</h2>
          <p className="text-sm text-ink/75 max-w-sm mx-auto">
            Upload a photo of something you own. It gets resized in your browser and hung right on
            the rail.
          </p>
          <Button onClick={() => fileInputRef.current?.click()} disabled={uploading}>
            <Camera size={16} className="mr-2" /> Add first piece
          </Button>
        </Card>
      ) : visibleCategories.length === 0 ? (
        <Card className="text-center py-10">
          <p className="font-display text-lg font-bold text-ink">
            Nothing hanging in {categoryFilter} yet.
          </p>
        </Card>
      ) : (
        <div className="space-y-8">
          {visibleCategories.map((cat) => {
            const catItems = items.filter((i) => i.category === cat);
            return (
              <section key={cat} className="space-y-2">
                <div className="flex items-center justify-between px-1">
                  <h2 className="font-display text-xl font-bold text-plum">{cat}</h2>
                  <span className="text-xs font-bold text-teal bg-teal/10 border-2 border-ink rounded-full px-2.5 py-0.5">
                    {catItems.length}
                  </span>
                </div>

                {/* Rail rod */}
                <div className="relative pt-2">
                  <div className="doodle-rail w-full" aria-hidden="true" />
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 -mt-1.5 px-1">
                    {catItems.map((item) => (
                      <GarmentCard
                        key={item.id}
                        item={item}
                        showHanger
                        onClick={() => openEditDialog(item)}
                      />
                    ))}
                  </div>
                </div>
              </section>
            );
          })}
        </div>
      )}

      {/* Edit / manual tagging dialog */}
      <Dialog
        open={Boolean(editItem)}
        onOpenChange={(open) => {
          if (!open) {
            setEditItem(null);
            setEditNotice(null);
          }
        }}
        title="Piece Tags"
        description="Edit category, season, formality, and color."
      >
        {editItem && (
          <div className="space-y-4">
            {editNotice && (
              <div className="doodle-box-sm bg-marigold/35 p-3 text-xs font-bold text-ink">
                {editNotice}
              </div>
            )}
            {editError && (
              <div className="doodle-box-sm bg-raspberry/15 p-3 text-xs font-bold text-ink">
                {editError}
              </div>
            )}

            <div className="flex gap-4">
              <div className="w-28 shrink-0">
                <GarmentCard item={{ ...editItem, category: editCategory, color: editColor }} compact />
              </div>

              <div className="flex-1 space-y-3">
                <label className="block space-y-1">
                  <span className="font-display text-xs font-bold text-plum">Category</span>
                  <select
                    value={editCategory}
                    onChange={(e) => setEditCategory(e.target.value)}
                    className="doodle-input w-full p-2 text-sm font-semibold"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                </label>

                <label className="block space-y-1">
                  <span className="font-display text-xs font-bold text-plum">Season</span>
                  <select
                    value={editSeason}
                    onChange={(e) => setEditSeason(e.target.value)}
                    className="doodle-input w-full p-2 text-sm font-semibold"
                  >
                    {SEASONS.map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block space-y-1">
                <span className="font-display text-xs font-bold text-plum">Formality</span>
                <select
                  value={editFormality}
                  onChange={(e) => setEditFormality(e.target.value)}
                  className="doodle-input w-full p-2 text-sm font-semibold"
                >
                  {FORMALITIES.map((f) => (
                    <option key={f}>{f}</option>
                  ))}
                </select>
              </label>

              <label className="block space-y-1">
                <span className="font-display text-xs font-bold text-plum">Color</span>
                <div className="flex gap-2">
                  <input
                    type="color"
                    value={/^#[0-9a-fA-F]{6}$/.test(editColor) ? editColor : '#4A1D6E'}
                    onChange={(e) => setEditColor(e.target.value)}
                    className="w-10 h-10 doodle-input p-0.5 cursor-pointer"
                  />
                  <input
                    type="text"
                    value={editColor}
                    onChange={(e) => setEditColor(e.target.value)}
                    className="doodle-input flex-1 p-2 text-sm font-mono"
                  />
                </div>
              </label>
            </div>

            <div className="flex flex-wrap gap-2 pt-3 border-t-2 border-dashed border-ink/20">
              <Button variant="danger" size="sm" onClick={() => handleDelete(editItem.id)} disabled={saving}>
                <Trash2 size={14} className="mr-1.5" /> Delete
              </Button>
              <div className="flex-1" />
              <Button variant="outline" size="sm" onClick={() => setEditItem(null)} disabled={saving}>
                Cancel
              </Button>
              <Button size="sm" onClick={handleUpdate} loading={saving}>
                <Save size={14} className="mr-1.5" /> Save
              </Button>
            </div>
          </div>
        )}
      </Dialog>
    </div>
  );
}
