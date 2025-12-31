"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getPredictions, clearPredictions } from "@/lib/api";
import { MdDeleteOutline } from "react-icons/md";

const page = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [clearing, setClearing] = useState(false);
  const router = useRouter();

  useEffect(() => {
    getPredictions()
      .then(setHistory)
      .catch(() => setError("فشل في تحميل السجل!"))
      .finally(() => setLoading(false));
  }, []);

  // ✅ ASYNC clear with confirm popup
  const handleClearHistory = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to clear all predictions?"
    );

    if (!confirmed) return;

    setClearing(true);
    try {
      await clearPredictions();
      setHistory([]); // instantly update UI
    } catch (err) {
      setError("فشل في حذف السجل!");
    } finally {
      setClearing(false);
    }
  };

  if (loading)
    return (
      <div className="min-h-screen grid place-items-center">تحميل السجل...</div>
    );
  if (error)
    return (
      <div className="min-h-screen grid place-items-center text-red-500">
        {error}
      </div>
    );

  return (
    <main>
      <div className="overflow-x-auto max-w-full m-2 p-4">
        <h1 className="text-3xl font-bold text-center mb-6">السجل</h1>
        {history.length > 0 && (
          <button
            disabled={clearing}
            onClick={handleClearHistory}
            className=" btn btn-danger mb-6"
          >
            {clearing ? (
              "يتم الحذف..."
            ) : (
              <>
                حذف السجل
                <MdDeleteOutline className=" inline-block mr-2" size={20} />
              </>
            )}
          </button>
        )}
        <div className="overflow-x-auto rounded border border-gray-500 shadow-sm dark:border-gray-600">
          <table className=" overflow-x-auto min-w-full divide-y divide-gray-500 dark:divide-gray-700">
            <thead className="ltr:text-left rtl:text-right">
              <tr className="*:font-medium *:text-gray-900 dark:*:text-white">
                <th className="px-3 py-2 whitespace-nowrap">التاريخ</th>
                <th className="px-3 py-2 whitespace-nowrap">أسم العملة</th>
                <th className="px-3 py-2 whitespace-nowrap">الرمز</th>
                <th className="px-3 py-2 whitespace-nowrap">القيمة</th>
                <th className="px-3 py-2 whitespace-nowrap">نسبة التزوير</th>
                {/* <th className="px-3 py-2 whitespace-nowrap">القيمة</th> */}
                <th className="px-3 py-2 whitespace-nowrap">التفاصيل</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-500 dark:divide-gray-700">
              {history.length === 0 ? (
                <tr className="*:text-gray-900 *:first:font-medium dark:*:text-white">
                  <td className="px-3 py-2 whitespace-nowrap" rowSpan={5}>
                    لايوجد عناصر لعرضها!
                  </td>
                </tr>
              ) : (
                history.map((item) => (
                  <tr
                    key={item.id}
                    className="*:text-gray-900 *:first:font-medium dark:*:text-white hover:opacity-75"
                  >
                    <td className="px-3 py-2 whitespace-nowrap">
                      {new Date(item.timestamp).toLocaleString()}
                    </td>
                    <td className="px-3 py-2 whitespace-nowrap">
                      {item.name_ar}
                    </td>
                    <td className="px-3 py-2 whitespace-nowrap">
                      {item.currency_code}
                    </td>
                    <td className="px-3 py-2 whitespace-nowrap">
                      {item.denomination_value}
                    </td>
                    <td className="px-3 py-2 whitespace-nowrap">
                      {item.confidence}%
                    </td>
                    <td className="px-3 py-2 whitespace-nowrap">
                      <button
                        onClick={() => router.push(`/history/${item.id}`)}
                        className="btn btn-primary inline-block"
                        href="#"
                      >
                        عرض
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
};

export default page;
