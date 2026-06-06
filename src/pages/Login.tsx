import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import Input from "../component/ui/Input";
import Button from "../component/ui/Button";

const schema = z.object({
  username: z.string().min(1, "Username harus diisi"),
  password: z.string().min(8, "Password minimal 8 karakter"),
});

type FormData = z.infer<typeof schema>;

export default function Login() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/auth`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const result = await res.json();

      if (!res.ok) {
        alert(result.message || "Login gagal!");
        setLoading(false);
        return;
      }

      localStorage.setItem("token", result.data.token);
      alert("Login berhasil!");
      navigate("/dashboard");
    } catch (error) {
      alert("Tidak bisa terhubung ke server. Pastikan BE sudah berjalan!");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4">
      <div className="w-full max-w-md bg-white p-6 rounded-xl shadow text-center">
        <h1 className="text-3xl font-bold text-[#7B1D3F] mb-2">
          Selamat Datang
        </h1>
        <p className="text-gray-400 mb-6 text-sm">
          Silahkan login untuk melanjutkan
        </p>

        <form onSubmit={handleSubmit(onSubmit)} className="text-left space-y-4">
          <Input
            label="Username"
            name="username"
            placeholder="Masukkan username"
            register={register}
            error={errors.username?.message}
          />

          <Input
            label="Password"
            name="password"
            type="password"
            placeholder="••••••••"
            register={register}
            error={errors.password?.message}
          />

          <Button
            title={loading ? "Loading..." : "Login"}
            type="submit"
            variant="primary"
            className="w-full py-3 rounded-xl"
          />
        </form>

        <p className="text-gray-500 mt-6 text-sm">
          Belum punya akun?{" "}
          <Link to="/register" className="text-[#7B1D3F] font-semibold">
            Daftar
          </Link>
        </p>
      </div>
    </div>
  );
}