import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  ImagePlus,
  Loader2,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import {
  CATEGORIES,
  formatCurrency,
  PRICE,
  type ProductCategory,
} from '../../config/store';
import type { Product } from '../../types/product';
import { useFocusTrap } from '../../hooks/useFocusTrap';
import { validateImageFile } from '../../utils/imageProcessing';
import { ensureUniqueSlug, isSlugTaken, slugify } from '../../utils/slug';
import { BrandImage } from '../BrandImage';

export interface EditablePhoto {
  id: string;
  kind: 'existing' | 'new';
  previewUrl: string;
  existingUrl?: string;
  file?: File;
}

export interface ProductFormSubmission {
  editingId: string | null;
  originalImages: string[];
  name: string;
  slug: string;
  category: ProductCategory;
  description: string;
  price: number;
  featuredOrder: number;
  active: boolean;
  soldOut: boolean;
  lowStock: boolean;
  photos: EditablePhoto[];
}

export interface ProductFormInitialState {
  mode: 'create' | 'edit' | 'duplicate';
  product?: Product;
}

interface ProductFormModalProps {
  open: boolean;
  initialState: ProductFormInitialState;
  existingProducts: Product[];
  submitting: boolean;
  onClose: () => void;
  onSubmit: (payload: ProductFormSubmission) => Promise<void>;
}

const MAX_PHOTOS = 4;

