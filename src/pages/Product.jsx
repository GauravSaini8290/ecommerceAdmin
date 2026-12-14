import axios from "axios";
import React, { useEffect, useState } from "react";
import { Package, Image as ImageIcon, Trash2 } from "lucide-react";
import Toast from "../components/Toast";
import useToast from "../hooks/useToast";

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL;

const Product = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [count, setCount] = useState(1);
    const [totalProducts, setTotalProducts] = useState({});
    const [deletingId, setDeletingId] = useState(null);
    const { toast, showToast, clearToast } = useToast();

    // Fetch All Products
    const fetchProducts = async () => {
        try {
            setLoading(true);
            setError("");

            const { data } = await axios.get(
                `${BACKEND_URL}/product/getAllAdminProducts?page=${count}`,
                { withCredentials: true },
            );

            setProducts(data.products || []);
            setTotalProducts(data);
        } catch (error) {
            setError(error.response?.data?.message || error.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProducts();
    }, [count]);

    // Format Price
    const formatPrice = (price) =>
        `₹${Number(price || 0).toLocaleString("en-IN")}`;

    // Delete Product
    const handleDeleteProduct = async (id) => {
        const confirmDelete = window.confirm(
            "Are you sure you want to delete this product?",
        );

        if (!confirmDelete) return;

        try {
            setDeletingId(id);

            const { data } = await axios.delete(
                `${BACKEND_URL}/product/deleteProduct/${id}`,
                {
                    withCredentials: true,
                },
            );

            if (data.success) {
                const updatedProducts = products.filter(
                    (product) => product._id !== id,
                );

                setProducts(updatedProducts);

                const updatedTotal =
                    (totalProducts?.pagination?.totalProducts || 0) - 1;

                setTotalProducts((prev) => ({
                    ...prev,
                    pagination: {
                        ...prev.pagination,
                        totalProducts: Math.max(0, updatedTotal),
                        totalPages: Math.ceil(
                            Math.max(0, updatedTotal) / (prev.pagination?.limit || 10),
                        ),
                    },
                }));

                // Agar current page empty ho jaye
                if (updatedProducts.length === 0 && count > 1) {
                    setCount((prev) => prev - 1);
                } else {
                    fetchProducts();
                }

                showToast("success", data.message || "Product deleted successfully");
            } else {
                showToast("error", data?.message || "Product delete failed");
            }
        } catch (error) {
            showToast(
                "error",
                error.response?.data?.message || "Product delete failed",
            );
        } finally {
            setDeletingId(null);
        }
    };

    return (
        <>
            <Toast toast={toast} onClose={clearToast} />

            {loading ? (
                <div className="p-10 text-center text-slate-500">
                    Loading products...
                </div>
            ) : error ? (
                <div className="p-6 text-red-500">
                    {error}
                    <button onClick={fetchProducts} className="ml-3 underline">
                        Retry
                    </button>
                </div>
            ) : (
                <div className="min-h-screen bg-slate-50 p-4 md:p-6">
                    {/* Header */}
                    <div className="mb-6">
                        <h1 className="text-2xl font-bold text-slate-800">
                            Products Management
                        </h1>

                        <p className="mt-1 text-sm text-slate-500">
                            Manage your store products and inventory.
                        </p>
                    </div>

                    {/* Total Products */}
                    <div className="mb-6 max-w-sm rounded-xl border border-slate-200 bg-white p-5">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-slate-500">Total Products</p>

                                <h2 className="mt-2 text-2xl font-bold text-slate-800">
                                    {products.length ?? 0}
                                </h2>
                            </div>

                            <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                                <Package size={24} />
                            </div>
                        </div>
                    </div>

                    {/* Product Table */}
                    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                        <div className="border-b border-slate-200 p-4">
                            <h2 className="font-bold text-slate-800">
                                All Products ({products.length})
                            </h2>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full whitespace-nowrap text-left">
                                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                                    <tr>
                                        <th className="px-5 py-4">Product</th>
                                        <th className="px-5 py-4">Category</th>
                                        <th className="px-5 py-4">SKU</th>
                                        <th className="px-5 py-4">Price</th>
                                        <th className="px-5 py-4">Stock</th>
                                        <th className="px-5 py-4">Status</th>
                                        <th className="px-5 py-4">Action</th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-slate-100">
                                    {products.length > 0 ? (
                                        products.map((p) => (
                                            <tr key={p._id} className="transition hover:bg-slate-50">
                                                {/* Product */}
                                                <td className="px-5 py-4">
                                                    <div className="flex items-center gap-3">
                                                        {p.images?.[0] ? (
                                                            <img
                                                                src={p.images[0]}
                                                                alt={p.title}
                                                                className="h-12 w-12 rounded-lg border border-slate-200 object-cover"
                                                            />
                                                        ) : (
                                                            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-slate-100 text-slate-400">
                                                                <ImageIcon size={20} />
                                                            </div>
                                                        )}

                                                        <div className="min-w-0">
                                                            <h3 className="max-w-48 truncate text-sm font-semibold capitalize text-slate-800">
                                                                {p.title}
                                                            </h3>

                                                            <p className="mt-1 text-xs text-slate-400">
                                                                {p.brand || "No Brand"}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </td>

                                                {/* Category */}
                                                <td className="px-5 py-4 text-sm capitalize text-slate-600">
                                                    {p.category?.categoryName || "Uncategorized"}
                                                </td>

                                                {/* SKU */}
                                                <td className="px-5 py-4 text-sm text-slate-500">
                                                    {p.sku}
                                                </td>

                                                {/* Price */}
                                                <td className="px-5 py-4">
                                                    <p className="text-sm font-semibold text-slate-800">
                                                        {formatPrice(p.discountPrice ?? p.price)}
                                                    </p>

                                                    {p.discountPrice != null && (
                                                        <p className="text-xs text-slate-400 line-through">
                                                            {formatPrice(p.price)}
                                                        </p>
                                                    )}
                                                </td>

                                                {/* Stock */}
                                                <td className="px-5 py-4">
                                                    <span
                                                        className={`text-sm font-medium ${p.stock <= 5 ? "text-red-500" : "text-slate-600"
                                                            }`}
                                                    >
                                                        {p.stock} units
                                                    </span>
                                                </td>

                                                {/* Status */}
                                                <td className="px-5 py-4">
                                                    <span
                                                        className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${p.status === "active"
                                                            ? "bg-green-50 text-green-600"
                                                            : p.status === "inactive"
                                                                ? "bg-red-50 text-red-500"
                                                                : "bg-yellow-50 text-yellow-600"
                                                            }`}
                                                    >
                                                        {p.status}
                                                    </span>
                                                </td>

                                                {/* Delete Action */}
                                                <td className="px-5 py-4">
                                                    <button
                                                        type="button"
                                                        onClick={() => handleDeleteProduct(p._id)}
                                                        disabled={deletingId === p._id}
                                                        className="flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-600 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
                                                    >
                                                        <Trash2 size={16} />

                                                        {deletingId === p._id ? "Deleting..." : "Delete"}
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td
                                                colSpan={7}
                                                className="py-12 text-center text-sm text-slate-400"
                                            >
                                                No products available.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Pagination */}
                    <div className="mt-4 flex items-center justify-end gap-4">
                        <button
                            disabled={count === 1}
                            className="cursor-pointer rounded-lg bg-blue-200 px-3 py-2 font-semibold transition hover:bg-blue-400 disabled:cursor-not-allowed disabled:opacity-40"
                            onClick={() => setCount((prev) => prev - 1)}
                        >
                            Prev
                        </button>

                        <p className="px-2 text-lg font-bold">{count}</p>

                        <button
                            disabled={count >= (totalProducts?.pagination?.totalPages || 1)}
                            className="cursor-pointer rounded-lg bg-blue-200 px-3 py-2 font-semibold transition hover:bg-blue-400 disabled:cursor-not-allowed disabled:opacity-40"
                            onClick={() => setCount((prev) => prev + 1)}
                        >
                            Next
                        </button>
                    </div>
                </div>
            )}
        </>
    );
};

export default Product;
