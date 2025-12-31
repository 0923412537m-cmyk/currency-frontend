"use client";

import { useEffect, useState, useRef } from "react";
import Image from "next/image";
import toast from "react-hot-toast";
import { toPng } from "html-to-image";

import axios from "@/lib/axios";
import CameraCapture from "@/components/CameraCapture";

import { useRouter } from "next/navigation";

export default function PredictPage() {
  const router = useRouter();
  const detailsRef = useRef();

  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  // const [result, setResult] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  // Save & share prediction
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
      setError("حدث خطأ أثناء الحفظ.");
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
      setError("حدث خطأ أثناء المشاركة.");
    }
  };

  /* ───────── Image preview ───────── */
  useEffect(() => {
    if (!file) {
      setPreview(null);
      return;
    }

    const url = URL.createObjectURL(file);
    setPreview(url);

    return () => URL.revokeObjectURL(url);
  }, [file]);

  /* ───────── Submit ───────── */
  const handlePredict = async (e) => {
    e.preventDefault();
    if (!file) return;

    setSubmitting(true);
    setError("");

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await axios.post("/predict/", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      const predictionId = res.data.id;
      toast.success("تم التحقق بنجاح!");
      router.push(`/history/${predictionId}`);
    } catch (err) {
      setError(err.response?.data?.detail || "فشل التحقق");
    } finally {
      setSubmitting(false);
    }
  };

  /* ───────── Reset ───────── */
  const resetAll = () => {
    setFile(null);
    setPreview(null);
    setError("");
  };
  return (
    <main>
      <div className=" container mx-auto w-full max-w-md bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-xl space-y-5">
        <h1 className="text-4xl md:text-5xl font-bold text-center text-indigo-500">
          ابدأ التحقق
        </h1>

        {/* ───────── Upload input ───────── */}
        <input
          type="file"
          accept="image/*"
          className="hidden"
          id="fileUpload"
          onChange={(e) => setFile(e.target.files[0])}
        />

        <label
          htmlFor="fileUpload"
          className="block cursor-pointer rounded-lg border border-dashed border-gray-600 p-4 text-center hover:border-indigo-500"
        >
          أرفع صورة العملة للتحقق
        </label>

        {/* ───────── Camera component ───────── */}
        <CameraCapture
          onCapture={(blob) => {
            const capturedFile = new File([blob], "camera.jpg", {
              type: "image/jpeg",
            });
            setFile(capturedFile);
          }}
        />

        {/* ───────── Preview ───────── */}
        {preview && (
          <div className="rounded-xl overflow-hidden border border-gray-700">
            <Image
              src={preview}
              alt="Currency preview"
              width={400}
              height={300}
              className="w-full object-cover"
            />
          </div>
        )}

        {/* ───────── Actions ───────── */}
        <div className="flex gap-2">
          <button
            onClick={handlePredict}
            disabled={!file || submitting}
            className="btn btn-primary w-1/2 disabled:opacity-50"
          >
            {submitting ? "يتم التحقق..." : "التحقق"}
          </button>

          <button
            onClick={resetAll}
            disabled={!file}
            className="btn btn-secondary w-1/2 disabled:opacity-50"
          >
            إعادة تعيين
          </button>
        </div>

        {/* ───────── Errors ───────── */}
        {error && <p className="text-center text-red-400">{error}</p>}
      </div>
    </main>
  );
}
