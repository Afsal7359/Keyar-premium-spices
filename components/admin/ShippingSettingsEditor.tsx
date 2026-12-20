'use client';

/**
 * Admin → Shipping & Couriers.
 * Master on/off switch for shipping charges, and the list of couriers the
 * customer can choose from at checkout (name, delivery time, fee, free-above
 * amount, enabled). The first enabled courier is the default choice.
 */
import React, { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Plus, Save, Trash2, Truck } from 'lucide-react';
import { ShippingOption, SiteSettings } from '@/types';
import { shippingFeeFor } from '@/lib/shipping';

const PRESETS: Array<Pick<ShippingOption, 'name' | 'eta' | 'fee'>> = [
  { name: 'India Post Speed Post', eta: '4–7 business days', fee: 60 },
  { name: 'DTDC', eta: '3–5 business days', fee: 90 },
  { name: 'Delhivery', eta: '3–5 business days', fee: 90 },
  { name: 'Blue Dart Express', eta: '1–3 business days', fee: 180 },
  { name: 'Professional Couriers', eta: '3–6 business days', fee: 80 },
];

type Draft = Pick<SiteSettings, 'shipping_enabled' | 'shipping_options'>;

interface Props {
  settings: SiteSettings;
  onSave: (draft: Draft) => Promise<boolean>;
}

const newId = (name: string) =>
  `${name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'courier'}-${Math.random().toString(36).slice(2, 6)}`;

