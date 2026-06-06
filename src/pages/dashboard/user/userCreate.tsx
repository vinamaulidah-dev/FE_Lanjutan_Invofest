import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import Input from "../../../component/ui/Input";
import Button from "../../../component/ui/Button";
import { z } from "zod";

const schema = z
  .object({
    username: z.string().min(3, "Username minimal 3 karakter"),
    foto: z.string().refine((v) => v === "" || v.startsWith("http"), {
      message: "URL foto harus diawali http/https",
    }),
    password: z.string().min(6, "Password minimal 6 karakter"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Konfirmasi password tidak cocok",
    path: ["confirmPassword"],
  });

type FormData = z.infer<typeof schema>;

export default function UserCreate() {
  const navigate = useNavigate();
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { username: "", foto: "", password: "", confirmPassword: "" },
  });

  const fotoValue = watch("foto");

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/users`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: data.username,
          password: data.password,
          foto: data.foto,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        setError(result.message || "Gagal menambahkan user");
        return;
      }

      reset();
      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        navigate("/dashboard/user");
      }, 1500);
    } catch (err) {
      console.error(err);
      setError("Terjadi kesalahan, coba lagi");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 py-10 px-4">
      <div className="max-w-2xl mx-auto">

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-[#7B1D3F]">Tambah User</h1>
          <p className="text-gray-500 mt-2">Isi data user baru</p>
        </div>

        {success && (
          <div className="mb-4 px-4 py-3 rounded-lg border border-green-200 bg-green-50 text-green-700 text-sm font-medium">
            User berhasil ditambahkan!
          </div>
        )}
        {error && (
          <div className="mb-4 px-4 py-3 rounded-lg border border-red-200 bg-red-50 text-red-700 text-sm font-medium">
            {error}
          </div>
        )}

        <div className="bg-white rounded-2xl shadow-md p-8 border border-gray-100">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">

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
              placeholder="Masukkan password"
              register={register}
              error={errors.password?.message}
            />

            <Input
              label="Konfirmasi Password"
              name="confirmPassword"
              type="password"
              placeholder="Ulangi password"
              register={register}
              error={errors.confirmPassword?.message}
            />

            {/* FOTO URL */}
            <div className="flex flex-col gap-2 w-full">
              <label className="text-sm font-medium text-gray-600">
                URL Foto
                <span className="ml-1.5 text-xs font-normal text-gray-400">(opsional)</span>
              </label>
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-full border-2 border-dashed border-gray-200 flex items-center justify-center overflow-hidden bg-gray-50 shrink-0">
                  {fotoValue ? (
                    <img
                      src={fotoValue}
                      alt="preview"
                      className="w-full h-full object-cover"
                      onError={(e) => (e.currentTarget.style.display = "none")}
                    />
                  ) : (
                    <span className="text-xl text-gray-300">👤</span>
                  )}
                </div>
                <div className="flex-1">
                  <Input
                    label=""
                    name="foto"
                    placeholder="https://example.com/foto.jpg"
                    register={register}
                    error={errors.foto?.message}
                  />
                </div>
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <Button
                title={loading ? "Menyimpan..." : "Simpan"}
                type="submit"
                variant="primary"
              />
              <Link to="/dashboard/user">
                <Button title="Batal" variant="outline" type="button" />
              </Link>
            </div>

          </form>
        </div>

      </div>
    </div>
  );
}