import React, { useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import { Trash2 } from "lucide-react";
import useLogout from "../../hooks/useLogout";


const AdminLayout = () => {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const { logout, loading: isLoggingOut } = useLogout();

    const menuItems = [
        { name: "Dashboard", path: "/", icon: " 📊", end: true },
        { name: "Add Products", path: "/addProducts", icon: "➕" },
        { name: "Users", path: "/users", icon: "👥" },
        { name: "category", path: "/category", icon: "📦" },
        { name: "Products", path: "/product", icon: "📦" },
        { name: "DeletedProducts", path: "/deletedProducts", icon: <Trash2 size={18} className="text-red-400" /> },
    ];

    return (
        <>
            <div className="min-h-screen bg-gray-100 md:flex">
                {sidebarOpen && (
                    <div
                        className="fixed inset-0 z-40 bg-black/50 md:hidden"
                        onClick={() => setSidebarOpen(false)}
                    />
                )}
                <aside
                    className={`fixed inset-y-0 left-0 z-50 w-64 bg-gray-900 text-white p-6 transform transition-transform duration-300 md:translate-x-0 md:static md:min-h-screen  ${sidebarOpen ? "translate-x-0" : "-translate-x-full"
                        }`}
                >
                    <h1 className="text-2xl font-bold text-sky-400 mb-10">AdminPanel</h1>

                    <nav className="space-y-3">
                        {menuItems.map((item) => (
                            <NavLink
                                key={item.path}
                                to={item.path}
                                end={item.end}
                                onClick={() => setSidebarOpen(false)}
                                className={({ isActive }) =>
                                    `flex items-center gap-3 p-3 rounded-lg transition ${isActive
                                        ? "bg-blue-600 text-white"
                                        : "text-gray-300 hover:bg-gray-800"
                                    }`
                                }
                            >
                                <span>{item.icon}</span>
                                {item.name}
                            </NavLink>
                        ))}

                        {/* <NavLink
                            to="/"
                            className="flex items-center gap-3 p-3 rounded-lg text-gray-300 hover:bg-gray-800"
                        >
                            🏠 Back To Website
                        </NavLink> */}
                    </nav>
                </aside>

                <main className="flex-1 min-w-0">
                    <header className="bg-white shadow-sm px-5 md:px-8 py-5 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <button
                                onClick={() => setSidebarOpen(!sidebarOpen)}
                                className="md:hidden text-2xl"
                                aria-label="Toggle sidebar"
                            >
                                ☰
                            </button>

                            <h2 className="text-xl font-bold text-gray-800">
                                Admin Dashboard
                            </h2>
                        </div>

                        <div className="text-sm font-medium text-gray-600">
                            <button
                                title="Logout"
                                onClick={() => logout()}
                                disabled={isLoggingOut}
                                className="bg-red-500 hover:bg-red-600 disabled:opacity-50 cursor-pointer px-4 py-2 text-white rounded-md transition duration-200"
                            >
                                {isLoggingOut ? "Logging out..." : "Logout"}
                            </button>
                        </div>
                    </header>

                    <section className="p-5 md:p-8">

                        <Outlet />

                    </section>
                </main>
            </div>
        </>
    );
};

export default AdminLayout;
