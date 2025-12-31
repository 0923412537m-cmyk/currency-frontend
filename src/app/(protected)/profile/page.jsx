"use client";
import { useState, useEffect } from "react";
import { getCurrentUser, deleteCurrentUser } from "@/lib/api";

import Image from "next/image";
import toast from "react-hot-toast";
import { MdDeleteOutline } from "react-icons/md";

const profile = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    getCurrentUser()
      .then(setUser)
      .catch(() => setError("فشل تحميل بيانات المستخدم"))
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteCurrentUser();
      toast.success("تم حذف الحساب بنجاح");
      setIsOpen(false);
      router.push("/login");
    } catch (error) {
      toast.error("فشل حذف الحساب");
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-100 dark:bg-gray-900 text-gray-700 dark:text-gray-200">
        <p>تجميل الملف الشخصي...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-100 dark:bg-gray-900 text-red-600">
        <p>{error}</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-100 dark:bg-gray-900 text-gray-700 dark:text-gray-200">
        <p>بيانات المستخدم غير متوفرة.</p>
      </div>
    );
  }

  return (
    <main>
      <div className="container mx-auto p-4 max-w-5xl grid place-items-center">
        <Image
          src="/avatar.png"
          alt="profile picture"
          width={100}
          height={100}
          className="my-8 rounded-full shadow-lg"
        />
        <h1 className="text-4xl md:text-5xl font-bold text-center text-indigo-500">
          الملف الشخصي
        </h1>

        <div className="flex items-center justify-between w-full max-w-md border-b dark:border-gray-600 border-gray-400 pb-4 mb-4">
          <h2 className=" text-xl font-black text-gray-800 dark:text-gray-200">
            الأسم كاملا :{" "}
          </h2>
          <p className="text-lg font-semibold text-gray-700 dark:text-gray-400">
            {user.fullname}
          </p>
        </div>

        <div className="flex items-center justify-between w-full max-w-md border-b dark:border-gray-600 border-gray-400 pb-4 mb-4">
          <h2 className=" text-xl font-black text-gray-800 dark:text-gray-200">
            البريد :{" "}
          </h2>
          <p className="text-lg font-semibold text-gray-700 dark:text-gray-400">
            {user.email}
          </p>
        </div>

        <div className="flex items-center justify-between w-full max-w-md border-b dark:border-gray-600 border-gray-400 pb-4 mb-4">
          <h2 className=" text-xl font-black text-gray-800 dark:text-gray-200">
            تاريخ الإنشاء :{" "}
          </h2>
          <p className="text-lg font-semibold text-gray-700 dark:text-gray-400">
            {new Date(user.created_at).toLocaleString()}
          </p>
        </div>
        <div className="flex items-center justify-start gap-2 w-full max-w-md dark:border-gray-600 border-gray-400 pb-4 mb-4">
          <button
            onClick={() => setIsOpen(true)}
            className="btn btn-danger inline-block"
          >
            حذف حسابي
            <MdDeleteOutline className="inline-block mr-2" size={20} />
          </button>
        </div>
      </div>
      {/* نافذة التأكيد */}
      {isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 p-6 rounded shadow-lg w-80 text-center">
            <h2 className="text-lg text-gray-800 dark:text-gray-200 font-bold mb-4">
              تأكيد حذف الحساب
            </h2>
            <p className="mb-4 text-gray-500 dark:text-gray-300">
              هل أنت متأكد أنك تريد حذف حسابك نهائياً؟
            </p>

            <div className="flex gap-2">
              <button
                onClick={() => setIsOpen(false)}
                disabled={deleting}
                className="btn btn-secondary"
              >
                إلغاء
              </button>
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="btn btn-danger"
              >
                {deleting ? "جاري الحذف..." : "حذف"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};

export default profile;
