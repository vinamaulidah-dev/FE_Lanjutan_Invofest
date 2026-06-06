import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useState, useEffect } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import Input from "../../../component/ui/Input";
import Button from "../../../component/ui/Button";
import { z } from "zod";

const schema = z
  .object({
    username: z.string().min(3, "Username minimal 3 karakter"),
    foto: z.string().refine((v) => v === "" || v.startsWith("http"), {
      message: "URL foto harus diawali http/https",
    }),
    password: z.string().refine((v) => v === "" || v.length >= 6, {
      message: "Password minimal 6 karakter",
    }),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Konfirmasi password tidak cocok",
    path: ["confirmPassword"],
  });

type FormData = z.infer<typeof schema>;

export default function UserEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { username: "", foto: "", password: "", confirmPassword: "" },
  });

  const fotoValue = watch("foto");

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await fetch(`${import.meta.env.VITE_API_URL}/users/${id}`);
        if (!response.ok) throw new Error("Gagal mengambil data");
        const data = await response.json();
        setValue("username", data.username);
        setValue("foto", data.foto ?? "");
      } catch (err) {
        setError("Gagal memuat data user");
        console.error(err);
      } finally {
        setFetching(false);
      }
    };
    fetchUser();
  }, [id, setValue]);

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/users/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: data.username,
          foto: data.foto,
          ...(data.password ? { password: data.password } : {}),
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        setError(result.message || "Gagal mengupdate user");
        return;
      }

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

  if (fetching) {
    return (
      <div className="min-h-screen bg-gray-100 py-10 px-4">
        <div className="max-w-2xl mx-auto">
          <div className="px-4 py-3 rounded-lg border border-yellow-200 bg-yellow-50 text-yellow-700 text-sm font-medium">
            Memuat data user...
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 py-10 px-4">
      <div className="max-w-2xl mx-auto">

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-[#7B1D3F]">Edit User</h1>
          <p className="text-gray-500 mt-2">Perbarui data user yang sudah ada</p>
        </div>

        {success && (
          <div className="mb-4 px-4 py-3 rounded-lg border border-green-200 bg-green-50 text-green-700 text-sm font-medium">
            User berhasil diperbarui!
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
              label="Password Baru"
              name="password"
              type="password"
              placeholder="Kosongkan jika tidak ingin ubah"
              register={register}
              error={errors.password?.message}
            />

            <Input
              label="Konfirmasi Password Baru"
              name="confirmPassword"
              type="password"
              placeholder="Ulangi password baru"
              register={register}
              error={errors.confirmPassword?.message}
            />

            {/* FOTO URL */}
            <div className="flex flex-col gap-2 w-full">
              <label className="text-sm font-medium text-gray-600">
                URL Foto
                <span className="ml-1.5 text-xs font-normal text-gray-400">(kosongkan jika tidak ingin ubah)</span>
              </label>
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-full border-2 border-dashed border-gray-200 flex items-center justify-center overflow-hidden bg-gray-50 flex-shrink-0">
                  {fotoValue ? (
                    <img
                      src={fotoValue}
                      alt="preview foto"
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
                title={loading ? "Menyimpan..." : "Update"}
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