
import axios from "axios";
import React, { useEffect, useState } from "react";

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL;

const Admin = () => {
    const [items, setItems] = useState({ products: [] });
    const [user, setUser] = useState([])
    const [loading, setLoading] = useState(true);
    // const [category, setCategory] = useState([])
    // const [sortCategory, setSortCategory] = useState("")


    const stats = [
        {
            title: "Total Products",
            value: items?.products?.length || 0,
            icon: "📦",
            color: "bg-blue-100",
        },
        {
            title: "Total Users",
            value: user?.length,
            icon: "👥",
            color: "bg-green-100",
        },
    ];

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const { data } = await axios.get(
                    `${BACKEND_URL}/product/getAllProducts`,
                    { withCredentials: true }
                );

                setItems(data);
            } catch (error) {
                console.log(error.message);
            } finally {
                setLoading(false);
            }
        };

        fetchProducts();
    }, []);

    // useEffect(() => {
    //     const fetchCategory = async () => {
    //         try {
    //             const { data } = await axios.get(
    //                 `${BACKEND_URL}/product/category`,
    //                 { withCredentials: true }
    //             );
    //             setCategory(data.categories)

    //         } catch (error) {
    //             console.log(error.message);
    //         } finally {
    //             setLoading(false);
    //         }
    //     };

    //     fetchCategory();
    // }, []);
    // useEffect(() => {
    //     const sortProduct = async () => {
    //         try {
    //             const { data } = await axios.get(
    //                 `${BACKEND_URL}/product/sortProduct?category=${sortCategory}`,
    //                 { withCredentials: true }
    //             );


    //         } catch (error) {
    //             console.log(error.message);
    //         } finally {
    //             setLoading(false);
    //         }
    //     };

    //     sortProduct();
    // }, [sortCategory]);

    useEffect(() => {
        const allUsers = async () => {
            try {
                const res = await axios.get(`${BACKEND_URL}/auth/allUsers`, {
                    withCredentials: true,
                });
                setUser(res.data.Users);
            } catch (error) {
                console.log(error);
            } finally {
                setLoading(false);
            }
        };

        allUsers();
    }, []);

    if (loading) return <p className="text-2xl font-bold">Loading...</p>;

    return (
        <div>
            <h1 className="text-2xl font-bold text-gray-800">
                Dashboard Overview
            </h1>

            <p className="text-gray-500 mt-2">
                Welcome to your admin dashboard
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mt-8">
                {stats.map((item, index) => (
                    <div
                        key={index}
                        className="bg-white p-6 rounded-xl shadow-sm flex items-center gap-4 hover:shadow-md transition"
                    >
                        <div
                            className={`${item.color} w-14 h-14 rounded-xl flex items-center justify-center text-2xl`}
                        >
                            {item.icon}
                        </div>
                        <div>
                            <h2 className="text-2xl font-bold text-gray-800">
                                {item.value}
                            </h2>
                            <p className="text-gray-500 text-sm">
                                {item.title}
                            </p>
                        </div>
                    </div>
                ))}
            </div>
            {/* <div>
                <select value={sortCategory} onChange={(e) => setSortCategory(e.target.value)}>
                    <option value="">select Category</option>
                    {category.map((c) => <option key={c?._id}>{c?.categoryName}</option>)}
                </select>
            </div> */}
            <div>

            </div>
        </div>
    );
};

export default Admin;
