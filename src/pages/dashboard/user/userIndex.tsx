import { Link } from "react-router-dom";
import { useEffect, useState } from "react";

type User = {
  id: number;
  username: string;
  foto: string;
  createdAt: string;
};

const TABLE_HEADERS = ["No", "Username", "Foto", "Dibuat", "Aksi"];

export default function UserIndex() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/users`);
      if (!response.ok) throw new Error("Gagal mengambil data");
      const data = await response.json();
      setUsers(data);
    } catch (err) {
      setError("Gagal memuat data user");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    const konfirmasi = confirm("Yakin ingin menghapus user ini?");
    if (!konfirmasi) return;

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/users/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const result = await response.json();
        setError(result.message || "Gagal menghapus user");
        setTimeout(() => setError(null), 3000);
        return;
      }

      setSuccess("User berhasil dihapus!");
      setTimeout(() => setSuccess(null), 3000);
      fetchUsers();
    } catch (err) {
      console.error(err);
      setError("Terjadi kesalahan saat menghapus");
      setTimeout(() => setError(null), 3000);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 py-10 px-4">
      <div className="max-w-5xl mx-auto">

        {/* HEADER */}
        <div className="flex justify-between items-start mb-8">
          <div>
            <h1 className="text-3xl font-bold text-[#7B1D3F]">User</h1>
            <p className="text-gray-500 mt-2">Kelola semua data user</p>
          </div>
          <Link
            to="/dashboard/user/create"
            className="flex items-center gap-1.5 bg-[#7B1D3F] hover:bg-[#9e2550] text-white text-sm font-semibold px-4 py-2.5 rounded-full transition-colors"
          >
            <span className="text-lg leading-none">+</span>
            Tambah User
          </Link>
        </div>

        {/* ALERTS */}
        {success && (
          <div className="mb-4 px-4 py-3 rounded-lg border border-green-200 bg-green-50 text-green-700 text-sm font-medium">
            {success}
          </div>
        )}
        {error && (
          <div className="mb-4 px-4 py-3 rounded-lg border border-red-200 bg-red-50 text-red-700 text-sm font-medium">
            {error}
          </div>
        )}
        {loading && (
          <div className="mb-4 px-4 py-3 rounded-lg border border-yellow-200 bg-yellow-50 text-yellow-700 text-sm font-medium">
            Memuat data...
          </div>
        )}

        {/* TABLE */}
        {!loading && (
          <div className="bg-white rounded-2xl shadow-md border border-gray-100 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100">
                    {TABLE_HEADERS.map((h) => (
                      <th
                        key={h}
                        className="text-[10px] font-semibold uppercase tracking-wider text-gray-400 px-4 py-3 text-left whitespace-nowrap"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {users.map((user, index) => (
                    <tr
                      key={user.id}
                      className="border-b border-gray-50 hover:bg-rose-50/40 transition-colors"
                    >
                      <td className="px-4 py-3.5 text-sm text-gray-400 w-10">{index + 1}</td>
                      <td className="px-4 py-3.5 text-sm font-semibold text-[#1a0a10]">{user.username}</td>
                      <td className="px-4 py-3.5">
                        {user.foto ? (
                          <img
                            src={`${import.meta.env.VITE_API_URL}/uploads/${user.foto}`}
                            alt={user.username}
                            className="w-9 h-9 rounded-full object-cover border border-gray-200"
                          />
                        ) : (
                          <div className="w-9 h-9 rounded-full bg-rose-100 flex items-center justify-center text-[#7B1D3F] text-xs font-bold">
                            {user.username.substring(0, 2).toUpperCase()}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-sm text-gray-500">
                        {new Date(user.createdAt).toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                        })}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex gap-2">
                          <Link
                            to={`/dashboard/user/edit/${user.id}`}
                            className="text-xs font-semibold px-3 py-1.5 rounded-full border border-yellow-300 bg-yellow-50 text-yellow-700 hover:bg-yellow-100 transition-colors"
                          >
                            Edit
                          </Link>
                          <button
                            onClick={() => handleDelete(user.id)}
                            className="text-xs font-semibold px-3 py-1.5 rounded-full border border-red-200 bg-red-50 text-red-700 hover:bg-red-100 transition-colors cursor-pointer"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {users.length === 0 && (
              <div className="flex flex-col items-center justify-center py-14 gap-2">
                <span className="text-3xl">👤</span>
                <p className="text-sm text-gray-400 font-medium">Belum ada user</p>
                <p className="text-xs text-gray-300">Tambah user pertama kamu</p>
              </div>
            )}

            <div className="px-4 py-3 border-t border-gray-50 bg-gray-50/30">
              <span className="text-xs text-gray-400">
                Menampilkan <b>{users.length}</b> user terdaftar
              </span>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}