export default function ShippingSettingsEditor({ settings, onSave }: Props) {
  const [enabled, setEnabled] = useState(settings.shipping_enabled !== false);
  const [options, setOptions] = useState<ShippingOption[]>(settings.shipping_options || []);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [previewSubtotal, setPreviewSubtotal] = useState(600);

  // Pick up settings loaded after mount (unless the admin is mid-edit).
  useEffect(() => {
    if (dirty) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setEnabled(settings.shipping_enabled !== false);
    setOptions(settings.shipping_options || []);
  }, [settings.shipping_enabled, settings.shipping_options, dirty]);

  const change = (fn: () => void) => {
    fn();
    setDirty(true);
    setError(null);
  };
  const update = (index: number, patch: Partial<ShippingOption>) =>
    change(() => setOptions((prev) => prev.map((o, i) => (i === index ? { ...o, ...patch } : o))));
  const move = (index: number, dir: -1 | 1) =>
    change(() =>
      setOptions((prev) => {
        const next = [...prev];
        const target = index + dir;
        if (target < 0 || target >= next.length) return prev;
        [next[index], next[target]] = [next[target], next[index]];
        return next;
      })
    );
  const remove = (index: number) => {
    if (!confirm(`Remove "${options[index].name || 'this courier'}"?`)) return;
    change(() => setOptions((prev) => prev.filter((_, i) => i !== index)));
  };
  const add = (preset?: (typeof PRESETS)[number]) =>
    change(() =>
      setOptions((prev) => [
        ...prev,
        {
          id: newId(preset?.name || 'courier'),
          name: preset?.name || '',
          eta: preset?.eta || '',
          fee: preset?.fee ?? 0,
          free_above: 0,
          enabled: true,
        },
      ])
    );

  const activeOptions = enabled ? options.filter((o) => o.enabled) : [];

  const save = async () => {
    if (saving) return;
    const blank = options.findIndex((o) => !o.name.trim());
    if (blank !== -1) {
      setError(`Courier #${blank + 1} needs a name.`);
      return;
    }
    if (enabled && options.length > 0 && activeOptions.length === 0) {
      if (!confirm('Shipping is ON but every courier is switched off, so all orders will ship free. Save anyway?')) return;
    }
    setSaving(true);
    const ok = await onSave({
      shipping_enabled: enabled,
      shipping_options: options.map((o) => ({
        ...o,
        name: o.name.trim(),
        eta: o.eta.trim(),
        fee: Math.max(0, Number(o.fee) || 0),
        free_above: Math.max(0, Number(o.free_above) || 0),
      })),
    });
    setSaving(false);
    if (ok) setDirty(false);
  };

  const label: React.CSSProperties = { display: 'block', fontSize: '0.75rem', color: 'var(--mute)', marginBottom: '5px' };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Master switch */}
      <div className="card-luxury" style={{ padding: '24px', borderRadius: '20px', display: 'flex', gap: '18px', alignItems: 'center', flexWrap: 'wrap' }}>
        <div style={{ flex: 1, minWidth: '240px' }}>
          <h3 style={{ fontSize: '1.15rem', color: 'var(--gold-light)', marginBottom: '4px' }}>Shipping charges</h3>
          <p style={{ color: 'var(--mute)', fontSize: '0.85rem', margin: 0 }}>
            {enabled
              ? 'ON: customers choose a courier at checkout and pay its charge (unless the order qualifies for free shipping).'
              : 'OFF: every order ships free and no delivery choice is shown at checkout.'}
          </p>
        </div>
        <Toggle checked={enabled} onChange={(v) => change(() => setEnabled(v))} label="Charge shipping" />
      </div>

      {/* Courier list */}
      <div className="card-luxury" style={{ padding: '24px', borderRadius: '20px', opacity: enabled ? 1 : 0.55 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', gap: '12px', flexWrap: 'wrap' }}>
          <div>
            <h3 style={{ fontSize: '1.15rem', color: 'var(--gold-light)', marginBottom: '4px' }}>Couriers & delivery options</h3>
            <p style={{ color: 'var(--mute)', fontSize: '0.82rem', margin: 0 }}>
              The first switched-on courier is selected by default. &ldquo;Free above&rdquo; = order value from which that courier is free (0 = never free).
            </p>
          </div>
          <button type="button" className="btn btn-outline btn-sm" onClick={() => add()}>
            <Plus size={14} /> Add courier
          </button>
        </div>

        {options.length === 0 && (
          <div style={{ padding: '24px', textAlign: 'center', color: 'var(--mute)', border: '1px dashed var(--line)', borderRadius: '14px', marginBottom: '14px' }}>
            No couriers yet. Add one below, otherwise all orders ship free.
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {options.map((o, i) => (
            <div
              key={o.id}
              data-courier-row={i}
              style={{
                display: 'grid',
                gridTemplateColumns: 'minmax(170px, 2fr) minmax(140px, 1.5fr) 110px 120px auto',
                gap: '12px',
                alignItems: 'end',
                padding: '14px',
                borderRadius: '14px',
                border: '1px solid var(--line)',
                background: o.enabled ? 'rgba(7, 19, 11, 0.45)' : 'rgba(255,255,255,0.02)',
                opacity: o.enabled ? 1 : 0.6,
              }}
            >
              <div>
                <label style={label}>Courier name</label>
                <input className="input-field" value={o.name} placeholder="e.g. Blue Dart" onChange={(e) => update(i, { name: e.target.value })} />
              </div>
              <div>
                <label style={label}>Delivery time</label>
                <input className="input-field" value={o.eta} placeholder="e.g. 2–3 business days" onChange={(e) => update(i, { eta: e.target.value })} />
              </div>
              <div>
                <label style={label}>Charge (₹)</label>
                <input className="input-field" type="number" min={0} value={o.fee} onChange={(e) => update(i, { fee: Number(e.target.value) })} />
              </div>
              <div>
                <label style={label}>Free above (₹)</label>
                <input className="input-field" type="number" min={0} value={o.free_above} onChange={(e) => update(i, { free_above: Number(e.target.value) })} />
              </div>
              <div style={{ display: 'flex', gap: '6px', alignItems: 'center', paddingBottom: '4px' }}>
                <Toggle checked={o.enabled} onChange={(v) => update(i, { enabled: v })} label={o.enabled ? 'On' : 'Off'} small />
                <button type="button" className="btn-icon" title="Move up" disabled={i === 0} onClick={() => move(i, -1)} style={{ width: 30, height: 30 }}>
                  <ArrowUp size={14} />
                </button>
                <button type="button" className="btn-icon" title="Move down" disabled={i === options.length - 1} onClick={() => move(i, 1)} style={{ width: 30, height: 30 }}>
                  <ArrowDown size={14} />
                </button>
                <button type="button" className="btn-icon" title="Remove" onClick={() => remove(i)} style={{ width: 30, height: 30, color: '#fca5a5' }}>
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center', marginTop: '16px' }}>
          <span style={{ fontSize: '0.78rem', color: 'var(--mute)' }}>Quick add:</span>
          {PRESETS.filter((p) => !options.some((o) => o.name === p.name)).map((p) => (
            <button key={p.name} type="button" className="btn btn-outline btn-sm" style={{ fontSize: '0.75rem', padding: '4px 10px' }} onClick={() => add(p)}>
              + {p.name}
            </button>
          ))}
        </div>
      </div>

      {/* Customer preview */}
      <div className="card-luxury" style={{ padding: '24px', borderRadius: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '14px', flexWrap: 'wrap' }}>
          <h3 style={{ fontSize: '1.05rem', color: 'var(--gold-light)', margin: 0 }}>Checkout preview</h3>
          <span style={{ color: 'var(--mute)', fontSize: '0.82rem' }}>for an order of ₹</span>
          <input
            type="number"
            min={0}
            className="input-field"
            value={previewSubtotal}
            onChange={(e) => setPreviewSubtotal(Number(e.target.value))}
            style={{ width: '120px', height: '36px' }}
          />
        </div>
        {activeOptions.length === 0 ? (
          <div style={{ color: '#a5d6a7', fontSize: '0.9rem' }}>Shipping: FREE (no delivery choice shown)</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {activeOptions.map((o, i) => {
              const fee = shippingFeeFor(o, previewSubtotal);
              return (
                <div key={o.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', padding: '8px 12px', borderRadius: '10px', background: 'rgba(255,255,255,0.03)' }}>
                  <span>
                    <Truck size={14} style={{ verticalAlign: '-2px', marginRight: 6 }} />
                    {o.name || 'Unnamed'} {o.eta && <span style={{ color: 'var(--mute)' }}>· {o.eta}</span>}
                    {i === 0 && <span style={{ color: 'var(--gold-light)', fontSize: '0.75rem', marginLeft: 8 }}>default</span>}
                  </span>
                  <b style={{ color: fee === 0 ? '#a5d6a7' : 'var(--ivory)' }}>{fee === 0 ? 'FREE' : `₹${fee}`}</b>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {error && <div style={{ color: '#fca5a5', fontSize: '0.88rem' }}>{error}</div>}
      <button type="button" className="btn btn-primary btn-lg" onClick={save} disabled={saving || !dirty} style={{ width: '100%' }}>
        <Save size={16} /> {saving ? 'Saving…' : dirty ? 'Save shipping settings' : 'Shipping settings saved'}
      </button>
    </div>
  );
}

function Toggle({ checked, onChange, label, small = false }: { checked: boolean; onChange: (v: boolean) => void; label: string; small?: boolean }) {
  const w = small ? 38 : 50;
  const h = small ? 22 : 28;
  return (
    <label style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: small ? '0.75rem' : '0.9rem', color: 'var(--ivory)', whiteSpace: 'nowrap' }}>
      <input type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} aria-label={label} style={{ position: 'absolute', opacity: 0, width: 1, height: 1 }} />
      <span
        aria-hidden
        style={{
          width: w,
          height: h,
          borderRadius: h,
          background: checked ? 'var(--gold)' : 'rgba(255,255,255,0.15)',
          position: 'relative',
          transition: 'background 0.2s',
          flexShrink: 0,
        }}
      >
        <span
          style={{
            position: 'absolute',
            top: 3,
            left: checked ? w - h + 3 : 3,
            width: h - 6,
            height: h - 6,
            borderRadius: '50%',
            background: checked ? '#120e03' : '#cfd8d2',
            transition: 'left 0.2s',
          }}
        />
      </span>
      {label}
    </label>
  );
}