export function ProductFormModal({
  open,
  initialState,
  existingProducts,
  submitting,
  onClose,
  onSubmit,
}: ProductFormModalProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const objectUrlsRef = useRef<string[]>([]);
  const modalRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  useFocusTrap(modalRef, open);

  const isEdit = initialState.mode === 'edit' && Boolean(initialState.product);
  const editingId = isEdit ? (initialState.product?.id ?? null) : null;

  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [slugTouched, setSlugTouched] = useState(false);
  const [category, setCategory] = useState<ProductCategory>('Maquiagem');
  const [priceInput, setPriceInput] = useState(PRICE.toFixed(2));
  const [description, setDescription] = useState('');
  const [featuredOrder, setFeaturedOrder] = useState('0');
  const [active, setActive] = useState(true);
  const [soldOut, setSoldOut] = useState(false);
  const [lowStock, setLowStock] = useState(false);
  const [photos, setPhotos] = useState<EditablePhoto[]>([]);
  const [formError, setFormError] = useState<string | null>(null);

  const revokeAllObjectUrls = () => {
    for (const url of objectUrlsRef.current) {
      URL.revokeObjectURL(url);
    }
    objectUrlsRef.current = [];
  };

  useEffect(() => {
    if (!open) return;

    revokeAllObjectUrls();
    setFormError(null);

    const source = initialState.product;

    if (initialState.mode === 'edit' && source) {
      setName(source.name);
      setSlug(source.slug);
      setSlugTouched(true);
      setCategory(source.category);
      setPriceInput((source.price ?? PRICE).toFixed(2));
      setDescription(source.description);
      setFeaturedOrder(String(source.featuredOrder ?? 0));
      setActive(source.active);
      setSoldOut(source.soldOut);
      setLowStock(source.lowStock);
      setPhotos(
        source.images.slice(0, MAX_PHOTOS).map((url, idx) => ({
          id: `existing-${idx}-${url}`,
          kind: 'existing',
          previewUrl: url,
          existingUrl: url,
        }))
      );
    } else if (initialState.mode === 'duplicate' && source) {
      const copyName = `${source.name} (Nova variação)`;
      const suggestedSlug = ensureUniqueSlug(source.slug, existingProducts);
      setName(copyName);
      setSlug(suggestedSlug);
      setSlugTouched(false);
      setCategory(source.category);
      setPriceInput((source.price ?? PRICE).toFixed(2));
      setDescription(source.description);
      setFeaturedOrder(String(source.featuredOrder ?? 0));
      setActive(true);
      setSoldOut(false);
      setLowStock(false);
      setPhotos([]);
    } else {
      setName('');
      setSlug('');
      setSlugTouched(false);
      setCategory('Maquiagem');
      setPriceInput(PRICE.toFixed(2));
      setDescription('');
      setFeaturedOrder('0');
      setActive(true);
      setSoldOut(false);
      setLowStock(false);
      setPhotos([]);
    }

    return () => {
      revokeAllObjectUrls();
    };
  }, [open, initialState, existingProducts]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !submitting) onClose();
    };
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, submitting, onClose]);

  const normalizedSlug = useMemo(() => slugify(slug), [slug]);
  const slugDuplicate = useMemo(
    () => isSlugTaken(normalizedSlug, existingProducts, editingId ?? undefined),
    [normalizedSlug, existingProducts, editingId]
  );

  const handleNameChange = (value: string) => {
    setName(value);
    if (!slugTouched) {
      setSlug(slugify(value));
    }
  };

  const handleFilesSelected = (event: ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(event.target.files ?? []);
    event.target.value = '';
    if (selectedFiles.length === 0) return;

    setFormError(null);
    const remainingSlots = MAX_PHOTOS - photos.length;
    if (remainingSlots <= 0) {
      setFormError(`Máximo de ${MAX_PHOTOS} fotos por produto.`);
      return;
    }

    const accepted: EditablePhoto[] = [];
    const errors: string[] = [];

    for (const file of selectedFiles.slice(0, remainingSlots)) {
      const validationError = validateImageFile(file);
      if (validationError) {
        errors.push(validationError);
        continue;
      }

      const previewUrl = URL.createObjectURL(file);
      objectUrlsRef.current.push(previewUrl);
      accepted.push({
        id: `new-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        kind: 'new',
        previewUrl,
        file,
      });
    }

    if (selectedFiles.length > remainingSlots) {
      errors.push(
        `Apenas ${remainingSlots} ${
          remainingSlots === 1 ? 'foto adicional foi aceita' : 'fotos adicionais foram aceitas'
        } (limite de ${MAX_PHOTOS}).`
      );
    }

    if (accepted.length > 0) {
      setPhotos((prev) => [...prev, ...accepted]);
    }
    if (errors.length > 0) {
      setFormError(errors.join(' '));
    }
  };

  const handleMovePhoto = (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= photos.length) return;
    setPhotos((prev) => {
      const next = [...prev];
      const [moved] = next.splice(index, 1);
      next.splice(targetIndex, 0, moved);
      return next;
    });
  };

  const handleRemovePhoto = (id: string) => {
    setPhotos((prev) => {
      const target = prev.find((item) => item.id === id);
      if (target?.kind === 'new') {
        URL.revokeObjectURL(target.previewUrl);
        objectUrlsRef.current = objectUrlsRef.current.filter(
          (url) => url !== target.previewUrl
        );
      }
      return prev.filter((item) => item.id !== id);
    });
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setFormError(null);

    const trimmedName = name.trim();
    if (!trimmedName) {
      setFormError('Informe o nome do produto.');
      return;
    }

    const finalSlug = slugify(slug || trimmedName);
    if (!finalSlug) {
      setFormError('Não foi possível gerar um slug válido para o produto.');
      return;
    }

    if (isSlugTaken(finalSlug, existingProducts, editingId ?? undefined)) {
      setFormError(
        `O slug "${finalSlug}" já está em uso. Altere o nome ou ajuste o slug.`
      );
      return;
    }

    if (photos.length === 0) {
      setFormError('Adicione pelo menos 1 foto do produto (máximo de 4).');
      return;
    }

    const normalizedPrice = Number.parseFloat(priceInput.replace(',', '.'));
    if (!Number.isFinite(normalizedPrice) || normalizedPrice <= 0) {
      setFormError('Informe um preço válido maior que zero (ex.: 10.00).');
      return;
    }

    const parsedOrder = Number.parseInt(featuredOrder, 10);
    const safeOrder = Number.isNaN(parsedOrder) ? 0 : parsedOrder;

    await onSubmit({
      editingId,
      originalImages: isEdit ? (initialState.product?.images ?? []) : [],
      name: trimmedName,
      slug: finalSlug,
      category,
      price: Math.round(normalizedPrice * 100) / 100,
      description: description.trim(),
      featuredOrder: safeOrder,
      active,
      soldOut,
      lowStock,
      photos,
    });
  };

  const modalTitle =
    initialState.mode === 'edit'
      ? 'Editar produto'
      : initialState.mode === 'duplicate'
        ? 'Duplicar produto'
        : 'Novo produto';

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="product-form-modal-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => {
              if (!submitting) onClose();
            }}
            className="fixed inset-0 bg-olive/45 backdrop-blur-xs"
          />

          <motion.div
            ref={modalRef}
            tabIndex={-1}
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 24, scale: 0.98 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 20, scale: 0.98 }
            }
            transition={{ duration: prefersReducedMotion ? 0.1 : 0.22 }}
            className="relative z-10 flex max-h-[94vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl border border-border bg-cream shadow-[var(--shadow-sheet)] focus:outline-none sm:rounded-3xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-border bg-surface px-5 py-4 sm:px-6">
              <div>
                <h2
                  id="product-form-modal-title"
                  className="font-serif text-2xl font-semibold text-olive"
                >
                  {modalTitle}
                </h2>
                <p className="mt-0.5 text-xs text-olive-muted">
                  As fotos novas são redimensionadas e convertidas para WebP automaticamente.
                </p>
              </div>
              <button
                type="button"
                disabled={submitting}
                onClick={onClose}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-border bg-cream text-olive transition-colors hover:bg-cream-soft disabled:opacity-50 cursor-pointer"
                aria-label="Fechar formulário"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Form body */}
            <form
              id="admin-product-form"
              onSubmit={handleSubmit}
              noValidate
              className="flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-6"
            >
              {formError && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs leading-relaxed text-red-800"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              {/* Editable Price (defaults to 10.00) */}
              <div className="flex flex-col gap-2 rounded-2xl border border-gold/40 bg-gold-soft px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-2 text-xs text-olive">
                  <Sparkles className="h-4 w-4 shrink-0 text-gold" />
                  <div>
                    <label
                      htmlFor="prod-price"
                      className="block font-semibold text-olive"
                    >
                      Preço do produto (R$) *
                    </label>
                    <p className="text-[11px] text-olive-muted">
                      Padrão da boutique: {formatCurrency(PRICE)} (editável)
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-sm font-semibold text-olive">R$</span>
                  <input
                    id="prod-price"
                    type="number"
                    inputMode="decimal"
                    step="0.01"
                    min="0.01"
                    required
                    value={priceInput}
                    onChange={(event) => setPriceInput(event.target.value)}
                    className="min-h-[44px] w-28 rounded-xl border border-gold/50 bg-surface px-3 text-right text-base font-bold text-olive focus:border-olive focus:outline-none md:text-sm"
                  />
                </div>
              </div>

              {/* Name + Slug */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="prod-name"
                    className="mb-1.5 block text-xs font-semibold text-olive"
                  >
                    Nome do produto *
                  </label>
                  <input
                    id="prod-name"
                    type="text"
                    required
                    value={name}
                    onChange={(event) => handleNameChange(event.target.value)}
                    placeholder="Ex.: Gloss Labial Ruby Rose"
                    className="min-h-[44px] w-full rounded-xl border border-border bg-surface px-3.5 text-base text-olive focus:border-gold focus:outline-none md:text-sm"
                  />
                </div>

                <div>
                  <label
                    htmlFor="prod-slug"
                    className="mb-1.5 block text-xs font-semibold text-olive"
                  >
                    Slug (identificador único) *
                  </label>
                  <input
                    id="prod-slug"
                    type="text"
                    required
                    value={slug}
                    onChange={(event) => {
                      setSlugTouched(true);
                      setSlug(event.target.value);
                    }}
                    onBlur={() => setSlug((prev) => slugify(prev))}
                    placeholder="gloss-labial-ruby-rose"
                    className={`min-h-[44px] w-full rounded-xl border bg-surface px-3.5 font-mono text-xs text-olive focus:outline-none ${
                      slugDuplicate
                        ? 'border-red-500 focus:border-red-600'
                        : 'border-border focus:border-gold'
                    }`}
                  />
                  {slugDuplicate && (
                    <p className="mt-1 text-xs text-red-700">
                      Este slug já existe em outro produto.
                    </p>
                  )}
                </div>
              </div>

              {/* Category + Featured Order */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="prod-category"
                    className="mb-1.5 block text-xs font-semibold text-olive"
                  >
                    Categoria *
                  </label>
                  <select
                    id="prod-category"
                    value={category}
                    onChange={(event) =>
                      setCategory(event.target.value as ProductCategory)
                    }
                    className="min-h-[44px] w-full rounded-xl border border-border bg-surface px-3.5 text-base text-olive focus:border-gold focus:outline-none md:text-sm"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="prod-order"
                    className="mb-1.5 block text-xs font-semibold text-olive"
                  >
                    Ordem de destaque (menor aparece primeiro)
                  </label>
                  <input
                    id="prod-order"
                    type="number"
                    step={1}
                    value={featuredOrder}
                    onChange={(event) => setFeaturedOrder(event.target.value)}
                    className="min-h-[44px] w-full rounded-xl border border-border bg-surface px-3.5 text-base text-olive focus:border-gold focus:outline-none md:text-sm"
                  />
                </div>
              </div>

              {/* Description */}
              <div>
                <label
                  htmlFor="prod-description"
                  className="mb-1.5 block text-xs font-semibold text-olive"
                >
                  Descrição curta
                </label>
                <textarea
                  id="prod-description"
                  rows={3}
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  placeholder="Descrição curta, sensorial e objetiva baseada na embalagem..."
                  className="min-h-[96px] w-full rounded-xl border border-border bg-surface p-3.5 text-base text-olive focus:border-gold focus:outline-none md:text-sm"
                />
              </div>

              {/* Status toggles */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <label className="flex min-h-[48px] items-center justify-between gap-2 rounded-xl border border-border bg-surface px-3.5 py-2.5 cursor-pointer">
                  <span className="text-xs font-semibold text-olive">
                    Ativo na vitrine
                  </span>
                  <input
                    type="checkbox"
                    checked={active}
                    onChange={(event) => setActive(event.target.checked)}
                    className="h-5 w-5 shrink-0 rounded accent-olive"
                  />
                </label>

                <label className="flex min-h-[48px] items-center justify-between gap-2 rounded-xl border border-border bg-surface px-3.5 py-2.5 cursor-pointer">
                  <span className="text-xs font-semibold text-olive">
                    Últimas unidades
                  </span>
                  <input
                    type="checkbox"
                    checked={lowStock}
                    onChange={(event) => setLowStock(event.target.checked)}
                    className="h-5 w-5 shrink-0 rounded accent-olive"
                  />
                </label>

                <label className="flex min-h-[48px] items-center justify-between gap-2 rounded-xl border border-border bg-surface px-3.5 py-2.5 cursor-pointer">
                  <span className="text-xs font-semibold text-olive">
                    Esgotado
                  </span>
                  <input
                    type="checkbox"
                    checked={soldOut}
                    onChange={(event) => setSoldOut(event.target.checked)}
                    className="h-5 w-5 shrink-0 rounded accent-olive"
                  />
                </label>
              </div>

              {/* Photos manager (1 to 4 photos) */}
              <div className="space-y-3 rounded-2xl border border-border bg-surface p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold text-olive sm:text-sm">
                      Fotos do produto ({photos.length}/{MAX_PHOTOS}) *
                    </p>
                    <p className="text-[11px] text-olive-muted">
                      JPG, PNG ou WebP até 10 MB. A 1ª foto é a capa da vitrine.
                    </p>
                  </div>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    multiple
                    onChange={handleFilesSelected}
                    className="hidden"
                  />

                  <button
                    type="button"
                    disabled={photos.length >= MAX_PHOTOS || submitting}
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-olive bg-cream px-4 text-xs font-semibold text-olive transition-colors hover:bg-olive hover:text-cream disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer"
                  >
                    <ImagePlus className="h-4 w-4" />
                    <span>Adicionar fotos</span>
                  </button>
                </div>

                {photos.length === 0 ? (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex min-h-[120px] w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed border-border bg-cream/60 px-4 py-6 text-center text-xs text-olive-muted transition-colors hover:border-gold hover:text-olive cursor-pointer"
                  >
                    <ImagePlus className="mb-2 h-6 w-6 text-gold" />
                    <span className="font-semibold text-olive">
                      Clique para selecionar de 1 a 4 fotos
                    </span>
                    <span className="mt-1 text-[11px]">
                      Conversão automática para WebP (máx. 1200px)
                    </span>
                  </button>
                ) : (
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {photos.map((photo, index) => (
                      <div
                        key={photo.id}
                        className="flex flex-col overflow-hidden rounded-2xl border border-border bg-cream/50"
                      >
                        <div className="relative aspect-square w-full bg-surface">
                          <BrandImage
                            src={photo.previewUrl}
                            alt={`Pré-visualização ${index + 1}`}
                            className="h-full w-full"
                            imgClassName="h-full w-full object-contain p-2"
                          />
                          {index === 0 && (
                            <span className="absolute top-1.5 left-1.5 rounded-full bg-olive px-2 py-0.5 text-[10px] font-semibold text-cream">
                              Capa
                            </span>
                          )}
                          {photo.kind === 'new' && (
                            <span className="absolute right-1.5 bottom-1.5 rounded-full bg-gold-soft px-2 py-0.5 text-[10px] font-semibold text-olive">
                              Nova
                            </span>
                          )}
                        </div>

                        <div className="flex items-center justify-between gap-1 border-t border-border/70 bg-surface p-1.5">
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              disabled={index === 0 || submitting}
                              onClick={() => handleMovePhoto(index, -1)}
                              className="flex h-9 w-9 items-center justify-center rounded-lg border border-border text-olive transition-colors hover:bg-cream-soft disabled:opacity-35 cursor-pointer"
                              aria-label="Mover foto para esquerda"
                            >
                              <ChevronLeft className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              disabled={index === photos.length - 1 || submitting}
                              onClick={() => handleMovePhoto(index, 1)}
                              className="flex h-9 w-9 items-center justify-center rounded-lg border border-border text-olive transition-colors hover:bg-cream-soft disabled:opacity-35 cursor-pointer"
                              aria-label="Mover foto para direita"
                            >
                              <ChevronRight className="h-4 w-4" />
                            </button>
                          </div>

                          <button
                            type="button"
                            disabled={submitting}
                            onClick={() => handleRemovePhoto(photo.id)}
                            className="flex h-9 w-9 items-center justify-center rounded-lg text-red-700 transition-colors hover:bg-red-50 disabled:opacity-35 cursor-pointer"
                            aria-label="Remover foto"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </form>

            {/* Footer actions */}
            <div className="flex flex-col-reverse gap-2.5 border-t border-border bg-surface px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
              <button
                type="button"
                disabled={submitting}
                onClick={onClose}
                className="min-h-[44px] rounded-xl border border-border bg-cream px-5 text-sm font-semibold text-olive transition-colors hover:bg-cream-soft disabled:opacity-50 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                form="admin-product-form"
                disabled={submitting || slugDuplicate}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-olive px-6 text-sm font-semibold text-cream transition-colors hover:bg-olive-hover disabled:cursor-not-allowed disabled:opacity-55 cursor-pointer"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Salvando...</span>
                  </>
                ) : (
                  <span>{isEdit ? 'Salvar alterações' : 'Salvar Produto'}</span>
                )}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
