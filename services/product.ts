import hrAxiosInstance from "@/utils/axios";

export const fetchProducts = () => {
  return hrAxiosInstance.get("/products");
};

export const fetchProductById = (id: string | number) => {
  if (id === undefined || id === null || id === "") {
    return Promise.reject(new Error("Product id is required"));
  }
  const normalizedId = typeof id === "number" ? String(id) : encodeURIComponent(String(id));
  return hrAxiosInstance.get(`/products/${normalizedId}`);
};

export const createProduct = (data: any) => {
  return hrAxiosInstance.post("/products/add", {
    title: data.title,
    description: data.description,
    price: data.price,
    thumbnail: data.thumbnail,
    brand: data.brand,
    category: data.category,
    stock: data.stock,
    rating: data.rating,
    discountPercentage: data.discountPercentage,
  });
};

export const updateProduct = (id: number, data: any) => {
  // Supports partial updates - pass only the fields you want to update
  return hrAxiosInstance.put(`/products/${id}`, data);
};

export const deleteProduct = (id: number) => {
  return hrAxiosInstance.delete(`/products/${id}`);
};
