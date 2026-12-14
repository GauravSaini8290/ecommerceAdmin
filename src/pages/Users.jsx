import axios from "axios";
import { Trash } from "lucide-react";
import React, { useEffect, useState } from "react";

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL;

const Users = () => {
    const [users, setUsers] = useState([]);

    useEffect(() => {
        const allUsers = async () => {
            try {
                const res = await axios.get(`${BACKEND_URL}/auth/allUsers`, {
                    withCredentials: true,
                });
                setUsers(res.data.Users);
            } catch (error) {
                console.log(error);
            }
        };

        allUsers();
    }, [users]);
    const handleDelete = async (id) => {
        try {
            const res = await axios.delete(`${BACKEND_URL}/auth/userDelete/${id}`, {
                withCredentials: true,
            });
        } catch (error) {
            console.log(error)
        }
    }
    return (
        <div className="w-full p-4">
            <h2 className="text-2xl font-bold mb-5">All Users</h2>

            <div className="overflow-x-auto rounded-lg shadow">
                <table className="w-full text-sm text-center text-gray-600">
                    <thead className="text-xs uppercase bg-gray-100 text-gray-700">
                        <tr>
                            <th className="px-6 py-4">Full Name</th>
                            <th className="px-6 py-4">Email</th>
                            <th className="px-6 py-4">Role</th>
                            <th className="px-6 py-4">Updated At</th>
                            <th className="px-6 py-4">Created At</th>
                        </tr>
                    </thead>

                    <tbody>
                        {users.length > 0 ? (
                            users.map((user) => (
                                <tr
                                    key={user._id}
                                    className="bg-white border-b hover:bg-gray-50"
                                >
                                    <td className="px-6 py-4 font-medium text-gray-900">
                                        {user.fullName}
                                    </td>

                                    <td className="px-6 py-4">{user.email}</td>

                                    <td className="px-6 py-4">
                                        <span className="px-3 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-700">
                                            {user.role}
                                        </span>
                                    </td>

                                    <td className="px-6 py-4">
                                        {user.updatedAt
                                            ? new Date(user.updatedAt).toLocaleString()
                                            : "N/A"}
                                    </td>

                                    <td className="px-6 py-4">
                                        {user.createdAt
                                            ? new Date(user.createdAt).toLocaleString()
                                            : "N/A"}
                                    </td>
                                    <td className="px-6 py-4">
                                        <Trash className="cursor-pointer text-gray-500 hover:text-red-500 transition-colors duration-300 ease-in-out" onClick={() => handleDelete(user._id)} />
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                                    No Users Found
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default Users;
