
"use client";

import {
    useEffect,
    useState
} from "react";

import FileUploader from "./FileUploader";

type LectureFile = {
    id: number;
    file_name: string;
    file_size: number;
    mime_type: string;
    lecture_id: number;
    created_at: string;
};

type Props = {
    lectureId: number;
    canManage?: boolean;
};

export default function LectureFileList({
    lectureId,
    canManage = false
}: Props) {
    const [files, setFiles] = useState<LectureFile[]>([]);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");

    const [revision, setRevision] = useState(0);

    const [deletingId, setDeletingId] =
        useState<number | null>(null);

    useEffect(() => {
        const controller = new AbortController();

        async function fetchFiles() {
            setLoading(true);
            setError("");
            setFiles([]);

            try {
                const response = await fetch(
                    `/api/lectures/${lectureId}/files`,
                    {
                        cache: "no-store",
                        signal: controller.signal
                    }
                );

                if (!response.ok) {
                    throw new Error(
                        "ไม่สามารถโหลดเอกสารได้"
                    );
                }

                const data: LectureFile[] =
                    await response.json();

                if (!controller.signal.aborted) {
                    setFiles(data);
                }

            } catch (error) {
                if (!controller.signal.aborted) {
                    setError(
                        error instanceof Error
                            ? error.message
                            : "เกิดข้อผิดพลาด"
                    );
                }

            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        }

        void fetchFiles();

        return () => controller.abort();

    }, [lectureId, revision]);

    async function deleteFile(fileId: number) {
        if (deletingId !== null) {
            return;
        }

        if (!window.confirm(
            "ต้องการลบเอกสารนี้ใช่หรือไม่?"
        )) {
            return;
        }

        setDeletingId(fileId);
        setError("");

        try {
            const response = await fetch(
                `/api/files/${fileId}`,
                {
                    method: "DELETE"
                }
            );

            if (!response.ok) {
                throw new Error(
                    "ไม่สามารถลบเอกสารได้"
                );
            }

        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : "เกิดข้อผิดพลาด"
            );

        } finally {
            setDeletingId(null);
            setRevision((previous) => previous + 1);
        }
    }

    function formatFileSize(bytes: number) {
        if (bytes < 1024) {
            return `${bytes} B`;
        }

        if (bytes < 1024 * 1024) {
            return `${(bytes / 1024).toFixed(1)} KB`;
        }

        return `${(
            bytes / (1024 * 1024)
        ).toFixed(2)} MB`;
    }

    return (
        <section className="space-y-5">
            {canManage && (
                <FileUploader
                    lectureId={lectureId}
                    onUploaded={() =>
                        setRevision(
                            (previous) => previous + 1
                        )
                    }
                />
            )}

            <h2 className="text-xl font-semibold">
                เอกสารการสอน
            </h2>

            {error && (
                <p role="alert" className="text-red-500">
                    {error}
                </p>
            )}

            {loading ? (
                <p>กำลังโหลดเอกสาร...</p>
            ) : files.length === 0 ? (
                <p className="text-gray-500">
                    ยังไม่มีเอกสารการสอน
                </p>
            ) : (
                <div className="space-y-3">
                    {files.map((file) => (
                        <div
                            key={file.id}
                            className="flex items-center
                                       justify-between gap-4
                                       rounded-lg border p-4"
                        >
                            <div className="min-w-0">
                                <p className="break-all font-medium">
                                    {file.file_name}
                                </p>

                                <p className="text-sm text-gray-500">
                                    {formatFileSize(file.file_size)}
                                </p>
                            </div>

                            <div className="flex gap-3">
                                <a
                                    href={`/api/files/${file.id}`}
                                    className="text-blue-600
                                               hover:underline"
                                >
                                    ดาวน์โหลด
                                </a>

                                {canManage && (
                                    <button
                                        type="button"
                                        disabled={
                                            deletingId !== null
                                        }
                                        onClick={() =>
                                            deleteFile(file.id)
                                        }
                                        className="text-red-500
                                                   hover:underline
                                                   disabled:opacity-50"
                                    >
                                        {deletingId === file.id
                                            ? "กำลังลบ..."
                                            : "ลบ"}
                                    </button>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </section>
    );
}
