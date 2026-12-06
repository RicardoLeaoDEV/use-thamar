import { useCallback, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  Copy,
  Eye,
  EyeOff,
  Flame,
  LogOut,
  PackageCheck,
  PackageX,
  Pencil,
  Plus,
  Search,
  Store,
  Trash2,
  X,
} from 'lucide-react';
import { BrandImage } from '../components/BrandImage';
import { BrandLogo } from '../components/BrandLogo';
import { ConfirmModal } from '../components/admin/ConfirmModal';
import {
  ProductFormModal,
  type ProductFormInitialState,
  type ProductFormSubmission,
} from '../components/admin/ProductFormModal';
import { ToastList, type ToastItem } from '../components/admin/ToastList';
import {
  CATEGORIES,
  formatCurrency,
  PRICE,
  STORE_BRAND,
  type ProductCategory,
} from '../config/store';
import { useAuth } from '../context/AuthContext';
import { useNoIndex } from '../hooks/useNoIndex';
import { sortProducts, useProducts } from '../hooks/useProducts';
import {
  mapRowToProduct,
  PRODUCT_IMAGES_BUCKET,
  supabase,
  type ProductRow,
} from '../lib/supabase';
import type { Product } from '../types/product';
import {
  extractStoragePathFromPublicUrl,
  processImageToWebP,
} from '../utils/imageProcessing';

type CategoryFilter = 'Todas' | ProductCategory;

