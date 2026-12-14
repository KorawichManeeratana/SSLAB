
"use client";

import { useRef, useState } from "react";

type UploadResult = {
    message: string;
    file_name: string;
    file_size: number;
    mime_type: string;
    storage_key: string;
    driver: string;
};

const MAX_FILE_SIZE = 5 * 1024 * 1024;

export default function TestStoragePage() {
    const inputRef = useRef<HTMLInputElement>(null);

    const [file, setFile] = useState<File | null>(null);
    const [token, setToken] = useState("");

    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState("");

    const [result, setResult] =
        useState<UploadResult | null>(null);

    async function handleUpload() {
        if (!file || uploading) return;

        setError("");
        setResult(null);

        if (!token) {
            setError("กรุณากรอก Test Token");
            return;
        }

        if (file.size > MAX_FILE_SIZE) {
            setError("ไฟล์ต้องมีขนาดไม่เกิน 5 MB");
            return;
        }

        setUploading(true);

        try {
            const formData = new FormData();

            formData.append("file", file);

            const response = await fetch("/api/storage", {
                method: "POST",

                headers: {
                    "x-test-token": token
                },

                body: formData
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.error || "Upload failed"
                );
            }

            setResult(data);
            setFile(null);

            if (inputRef.current) {
                inputRef.current.value = "";
            }

        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : "Something went wrong"
            );

        } finally {
            setUploading(false);
        }
    }

    return (
        <main className="min-h-screen bg-gray-100 p-8">
            <div className="mx-auto max-w-2xl space-y-6">

                <div>
                    <h1 className="text-3xl font-bold text-gray-900">
                        Storage Testing
                    </h1>

                    <p className="mt-2 text-gray-500">
                        SSLAB Development Tools
                    </p>
                </div>

                <section className="space-y-5 rounded-xl
                                    bg-white p-6 shadow-sm">

                    <div>
                        <label className="mb-2 block
                                          font-medium text-gray-700">
                            Test Token
                        </label>

                        <input
                            type="password"
                            value={token}
                            onChange={(event) =>
                                setToken(event.target.value)
                            }
                            disabled={uploading}
                            placeholder="Enter storage test token"
                            className="w-full rounded-lg border
                                       border-gray-300 p-3
                                       text-gray-900"
                        />
                    </div>

                    <div>
                        <label className="mb-2 block
                                          font-medium text-gray-700">
                            Select File
                        </label>

                        <div className="rounded-xl border-2
                                        border-dashed border-gray-300
                                        p-8 text-center">

                            <input
                                ref={inputRef}
                                type="file"
                                accept=".pdf,.png,.jpg,.jpeg,.webp"
                                disabled={uploading}
                                onChange={(event) => {
                                    setFile(
                                        event.target.files?.[0]
                                        ?? null
                                    );

                                    setResult(null);
                                    setError("");
                                }}
                                className="w-full text-gray-700"
                            />

                            <p className="mt-4 text-sm text-gray-500">
                                PDF, PNG, JPG, WebP — Max 5 MB
                            </p>
                        </div>
                    </div>

                    {file && (
                        <div className="rounded-lg
                                        bg-gray-100 p-4">
                            <p className="break-all font-medium
                                          text-gray-900">
                                {file.name}
                            </p>

                            <p className="text-sm text-gray-500">
                                {(file.size / 1024).toFixed(2)} KB
                            </p>
                        </div>
                    )}

                    <button
                        type="button"
                        onClick={handleUpload}
                        disabled={!file || uploading || !token}
                        className="w-full rounded-lg bg-blue-600
                                   px-4 py-3 font-semibold text-white
                                   hover:bg-blue-700
                                   disabled:cursor-not-allowed
                                   disabled:opacity-50"
                    >
                        {uploading
                            ? "Uploading..."
                            : "Upload File"}
                    </button>

                    {error && (
                        <div
                            role="alert"
                            className="rounded-lg bg-red-50
                                       p-4 text-red-700"
                        >
                            {error}
                        </div>
                    )}

                </section>

                {result && (
                    <section className="space-y-4 rounded-xl
                                        bg-white p-6 shadow-sm">

                        <h2 className="text-xl font-semibold
                                       text-green-600">
                            Upload Successful
                        </h2>

                        <div className="space-y-3
                                        text-sm text-gray-700">

                            <p>
                                <strong>File name:</strong>{" "}
                                {result.file_name}
                            </p>

                            <p>
                                <strong>File size:</strong>{" "}
                                {result.file_size} bytes
                            </p>

                            <p>
                                <strong>MIME type:</strong>{" "}
                                {result.mime_type}
                            </p>

                            <p>
                                <strong>Storage driver:</strong>{" "}
                                {result.driver}
                            </p>

                            <p className="break-all">
                                <strong>Storage key:</strong>{" "}
                                {result.storage_key}
                            </p>

                        </div>

                        <pre className="overflow-x-auto
                                        rounded-lg bg-gray-900
                                        p-4 text-sm text-green-400">
                            {JSON.stringify(result, null, 2)}
                        </pre>

                    </section>
                )}

            </div>
        </main>
    );
}
