import { getProducts } from '@/lib/db';
import ShopClient from './ShopClient';

// Served from cache; refreshed every 60s and right after admin saves.
export const revalidate = 60;

export default async function ShopPage() {
  const products = await getProducts();
  return <ShopClient initialProducts={products} />;
}
