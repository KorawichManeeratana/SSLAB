
import "server-only";

import { z } from "zod";
import { fileTypeFromBuffer } from "file-type";
import { AppError } from "../lib/errors";

export const MAX_FILE_SIZE =
    20 * 1024 * 1024;

export const MAX_REQUEST_SIZE =
    MAX_FILE_SIZE + 1024 * 1024;

const ALLOWED_TYPES = new Map<string, string>([
    ["pdf", "application/pdf"],

    [
        "docx",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    ],

    [
        "pptx",
        "application/vnd.openxmlformats-officedocument.presentationml.presentation"
    ]
]);

export const idSchema = z
    .string()
    .regex(/^[1-9]\d*$/)
    .transform(Number)
    .pipe(
        z.number()
            .int()
            .positive()
            .max(2147483647)
    );

export const uploadFileSchema = z
    .instanceof(File)
    .refine(
        (file) => file.size > 0,
        "File cannot be empty"
    )
    .refine(
        (file) => file.size <= MAX_FILE_SIZE,
        "File must not exceed 20 MB"
    )
    .refine(
        (file) =>
            file.name.length > 0 &&
            file.name.length <= 255 &&
            !/[\\/\u0000-\u001F\u007F]/u.test(
                file.name
            ),
        "Invalid file name"
    );

export async function validateFile(file: File) {
    if (file.size > MAX_FILE_SIZE) {
        throw new AppError(
            "File must not exceed 20 MB",
            413
        );
    }

    const parsed = uploadFileSchema.safeParse(file);

    if (!parsed.success) {
        throw new AppError(
            parsed.error.issues[0].message,
            400
        );
    }

    const extension = file.name
        .split(".")
        .pop()
        ?.toLowerCase();

    if (!extension || !ALLOWED_TYPES.has(extension)) {
        throw new AppError(
            "Unsupported file extension",
            415
        );
    }

    const data = new Uint8Array(
        await file.arrayBuffer()
    );

    const detectedType = await fileTypeFromBuffer(data)
        .catch(() => undefined);

    if (
        !detectedType ||
        detectedType.ext !== extension ||
        detectedType.mime !== ALLOWED_TYPES.get(extension)
    ) {
        throw new AppError(
            "Invalid file content",
            415
        );
    }

    return {
        data,
        extension,
        mimeType: detectedType.mime
    };
}

export function parseId(value: string): number {
    const result = idSchema.safeParse(value);

    if (!result.success) {
        throw new AppError("Invalid ID", 400);
    }

    return result.data;
}
