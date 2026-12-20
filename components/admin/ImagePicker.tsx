'use client';
/* eslint-disable @next/next/no-img-element -- admin previews of arbitrary uploaded URLs */

/**
 * Product image manager for the admin product modal.
 *
 *  - Big preview of the main image + an ordered gallery (first = main image)
 *  - Drag & drop / click upload, several files at once, with live tiles
 *  - Media library: every uploaded image, every image already on a product or
 *    the homepage, and the built-in images — click to add / remove
 */
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Check, ImagePlus, Link2, Loader2, Search, Star, Trash2, UploadCloud, X } from 'lucide-react';
import { adminApi, MediaItem } from '@/lib/db';

// Images shipped with the site in /public/images/spices.
const BUILT_IN_IMAGES = [
  '/images/spices/cardamom.jpg',
  '/images/spices/pepper.jpg',
  '/images/spices/clove.jpg',
  '/images/spices/mace.jpg',
  '/images/spices/img1.jpeg',
  '/images/spices/img2.jpeg',
  '/images/spices/img3.jpeg',
  '/images/spices/img4.jpeg',
];

type Filter = 'all' | 'upload' | 'used' | 'builtin';

interface Props {
  value: string[];
  onChange: (images: string[]) => void;
  /** Compresses + uploads one file, returns its URL (or null on failure). */
  upload: (file: File) => Promise<string | null>;
  max?: number;
  /** Overall upload progress 0–100 while uploading (null when idle). */
  progress?: number | null;
  /** Called when the admin clicks the upload zone while an upload is running. */
  onBlocked?: () => void;
}

interface PendingUpload {
  id: string;
  name: string;
  preview: string;
  error?: string;
}

const fileName = (url: string) => decodeURIComponent(url.split('?')[0].split('/').pop() || url);

