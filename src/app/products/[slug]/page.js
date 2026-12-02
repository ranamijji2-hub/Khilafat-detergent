import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ChevronRight, Check, X } from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { getSettings } from '@/lib/settings';
import AddToCartBox from '@/components/AddToCartBox';
import ProductCard from '@/components/ProductCard';
import JsonLd from '@/components/JsonLd';

export const revalidate = 0;

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://www.rhasons.com.pk').replace(/\/+$/, '');
const absoluteUrl = (value) => new URL(value || '/images/brand/og-image.jpg', `${SITE_URL}/`).toString();

async function getProduct(slug) {
  return prisma.product.findUnique({ where: { slug } });
}

export async function generateMetadata({ params }) {
  const product = await getProduct(params.slug);
  if (!product) return {};

  const title = product.metaTitle || `${product.name} ${product.size} | Buy Online`;
  const description = product.metaDescription || (product.description || '').slice(0, 155);

  return {
    title,
    description,
    alternates: { canonical: `/products/${product.slug}` },
    openGraph: {
      title,
      description,
      images: [{ url: absoluteUrl(product.image) }],
      type: 'website',
    },
  };
}

export default async function ProductDetailPage({ params }) {
  const product = await getProduct(params.slug);
  if (!product) notFound();

  const settings = await getSettings();
  const related = await prisma.product.findMany({
    where: { category: product.category, NOT: { id: product.id } },
    orderBy: { sortOrder: 'asc' },
    take: 4,
  });

  const productJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: `${product.name} ${product.size}`,
    description: product.description,
    image: absoluteUrl(product.image),
    sku: product.sku || `KD-${product.size}`,
    brand: { '@type': 'Brand', name: 'Khilafat Detergent' },
    offers: {
      '@type': 'Offer',
      url: absoluteUrl(`/products/${product.slug}`),
      priceCurrency: 'PKR',
      price: product.price,
      availability: product.inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
    },
  };

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: 'Products', item: absoluteUrl('/products') },
      { '@type': 'ListItem', position: 3, name: `${product.name} ${product.size}`, item: absoluteUrl(`/products/${product.slug}`) },
    ],
  };

  return (
    <div className="water-bg min-w-0 overflow-x-clip">
      <JsonLd data={productJsonLd} />
      <JsonLd data={breadcrumbJsonLd} />

      <div className="mx-auto w-full max-w-6xl px-4 py-8">
        <nav aria-label="Breadcrumb" className="mb-6 flex min-w-0 items-center gap-1.5 overflow-hidden text-xs text-ink/50">
          <Link href="/" className="shrink-0 hover:text-primary">Home</Link>
          <ChevronRight size={12} className="shrink-0" />
          <Link href="/products" className="shrink-0 hover:text-primary">Products</Link>
          <ChevronRight size={12} className="shrink-0" />
          <span className="truncate font-semibold text-ink/70">{product.name} {product.size}</span>
        </nav>

        <div className="grid min-w-0 gap-6 sm:gap-10 lg:grid-cols-2">
          <div className="flex min-w-0 items-center justify-center rounded-2xl bg-white p-5 shadow-card sm:p-10">
            <img
              src={product.image || '/images/products/khilafat-1kg.webp'}
              alt={`Khilafat Detergent Powder ${product.size} pack`}
              className="w-full max-w-xs"
            />
          </div>

          <div className="min-w-0">
            <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">{product.category}</span>
            <h1 className="mt-3 font-heading text-2xl font-extrabold text-ink sm:text-4xl">
              {product.name} <span className="text-secondary">— {product.size}</span>
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-ink/65 sm:text-base">{product.description}</p>

            <div className="mt-5 flex flex-wrap items-center gap-3 sm:gap-4">
              <span className="font-heading text-2xl font-extrabold text-primary sm:text-3xl">Rs. {product.price}</span>
              {product.compareAtPrice && (
                <span className="text-base text-ink/40 line-through sm:text-lg">Rs. {product.compareAtPrice}</span>
              )}
              <span className={`flex items-center gap-1 text-sm font-semibold ${product.inStock ? 'text-green-600' : 'text-red-500'}`}>
                {product.inStock ? <Check size={16} /> : <X size={16} />}
                {product.inStock ? 'In Stock' : 'Out of Stock'}
              </span>
            </div>

            <div className="mt-6">
              <AddToCartBox product={product} whatsapp={settings.contact.whatsapp} />
            </div>
          </div>
        </div>

        {related.length > 0 && (
          <section className="mt-12 min-w-0 sm:mt-16" aria-labelledby="related-products-heading">
            <h2 id="related-products-heading" className="font-heading text-xl font-extrabold text-ink sm:text-2xl">Other Sizes You May Like</h2>
            <div className="mt-5 grid min-w-0 grid-cols-1 gap-3 sm:mt-6 sm:grid-cols-2 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
              {related.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
