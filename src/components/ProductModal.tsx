import {Check, Heart, ImagePlus, Minus, Plus, ShieldCheck, Star, Trash2, X} from 'lucide-react';
import {useEffect, useState} from 'react';
import {getFirstOrderPriceCents} from '../data/catalog';
import type {CurrencyCode, DemoUser, Product, ProductReview} from '../types/store';
import {formatCurrency} from '../utils/format';
import {FinishPreviewImage} from './FinishPreviewImage';

interface ProductModalProps {
  product: Product | null;
  initialVariantId?: string;
  currency: CurrencyCode;
  isWishlisted: boolean;
  reviews: ProductReview[];
  currentUser: DemoUser | null;
  onClose: () => void;
  onAddToCart: (productId: string, variantId: string, quantity: number) => void;
  onToggleWishlist: (productId: string) => void;
  onSubmitReview: (productId: string, rating: number, comment: string, images?: string[]) => void;
}

export function ProductModal({
  product,
  initialVariantId,
  currency,
  isWishlisted,
  reviews,
  currentUser,
  onClose,
  onAddToCart,
  onToggleWishlist,
  onSubmitReview,
}: ProductModalProps) {
  const [selectedVariantId, setSelectedVariantId] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);

  const [ratingInput, setRatingInput] = useState<number>(5);
  const [commentInput, setCommentInput] = useState('');
  const [reviewImages, setReviewImages] = useState<string[]>([]);
  const [lightboxSrc, setLightboxSrc] = useState<string | null>(null);

  useEffect(() => {
    if (product) {
      const matched = initialVariantId && product.variants.some((v) => v.id === initialVariantId);
      setSelectedVariantId(matched ? initialVariantId : (product.variants[0]?.id ?? ''));
      setQuantity(1);
      setRatingInput(5);
      setCommentInput('');
      setReviewImages([]);
      setLightboxSrc(null);
    }
  }, [product, initialVariantId]);

  if (!product) return null;

  const activeVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];
  const unitPriceCents = product.priceCents + (activeVariant?.priceDeltaCents ?? 0);
  const firstOrderUnitCents = getFirstOrderPriceCents(unitPriceCents);
  const maxQty = Math.min(20, activeVariant?.stock ?? 1);

  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
      : null;

  async function compressReviewImage(file: File): Promise<string | null> {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = typeof reader.result === 'string' ? reader.result : null;
        if (!dataUrl) {
          resolve(null);
          return;
        }
        const img = new Image();
        img.onload = () => {
          const maxDim = 720;
          const scale =
            Math.max(img.width, img.height) > maxDim
              ? maxDim / Math.max(img.width, img.height)
              : 1;
          const w = Math.max(1, Math.round(img.width * scale));
          const h = Math.max(1, Math.round(img.height * scale));
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(dataUrl);
            return;
          }
          ctx.drawImage(img, 0, 0, w, h);
          resolve(canvas.toDataURL('image/jpeg', 0.82));
        };
        img.onerror = () => resolve(null);
        img.src = dataUrl;
      };
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(file);
    });
  }

  async function handleReviewFilesChange(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []).slice(0, 3 - reviewImages.length);
    if (files.length === 0) return;
    const encoded = await Promise.all(files.map((f) => compressReviewImage(f)));
    const valid = encoded.filter((x): x is string => Boolean(x));
    setReviewImages((prev) => [...prev, ...valid].slice(0, 3));
    e.target.value = '';
  }

  function handleReviewSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!product || !commentInput.trim()) return;
    onSubmitReview(
      product.id,
      ratingInput,
      commentInput.trim(),
      reviewImages.length > 0 ? reviewImages : undefined,
    );
    setCommentInput('');
    setRatingInput(5);
    setReviewImages([]);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 backdrop-blur-[2px] p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
      onClick={onClose}
    >
      <div
        className="bg-white border border-slate-200 rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 sticky top-0 bg-white z-10">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span className="uppercase tracking-wider font-medium text-slate-700">
              {product.category}
            </span>
            <span aria-hidden="true">&middot;</span>
            <span className="font-mono">{activeVariant?.sku}</span>
            {avgRating && (
              <>
                <span aria-hidden="true">&middot;</span>
                <span className="inline-flex items-center gap-1 text-slate-700 font-medium tabular-nums">
                  <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                  <span>{avgRating}</span>
                  <span className="text-slate-400 font-normal">({reviews.length})</span>
                </span>
              </>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close product details"
            className="p-2 text-slate-500 hover:text-slate-900 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 p-6 lg:p-8">
          <div className="lg:col-span-6">
            <div className="aspect-[4/3] w-full rounded-lg overflow-hidden bg-slate-100 border border-slate-200 relative">
              <FinishPreviewImage
                src={product.imageUrl}
                alt={product.name}
                category={product.category}
                variant={activeVariant}
              />
              {activeVariant && (
                <div className="absolute bottom-3 left-3 px-2.5 py-1 rounded-md bg-white/95 border border-slate-200 shadow-sm inline-flex items-center gap-2 text-xs text-slate-900 font-medium">
                  <span
                    className="w-3 h-3 rounded-full border border-black/20 shrink-0"
                    style={{backgroundColor: activeVariant.finishHex}}
                  />
                  <span>{activeVariant.name}</span>
                </div>
              )}
            </div>

            <div className="mt-5 grid grid-cols-2 gap-4 pt-5 border-t border-slate-200 text-xs">
              <div>
                <p className="text-slate-500">Dimensions</p>
                <p className="mt-1 font-medium text-slate-900 font-mono">{product.dimensions}</p>
              </div>
              <div>
                <p className="text-slate-500">Materials</p>
                <p className="mt-1 font-medium text-slate-900">{product.materials}</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 flex flex-col justify-between">
            <div>
              <div className="flex items-start justify-between gap-4">
                <h2 id="pdp-title" className="text-2xl font-semibold text-slate-900 tracking-tight">
                  {product.name}
                </h2>
                <button
                  type="button"
                  onClick={() => onToggleWishlist(product.id)}
                  aria-label={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
                  className={`p-2 rounded-lg border transition-colors shrink-0 cursor-pointer ${
                    isWishlisted
                      ? 'border-rose-200 bg-rose-50 text-rose-600'
                      : 'border-slate-200 text-slate-500 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-rose-600' : ''}`} />
                </button>
              </div>

              <div className="mt-2 flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                <span className="text-xl font-semibold text-slate-900 font-mono tabular-nums">
                  {formatCurrency(firstOrderUnitCents, currency)}
                </span>
                <span className="text-sm text-slate-400 line-through font-mono tabular-nums">
                  {formatCurrency(unitPriceCents, currency)}
                </span>
                <span className="text-xs font-semibold text-emerald-700">
                  25% OFF First Order &middot; Code <span className="font-mono">FIRST25</span>
                </span>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-slate-600">{product.description}</p>

              <div className="mt-6 pt-5 border-t border-slate-200">
                <div className="flex items-center justify-between text-xs mb-3">
                  <span className="font-medium text-slate-900">
                    Finish: <span className="text-slate-600 font-normal">{activeVariant?.name}</span>
                  </span>
                  <span className="text-slate-500 tabular-nums">
                    {activeVariant && activeVariant.stock > 0
                      ? `${activeVariant.stock} units in stock`
                      : 'Out of stock'}
                  </span>
                </div>

                <div className="flex flex-wrap gap-2.5">
                  {product.variants.map((variant) => {
                    const selected = variant.id === activeVariant?.id;
                    return (
                      <button
                        key={variant.id}
                        type="button"
                        onClick={() => {
                          setSelectedVariantId(variant.id);
                          setQuantity(1);
                        }}
                        className={`inline-flex items-center gap-2 px-3 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                          selected
                            ? 'border-blue-700 bg-blue-50/60 text-slate-900'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                        }`}
                      >
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-black/15 shrink-0"
                          style={{backgroundColor: variant.finishHex}}
                        />
                        <span>{variant.name}</span>
                        {selected && <Check className="w-3.5 h-3.5 text-blue-700" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-slate-200 space-y-4">
              <div className="flex items-center gap-4">
                <div className="inline-flex items-center border border-slate-200 rounded-lg bg-white">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="p-2.5 text-slate-600 hover:text-slate-900 disabled:opacity-40 cursor-pointer"
                    disabled={quantity <= 1}
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-10 text-center text-sm font-medium tabular-nums text-slate-900">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
                    aria-label="Increase quantity"
                    className="p-2.5 text-slate-600 hover:text-slate-900 disabled:opacity-40 cursor-pointer"
                    disabled={quantity >= maxQty}
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={!activeVariant || activeVariant.stock < 1}
                  onClick={() => {
                    if (activeVariant) {
                      onAddToCart(product.id, activeVariant.id, quantity);
                      onClose();
                    }
                  }}
                  className="flex-1 py-2.5 px-5 bg-slate-900 text-white text-sm font-medium rounded-lg hover:bg-slate-800 disabled:bg-slate-300 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap"
                >
                  Add to Bag &middot; {formatCurrency(firstOrderUnitCents * quantity, currency)}
                </button>
              </div>

              <div className="flex items-center gap-2 text-xs text-slate-500">
                <ShieldCheck className="w-4 h-4 text-blue-700 shrink-0" />
                <span>{product.warranty} &middot; 30-day studio returns</span>
              </div>
            </div>
          </div>
        </div>

        {/* Verified Customer Reviews Section */}
        <div className="px-6 lg:px-8 py-6 border-t border-slate-200 bg-slate-50">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-5">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Customer Reviews</h3>
              <p className="text-xs text-slate-500">
                {reviews.length === 0
                  ? 'No reviews yet for this object.'
                  : `${reviews.length} verified studio review${reviews.length === 1 ? '' : 's'}`}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 space-y-3">
              {reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="p-4 bg-white border border-slate-200 rounded-lg space-y-1.5"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-900">
                      {rev.authorName}
                      {rev.verifiedPurchase && (
                        <span className="ml-2 text-emerald-700 font-normal">
                          &middot; Verified Buyer
                        </span>
                      )}
                    </span>
                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`w-3.5 h-3.5 ${
                            star <= rev.rating
                              ? 'fill-amber-500 text-amber-500'
                              : 'text-slate-300'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{rev.comment}</p>
                  {rev.images && rev.images.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-1.5">
                      {rev.images.map((imgSrc, imgIdx) => (
                        <button
                          key={`${rev.id}-img-${imgIdx}`}
                          type="button"
                          onClick={() => setLightboxSrc(imgSrc)}
                          aria-label="Inspect customer review photo"
                          className="w-16 h-16 rounded-lg overflow-hidden border border-slate-200 bg-slate-100 hover:opacity-90 transition-opacity cursor-pointer"
                        >
                          <img
                            src={imgSrc}
                            alt={`Customer photo ${imgIdx + 1}`}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>

            <form
              onSubmit={handleReviewSubmit}
              className="lg:col-span-5 p-4 bg-white border border-slate-200 rounded-lg space-y-3 h-fit"
            >
              <p className="text-xs font-semibold text-slate-900">Write a Review</p>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRatingInput(star)}
                    aria-label={`Rate ${star} stars`}
                    className="p-0.5 cursor-pointer"
                  >
                    <Star
                      className={`w-4 h-4 ${
                        star <= ratingInput ? 'fill-amber-500 text-amber-500' : 'text-slate-300'
                      }`}
                    />
                  </button>
                ))}
                <span className="ml-2 text-xs text-slate-500 tabular-nums">{ratingInput}/5</span>
              </div>
              <textarea
                rows={3}
                required
                value={commentInput}
                onChange={(e) => setCommentInput(e.target.value)}
                placeholder={
                  currentUser
                    ? `Share your thoughts as ${currentUser.fullName}...`
                    : 'Share your experience with this object...'
                }
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-blue-700"
              />

              {/* Review Photo Upload */}
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg cursor-pointer transition-colors">
                    <ImagePlus className="w-3.5 h-3.5 text-slate-600" />
                    <span>Add Photos ({reviewImages.length}/3)</span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      disabled={reviewImages.length >= 3}
                      onChange={handleReviewFilesChange}
                      className="sr-only"
                    />
                  </label>
                  <span className="text-[11px] text-slate-400">JPG, PNG up to 3 photos</span>
                </div>

                {reviewImages.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {reviewImages.map((imgSrc, idx) => (
                      <div
                        key={`upload-preview-${idx}`}
                        className="relative w-14 h-14 rounded-lg overflow-hidden border border-slate-200 bg-slate-100 group"
                      >
                        <img
                          src={imgSrc}
                          alt={`Selected review upload ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setReviewImages((prev) => prev.filter((_, i) => i !== idx))
                          }
                          aria-label={`Remove photo ${idx + 1}`}
                          className="absolute top-0.5 right-0.5 w-5 h-5 rounded-full bg-slate-900/80 text-white flex items-center justify-center hover:bg-red-600 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <button
                type="submit"
                className="w-full py-2 px-4 bg-slate-900 text-white text-xs font-medium rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
              >
                Post Review
              </button>
            </form>
          </div>
        </div>
      </div>

      {lightboxSrc && (
        <div
          className="fixed inset-0 z-[60] bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setLightboxSrc(null)}
        >
          <div className="relative max-w-2xl w-full" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => setLightboxSrc(null)}
              aria-label="Close review photo"
              className="absolute -top-10 right-0 p-1.5 text-white hover:text-slate-200 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <img
              src={lightboxSrc}
              alt="Customer review attachment"
              className="w-full max-h-[80vh] object-contain rounded-xl bg-white shadow-2xl"
            />
          </div>
        </div>
      )}
    </div>
  );
}
