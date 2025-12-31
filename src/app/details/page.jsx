"use client";
import Image from "next/image";
import React, { useRef } from "react";
import { toPng } from "html-to-image";
import { FaFloppyDisk, FaShareNodes } from "react-icons/fa6";

import toast from "react-hot-toast";

const page = () => {
  const detailsRef = useRef();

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

  return (
    <main>
      <div className="container mx-auto p-4 max-w-5xl grid place-items-center">
        <div className=" w-full grid place-items-center p-5" ref={detailsRef}>
          <h1 className="text-4xl md:text-5xl font-bold text-center text-indigo-500">
            تفاصيل التعرف على العملة
          </h1>
          <Image
            src="/dollar.jpeg"
            alt="dollar"
            width={400}
            height={400}
            className="my-8 rounded-lg shadow-lg"
          />

          <div className="flex items-center justify-between w-full max-w-md border-b dark:border-gray-600 border-gray-400 pb-4 mb-4">
            <h2 className=" text-xl font-black text-gray-800 dark:text-gray-200">
              إسم العملة:{" "}
            </h2>
            <p className="text-lg font-semibold text-gray-700 dark:text-gray-400">
              دولار أمريكي
            </p>
          </div>

          <div className="flex items-center justify-between w-full max-w-md border-b dark:border-gray-600 border-gray-400 pb-4 mb-4">
            <h2 className=" text-xl font-black text-gray-800 dark:text-gray-200">
              القيمة:{" "}
            </h2>
            <p className="text-lg font-semibold text-gray-700 dark:text-gray-400">
              100
            </p>
          </div>

          <div className="flex items-center justify-between w-full max-w-md border-b dark:border-gray-600 border-gray-400 pb-4 mb-4">
            <h2 className=" text-xl font-black text-gray-800 dark:text-gray-200">
              الدولة:{" "}
            </h2>
            <p className="text-lg font-semibold text-gray-700 dark:text-gray-400">
              الولايات المتحدة الأمريكية
            </p>
          </div>
          <div className="flex items-center justify-between w-full max-w-md border-b dark:border-gray-600 border-gray-400 pb-4 mb-4">
            <h2 className=" text-xl font-black text-gray-800 dark:text-gray-200">
              التزوير:{" "}
            </h2>
            <p className="text-lg font-semibold text-gray-700 dark:text-gray-400">
              لا يوجد
            </p>
          </div>

          <div className="flex items-center justify-between w-full max-w-md border-b dark:border-gray-600 border-gray-400 pb-4 mb-4">
            <h2 className=" text-xl font-black text-gray-800 dark:text-gray-200">
              نسبة التزوير:{" "}
            </h2>
            <p className="text-lg font-semibold text-gray-700 dark:text-gray-400">
              0%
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

export default page;
