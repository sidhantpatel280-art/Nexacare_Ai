import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import axios from "axios";
import { FcGoogle } from "react-icons/fc";

function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    console.log("Login button clicked");
    console.log(formData);

    try {
      const res = await axios.post("http://localhost:1000/api/auth/login", {
        email: formData.email,
        password: formData.password,
      });

      alert(res.data.message);

      localStorage.setItem("token", res.data.token);

      console.log(res.data.user);
    } catch (error: any) {
      alert(error.response?.data?.message || "Login Failed");
    }
  };
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-100 via-white to-cyan-100 flex items-center justify-center px-6">
      <div className="grid w-full max-w-6xl overflow-hidden rounded-3xl bg-white shadow-2xl lg:grid-cols-2">
        {/* Left Side */}
        <div className="hidden lg:flex flex-col justify-center bg-gradient-to-br from-blue-600 to-cyan-500 p-12 text-white">
          <h1 className="text-5xl font-bold">Welcome Back</h1>

          <p className="mt-6 text-lg leading-8 text-blue-100">
            Login to access your AI healthcare dashboard, medical reports,
            doctor consultations, and health analytics.
          </p>

          <div className="mt-10 text-8xl">🩺</div>
        </div>

        {/* Right Side */}
        <div className="flex items-center justify-center p-10">
          <div className="w-full max-w-md">
            <h2 className="text-4xl font-bold text-gray-900">Login</h2>

            <p className="mt-2 text-gray-500">
              Sign in to continue to NexaCare AI
            </p>
            <form onSubmit={handleSubmit} className="mt-8 space-y-6">
              <div>
                <label className="mb-2 block font-medium text-gray-700">
                  Email Address
                </label>

                <input
                  type="email"
                  name="email"
                  placeholder="Enter your email"
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                />
              </div>
              <div>
                <label className="mb-2 block font-medium text-gray-700">
                  Password
                </label>

                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    placeholder="Enter your password"
                    value={formData.password}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-gray-300 px-4 py-3 pr-12 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500"
                  >
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" />
                  Remember Me
                </label>

                <button
                  type="button"
                  className="text-sm font-semibold text-blue-600 hover:underline"
                >
                  Forgot Password?
                </button>
              </div>
              <button
                type="submit"
                className="w-full rounded-xl bg-blue-600 py-3 font-semibold text-white transition hover:bg-blue-700"
              >
                Login
              </button>
              <div className="my-6 flex items-center">
                <div className="h-px flex-1 bg-gray-300"></div>
                <span className="mx-4 text-sm text-gray-500">OR</span>
                <div className="h-px flex-1 bg-gray-300"></div>
              </div>
              <button
                type="button"
                className="flex w-full items-center justify-center gap-3 rounded-xl border border-gray-300 bg-white py-3 font-medium transition hover:bg-gray-100"
              >
                <FcGoogle size={24} />
                Continue with Google
              </button>
              <p className="mt-6 text-center text-gray-600">
                Don't have an account?{" "}
                <a
                  href="/signup"
                  className="font-semibold text-blue-600 hover:underline"
                >
                  Sign Up
                </a>
              </p>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
