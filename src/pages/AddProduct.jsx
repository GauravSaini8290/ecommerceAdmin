import React, { useEffect, useState } from "react";
import axios from "axios";

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL;

const initialFormData = {
    title: "",
    description: "",
    category: "",
    brand: "",
    sku: "",
    warranty: "",
    price: "",
    discountPrice: "",
    stock: "",
    status: "active",
};
const MAX_IMAGES = 5;
const MAX_SIZE = 5 * 1024 * 1024; // 5 MB
const AddProduct = () => {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(false);
    const [categoryLoading, setCategoryLoading] = useState(true);
    const [message, setMessage] = useState("");
    const [messageType, setMessageType] = useState("");

    const [formData, setFormData] = useState(initialFormData);
    const [images, setImages] = useState([]);

    // Fetch Categories
    const fetchCategories = async () => {
        try {
            setCategoryLoading(true);

            const response = await axios.get(`${BACKEND_URL}/product/category`, {
                withCredentials: true,
            });

            setCategories(response.data.categories || []);
        } catch (error) {
            setMessage(error.response?.data?.message || "Failed to fetch categories");
            setMessageType("error");
        } finally {
            setCategoryLoading(false);
        }
    };

    useEffect(() => {
        fetchCategories();
    }, []);

    // Handle Input Change
    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    // Handle Image Change
    const handleImageChange = (e) => {
        const selectedImages = Array.from(e.target.files);

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp",
            "image/gif",
        ];

        // Maximum 5 images check
        if (selectedImages.length > MAX_IMAGES) {
            setMessage(`Maximum ${MAX_IMAGES} images allowed`);
            setMessageType("error");
            setImages([]);
            e.target.value = "";
            return;
        }

        // File type validation
        const invalidFiles = selectedImages.filter(
            (file) => !allowedTypes.includes(file.type)
        );

        if (invalidFiles.length > 0) {
            setMessage(
                "Only JPG, JPEG, PNG, WEBP and GIF images are allowed."
            );
            setMessageType("error");
            setImages([]);
            e.target.value = "";
            return;
        }

        // Maximum 5MB validation
        const oversized = selectedImages.filter(
            (file) => file.size > MAX_SIZE
        );

        if (oversized.length > 0) {
            setMessage(
                `These files are larger than 5MB: ${oversized.map((f) => f.name).join(", ")}`
            );
            setMessageType("error");
            setImages([]);
            e.target.value = "";
            return;
        }

        setImages(selectedImages);
        setMessage("");
        setMessageType("");
    };

    // Submit Product
    const handleSubmit = async (e) => {
        e.preventDefault();

        const form = e.target;
        setMessage("");

        try {
            setLoading(true);

            const data = new FormData();

            Object.entries(formData).forEach(([key, value]) => {
                // Don't send empty optional fields
                if (value !== "") data.append(key, value);
            });

            // Field name must be "images" (matches upload.array("images", 5))
            images.forEach((image) => {
                data.append("images", image);
            });

            // Don't set Content-Type manually, axios adds the multipart boundary
            const response = await axios.post(
                `${BACKEND_URL}/product/addProduct`,
                data,
                { withCredentials: true },
            );

            setMessage(response.data.message || "Product added successfully!");
            setMessageType("success");

            // Reset Form
            setFormData(initialFormData);
            setImages([]);
            form.reset();
        } catch (error) {
            setMessage(error.response?.data?.message || "Product creation failed");
            setMessageType("error");
        } finally {
            setLoading(false);
        }
    };

    // Reset Form
    const handleCancel = () => {
        setFormData(initialFormData);
        setImages([]);
        setMessage("");
        setMessageType("");

        const fileInput = document.getElementById("product-images");

        if (fileInput) {
            fileInput.value = "";
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 p-4 md:p-8 flex flex-col items-center">
            {/* Heading */}
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-800">Add New Product</h1>

                <p className="text-gray-500 mt-2">
                    Add your product information and details.
                </p>
            </div>

            <form
                onSubmit={handleSubmit}
                className="max-w-6xl bg-white rounded-2xl shadow-sm border border-gray-100 md:p-8 "
            >
                {/* Message */}
                {message && (
                    <div
                        className={`mb-6 p-4 rounded-lg ${messageType === "success"
                            ? "bg-green-50 text-green-700"
                            : "bg-red-50 text-red-700"
                            }`}
                    >
                        {message}
                    </div>
                )}

                {/* Basic Information */}
                <div className="mb-8">
                    <h2 className="text-xl font-semibold text-gray-800 mb-5">
                        Basic Information
                    </h2>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Product Title *
                            </label>

                            <input
                                type="text"
                                name="title"
                                value={formData.title}
                                onChange={handleChange}
                                required
                                placeholder="Enter product title"
                                className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:border-blue-500"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Brand
                            </label>

                            <input
                                type="text"
                                name="brand"
                                value={formData.brand}
                                onChange={handleChange}
                                placeholder="Enter brand name"
                                className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:border-blue-500"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                SKU *
                            </label>

                            <input
                                type="text"
                                name="sku"
                                value={formData.sku}
                                onChange={handleChange}
                                required
                                placeholder="Enter unique SKU"
                                className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:border-blue-500"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Warranty
                            </label>

                            <input
                                type="text"
                                name="warranty"
                                value={formData.warranty}
                                onChange={handleChange}
                                placeholder="Example: 1 Year"
                                className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:border-blue-500"
                            />
                        </div>
                    </div>

                    <div className="mt-6">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Description *
                        </label>

                        <textarea
                            rows="4"
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            required
                            placeholder="Write product description..."
                            className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none resize-none focus:border-blue-500"
                        />
                    </div>
                </div>

                {/* Category */}
                <div className="mb-8 border-t pt-7">
                    <h2 className="text-xl font-semibold text-gray-800 mb-5">
                        Category Information
                    </h2>

                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Select Category *
                    </label>

                    <select
                        name="category"
                        value={formData.category}
                        onChange={handleChange}
                        required
                        className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:border-blue-500"
                    >
                        <option value="">
                            {categoryLoading ? "Loading categories..." : "Choose Category"}
                        </option>

                        {categories.map((category) => (
                            <option key={category._id} value={category._id}>
                                {category.categoryName}
                            </option>
                        ))}
                    </select>

                    {!categoryLoading && categories.length === 0 && (
                        <p className="text-sm text-red-500 mt-2">
                            No categories found. Please create a category first.
                        </p>
                    )}
                </div>

                {/* Pricing */}
                <div className="mb-8 border-t pt-7">
                    <h2 className="text-xl font-semibold text-gray-800 mb-5">
                        Pricing & Inventory
                    </h2>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Regular Price *
                            </label>

                            <input
                                type="number"
                                name="price"
                                value={formData.price}
                                onChange={handleChange}
                                min="0"
                                step="0.01"
                                required
                                placeholder="₹ 0.00"
                                className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:border-blue-500"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Discount Price
                            </label>

                            <input
                                type="number"
                                name="discountPrice"
                                value={formData.discountPrice}
                                onChange={handleChange}
                                min="0"
                                step="0.01"
                                placeholder="₹ 0.00"
                                className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:border-blue-500"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Stock Quantity *
                            </label>

                            <input
                                type="number"
                                name="stock"
                                value={formData.stock}
                                onChange={handleChange}
                                min="0"
                                required
                                placeholder="Enter quantity"
                                className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:border-blue-500"
                            />
                        </div>
                    </div>
                </div>

                {/* Status */}
                <div className="mb-8 border-t pt-7">
                    <h2 className="text-xl font-semibold text-gray-800 mb-5">
                        Product Status
                    </h2>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Status
                            </label>

                            <select
                                name="status"
                                value={formData.status}
                                onChange={handleChange}
                                className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:border-blue-500"
                            >
                                <option value="active">Active</option>
                                <option value="inactive">Inactive</option>
                                <option value="draft">Draft</option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* Images */}
                <div className="mb-8 border-t pt-7">
                    <h2 className="text-xl font-semibold text-gray-800 mb-2">
                        Product Images
                    </h2>

                    <p className="text-sm text-gray-500 mb-5">Upload product images.</p>

                    <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center bg-gray-50 hover:border-blue-400 transition">
                        <div className="text-4xl mb-3">🖼️</div>

                        <p className="font-medium text-gray-700">Upload Product Images</p>

                        <p className="text-sm text-gray-400 mt-2">
                            jpg, jpeg, png, webp, gif (Max 5 images, 5MB each)
                        </p>

                        <input
                            id="product-images"
                            type="file"
                            accept=".jpg,.jpeg,.png,.webp,.gif,image/jpeg,image/png,image/webp,image/gif"
                            multiple
                            onChange={handleImageChange}
                            className="mt-5 block w-full max-w-xs mx-auto text-sm text-gray-500"
                        />

                        {images.length > 0 && (
                            <p className="text-sm text-green-600 mt-3">
                                {images.length} image(s) selected
                            </p>
                        )}
                    </div>
                </div>

                {/* Buttons */}
                <div className="flex flex-col sm:flex-row justify-end gap-4 border-t pt-6">
                    <button
                        type="button"
                        onClick={handleCancel}
                        className="px-6 py-3 rounded-lg border border-gray-300 text-gray-700 font-semibold hover:bg-gray-100 transition"
                    >
                        Cancel
                    </button>

                    <button
                        type="submit"
                        disabled={loading || categoryLoading || categories.length === 0}
                        className="px-8 py-3 rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-700 disabled:opacity-50 transition shadow-md"
                    >
                        {loading ? "Adding Product..." : "+ Add Product"}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default AddProduct;
