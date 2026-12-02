'use client';

import { useState } from 'react';
import Image from 'next/image';
import {
  Check,
  ImagePlus,
  Pencil,
  RotateCcw,
  Save,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import type { Language } from '@/lib/gym-data';
import {
  DEFAULT_SITE_ICONS,
  DEFAULT_SITE_IMAGES,
  MAX_IMAGE_DATA_URL_LENGTH,
  type LandingIconKey,
  type SiteIconSlot,
  type SiteImageSlot,
} from '@/lib/site-content';
import SiteIcon, { SITE_ICON_OPTIONS } from './SiteIcon';
import { SITE_IMAGE_PRESETS } from './SiteImageMedia';

interface EditableTextProps {
  editMode: boolean;
  value: string;
  textKey: string;
  onChange: (key: string, nextVal: string) => void;
  multiline?: boolean;
  className?: string;
  inputClassName?: string;
  maxLength?: number;
}

export function EditableText({
  editMode,
  value,
  textKey,
  onChange,
  multiline = false,
  className,
  inputClassName,
  maxLength = 500,
}: EditableTextProps) {
  if (!editMode) {
    return className ? <span className={className}>{value}</span> : <>{value}</>;
  }

  const baseInputStyle =
    'bg-[#050505]/85 text-white border border-dashed border-[#FF3B1F]/80 focus:border-[#FF3B1F] rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-[#FF3B1F] w-full max-w-full font-inherit';

  if (multiline) {
    return (
      <textarea
        aria-label={`Editar ${textKey}`}
        rows={3}
        maxLength={maxLength}
        value={value}
        onChange={(e) => onChange(textKey, e.target.value)}
        className={`${baseInputStyle} resize-y text-sm leading-relaxed ${inputClassName ?? ''}`}
      />
    );
  }

  return (
    <input
      type="text"
      aria-label={`Editar ${textKey}`}
      maxLength={maxLength}
      value={value}
      onChange={(e) => onChange(textKey, e.target.value)}
      className={`${baseInputStyle} ${inputClassName ?? ''}`}
    />
  );
}

interface ImagePickerModalProps {
  slot: SiteImageSlot | null;
  currentValue: string;
  onSelect: (slot: SiteImageSlot, value: string) => void;
  onClose: () => void;
}

async function compressImageFileToDataUrl(file: File): Promise<string> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new window.Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('No se pudo leer la imagen.'));
      el.src = objectUrl;
    });

    const attempts: Array<{ maxDim: number; quality: number }> = [
      { maxDim: 1100, quality: 0.78 },
      { maxDim: 820, quality: 0.65 },
      { maxDim: 600, quality: 0.55 },
    ];

    for (const attempt of attempts) {
      const scale = Math.min(1, attempt.maxDim / Math.max(img.width, img.height));
      const width = Math.max(1, Math.round(img.width * scale));
      const height = Math.max(1, Math.round(img.height * scale));
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas no disponible.');
      ctx.drawImage(img, 0, 0, width, height);
      const dataUrl = canvas.toDataURL('image/jpeg', attempt.quality);
      if (dataUrl.length <= MAX_IMAGE_DATA_URL_LENGTH) {
        return dataUrl;
      }
    }

    throw new Error('La imagen es demasiado pesada incluso comprimida.');
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

const IMAGE_SLOT_LABELS: Record<SiteImageSlot, string> = {
  heroBg: 'Fondo Principal (Hero)',
  prog_hypertrophy: 'Programa 01 · Musculación',
  prog_powerlifting: 'Programa 02 · Fuerza',
  prog_hiit: 'Programa 03 · HIIT',
  prog_coaching: 'Programa 04 · Asesoría',
};

