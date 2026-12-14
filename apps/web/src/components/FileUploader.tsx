
"use client";

import { useRef, useState } from "react";

type Props = {
    lectureId: number;
    onUploaded?: () => void;
};

const MAX_FILE_SIZE = 20 * 1024 * 1024;

export default function FileUploader({
    lectureId,
    onUploaded
}: Props) {
    const inputRef = useRef<HTMLInputElement>(null);

    const [file, setFile] = useState<File | null>(
        null
    );

    const [uploading, setUploading] = useState(false);

    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    async function handleUpload() {
        if (!file || uploading) {
            return;
        }

        setError("");
        setMessage("");

        if (file.size > MAX_FILE_SIZE) {
            setError("ไฟล์ต้องมีขนาดไม่เกิน 20 MB");
            return;
        }

        setUploading(true);

        try {
            const formData = new FormData();

            formData.append("file", file);

            const response = await fetch(
                `/api/lectures/${lectureId}/files`,
                {
                    method: "POST",
                    body: formData
                }
            );

            if (!response.ok) {
                const data = await response.json()
                    .catch(() => null);

                throw new Error(
                    data?.error ?? "Upload failed"
                );
            }

            setFile(null);

            if (inputRef.current) {
                inputRef.current.value = "";
            }

            setMessage("อัปโหลดเอกสารสำเร็จ");

            onUploaded?.();

        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : "เกิดข้อผิดพลาด"
            );
        } finally {
            setUploading(false);
        }
    }

    return (
        <div className="space-y-4 rounded-xl border p-5">
            <h2 className="text-lg font-semibold">
                อัปโหลดเอกสารการสอน
            </h2>

            <input
                ref={inputRef}
                type="file"
                accept=".pdf,.docx,.pptx"
                disabled={uploading}
                onChange={(event) => {
                    setFile(
                        event.target.files?.[0] ?? null
                    );

                    setError("");
                    setMessage("");
                }}
                className="w-full rounded-lg border p-3"
            />

            <p className="text-sm text-gray-500">
                รองรับ PDF, DOCX และ PPTX
                ขนาดไม่เกิน 20 MB
            </p>

            {file && (
                <p className="text-sm">
                    ไฟล์ที่เลือก: {file.name}
                </p>
            )}

            {error && (
                <p role="alert" className="text-red-500">
                    {error}
                </p>
            )}

            {message && (
                <p role="status" className="text-green-600">
                    {message}
                </p>
            )}

            <button
                type="button"
                onClick={handleUpload}
                disabled={!file || uploading}
                className="rounded-lg bg-blue-600 px-5 py-2
                           text-white hover:bg-blue-700
                           disabled:opacity-50"
            >
                {uploading
                    ? "กำลังอัปโหลด..."
                    : "อัปโหลดเอกสาร"}
            </button>
        </div>
    );
}
