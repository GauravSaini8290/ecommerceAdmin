import React, { useEffect, useState } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import {
  RotateCcw,
  Image as ImageIcon,
  Trash2,
  RefreshCw,
} from "lucide-react";
import Toast from "../components/Toast";
import useToast from "../hooks/useToast";

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:5000";

const DeletedProducts = () => {
  const [deletedProducts, setDeletedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [actionLoadingId, setActionLoadingId] = useState(null);
  const { toast, showToast: showAlert, clearToast } = useToast();

  // Fetch deleted products
  const fetchDeletedProducts = async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);

      const { data } = await axios.get(
        `${BACKEND_URL}/product/deletedProducts`,
        { withCredentials: true }
      );

      // Backend sends data.deletedProduct or data.deletedProducts or array
      const list =
        data?.deletedProduct ||
        data?.deletedProducts ||
        (Array.isArray(data) ? data : data?.products || []);

      setDeletedProducts(list);

      if (isRefresh) {
        showAlert("success", "Deleted products refreshed successfully");
      }
    } catch (error) {
      console.log(error?.response?.data?.message || error?.message);
      showAlert(
        "error",
        error?.response?.data?.message || "Failed to fetch deleted products"
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchDeletedProducts();
  }, []);

  // Restore Product Handler
  const handleRestore = async (id) => {
    try {
      setActionLoadingId(id);

      const { data } = await axios.patch(
        `${BACKEND_URL}/product/restoreProducts/${id}`,
        {},
        { withCredentials: true }
      );

      // Optimistic state update: remove restored product from deleted list
      setDeletedProducts((prev) => prev.filter((p) => p._id !== id));
      showAlert("success", data?.message || "Product restored successfully");
    } catch (err) {
      console.log(err?.response?.data?.message || err?.message);
      showAlert(
        "error",
        err?.response?.data?.message || "Failed to restore product"
      );
    } finally {
      setActionLoadingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/60 p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Toast Alert */}
      <Toast toast={toast} onClose={clearToast} />

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-700 text-xs font-bold uppercase tracking-wider">
              Trash Bin
            </span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 tracking-tight flex items-center gap-3">
            Deleted Products
            <span className="text-sm font-semibold px-2.5 py-0.5 rounded-full bg-slate-200 text-slate-700">
              {deletedProducts.length}
            </span>
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            List of soft-deleted products currently in your trash.
          </p>
        </div>
        <motion.button
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.96 }}
          onClick={() => fetchDeletedProducts(true)}
          disabled={refreshing}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 text-sm font-semibold rounded-xl shadow-xs transition disabled:opacity-50 cursor-pointer w-fit"
        >
          <RefreshCw
            className={`w-4 h-4 ${refreshing ? "animate-spin text-blue-600" : ""}`}
          />
          {refreshing ? "Refreshing..." : "Refresh"}
        </motion.button>
      </motion.div>

      {/* Main Table Container */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="bg-white rounded-2xl border border-gray-200/90 shadow-xs overflow-hidden"
      >
        {loading ? (
          // Loading Skeleton
          <div className="p-8 space-y-4">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="h-14 bg-gray-100 rounded-xl animate-pulse flex items-center px-4 justify-between"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-gray-200 rounded-lg" />
                  <div className="h-4 w-40 bg-gray-200 rounded" />
                </div>
                <div className="h-4 w-20 bg-gray-200 rounded" />
                <div className="h-6 w-16 bg-gray-200 rounded-full" />
              </div>
            ))}
          </div>
        ) : deletedProducts.length === 0 ? (
          // Empty State
          <div className="py-16 px-4 text-center">
            <div className="w-16 h-16 rounded-2xl bg-rose-50 text-rose-500 mx-auto flex items-center justify-center mb-4">
              <Trash2 className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold text-gray-800">
              No Deleted Products
            </h3>
            <p className="text-sm text-gray-500 mt-1 max-w-sm mx-auto">
              There are currently no products marked as deleted in the store.
            </p>
          </div>
        ) : (
          // Table with fields: images, title, price, isDeleted, action
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50/80 border-b border-gray-200 text-xs font-bold uppercase tracking-wider text-gray-500 select-none">
                  <th className="py-4 px-5">images</th>
                  <th className="py-4 px-5">title</th>
                  <th className="py-4 px-5">price</th>
                  <th className="py-4 px-5">isDeleted</th>
                  <th className="py-4 px-5 text-right">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                <AnimatePresence>
                  {deletedProducts.map((product) => {
                    const isActing = actionLoadingId === product._id;
                    const imageUrl =
                      Array.isArray(product.images) && product.images.length > 0
                        ? product.images[0]
                        : null;

                    return (
                      <motion.tr
                        key={product._id}
                        layout
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: -25, height: 0 }}
                        transition={{ duration: 0.25 }}
                        className="hover:bg-gray-50/70 transition-colors group"
                      >
                        {/* 1. images */}
                        <td className="py-4 px-5">
                          <div className="w-14 h-14 rounded-xl border border-gray-200 overflow-hidden bg-gray-100 flex items-center justify-center flex-shrink-0 group-hover:shadow-xs transition">
                            {imageUrl ? (
                              <img
                                src={imageUrl}
                                alt={product.title || "Product"}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                loading="lazy"
                              />
                            ) : (
                              <ImageIcon className="w-6 h-6 text-gray-400" />
                            )}
                          </div>
                        </td>

                        {/* 2. title */}
                        <td className="py-4 px-5">
                          <div className="max-w-xs">
                            <h4 className="text-sm font-semibold text-gray-800 capitalize truncate group-hover:text-blue-600 transition">
                              {product.title || "Untitled Product"}
                            </h4>
                            {product.brand && (
                              <p className="text-xs text-gray-400 mt-0.5">
                                Brand: {product.brand}
                              </p>
                            )}
                            {product.sku && (
                              <p className="text-[11px] font-mono text-gray-400 mt-0.5">
                                SKU: {product.sku}
                              </p>
                            )}
                          </div>
                        </td>

                        {/* 3. price */}
                        <td className="py-4 px-5">
                          <div className="text-sm font-bold text-gray-900">
                            ₹{product.price ?? 0}
                          </div>
                          {product.discountPrice != null &&
                            product.discountPrice !== product.price && (
                              <div className="text-xs text-gray-400 line-through">
                                ₹{product.discountPrice}
                              </div>
                            )}
                        </td>

                        {/* 4. isDeleted */}
                        <td className="py-4 px-5">
                          <span
                            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${product.isDeleted
                              ? "bg-rose-100 text-rose-700 border border-rose-200"
                              : "bg-emerald-100 text-emerald-700 border border-emerald-200"
                              }`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${product.isDeleted
                                ? "bg-rose-500"
                                : "bg-emerald-500"
                                }`}
                            />
                            {String(product.isDeleted)}
                          </span>
                        </td>

                        {/* 5. Action (Restore) */}
                        <td className="py-4 px-5 text-right">
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => handleRestore(product._id)}
                            disabled={isActing}
                            title="Restore product to active inventory"
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-xs font-semibold transition disabled:opacity-50 cursor-pointer shadow-2xs"
                          >
                            <RotateCcw
                              className={`w-3.5 h-3.5 ${isActing ? "animate-spin" : ""
                                }`}
                            />
                            {isActing ? "Restoring..." : "Restore"}
                          </motion.button>
                        </td>
                      </motion.tr>
                    );
                  })}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default DeletedProducts;
