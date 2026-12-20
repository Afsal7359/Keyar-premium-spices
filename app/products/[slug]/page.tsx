import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getProductBySlug, getProducts } from '@/lib/db';
import ProductDetail from './ProductDetail';

// Product pages are pre-rendered and served from cache: they refresh every 60s,
// and immediately when the admin saves a product (see /api/revalidate). Cached
// pages also let <Link> prefetch them, so opening one from a card is instant.
export const revalidate = 60;

export async function generateStaticParams() {
  const products = await getProducts();
  return products.map((p) => ({ slug: p.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: 'Spice not found – Keyaar Premium Spices' };
  const image = product.images?.[0] || product.imageUrl;
  return {
    title: `${product.name} – Keyaar Premium Spices`,
    description: product.short_description || product.description?.slice(0, 160),
    openGraph: image ? { images: [image] } : undefined,
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  // Both calls hit the same cached data the layout already loaded.
  const [product, products] = await Promise.all([getProductBySlug(slug), getProducts()]);
  if (!product) notFound();
  const related = products.filter((p) => p.slug !== slug).slice(0, 3);
  // key: navigating product → product starts the client state fresh.
  return <ProductDetail key={product.slug} initialProduct={product} relatedProducts={related} />;
}
