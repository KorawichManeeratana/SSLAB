
import { getFileService } from
    "@/app/lib/file-service";

import { handleApiError } from
    "@/app/lib/errors";

import {
    requireUser,
    requireSameOrigin
} from "@/app/lib/auth";

import { parseId } from
    "@/app/schemas/file.schema";

import { contentDisposition } from
    "@/app/lib/storage/storage";

export const runtime = "nodejs";

type Context = {
    params: Promise<{
        fileId: string;
    }>;
};

export async function GET(
    request: Request,
    { params }: Context
) {
    try {
        const user = await requireUser(request);

        const { fileId } = await params;

        const id = parseId(fileId);

        const result =
            await getFileService().downloadFile(
                id,
                user
            );

        if (result.type === "redirect") {
            return new Response(null, {
                status: 307,
                headers: {
                    Location: result.url,

                    "Cache-Control":
                        "private, no-store",

                    "Referrer-Policy":
                        "no-referrer"
                }
            });
        }

        return new Response(result.stream, {
            status: 200,
            headers: {
                "Content-Type":
                    result.mimeType,

                "Content-Length":
                    String(result.fileSize),

                "Content-Disposition":
                    contentDisposition(
                        result.fileName
                    ),

                "Cache-Control":
                    "private, no-store",

                "X-Content-Type-Options":
                    "nosniff"
            }
        });

    } catch (error) {
        return handleApiError(error);
    }
}

export async function DELETE(
    request: Request,
    { params }: Context
) {
    try {
        requireSameOrigin(request);

        const user = await requireUser(request);

        const { fileId } = await params;

        const id = parseId(fileId);

        await getFileService().deleteFile(
            id,
            user
        );

        return new Response(null, {
            status: 204,
            headers: {
                "Cache-Control": "no-store"
            }
        });

    } catch (error) {
        return handleApiError(error);
    }
}