export function ImagePickerModal({
  slot,
  currentValue,
  onSelect,
  onClose,
}: ImagePickerModalProps) {
  const [picsumSeed, setPicsumSeed] = useState('gym-fitness');
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  if (!slot) return null;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    setUploading(true);
    try {
      const compressed = await compressImageFileToDataUrl(file);
      onSelect(slot, compressed);
      onClose();
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Error al procesar la imagen.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Seleccionar imagen: ${IMAGE_SLOT_LABELS[slot]}`}
      className="fixed inset-0 z-[70] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div className="bg-[#101012] border border-[#27272C] rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-5 sm:p-6 space-y-5 shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-[#27272C] pb-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#FF3B1F]">
              Editor Visual · Imagen
            </p>
            <h2 className="mt-1 font-display text-xl sm:text-2xl font-bold uppercase text-white">
              {IMAGE_SLOT_LABELS[slot]}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar selector de imagen"
            className="w-9 h-9 rounded-md bg-[#16161A] border border-[#27272C] text-white flex items-center justify-center hover:border-[#E10600] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Local file upload */}
        <div className="bg-[#16161A] border border-[#27272C] rounded-lg p-4 space-y-2.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-white">
            Subir Imagen Propia (JPG / PNG / WebP)
          </p>
          <label className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[42px] bg-[#E10600] hover:bg-[#FF3B1F] text-white text-xs font-semibold uppercase tracking-wider rounded-md cursor-pointer">
            <Upload className="w-4 h-4" aria-hidden="true" />
            <span>{uploading ? 'Optimizando...' : 'Elegir Archivo de Dispositivo'}</span>
            <input
              type="file"
              accept="image/*"
              disabled={uploading}
              onChange={(e) => void handleFileChange(e)}
              className="sr-only"
            />
          </label>
          {uploadError && (
            <p role="alert" className="text-xs text-[#FF3B1F]">
              {uploadError}
            </p>
          )}
        </div>

        {/* Gallery presets */}
        <div className="space-y-2.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#D4D4D8]">
            Galería DANKO GYM
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {SITE_IMAGE_PRESETS.map((preset) => {
              const selected = currentValue === preset.value;
              return (
                <button
                  key={preset.value}
                  type="button"
                  onClick={() => {
                    onSelect(slot, preset.value);
                    onClose();
                  }}
                  className={`group text-left rounded-lg overflow-hidden border transition-colors cursor-pointer ${
                    selected
                      ? 'border-[#FF3B1F] ring-1 ring-[#FF3B1F]'
                      : 'border-[#27272C] hover:border-[#E10600]/70'
                  } bg-[#16161A]`}
                >
                  <div className="relative h-24 w-full bg-[#050505]">
                    <Image
                      src={preset.src}
                      alt={preset.label}
                      fill
                      sizes="200px"
                      referrerPolicy="no-referrer"
                      className="object-cover"
                    />
                    {selected && (
                      <span className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-[#E10600] text-white flex items-center justify-center">
                        <Check className="w-3.5 h-3.5" />
                      </span>
                    )}
                  </div>
                  <p className="px-2.5 py-2 text-xs font-medium text-white truncate">
                    {preset.label}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Picsum Quick Stock Generator */}
        <div className="bg-[#16161A] border border-[#27272C] rounded-lg p-4 space-y-2.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#D4D4D8]">
            Foto Stock (Picsum) por palabra clave
          </p>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={picsumSeed}
              onChange={(e) => setPicsumSeed(e.target.value)}
              placeholder="ej. barbell-training"
              className="flex-1 px-3 py-2 bg-[#050505] border border-[#27272C] rounded-md text-xs text-white focus:outline-none focus:border-[#E10600]"
            />
            <button
              type="button"
              onClick={() => {
                const safeSeed = picsumSeed.trim().replace(/[^a-zA-Z0-9_-]/g, '-') || 'danko-gym';
                onSelect(slot, `https://picsum.photos/seed/${safeSeed}/1200/800`);
                onClose();
              }}
              className="px-4 py-2 bg-[#101012] hover:bg-[#E10600] border border-[#27272C] hover:border-[#E10600] text-white text-xs font-semibold uppercase tracking-wider rounded-md cursor-pointer"
            >
              Aplicar Foto Stock
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#27272C]">
          <div className="flex items-center gap-2">
            {slot === 'prog_coaching' && (
              <button
                type="button"
                onClick={() => {
                  onSelect(slot, 'none');
                  onClose();
                }}
                className="px-3 py-2 text-xs font-semibold text-[#D4D4D8] hover:text-white border border-[#27272C] rounded-md cursor-pointer"
              >
                Usar Panel Minimalista
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                onSelect(slot, DEFAULT_SITE_IMAGES[slot]);
                onClose();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#D4D4D8] hover:text-white border border-[#27272C] rounded-md cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Restaurar Original</span>
            </button>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold uppercase tracking-wider bg-[#16161A] border border-[#27272C] text-white rounded-md cursor-pointer"
          >
            Cancelar
          </button>
        </div>
      </div>
    </div>
  );
}

interface IconPickerModalProps {
  slot: SiteIconSlot | null;
  currentValue: LandingIconKey;
  onSelect: (slot: SiteIconSlot, iconKey: LandingIconKey) => void;
  onClose: () => void;
}

const ICON_SLOT_LABELS: Record<SiteIconSlot, string> = {
  heroPrimary: 'Botón Principal Hero',
  heroSecondary: 'Botón Secundario Hero',
  prog_hypertrophy: 'Icono Programa 01',
  prog_powerlifting: 'Icono Programa 02',
  prog_hiit: 'Icono Programa 03',
  prog_coaching: 'Icono Programa 04',
  membershipCheck: 'Icono Beneficios Membresías',
  hoursClock: 'Icono Horarios',
  contactAddress: 'Icono Dirección',
  contactPhone: 'Icono Teléfono',
  contactEmail: 'Icono Correo',
  contactSubmit: 'Icono Botón Enviar',
};

export function IconPickerModal({
  slot,
  currentValue,
  onSelect,
  onClose,
}: IconPickerModalProps) {
  if (!slot) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Seleccionar icono: ${ICON_SLOT_LABELS[slot]}`}
      className="fixed inset-0 z-[70] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div className="bg-[#101012] border border-[#27272C] rounded-xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-5 sm:p-6 space-y-5 shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-[#27272C] pb-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#FF3B1F]">
              Editor Visual · Icono
            </p>
            <h2 className="mt-1 font-display text-xl font-bold uppercase text-white">
              {ICON_SLOT_LABELS[slot]}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar selector de icono"
            className="w-9 h-9 rounded-md bg-[#16161A] border border-[#27272C] text-white flex items-center justify-center hover:border-[#E10600] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-4 sm:grid-cols-5 gap-2.5">
          {SITE_ICON_OPTIONS.map((opt) => {
            const selected = currentValue === opt.key;
            return (
              <button
                key={opt.key}
                type="button"
                onClick={() => {
                  onSelect(slot, opt.key);
                  onClose();
                }}
                className={`p-3 rounded-lg border flex flex-col items-center gap-1.5 text-center transition-colors cursor-pointer ${
                  selected
                    ? 'bg-[#E10600]/20 border-[#FF3B1F] text-white'
                    : 'bg-[#16161A] border-[#27272C] text-[#D4D4D8] hover:text-white hover:border-[#E10600]/70'
                }`}
              >
                <SiteIcon iconKey={opt.key} className="w-5 h-5 text-[#FF3B1F]" />
                <span className="text-[11px] font-medium leading-tight truncate w-full">
                  {opt.label}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-[#27272C]">
          <button
            type="button"
            onClick={() => {
              onSelect(slot, DEFAULT_SITE_ICONS[slot]);
              onClose();
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#D4D4D8] hover:text-white border border-[#27272C] rounded-md cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Restaurar Original</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold uppercase tracking-wider bg-[#16161A] border border-[#27272C] text-white rounded-md cursor-pointer"
          >
            Cancelar
          </button>
        </div>
      </div>
    </div>
  );
}

interface AdminEditBarProps {
  language: Language;
  editMode: boolean;
  hasUnsavedChanges: boolean;
  saving: boolean;
  notice: string | null;
  onToggleEditMode: () => void;
  onSave: () => void;
  onDiscard: () => void;
  onResetAllDefaults: () => void;
  onDismissNotice: () => void;
}

export function AdminEditBar({
  language,
  editMode,
  hasUnsavedChanges,
  saving,
  notice,
  onToggleEditMode,
  onSave,
  onDiscard,
  onResetAllDefaults,
  onDismissNotice,
}: AdminEditBarProps) {
  if (!editMode) {
    return (
      <div className="fixed bottom-4 right-4 z-[60] flex flex-col items-end gap-2">
        {notice && (
          <div
            role="status"
            className="bg-[#101012] border border-[#E10600]/70 text-white text-xs px-3.5 py-2 rounded-md shadow-xl flex items-center gap-2"
          >
            <span>{notice}</span>
            <button
              type="button"
              onClick={onDismissNotice}
              className="text-[#D4D4D8] hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
        <button
          type="button"
          onClick={onToggleEditMode}
          className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] bg-[#101012]/95 hover:bg-[#E10600] text-white border border-[#E10600] rounded-lg shadow-[0_8px_30px_rgba(0,0,0,0.6)] font-display text-sm font-semibold uppercase tracking-wider transition-colors cursor-pointer"
        >
          <Pencil className="w-4 h-4 text-[#FF3B1F] group-hover:text-white" aria-hidden="true" />
          <span>Modo Edición</span>
        </button>
      </div>
    );
  }

  return (
    <div className="fixed bottom-3 inset-x-3 sm:inset-x-auto sm:right-4 sm:bottom-4 z-[60] bg-[#101012]/95 backdrop-blur-md border border-[#E10600] rounded-xl p-3 sm:p-4 shadow-[0_12px_40px_rgba(0,0,0,0.75)] max-w-2xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="w-8 h-8 rounded-lg bg-[#E10600]/20 border border-[#E10600]/50 flex items-center justify-center shrink-0">
            <Sparkles className="w-4 h-4 text-[#FF3B1F]" aria-hidden="true" />
          </span>
          <div>
            <div className="flex items-center gap-2">
              <p className="font-display text-sm font-bold uppercase tracking-wider text-white">
                Modo Edición Activo
              </p>
              <span className="px-1.5 py-0.5 rounded bg-[#16161A] border border-[#27272C] text-[10px] font-bold uppercase text-[#FF3B1F]">
                {language.toUpperCase()}
              </span>
              {hasUnsavedChanges && (
                <span className="text-[11px] font-medium text-[#FF3B1F]">
                  · Sin guardar
                </span>
              )}
            </div>
            <p className="text-xs text-[#D4D4D8]">
              Edita textos, imágenes e iconos directamente y guarda los cambios.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={saving}
            onClick={onResetAllDefaults}
            className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] bg-[#16161A] hover:bg-[#1E1E24] border border-[#27272C] text-xs font-semibold text-[#D4D4D8] hover:text-white rounded-md cursor-pointer disabled:opacity-50"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Restaurar</span>
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={onDiscard}
            className="px-3 py-2 min-h-[38px] bg-[#16161A] hover:bg-[#1E1E24] border border-[#27272C] text-xs font-semibold text-[#D4D4D8] hover:text-white rounded-md cursor-pointer disabled:opacity-50"
          >
            Descartar
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={onSave}
            className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[38px] bg-[#E10600] hover:bg-[#FF3B1F] text-white font-display text-xs font-semibold uppercase tracking-wider rounded-md cursor-pointer disabled:opacity-50"
          >
            <Save className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{saving ? 'Guardando...' : 'Guardar Cambios'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleEditMode}
            aria-label="Cerrar modo edición"
            className="p-2 min-h-[38px] bg-[#16161A] border border-[#27272C] hover:border-[#E10600] text-white rounded-md cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {notice && (
        <p role="status" className="mt-2.5 text-xs text-[#FF3B1F] border-t border-[#27272C] pt-2">
          {notice}
        </p>
      )}
    </div>
  );
}

export function EditMediaActionButton({
  kind,
  label,
  onClick,
}: {
  kind: 'image' | 'icon';
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-[#050505]/90 hover:bg-[#E10600] text-white border border-[#E10600]/80 rounded-md text-[11px] font-semibold uppercase tracking-wider shadow-lg transition-colors cursor-pointer"
    >
      {kind === 'image' ? (
        <ImagePlus className="w-3.5 h-3.5 text-[#FF3B1F] group-hover:text-white" aria-hidden="true" />
      ) : (
        <Pencil className="w-3 h-3 text-[#FF3B1F]" aria-hidden="true" />
      )}
      <span>{label}</span>
    </button>
  );
}
