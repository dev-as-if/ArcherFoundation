import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import MainLayout from "../layouts/MainLayout";
import api from "../services/api";
import StudentForm from "../components/StudentForm";
import { useDebouncedValue } from "../hooks/useDebouncedValue";

export default function AdminStudentsPage() {
  const [students, setStudents] = useState([]);
  const [searchInput, setSearchInput] = useState("");
  const debouncedQ = useDebouncedValue(searchInput, 380);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [editingStudent, setEditingStudent] = useState(null);
  const limit = 10;

  const loadStudents = useCallback(async () => {
    try {
      const { data } = await api.get("/students", {
        params: { q: debouncedQ, page, limit, sortBy: "admissionDate", order: "desc" }
      });
      setStudents(data.data.items);
      setTotal(data.data.total);
    } catch (error) {
      toast.error(String(error));
    }
  }, [debouncedQ, page]);

  useEffect(() => {
    setPage(1);
  }, [debouncedQ]);

  useEffect(() => {
    loadStudents();
  }, [loadStudents]);

  const generateCertificate = async (id) => {
    try {
      const response = await api.get(`/certificates/generate/${id}`, { responseType: "blob" });
      const blobUrl = window.URL.createObjectURL(new Blob([response.data], { type: "application/pdf" }));
      window.open(blobUrl, "_blank");
    } catch (error) {
      toast.error(String(error));
    }
  };

  const handleDelete = async (student) => {
    const ok = window.confirm(`Delete student ${student.fullName} (${student.registrationNumber})? This cannot be undone.`);
    if (!ok) return;
    try {
      await api.delete(`/students/${student._id}`);
      toast.success("Student deleted");
      if (editingStudent?._id === student._id) setEditingStudent(null);
      await loadStudents();
    } catch (error) {
      toast.error(String(error));
    }
  };

  const totalPages = Math.max(1, Math.ceil(total / limit));

  return (
    <MainLayout>
      <div className="max-w-6xl mx-auto p-6 space-y-6">
        <StudentForm
          editingStudent={editingStudent}
          onCancelEdit={() => setEditingStudent(null)}
          onSaved={loadStudents}
        />

        <div className="glass p-6 rounded-xl">
          <div className="mb-4">
            <label htmlFor="student-search" className="sr-only">
              Search students
            </label>
            <input
              id="student-search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search by name or registration number…"
              className="w-full bg-slate-900 border border-white/10 p-3 rounded-lg text-white placeholder:text-slate-500"
            />
            <p className="text-xs text-slate-400 mt-1">Results update shortly after you stop typing.</p>
          </div>

          <div className="space-y-2">
            {students.length === 0 ? (
              <p className="text-slate-400 text-center py-8">No students match your search.</p>
            ) : (
              students.map((s) => (
                <div
                  key={s._id}
                  className="bg-white/5 p-4 rounded-lg flex flex-wrap gap-3 justify-between items-center border border-white/5"
                >
                  <div>
                    <p className="font-semibold text-white">{s.fullName}</p>
                    <p className="text-sm text-slate-300">
                      {s.registrationNumber} | {s.courseName}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingStudent(s)}
                      className="bg-white/15 hover:bg-white/25 px-3 py-1.5 rounded-lg text-sm"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(s)}
                      className="bg-red-600/85 hover:bg-red-600 px-3 py-1.5 rounded-lg text-sm"
                    >
                      Delete
                    </button>
                    <button
                      type="button"
                      onClick={() => generateCertificate(s._id)}
                      className="bg-emerald-600 hover:bg-emerald-500 px-3 py-1.5 rounded-lg text-sm"
                    >
                      Certificate
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="mt-4 flex justify-between items-center text-sm">
            <span className="text-slate-400">
              Page {page} of {totalPages} ({total} total)
            </span>
            <div className="flex gap-3">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="px-4 py-1.5 rounded-lg bg-white/10 disabled:opacity-40"
              >
                Prev
              </button>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="px-4 py-1.5 rounded-lg bg-white/10 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
