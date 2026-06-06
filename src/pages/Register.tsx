import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";

const schema = z.object({
  username: z.string().trim().min(3, "Username minimal 3 karakter"),
  foto: z.string().refine((v) => v === "" || v.startsWith("http"), {
    message: "URL foto harus diawali http/https",
  }),
  password: z.string().min(4, "Password minimal 4 karakter"),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Konfirmasi password tidak cocok",
  path: ["confirmPassword"],
});

type FormData = z.infer<typeof schema>;

export default function Register() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { username: "", foto: "", password: "", confirmPassword: "" },
  });

  const fotoValue = watch("foto");

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    try {
      const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";
      const response = await fetch(`${API_URL}/users`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: data.username.trim(),
          password: data.password.trim(),
          foto: data.foto,
        }),
      });

      if (response.ok) {
        alert("Pendaftaran berhasil! Silakan login.");
        navigate("/login");
      } else {
        const errorData = await response.json();
        alert(errorData.message || "Pendaftaran gagal, username mungkin sudah terdaftar.");
        setLoading(false);
      }
    } catch (error) {
      console.error("Error register:", error);
      alert("Terjadi kesalahan jaringan.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4 py-8">
      <div className="w-full max-w-md bg-white p-6 rounded-xl shadow text-center">

        <h1 className="text-3xl font-bold text-[#7B1D3F] mb-2">Daftar Akun</h1>
        <p className="text-gray-400 mb-6 text-sm">Lengkapi data untuk bergabung</p>

        <form onSubmit={handleSubmit(onSubmit)} className="text-left space-y-4">

          {/* Username */}
          <div>
            <label className="block mb-1 font-semibold text-gray-700 text-sm">Username</label>
            <input
              type="text"
              {...register("username")}
              placeholder="Username Anda"
              className={`w-full px-3 py-3 rounded-xl border bg-gray-50 outline-none focus:ring-2 focus:ring-[#7B1D3F] ${errors.username ? "border-red-500" : "border-gray-300"}`}
            />
            {errors.username && <p className="text-xs text-red-500 mt-1">{errors.username.message}</p>}
          </div>

          {/* Password */}
          <div>
            <label className="block mb-1 font-semibold text-gray-700 text-sm">Password</label>
            <input
              type="password"
              {...register("password")}
              placeholder="••••••••"
              className={`w-full px-3 py-3 rounded-xl border bg-gray-50 outline-none focus:ring-2 focus:ring-[#7B1D3F] ${errors.password ? "border-red-500" : "border-gray-300"}`}
            />
            {errors.password && <p className="text-xs text-red-500 mt-1">{errors.password.message}</p>}
          </div>

          {/* Konfirmasi Password */}
          <div>
            <label className="block mb-1 font-semibold text-gray-700 text-sm">Konfirmasi Password</label>
            <input
              type="password"
              {...register("confirmPassword")}
              placeholder="••••••••"
              className={`w-full px-3 py-3 rounded-xl border bg-gray-50 outline-none focus:ring-2 focus:ring-[#7B1D3F] ${errors.confirmPassword ? "border-red-500" : "border-gray-300"}`}
            />
            {errors.confirmPassword && <p className="text-xs text-red-500 mt-1">{errors.confirmPassword.message}</p>}
          </div>

          {/* Foto URL */}
          <div>
            <label className="block mb-1 font-semibold text-gray-700 text-sm">
              Foto <span className="text-xs font-normal text-gray-400">(opsional)</span>
            </label>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full border-2 border-dashed border-gray-200 flex items-center justify-center overflow-hidden bg-gray-50 shrink-0">
                {fotoValue ? (
                  <img
                    src={fotoValue}
                    alt="preview"
                    className="w-full h-full object-cover"
                    onError={(e) => (e.currentTarget.style.display = "none")}
                  />
                ) : (
                  <span className="text-lg text-gray-300">👤</span>
                )}
              </div>
              <input
                type="text"
                {...register("foto")}
                placeholder="https://example.com/foto.jpg"
                className={`w-full px-3 py-3 rounded-xl border bg-gray-50 outline-none focus:ring-2 focus:ring-[#7B1D3F] ${errors.foto ? "border-red-500" : "border-gray-300"}`}
              />
            </div>
            {errors.foto && <p className="text-xs text-red-500 mt-1">{errors.foto.message}</p>}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#7B1D3F] text-white py-3 rounded-xl font-semibold shadow hover:bg-[#5a152e] transition"
          >
            {loading ? "Memproses..." : "Daftar Sekarang"}
          </button>
        </form>

        <p className="text-gray-500 mt-6 text-sm">
          Sudah punya akun?{" "}
          <Link to="/login" className="text-[#7B1D3F] font-semibold">Login</Link>
        </p>
      </div>
    </div>
  );
}