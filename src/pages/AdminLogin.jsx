import { useState } from "react";
import { useNavigate } from "react-router-dom";

import MainLayout from "../layouts/MainLayout";
import authApi from "../api/authApi";

function AdminLogin() {

    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleSubmit(e) {

        e.preventDefault();

        try {

            setLoading(true);

            const response = await authApi.login({
                email,
                password
            });

            localStorage.setItem(
                "token",
                response.token
            );

            navigate("/admin/dashboard");

        } catch (error) {

            console.error(error);

            alert(
                error.response?.data?.message ||
                error.response?.data ||
                "Invalid Email or Password"
            );

        } finally {

            setLoading(false);
        }
    }

    return (
        <MainLayout>

            <div className="min-h-[75vh] flex items-center justify-center px-5">

                <div className="w-full max-w-md bg-white shadow-xl rounded-xl p-8">

                    <h1 className="text-3xl font-bold text-center text-yellow-600 mb-8">
                        Admin Login
                    </h1>

                    <form
                        onSubmit={handleSubmit}
                        className="space-y-5"
                    >

                        <input
                            type="email"
                            placeholder="Admin Email"
                            value={email}
                            onChange={(e) =>
                                setEmail(e.target.value)
                            }
                            className="w-full border p-3 rounded-lg"
                            required
                        />

                        <input
                            type="password"
                            placeholder="Password"
                            value={password}
                            onChange={(e) =>
                                setPassword(e.target.value)
                            }
                            className="w-full border p-3 rounded-lg"
                            required
                        />

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-yellow-500 hover:bg-yellow-600 text-white py-3 rounded-lg"
                        >
                            {loading
                                ? "Logging in..."
                                : "Login"
                            }
                        </button>

                    </form>

                </div>

            </div>

        </MainLayout>
    );
}

export default AdminLogin;