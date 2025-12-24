"use client";

import { useParams, useRouter } from "next/navigation";
import { notFound } from "next/navigation";
import Image from "next/image";
import { useProductByIdQuery } from "@/queries/product-query";

export default function ProductDetailRoute() {
  const params = useParams();
  const id = params?.id;
  const router = useRouter();

  const { data, isLoading, error } = useProductByIdQuery(id as string | number);

  if (!id)
    return <div className="flex items-center justify-center min-h-screen">No product id provided</div>;
  if (isLoading) return <div className="flex justify-center items-center min-h-screen">Loading...</div>;
  if (error) return <div className="flex justify-center items-center min-h-screen text-red-500">Error loading product</div>;

  const product = data?.data;

  if (!product) {
    notFound();
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <button onClick={() => router.back()} className="mb-6 px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded-lg">← Back</button>

      <div className="bg-white rounded-lg shadow-lg p-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="space-y-4">
            <div className="relative h-96 w-full bg-gray-100 rounded-lg overflow-hidden">
              <Image src={product.thumbnail} alt={product.title} fill className="object-cover" />
            </div>
            <div className="grid grid-cols-4 gap-2">
              {product.images?.slice(0, 4).map((img: string, idx: number) => (
                <div key={idx} className="relative h-20 bg-gray-100 rounded overflow-hidden">
                  <Image src={img} alt={`${product.title} ${idx}`} fill className="object-cover" />
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-800 mb-2">{product.title}</h1>
              <p className="text-gray-600">{product.description}</p>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1">
                <span className="text-yellow-500 text-xl">⭐</span>
                <span className="font-semibold">{product.rating}</span>
              </div>
              <span className="text-gray-500">({product.reviews?.length || 0} reviews)</span>
            </div>

            <div className="border-t border-b py-4">
              <div className="flex items-baseline gap-3">
                <span className="text-4xl font-bold text-green-600">${product.price}</span>
                {product.discountPercentage > 0 && <span className="text-red-500 font-semibold">-{product.discountPercentage}% OFF</span>}
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between"><span className="text-gray-600">Brand:</span><span className="font-semibold">{product.brand}</span></div>
              <div className="flex justify-between"><span className="text-gray-600">Category:</span><span className="font-semibold">{product.category}</span></div>
              <div className="flex justify-between"><span className="text-gray-600">Stock:</span><span className="font-semibold">{product.stock} available</span></div>
              <div className="flex justify-between"><span className="text-gray-600">SKU:</span><span className="font-semibold">{product.sku}</span></div>
            </div>

            <div className="space-y-2">
              <h3 className="font-semibold">Tags:</h3>
              <div className="flex flex-wrap gap-2">
                {product.tags?.map((tag: string, idx: number) => (
                  <span key={idx} className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm">{tag}</span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
