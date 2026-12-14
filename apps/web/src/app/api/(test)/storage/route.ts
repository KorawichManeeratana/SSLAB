
import { randomUUID } from "node:crypto";
import { fileTypeFromBuffer } from "file-type";

import { getStorage } from "@/lib/storage/storage.factory";

export const runtime = "nodejs";

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const MAX_REQUEST_SIZE = MAX_FILE_SIZE + 64 * 1024;

const ALLOWED_TYPES = new Set([
    "application/pdf",
    "image/png",
    "image/jpeg",
    "image/webp"
]);

export async function POST(request: Request) {
    // อนุญาตเฉพาะการทดสอบ Local Storage
    if (
        process.env.NODE_ENV !== "development" ||
        process.env.STORAGE_DRIVER !== "local" ||
        process.env.ENABLE_STORAGE_TEST !== "true"
    ) {
        return new Response(null, { status: 404 });
    }

    const testToken = process.env.STORAGE_TEST_TOKEN;

    if (
        !testToken ||
        request.headers.get("x-test-token") !== testToken
    ) {
        return Response.json(
            { error: "Invalid test token" },
            { status: 401 }
        );
    }

    if (
        request.headers.get("origin") !==
        process.env.APP_ORIGIN
    ) {
        return Response.json(
            { error: "Invalid origin" },
            { status: 403 }
        );
    }

    try {
        const contentType =
            request.headers.get("content-type");

        if (
            !contentType?.toLowerCase()
                .startsWith("multipart/form-data;")
        ) {
            return Response.json(
                { error: "Invalid content type" },
                { status: 415 }
            );
        }

        if (!request.body) {
            return Response.json(
                { error: "Request body is required" },
                { status: 400 }
            );
        }

        // จำกัดขนาด Request ก่อน Parse FormData
        const reader = request.body.getReader();
        const chunks: Uint8Array[] = [];

        let totalSize = 0;

        try {
            while (true) {
                const { done, value } =
                    await reader.read();

                if (done) break;

                totalSize += value.byteLength;

                if (totalSize > MAX_REQUEST_SIZE) {
                    await reader.cancel().catch(() => {});

                    return Response.json(
                        { error: "Request too large" },
                        { status: 413 }
                    );
                }

                chunks.push(value);
            }
        } finally {
            reader.releaseLock();
        }

        const body = new Uint8Array(
            Buffer.concat(chunks)
        );

        let formData: FormData;

        try {
            formData = await new Response(body, {
                headers: {
                    "Content-Type": contentType
                }
            }).formData();
        } catch {
            return Response.json(
                { error: "Invalid form data" },
                { status: 400 }
            );
        }

        const files = formData.getAll("file");
        const file = files[0];

        if (
            files.length !== 1 ||
            !(file instanceof File)
        ) {
            return Response.json(
                { error: "Exactly one file is required" },
                { status: 400 }
            );
        }

        if (file.size === 0) {
            return Response.json(
                { error: "File is empty" },
                { status: 400 }
            );
        }

        if (file.size > MAX_FILE_SIZE) {
            return Response.json(
                { error: "File must not exceed 5 MB" },
                { status: 413 }
            );
        }

        const data = new Uint8Array(
            await file.arrayBuffer()
        );

        // ตรวจสอบประเภทไฟล์จาก Binary จริง
        const detectedType = await fileTypeFromBuffer(data)
            .catch(() => undefined);

        if (
            !detectedType ||
            !ALLOWED_TYPES.has(detectedType.mime)
        ) {
            return Response.json(
                { error: "Unsupported file type" },
                { status: 415 }
            );
        }

        // ไม่ใช้ชื่อไฟล์จากผู้ใช้เป็นชื่อจัดเก็บ
        const storageKey =
            `${randomUUID()}.${detectedType.ext}`;

        const storage = getStorage();

        await storage.upload(
            storageKey,
            data,
            {
                fileName: file.name,
                mimeType: detectedType.mime
            }
        );

        return Response.json(
            {
                message: "Upload successful",
                file_name: file.name,
                file_size: file.size,
                mime_type: detectedType.mime,
                storage_key: storageKey,
                driver: process.env.STORAGE_DRIVER
            },
            { status: 201 }
        );

    } catch (error) {
        console.error("Storage test failed:", error);

        return Response.json(
            { error: "Upload failed" },
            { status: 500 }
        );
    }
}
