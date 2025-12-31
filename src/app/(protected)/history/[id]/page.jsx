"use client";

import { useEffect, useState, useRef } from "react";
import { useParams } from "next/navigation";

import { getSinglePrediction } from "@/lib/api";
import toast from "react-hot-toast";

import Image from "next/image";
import { toPng } from "html-to-image";
import { FaFloppyDisk, FaShareNodes } from "react-icons/fa6";

const SinglePredictionPage = () => {
  const detailsRef = useRef();

  const params = useParams(); // Get the dynamic id from URL

  const { id } = params;
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getSinglePrediction(id)
      .then(setPrediction)
      .catch(() => setError("Failed to load prediction"))
      .finally(() => setLoading(false));
  }, [id]);

  // Share & Save Handlers
  const handleSave = async () => {
    if (!detailsRef.current) return;

    try {
      const dataUrl = await toPng(detailsRef.current, {
        cacheBust: true,
        backgroundColor: "#0f172a", // Tailwind bg-slate-900 (or match your theme)
        pixelRatio: 2, // higher quality
      });

      const link = document.createElement("a");
      link.download = "currency-details.png";
      link.href = dataUrl;
      link.click();
      toast.success("تمت الحفظ بنجاح.");
    } catch (error) {
      console.error("Error saving screenshot:", error);
    }
  };

  const handleShare = async () => {
    if (!detailsRef.current) return;

    try {
      const dataUrl = await toPng(detailsRef.current, {
        cacheBust: true,
        backgroundColor: "#0f172a",
        pixelRatio: 2,
      });

      const blob = await (await fetch(dataUrl)).blob();
      const file = new File([blob], "currency-details.png", {
        type: blob.type,
      });

      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: "تفاصيل التعرف على العملة",
          files: [file],
        });
        toast.success("تمت المشاركة بنجاح.");
      } else {
        toast.error("المشاركة بالصور غير مدعومة في هذا المتصفح.");
      }
    } catch (error) {
      console.error("Error sharing screenshot:", error);
    }
  };

  if (loading)
    return (
      <div className="min-h-screen grid place-items-center">يتم التحميل...</div>
    );

  if (error)
    return (
      <div className="min-h-screen grid place-items-center text-red-500">
        {error}
      </div>
    );

  if (!prediction)
    return (
      <div className="min-h-screen grid place-items-center">غير متوفر!</div>
    );

  return (
    // <main>
    //   <h1 className="text-3xl font-bold text-center mb-6">تفاصيل التنبؤ</h1>
    //   <div className="max-w-xl mx-auto bg-gray-900 rounded-2xl p-6 shadow-lg border border-gray-800">
    //     {prediction.image_path && (
    //     )}
    //     <h2 className="text-xl font-semibold mb-2">{prediction.result_en}</h2>
    //     <p className="text-gray-400 mb-1">{prediction.name_ar}</p>
    //     <p className="text-sm">الرمز: {prediction.currency_code}</p>
    //     <p className="text-sm">القيمة: {prediction.denomination_value}</p>
    //     <p className="text-sm">نسبة التزوير: {prediction.confidence}%</p>
    //     <p className="text-xs text-gray-500 mt-2">
    //       {new Date(prediction.timestamp).toLocaleString()}
    //     </p>
    //   </div>
    // </main>
    <main>
      <div className="container mx-auto p-4 max-w-5xl grid place-items-center">
        <div className=" w-full grid place-items-center p-5" ref={detailsRef}>
          <h1 className="text-4xl md:text-5xl font-bold text-center text-indigo-500">
            تفاصيل التعرف على العملة
          </h1>
          {prediction.image_path && (
            <Image
              width={400}
              height={400}
              src={`http://localhost:8000${prediction.image_path}`}
              alt={prediction.result_en}
              className=" max-w-full object-cover rounded-lg my-8 shadow-lg"
            />
          )}

          <div className="flex items-center justify-between w-full max-w-md border-b dark:border-gray-600 border-gray-400 pb-4 mb-4">
            <h2 className=" text-xl font-black text-gray-800 dark:text-gray-200">
              إسم العملة:{" "}
            </h2>
            <p className="text-lg font-semibold text-gray-700 dark:text-gray-400">
              {prediction.name_ar}
              <span> {prediction.name_en}</span>
            </p>
          </div>

          <div className="flex items-center justify-between w-full max-w-md border-b dark:border-gray-600 border-gray-400 pb-4 mb-4">
            <h2 className=" text-xl font-black text-gray-800 dark:text-gray-200">
              القيمة:{" "}
            </h2>
            <p className="text-lg font-semibold text-gray-700 dark:text-gray-400">
              {prediction.denomination_value}
            </p>
          </div>

          <div className="flex items-center justify-between w-full max-w-md border-b dark:border-gray-600 border-gray-400 pb-4 mb-4">
            <h2 className=" text-xl font-black text-gray-800 dark:text-gray-200">
              التزوير:{" "}
            </h2>
            <p className="text-lg font-semibold text-gray-700 dark:text-gray-400">
              {prediction.is_counterfeit ? "مزوّرة" : "غير مزوّرة"}
            </p>
          </div>

          <div className="flex items-center justify-between w-full max-w-md border-b dark:border-gray-600 border-gray-400 pb-4 mb-4">
            <h2 className=" text-xl font-black text-gray-800 dark:text-gray-200">
              نسبة التزوير:{" "}
            </h2>
            <p className="text-lg font-semibold text-gray-700 dark:text-gray-400">
              {prediction.confidence}%
            </p>
          </div>
          <div className="flex items-center justify-between w-full max-w-md border-b dark:border-gray-600 border-gray-400 pb-4 mb-4">
            <h2 className=" text-xl font-black text-gray-800 dark:text-gray-200">
              التاريخ :{" "}
            </h2>
            <p className="text-lg font-semibold text-gray-700 dark:text-gray-400">
              {new Date(prediction.timestamp).toLocaleString()}
            </p>
          </div>
        </div>
        <div className="flex gap-4 mt-6 items-center" data-ignore={true}>
          <button onClick={handleShare} className="btn btn-primary">
            مشاركة
            <FaShareNodes className=" inline-block mr-2" />
          </button>
          <button onClick={handleSave} className="btn btn-success">
            حفظ الصورة
            <FaFloppyDisk className=" inline-block mr-2" />
          </button>
        </div>
      </div>
    </main>
  );
};

export default SinglePredictionPage;
