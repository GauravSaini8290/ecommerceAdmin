import axios from "axios";
import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Plus, Tags, Trash2, FolderOpen, Sparkles } from "lucide-react";

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL;

const Category = () => {
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [category, setCategory] = useState([]);
    const colors = [
        "bg-pink-100 text-pink-600",
        "bg-blue-100 text-blue-600",
        "bg-purple-100 text-purple-600",
        "bg-orange-100 text-orange-600",
        "bg-green-100 text-green-600",
        "bg-yellow-100 text-yellow-600",
    ];
    const {
        register,
        handleSubmit,
        reset,
        formState: { errors, isSubmitting },
    } = useForm();

    const onSubmit = async (data) => {
        try {
            setError("");
            setSuccess("");

            const res = await axios.post(`${BACKEND_URL}/product/createCategory`, {
                categoryName: data.category,
            }, { withCredentials: true });

            //   setCategory((prev) => [...prev, data.category]);
            setSuccess(res.data?.message || "Category created successfully!");
            reset();
            setSuccess("");
        } catch (error) {
            setError(
                error.response?.data?.message ||
                error.message ||
                "Something went wrong",
            );
        }
    };

    useEffect(() => {
        try {
            const fetchCatagory = async () => {
                const res = await axios.get(`${BACKEND_URL}/product/category`, { withCredentials: true });
                setCategory(res.data?.categories);
                // setCategory(res)
            };
            fetchCatagory();
        } catch (error) {
            console.log(error);
        }
    }, [category]);

    const handleDelete = (id) => {

        try {
            axios.delete(`${BACKEND_URL}/product/deleteCategory/${id}`, { withCredentials: true });
        } catch (error) {
            console.log(error);
        }
    };
    return (
        <div className="min-h-screen bg-slate-50 p-4 sm:p-8">
            <div className="max-w-6xl mx-auto space-y-8">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-2 text-indigo-600 mb-2">
                            <Tags size={18} />
                            <span className="text-sm font-semibold">PRODUCT MANAGEMENT</span>
                        </div>
                        <h1 className="text-3xl font-bold text-slate-800">Categories</h1>
                        <p className="text-slate-500 mt-2">
                            Manage and organize your product categories.
                        </p>
                    </div>

                    <div className="bg-white border border-slate-200 rounded-2xl px-5 py-4 flex items-center gap-4 shadow-sm">
                        <div className="bg-indigo-100 p-3 rounded-xl text-indigo-600">
                            <FolderOpen size={23} />
                        </div>
                        <div>
                            <p className="text-sm text-slate-500">Total Categories</p>
                            <h2 className="text-2xl font-bold text-slate-800">
                                {category.length}
                            </h2>
                        </div>
                    </div>
                </div>

                {/* Create Category */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="bg-indigo-100 text-indigo-600 p-3 rounded-xl">
                            <Sparkles size={22} />
                        </div>
                        <div>
                            <h2 className="text-lg font-bold text-slate-800">
                                Create New Category
                            </h2>
                            <p className="text-sm text-slate-500">
                                Add a new category to your store.
                            </p>
                        </div>
                    </div>

                    <form
                        onSubmit={handleSubmit(onSubmit)}
                        className="flex flex-col sm:flex-row gap-4"
                    >
                        <div className="flex-1">
                            <input
                                type="text"
                                placeholder="Enter category name..."
                                className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 transition"
                                {...register("category", {
                                    required: "Category is required",
                                    minLength: {
                                        value: 2,
                                        message: "Minimum length is 2",
                                    },
                                })}
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-semibold px-7 py-3 rounded-xl transition shadow-lg shadow-indigo-100"
                        >
                            <Plus size={20} />
                            {isSubmitting ? "Adding..." : "Add Category"}
                        </button>
                    </form>
                    <p className="text-red-500 text-xs mt-2">
                        {errors.category?.message || error || success}
                    </p>
                    {success && <p className="text-green-600 text-xs mt-2">{success}</p>}
                </div>

                {/* Category List */}
                <div>
                    <div className="flex items-center justify-between mb-5">
                        <div>
                            <h2 className="text-xl font-bold text-slate-800">
                                All Categories
                            </h2>
                            <p className="text-sm text-slate-500 mt-1">
                                Your store's available categories.
                            </p>
                        </div>
                        <span className="text-sm font-semibold bg-indigo-50 text-indigo-600 px-4 py-2 rounded-full">
                            {category.length} Categories
                        </span>
                    </div>

                    {category.length === 0 ? (
                        <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center">
                            <FolderOpen className="mx-auto text-slate-300" size={45} />
                            <h3 className="font-semibold text-slate-700 mt-4">
                                No categories yet
                            </h3>
                            <p className="text-sm text-slate-400 mt-1">
                                Create your first category above.
                            </p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                            {category.map((c, index) => (
                                <div
                                    key={c._id}
                                    className="group bg-white border border-slate-200 rounded-2xl p-5 flex items-center justify-between hover:shadow-lg hover:border-indigo-200 transition overflow-hidden"
                                >
                                    <div className="flex items-center gap-4">
                                        <div
                                            className={`w-12 h-12 rounded-xl flex items-center justify-center ${colors[index % colors.length]
                                                }`}
                                        >
                                            <Tags size={22} />
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-slate-800 capitalize truncate max-w-[180px]">
                                                {c?.categoryName}
                                            </h3>
                                            <p className="text-xs text-slate-400 mt-1">
                                                Category #{index + 1}
                                            </p>
                                        </div>
                                    </div>

                                    <button
                                        onClick={() => handleDelete(c._id)}
                                        type="button"
                                        className="cursor-pointer p-2 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition"
                                        title="Delete category"
                                    >
                                        <Trash2 size={18} />
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Category;