export default function ImagePicker({ value, onChange, upload, max = 8, progress = null, onBlocked }: Props) {
  const [library, setLibrary] = useState<MediaItem[]>([]);
  const [libraryLoading, setLibraryLoading] = useState(true);
  const [libraryError, setLibraryError] = useState<string | null>(null);
  const [pending, setPending] = useState<PendingUpload[]>([]);
  const [broken, setBroken] = useState<Set<string>>(new Set());
  const [filter, setFilter] = useState<Filter>('all');
  const [query, setQuery] = useState('');
  const [urlDraft, setUrlDraft] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  // Latest selection, so several uploads finishing together all get added.
  const valueRef = useRef(value);
  useEffect(() => {
    valueRef.current = value;
  }, [value]);
  const uploading = pending.some((p) => !p.error);

  useEffect(() => {
    let active = true;
    adminApi
      .getMedia()
      .then((items) => active && setLibrary(items))
      .catch((err) => active && setLibraryError(err instanceof Error ? err.message : 'Could not load media library'))
      .finally(() => active && setLibraryLoading(false));
    return () => {
      active = false;
    };
  }, []);

  const allItems = useMemo(() => {
    const seen = new Set(library.map((m) => m.url));
    const builtins: MediaItem[] = BUILT_IN_IMAGES.filter((u) => !seen.has(u)).map((url) => ({
      url,
      source: 'builtin',
      used_by: [],
    }));
    return [...library, ...builtins];
  }, [library]);

  const visibleItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allItems.filter((m) => {
      if (filter === 'upload' && m.source !== 'upload') return false;
      if (filter === 'used' && m.used_by.length === 0) return false;
      if (filter === 'builtin' && !BUILT_IN_IMAGES.includes(m.url)) return false;
      if (!q) return true;
      return fileName(m.url).toLowerCase().includes(q) || m.used_by.some((u) => u.toLowerCase().includes(q));
    });
  }, [allItems, filter, query]);

  const markBroken = (url: string) =>
    setBroken((prev) => (prev.has(url) ? prev : new Set(prev).add(url)));

  const addImage = useCallback(
    (url: string) => {
      const current = valueRef.current;
      if (!url || current.includes(url)) return;
      if (current.length >= max) return;
      const next = [...current, url];
      valueRef.current = next;
      onChange(next);
    },
    [max, onChange]
  );

  const toggle = (url: string) => {
    if (value.includes(url)) onChange(value.filter((u) => u !== url));
    else addImage(url);
  };

  const makeMain = (url: string) => onChange([url, ...value.filter((u) => u !== url)]);

  const handleFiles = async (files: FileList | File[]) => {
    const list = Array.from(files).filter((f) => f.type.startsWith('image/'));
    const room = Math.max(0, max - valueRef.current.length);
    for (const file of list.slice(0, room || list.length)) {
      const id = `${file.name}-${file.size}-${Math.random().toString(36).slice(2, 7)}`;
      const preview = URL.createObjectURL(file);
      setPending((prev) => [...prev, { id, name: file.name, preview }]);
      try {
        const url = await upload(file);
        if (!url) throw new Error('Upload failed');
        setLibrary((prev) => [{ url, source: 'upload', used_by: [], created_at: new Date().toISOString() }, ...prev]);
        addImage(url);
        setPending((prev) => prev.filter((p) => p.id !== id));
        URL.revokeObjectURL(preview);
      } catch (err) {
        setPending((prev) =>
          prev.map((p) => (p.id === id ? { ...p, error: err instanceof Error ? err.message : 'Upload failed' } : p))
        );
      }
    }
  };

  const removeFromLibrary = async (item: MediaItem) => {
    if (!confirm('Remove this image from the media library? Products already using it are not affected.')) return;
    try {
      await adminApi.removeMedia(item.url);
      setLibrary((prev) => prev.filter((m) => m.url !== item.url));
    } catch {
      /* keep it listed if removal failed */
    }
  };

  const addUrl = () => {
    const url = urlDraft.trim();
    if (!url) return;
    if (!url.startsWith('/') && !url.startsWith('https://')) {
      alert('Use an https:// image link or a site path like /images/spices/pepper.jpg');
      return;
    }
    addImage(url);
    setUrlDraft('');
  };

  const main = value[0];
  const chip = (key: Filter, label: string) => (
    <button
      type="button"
      onClick={() => setFilter(key)}
      style={{
        padding: '4px 12px',
        borderRadius: '20px',
        fontSize: '0.75rem',
        border: filter === key ? '1px solid var(--gold)' : '1px solid var(--line)',
        background: filter === key ? 'rgba(212, 175, 55, 0.15)' : 'transparent',
        color: filter === key ? 'var(--gold-light)' : 'var(--mute)',
        cursor: 'pointer',
      }}
    >
      {label}
    </button>
  );

  const missingTile = (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '0.7rem',
        color: '#fca5a5',
        background: 'rgba(239, 68, 68, 0.08)',
        textAlign: 'center',
        padding: '4px',
      }}
    >
      Image not found
    </div>
  );

  return (
    <div
      style={{
        border: '1px solid var(--line)',
        borderRadius: '16px',
        padding: '20px',
        background: 'rgba(7, 19, 11, 0.4)',
        display: 'flex',
        flexDirection: 'column',
        gap: '18px',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '12px' }}>
        <div>
          <div style={{ color: 'var(--gold-light)', fontWeight: 600 }}>Product Images</div>
          <div style={{ fontSize: '0.78rem', color: 'var(--mute)' }}>
            The first image is the main photo. Customers can browse the rest on the product page.
          </div>
        </div>
        <span style={{ fontSize: '0.78rem', color: 'var(--mute)', whiteSpace: 'nowrap' }}>
          {value.length} / {max}
        </span>
      </div>

      {/* ---- Selected images: main preview + ordered gallery ---- */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(180px, 240px) 1fr', gap: '16px', alignItems: 'start' }}>
        <div
          style={{
            aspectRatio: '1 / 1',
            borderRadius: '14px',
            overflow: 'hidden',
            border: main ? '2px solid var(--gold)' : '2px dashed var(--line)',
            background: '#0a1a0f',
            position: 'relative',
          }}
        >
          {main ? (
            broken.has(main) ? (
              missingTile
            ) : (
              <img src={main} alt="Main product image" onError={() => markBroken(main)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            )
          ) : (
            <div
              style={{
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--mute)',
                fontSize: '0.8rem',
                gap: '6px',
                textAlign: 'center',
                padding: '12px',
              }}
            >
              <ImagePlus size={28} />
              No image yet — upload one or pick from the library below
            </div>
          )}
          {main && (
            <span
              style={{
                position: 'absolute',
                top: '8px',
                left: '8px',
                background: 'var(--gold)',
                color: '#120e03',
                fontSize: '0.66rem',
                fontWeight: 700,
                padding: '2px 8px',
                borderRadius: '10px',
              }}
            >
              MAIN
            </span>
          )}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
            {value.map((url, i) => (
              <div
                key={url}
                style={{
                  width: '78px',
                  height: '78px',
                  borderRadius: '10px',
                  overflow: 'hidden',
                  position: 'relative',
                  border: i === 0 ? '2px solid var(--gold)' : '1px solid var(--line-strong, var(--line))',
                }}
                title={fileName(url)}
              >
                {broken.has(url) ? missingTile : (
                  <img src={url} alt="" onError={() => markBroken(url)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                )}
                <div style={{ position: 'absolute', top: '3px', right: '3px', display: 'flex', gap: '3px' }}>
                  {i !== 0 && (
                    <button type="button" onClick={() => makeMain(url)} title="Make main image" style={iconBtn}>
                      <Star size={11} />
                    </button>
                  )}
                  <button type="button" onClick={() => toggle(url)} title="Remove from product" style={iconBtn}>
                    <X size={11} />
                  </button>
                </div>
              </div>
            ))}

            {pending.map((p) => (
              <div
                key={p.id}
                style={{
                  width: '78px',
                  height: '78px',
                  borderRadius: '10px',
                  overflow: 'hidden',
                  position: 'relative',
                  border: p.error ? '1px solid #ef4444' : '1px dashed var(--gold)',
                }}
                title={p.error || `Uploading ${p.name}`}
              >
                <img src={p.preview} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.45 }} />
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: p.error ? '#fca5a5' : 'var(--gold-light)',
                    fontSize: '0.65rem',
                    textAlign: 'center',
                    padding: '4px',
                  }}
                >
                  {p.error ? (
                    <button
                      type="button"
                      onClick={() => setPending((prev) => prev.filter((x) => x.id !== p.id))}
                      style={{ background: 'none', border: 'none', color: '#fca5a5', cursor: 'pointer', fontSize: '0.65rem' }}
                    >
                      Failed — dismiss
                    </button>
                  ) : (
                    <Loader2 size={20} style={{ animation: 'spin 1s linear infinite' }} />
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* ---- Upload drop zone ---- */}
          <div
            role="button"
            tabIndex={uploading ? -1 : 0}
            aria-disabled={uploading}
            onClick={() => (uploading ? onBlocked?.() : fileInput.current?.click())}
            onKeyDown={(e) => !uploading && (e.key === 'Enter' || e.key === ' ') && fileInput.current?.click()}
            onDragOver={(e) => {
              e.preventDefault();
              if (!uploading) setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              if (uploading) onBlocked?.();
              else if (e.dataTransfer.files?.length) handleFiles(e.dataTransfer.files);
            }}
            style={{
              border: `2px dashed ${isDragging ? 'var(--gold)' : 'var(--line)'}`,
              background: isDragging ? 'rgba(212, 175, 55, 0.08)' : 'transparent',
              borderRadius: '12px',
              padding: '18px',
              textAlign: 'center',
              cursor: uploading ? 'not-allowed' : 'pointer',
              filter: uploading ? 'grayscale(1)' : 'none',
              opacity: uploading ? 0.75 : 1,
              color: 'var(--mute)',
              fontSize: '0.85rem',
              transition: 'all 0.15s ease',
            }}
          >
            {uploading ? (
              <>
                <Loader2 size={24} color="var(--gold)" style={{ margin: '0 auto 6px', display: 'block', animation: 'spin 1s linear infinite' }} />
                <span style={{ color: 'var(--ivory)' }}>
                  Uploading{progress != null ? ` ${progress}%` : '…'} please wait
                </span>
                <div
                  role="progressbar"
                  aria-valuenow={progress ?? 0}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  style={{ height: '6px', borderRadius: '3px', background: 'rgba(255,255,255,0.12)', overflow: 'hidden', margin: '10px auto 4px', maxWidth: '320px' }}
                >
                  <div style={{ width: `${progress ?? 5}%`, height: '100%', background: 'linear-gradient(90deg, var(--moss), var(--gold))', transition: 'width 0.25s ease' }} />
                </div>
              </>
            ) : (
              <>
                <UploadCloud size={24} color="var(--gold)" style={{ margin: '0 auto 6px', display: 'block' }} />
                <span style={{ color: 'var(--ivory)' }}>Drop images here or click to upload</span>
              </>
            )}
            <div style={{ fontSize: '0.74rem', marginTop: '2px' }}>JPG, PNG or WebP · several at once · resized automatically</div>
            <input
              ref={fileInput}
              disabled={uploading}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              multiple
              style={{ display: 'none' }}
              onChange={(e) => {
                if (e.target.files?.length) handleFiles(e.target.files);
                e.target.value = '';
              }}
            />
          </div>

          <div style={{ display: 'flex', gap: '8px' }}>
            <div style={{ position: 'relative', flex: 1 }}>
              <Link2 size={14} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--mute)' }} />
              <input
                type="text"
                value={urlDraft}
                onChange={(e) => setUrlDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addUrl();
                  }
                }}
                placeholder="Or paste an image link (https://…)"
                className="input-field"
                style={{ paddingLeft: '34px', fontSize: '0.85rem' }}
              />
            </div>
            <button type="button" onClick={addUrl} className="btn btn-outline btn-sm" disabled={!urlDraft.trim() || value.length >= max}>
              Add
            </button>
          </div>
        </div>
      </div>

      {/* ---- Media library ---- */}
      <div style={{ borderTop: '1px solid var(--line)', paddingTop: '16px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '12px' }}>
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' }}>
            <span style={{ color: 'var(--ivory)', fontWeight: 600, fontSize: '0.9rem', marginRight: '4px' }}>
              Media library ({allItems.length})
            </span>
            {chip('all', 'All')}
            {chip('upload', 'Uploaded')}
            {chip('used', 'In use')}
            {chip('builtin', 'Built-in')}
          </div>
          <div style={{ position: 'relative', width: '200px' }}>
            <Search size={13} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--mute)' }} />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by product…"
              className="input-field"
              style={{ paddingLeft: '30px', fontSize: '0.8rem', height: '34px' }}
            />
          </div>
        </div>

        {libraryError && <div style={{ color: '#fca5a5', fontSize: '0.8rem', marginBottom: '8px' }}>{libraryError}</div>}

        {libraryLoading ? (
          <div style={{ color: 'var(--mute)', fontSize: '0.85rem', padding: '20px 0' }}>Loading images…</div>
        ) : visibleItems.length === 0 ? (
          <div style={{ color: 'var(--mute)', fontSize: '0.85rem', padding: '20px 0' }}>No images match.</div>
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(96px, 1fr))',
              gap: '10px',
              maxHeight: '300px',
              overflowY: 'auto',
              paddingRight: '4px',
            }}
          >
            {visibleItems.map((item) => {
              const selected = value.includes(item.url);
              const label =
                item.used_by[0] || (item.source === 'upload' ? 'Uploaded' : BUILT_IN_IMAGES.includes(item.url) ? 'Built-in' : '');
              return (
                <div key={item.url} style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <button
                    type="button"
                    onClick={() => toggle(item.url)}
                    disabled={!selected && value.length >= max}
                    title={`${fileName(item.url)}${item.used_by.length ? ` — used by ${item.used_by.join(', ')}` : ''}`}
                    style={{
                      aspectRatio: '1 / 1',
                      borderRadius: '10px',
                      overflow: 'hidden',
                      position: 'relative',
                      padding: 0,
                      cursor: 'pointer',
                      border: selected ? '2px solid var(--gold)' : '1px solid var(--line)',
                      boxShadow: selected ? '0 0 0 3px rgba(212, 175, 55, 0.2)' : 'none',
                      background: '#0a1a0f',
                    }}
                  >
                    {broken.has(item.url) ? missingTile : (
                      <img
                        src={item.url}
                        alt=""
                        loading="lazy"
                        onError={() => markBroken(item.url)}
                        style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: selected ? 1 : 0.85 }}
                      />
                    )}
                    {selected && (
                      <span
                        style={{
                          position: 'absolute',
                          top: '5px',
                          right: '5px',
                          width: '20px',
                          height: '20px',
                          borderRadius: '50%',
                          background: 'var(--gold)',
                          color: '#120e03',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <Check size={13} strokeWidth={3} />
                      </span>
                    )}
                    {item.source === 'upload' && item.used_by.length === 0 && (
                      <span
                        role="button"
                        tabIndex={0}
                        onClick={(e) => {
                          e.stopPropagation();
                          removeFromLibrary(item);
                        }}
                        title="Remove from library"
                        style={{ ...iconBtn, position: 'absolute', bottom: '5px', right: '5px' }}
                      >
                        <Trash2 size={11} />
                      </span>
                    )}
                  </button>
                  <span
                    style={{
                      fontSize: '0.68rem',
                      color: 'var(--mute)',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {label || fileName(item.url)}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

const iconBtn: React.CSSProperties = {
  width: '20px',
  height: '20px',
  borderRadius: '50%',
  border: 'none',
  background: 'rgba(0, 0, 0, 0.7)',
  color: '#fff',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  cursor: 'pointer',
  padding: 0,
};
