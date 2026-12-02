'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ShoppingCart, Check, X } from 'lucide-react';
import { useCart } from './CartContext';

export default function ProductCard({ product }) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);

  const handleAddToCart = () => {
    addItem(product, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  return (
    <article className="group flex min-w-0 flex-row overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-card transition hover:shadow-soft sm:flex-col sm:hover:-translate-y-1">
      <Link
        href={`/products/${product.slug}`}
        className="relative block aspect-[4/5] w-28 shrink-0 overflow-hidden bg-[var(--color-secondary)]/5 p-2.5 sm:aspect-[4/5] sm:w-full sm:p-4"
      >
        <img
          src={product.image || '/images/products/khilafat-1kg.webp'}
          alt={`Khilafat Detergent Powder ${product.size} pack`}
          loading="lazy"
          className="h-full w-full object-contain transition duration-300 group-hover:scale-105"
        />
        {product.featured && (
          <span className="absolute left-2 top-2 rounded-full bg-accent px-2 py-1 text-[9px] font-bold text-ink sm:left-3 sm:top-3 sm:px-3 sm:text-[11px]">
            Best Seller
          </span>
        )}
      </Link>

      <div className="flex min-w-0 flex-1 flex-col justify-center p-3 sm:p-4">
        <h3 className="font-heading text-sm font-bold leading-snug text-ink sm:text-base">{product.name}</h3>
        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-ink/60 sm:text-sm">{product.description}</p>

        <div className="mt-2 flex flex-wrap items-center justify-between gap-1.5 sm:mt-3">
          <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-bold text-primary sm:px-3 sm:text-sm">{product.size}</span>
          <span className={`flex items-center gap-1 text-[10px] font-semibold sm:text-xs ${
            product.inStock ? 'text-green-600' : 'text-red-500'
          }`}>
            {product.inStock ? <Check size={13} /> : <X size={13} />}
            {product.inStock ? 'In Stock' : 'Out of Stock'}
          </span>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 sm:mt-4">
          <span className="font-heading text-lg font-extrabold text-primary sm:text-xl">Rs. {product.price}</span>
          <button
            type="button"
            disabled={!product.inStock}
            onClick={handleAddToCart}
            className="btn-primary inline-flex items-center justify-center gap-1 rounded-full px-3 py-2 text-[11px] font-bold disabled:cursor-not-allowed disabled:opacity-40 sm:px-4 sm:text-sm"
          >
            {added ? <><Check size={14} /> Added</> : <><ShoppingCart size={14} /> Add To Cart</>}
          </button>
        </div>
      </div>
    </article>
  );
}