export function AdminDashboardPage() {
  useNoIndex();
  const { user, signOut } = useAuth();
  const { products, loading, usingFallback, setProducts } = useProducts({
    includeInactive: true,
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] =
    useState<CategoryFilter>('Todas');
  const [busyProductId, setBusyProductId] = useState<string | null>(null);

  // Create / Edit / Duplicate modal state
  const [formOpen, setFormOpen] = useState(false);
  const [formInitialState, setFormInitialState] =
    useState<ProductFormInitialState>({ mode: 'create' });
  const [submittingForm, setSubmittingForm] = useState(false);

  // Delete confirmation modal state
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);
  const [deletingProduct, setDeletingProduct] = useState(false);

  // Toast notifications
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const pushToast = useCallback(
    (type: ToastItem['type'], message: string) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev, { id, type, message }]);
      window.setTimeout(() => {
        dismissToast(id);
      }, 4500);
    },
    [dismissToast]
  );

  // Summary counters
  const stats = useMemo(() => {
    const total = products.length;
    const activeCount = products.filter((p) => p.active).length;
    const soldOutCount = products.filter((p) => p.soldOut).length;
    const hiddenCount = products.filter((p) => !p.active).length;
    return { total, activeCount, soldOutCount, hiddenCount };
  }, [products]);

  // Filtered product list
  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return products.filter((product) => {
      if (selectedCategory !== 'Todas' && product.category !== selectedCategory) {
        return false;
      }
      if (query && !product.name.toLowerCase().includes(query)) {
        return false;
      }
      return true;
    });
  }, [products, searchQuery, selectedCategory]);

  const openCreateModal = () => {
    setFormInitialState({ mode: 'create' });
    setFormOpen(true);
  };

  const openEditModal = (product: Product) => {
    setFormInitialState({ mode: 'edit', product });
    setFormOpen(true);
  };

  const openDuplicateModal = (product: Product) => {
    setFormInitialState({ mode: 'duplicate', product });
    setFormOpen(true);
  };

  const handleToggleActive = async (product: Product) => {
    if (!supabase) {
      pushToast('error', 'Supabase não configurado para salvar alterações.');
      return;
    }

    setBusyProductId(product.id);
    const nextActive = !product.active;

    try {
      const { error } = await supabase
        .from('products')
        .update({ active: nextActive })
        .eq('id', product.id);

      if (error) throw error;

      setProducts((prev) =>
        prev.map((item) =>
          item.id === product.id ? { ...item, active: nextActive } : item
        )
      );
      pushToast(
        'success',
        nextActive
          ? `"${product.name}" agora está visível na vitrine.`
          : `"${product.name}" foi ocultado da vitrine.`
      );
    } catch {
      pushToast('error', 'Não foi possível atualizar a visibilidade do produto.');
    } finally {
      setBusyProductId(null);
    }
  };

  const handleToggleSoldOut = async (product: Product) => {
    if (!supabase) {
      pushToast('error', 'Supabase não configurado para salvar alterações.');
      return;
    }

    setBusyProductId(product.id);
    const nextSoldOut = !product.soldOut;

    try {
      const { error } = await supabase
        .from('products')
        .update({ sold_out: nextSoldOut })
        .eq('id', product.id);

      if (error) throw error;

      setProducts((prev) =>
        prev.map((item) =>
          item.id === product.id ? { ...item, soldOut: nextSoldOut } : item
        )
      );
      pushToast(
        'success',
        nextSoldOut
          ? `"${product.name}" marcado como esgotado.`
          : `"${product.name}" marcado como disponível.`
      );
    } catch {
      pushToast('error', 'Não foi possível atualizar o estoque do produto.');
    } finally {
      setBusyProductId(null);
    }
  };

  const handleToggleLowStock = async (product: Product) => {
    if (!supabase) {
      pushToast('error', 'Supabase não configurado para salvar alterações.');
      return;
    }

    setBusyProductId(product.id);
    const nextLowStock = !product.lowStock;

    try {
      const { error } = await supabase
        .from('products')
        .update({ low_stock: nextLowStock })
        .eq('id', product.id);

      if (error) throw error;

      setProducts((prev) =>
        prev.map((item) =>
          item.id === product.id ? { ...item, lowStock: nextLowStock } : item
        )
      );
      pushToast(
        'success',
        nextLowStock
          ? `Selo "Últimas unidades" ativado em "${product.name}".`
          : `Selo "Últimas unidades" removido de "${product.name}".`
      );
    } catch {
      pushToast('error', 'Não foi possível atualizar o selo de últimas unidades.');
    } finally {
      setBusyProductId(null);
    }
  };

  const handleSaveProduct = async (payload: ProductFormSubmission) => {
    if (!supabase) {
      pushToast('error', 'Supabase não configurado para salvar produtos.');
      return;
    }

    setSubmittingForm(true);
    const uploadedPaths: string[] = [];

    try {
      // Determine storage paths kept from existing photos so new uploads never overwrite them
      const keptExistingStoragePaths = new Set<string>();
      for (const photo of payload.photos) {
        if (photo.kind === 'existing' && photo.existingUrl) {
          const storagePath = extractStoragePathFromPublicUrl(photo.existingUrl);
          if (storagePath) keptExistingStoragePaths.add(storagePath);
        }
      }

      // Upload new photos as WebP (`slug-1.webp`, `slug-2.webp`, ...) with cache-busting `?v=`
      const finalImageUrls: string[] = [];
      let nextSlot = 1;

      for (const photo of payload.photos) {
        if (photo.kind === 'existing' && photo.existingUrl) {
          finalImageUrls.push(photo.existingUrl);
          continue;
        }

        if (photo.kind === 'new' && photo.file) {
          const webpBlob = await processImageToWebP(photo.file);

          let filePath = `${payload.slug}-${nextSlot}.webp`;
          while (
            keptExistingStoragePaths.has(filePath) ||
            uploadedPaths.includes(filePath)
          ) {
            nextSlot += 1;
            filePath = `${payload.slug}-${nextSlot}.webp`;
          }
          nextSlot += 1;

          const { error: uploadError } = await supabase.storage
            .from(PRODUCT_IMAGES_BUCKET)
            .upload(filePath, webpBlob, {
              contentType: 'image/webp',
              upsert: true,
            });

          if (uploadError) {
            throw new Error(
              `Erro ao enviar a foto "${photo.file.name}" para o Storage.`
            );
          }

          uploadedPaths.push(filePath);
          const { data: publicUrlData } = supabase.storage
            .from(PRODUCT_IMAGES_BUCKET)
            .getPublicUrl(filePath);

          finalImageUrls.push(`${publicUrlData.publicUrl}?v=${Date.now()}`);
        }
      }

      const dbPayload = {
        slug: payload.slug,
        name: payload.name,
        category: payload.category,
        description: payload.description,
        price: payload.price,
        images: finalImageUrls,
        active: payload.active,
        sold_out: payload.soldOut,
        low_stock: payload.lowStock,
        featured_order: payload.featuredOrder,
      };

      if (payload.editingId) {
        const { data, error } = await supabase
          .from('products')
          .update(dbPayload)
          .eq('id', payload.editingId)
          .select('*')
          .single();

        if (error || !data) {
          throw new Error(
            error?.code === '23505'
              ? 'Já existe um produto com este slug.'
              : 'Erro ao salvar as alterações do produto.'
          );
        }

        // Remove orphaned bucket files that were removed during edit
        const finalStoragePaths = new Set(
          finalImageUrls
            .map(extractStoragePathFromPublicUrl)
            .filter((p): p is string => Boolean(p))
        );
        const removedStoragePaths = payload.originalImages
          .map(extractStoragePathFromPublicUrl)
          .filter((p): p is string => p !== null && !finalStoragePaths.has(p));

        if (removedStoragePaths.length > 0) {
          await supabase.storage
            .from(PRODUCT_IMAGES_BUCKET)
            .remove(removedStoragePaths);
        }

        const updatedProduct = mapRowToProduct(data as ProductRow);
        setProducts((prev) =>
          sortProducts(
            prev.map((item) =>
              item.id === updatedProduct.id ? updatedProduct : item
            )
          )
        );
        pushToast('success', `"${updatedProduct.name}" atualizado com sucesso.`);
      } else {
        const { data, error } = await supabase
          .from('products')
          .insert(dbPayload)
          .select('*')
          .single();

        if (error || !data) {
          throw new Error(
            error?.code === '23505'
              ? 'Já existe um produto com este slug.'
              : 'Erro ao cadastrar o novo produto.'
          );
        }

        const createdProduct = mapRowToProduct(data as ProductRow);
        setProducts((prev) => sortProducts([createdProduct, ...prev]));
        pushToast('success', `"${createdProduct.name}" cadastrado com sucesso.`);
      }

      setFormOpen(false);
    } catch (err) {
      // Clean up newly uploaded files if the database write failed
      if (uploadedPaths.length > 0) {
        await supabase.storage.from(PRODUCT_IMAGES_BUCKET).remove(uploadedPaths);
      }
      const message =
        err instanceof Error
          ? err.message
          : 'Não foi possível salvar o produto.';
      pushToast('error', message);
    } finally {
      setSubmittingForm(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!productToDelete || !supabase) return;

    setDeletingProduct(true);
    try {
      const { error } = await supabase
        .from('products')
        .delete()
        .eq('id', productToDelete.id);

      if (error) throw error;

      // Also remove product images stored in the Supabase Storage bucket
      const storagePaths = productToDelete.images
        .map(extractStoragePathFromPublicUrl)
        .filter((p): p is string => Boolean(p));

      if (storagePaths.length > 0) {
        await supabase.storage.from(PRODUCT_IMAGES_BUCKET).remove(storagePaths);
      }

      setProducts((prev) =>
        prev.filter((item) => item.id !== productToDelete.id)
      );
      pushToast('success', `"${productToDelete.name}" excluído permanentemente.`);
      setProductToDelete(null);
    } catch {
      pushToast('error', 'Não foi possível excluir o produto.');
    } finally {
      setDeletingProduct(false);
    }
  };

  const tabs: CategoryFilter[] = ['Todas', ...CATEGORIES];

  return (
    <div className="min-h-screen bg-cream text-olive">
      {/* Top admin bar */}
      <header className="sticky top-0 z-30 border-b border-border bg-surface/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <BrandLogo size="sm" />
            <div className="min-w-0">
              <h1 className="truncate font-serif text-xl leading-none font-semibold text-olive sm:text-2xl">
                Painel {STORE_BRAND.name}
              </h1>
              <p className="mt-0.5 truncate text-[11px] text-olive-muted">
                {user?.email} &bull; Preço único {formatCurrency(PRICE)}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <Link
              to="/"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-border bg-cream px-3.5 text-xs font-semibold text-olive transition-colors hover:border-gold"
            >
              <Store className="h-4 w-4" />
              <span className="hidden sm:inline">Ver vitrine</span>
            </Link>
            <button
              type="button"
              onClick={() => void signOut()}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-border bg-surface px-3.5 text-xs font-semibold text-olive transition-colors hover:border-red-300 hover:text-red-700 cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
              <span>Sair</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
        {usingFallback && (
          <div className="flex items-start gap-2.5 rounded-2xl border border-gold/50 bg-gold-soft p-4 text-xs leading-relaxed text-olive sm:text-sm">
            <AlertCircle className="mt-0.5 h-4.5 w-4.5 shrink-0 text-gold" />
            <span>
              Exibindo dados locais de fallback porque o banco Supabase não
              respondeu. Verifique sua conexão e as políticas RLS para salvar
              alterações.
            </span>
          </div>
        )}

        {/* Quick counters */}
        <section
          aria-label="Resumo do catálogo"
          className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4"
        >
          <div className="rounded-2xl border border-border bg-surface p-4 shadow-[var(--shadow-card)]">
            <p className="text-xs font-medium text-olive-muted">Total</p>
            <p className="mt-1 font-serif text-3xl font-semibold text-olive">
              {stats.total}
            </p>
          </div>
          <div className="rounded-2xl border border-border bg-surface p-4 shadow-[var(--shadow-card)]">
            <p className="text-xs font-medium text-olive-muted">Ativos</p>
            <p className="mt-1 font-serif text-3xl font-semibold text-olive">
              {stats.activeCount}
            </p>
          </div>
          <div className="rounded-2xl border border-border bg-surface p-4 shadow-[var(--shadow-card)]">
            <p className="text-xs font-medium text-olive-muted">Esgotados</p>
            <p className="mt-1 font-serif text-3xl font-semibold text-gold-dark">
              {stats.soldOutCount}
            </p>
          </div>
          <div className="rounded-2xl border border-border bg-surface p-4 shadow-[var(--shadow-card)]">
            <p className="text-xs font-medium text-olive-muted">Ocultos</p>
            <p className="mt-1 font-serif text-3xl font-semibold text-olive-muted">
              {stats.hiddenCount}
            </p>
          </div>
        </section>

        {/* Controls: Search, Category filter, New Product */}
        <section className="space-y-4 rounded-3xl border border-border bg-surface p-4 shadow-[var(--shadow-card)] sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 sm:max-w-md">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4.5 w-4.5 -translate-y-1/2 text-olive-muted" />
              <input
                type="search"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Buscar produto por nome..."
                aria-label="Buscar produto por nome"
                className="min-h-[44px] w-full rounded-xl border border-border bg-cream/60 pr-10 pl-10 text-base text-olive focus:border-gold focus:bg-surface focus:outline-none md:text-sm"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute top-1/2 right-2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-olive-muted hover:bg-cream-soft hover:text-olive cursor-pointer"
                  aria-label="Limpar busca"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-olive px-5 text-sm font-semibold text-cream shadow-[var(--shadow-card)] transition-colors hover:bg-olive-hover active:scale-[0.99] cursor-pointer"
            >
              <Plus className="h-4.5 w-4.5" strokeWidth={2} />
              <span>Novo produto</span>
            </button>
          </div>

          <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1 sm:flex-wrap">
            {tabs.map((tab) => {
              const activeTab = selectedCategory === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setSelectedCategory(tab)}
                  className={`min-h-[44px] shrink-0 rounded-full border px-4 text-xs font-semibold transition-all cursor-pointer sm:text-sm ${
                    activeTab
                      ? 'border-olive bg-olive text-cream'
                      : 'border-border bg-cream/60 text-olive-muted hover:border-gold hover:text-olive'
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>
        </section>

        {/* Product list */}
        <section aria-label="Lista de produtos">
          {loading ? (
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-24 animate-pulse rounded-2xl border border-border bg-surface"
                />
              ))}
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="rounded-3xl border border-border bg-surface px-6 py-12 text-center shadow-[var(--shadow-card)]">
              <p className="font-serif text-2xl font-semibold text-olive">
                Nenhum produto encontrado
              </p>
              <p className="mt-1 text-sm text-olive-muted">
                Ajuste os filtros ou cadastre um novo produto para começar.
              </p>
            </div>
          ) : (
            <ul className="space-y-3">
              {filteredProducts.map((product) => {
                const isBusy = busyProductId === product.id;

                return (
                  <li
                    key={product.id}
                    className={`rounded-2xl border border-border bg-surface p-4 shadow-[var(--shadow-card)] transition-opacity ${
                      !product.active ? 'opacity-75' : ''
                    }`}
                  >
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                      {/* Thumbnail + metadata */}
                      <div className="flex items-start gap-3.5 sm:items-center">
                        <BrandImage
                          src={product.images[0]}
                          alt={product.name}
                          className="h-18 w-18 shrink-0 rounded-xl border border-border/70 sm:h-20 sm:w-20"
                          imgClassName="h-full w-full object-contain p-1.5"
                        />

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="rounded-full bg-cream-soft px-2.5 py-0.5 text-[10px] font-semibold tracking-wider text-olive-muted uppercase">
                              {product.category}
                            </span>

                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase ${
                                product.active
                                  ? 'bg-emerald-50 text-emerald-800'
                                  : 'bg-stone-200 text-stone-700'
                              }`}
                            >
                              {product.active ? 'Ativo' : 'Oculto'}
                            </span>

                            {product.soldOut && (
                              <span className="rounded-full bg-olive/10 px-2.5 py-0.5 text-[10px] font-semibold text-olive uppercase">
                                Esgotado
                              </span>
                            )}

                            {!product.soldOut && product.lowStock && (
                              <span className="rounded-full border border-gold/50 bg-gold-soft px-2.5 py-0.5 text-[10px] font-semibold text-olive uppercase">
                                Últimas unidades
                              </span>
                            )}
                          </div>

                          <h2 className="mt-1.5 font-serif text-xl leading-snug font-semibold text-olive">
                            {product.name}
                          </h2>

                          <p className="mt-0.5 text-xs text-olive-muted">
                            {formatCurrency(product.price ?? PRICE)} &bull; Ordem:{' '}
                            {product.featuredOrder} &bull; {product.images.length}{' '}
                            {product.images.length === 1 ? 'foto' : 'fotos'}
                          </p>
                        </div>
                      </div>

                      {/* Quick actions (all >= 44px height) */}
                      <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center lg:justify-end">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleToggleActive(product)}
                          className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors disabled:opacity-50 cursor-pointer ${
                            product.active
                              ? 'border-border bg-cream/70 text-olive hover:border-olive'
                              : 'border-olive bg-olive text-cream hover:bg-olive-hover'
                          }`}
                        >
                          {product.active ? (
                            <>
                              <EyeOff className="h-4 w-4" />
                              <span>Ocultar</span>
                            </>
                          ) : (
                            <>
                              <Eye className="h-4 w-4" />
                              <span>Ativar</span>
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleToggleSoldOut(product)}
                          className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors disabled:opacity-50 cursor-pointer ${
                            product.soldOut
                              ? 'border-gold bg-gold-soft text-olive hover:border-olive'
                              : 'border-border bg-cream/70 text-olive hover:border-gold'
                          }`}
                        >
                          {product.soldOut ? (
                            <>
                              <PackageCheck className="h-4 w-4 text-gold" />
                              <span>Repor</span>
                            </>
                          ) : (
                            <>
                              <PackageX className="h-4 w-4" />
                              <span>Esgotar</span>
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleToggleLowStock(product)}
                          className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors disabled:opacity-50 cursor-pointer ${
                            product.lowStock
                              ? 'border-gold bg-gold-soft text-olive hover:border-olive'
                              : 'border-border bg-cream/70 text-olive hover:border-gold'
                          }`}
                        >
                          <Flame
                            className={`h-4 w-4 ${product.lowStock ? 'text-gold' : ''}`}
                          />
                          <span>Últimas un.</span>
                        </button>

                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => openDuplicateModal(product)}
                          className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-border bg-surface px-3 text-xs font-semibold text-olive transition-colors hover:border-gold hover:bg-cream-soft disabled:opacity-50 cursor-pointer"
                        >
                          <Copy className="h-4 w-4" />
                          <span>Duplicar</span>
                        </button>

                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => openEditModal(product)}
                          className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-border bg-surface px-3 text-xs font-semibold text-olive transition-colors hover:border-olive hover:bg-cream-soft disabled:opacity-50 cursor-pointer"
                        >
                          <Pencil className="h-4 w-4" />
                          <span>Editar</span>
                        </button>

                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => setProductToDelete(product)}
                          className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-red-200 bg-red-50/70 px-3 text-xs font-semibold text-red-700 transition-colors hover:bg-red-100 disabled:opacity-50 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                          <span>Excluir</span>
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </main>

      {/* Product create / edit / duplicate modal */}
      <ProductFormModal
        open={formOpen}
        initialState={formInitialState}
        existingProducts={products}
        submitting={submittingForm}
        onClose={() => setFormOpen(false)}
        onSubmit={handleSaveProduct}
      />

      {/* Custom delete confirmation modal (never uses window.confirm) */}
      <ConfirmModal
        open={Boolean(productToDelete)}
        title="Excluir produto?"
        description={
          productToDelete
            ? `Tem certeza que deseja excluir "${productToDelete.name}"? Esta ação remove o produto do catálogo e apaga as fotos armazenadas no Supabase Storage.`
            : ''
        }
        confirmLabel="Sim, excluir"
        loading={deletingProduct}
        onCancel={() => setProductToDelete(null)}
        onConfirm={() => void handleConfirmDelete()}
      />

      {/* Feedback toasts */}
      <ToastList toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
