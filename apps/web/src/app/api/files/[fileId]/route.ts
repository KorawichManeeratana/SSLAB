
import { getFileService } from "@/lib/file-service";

import { handleApiError } from "@/lib/error";

import {
    requireUser,
    requireSameOrigin
} from "@/lib/auth";

import { parseId } from "@/app/schemas/file.schema";

export const runtime = "nodejs";

type Context = {
    params: Promise<{
        fileId: string;
    }>;
};

function encodeFileName(name: string): string {
    return encodeURIComponent(name)
        .replace(
            /['()*]/g,
            (char) =>
                "%" +
                char.charCodeAt(0)
                    .toString(16)
                    .toUpperCase()
        );
}

export async function GET(
    request: Request,
    { params }: Context
) {
    try {
        const user = await requireUser(request);

        const { fileId } = await params;

        const id = parseId(fileId);

        const file =
            await getFileService().downloadFile(
                id,
                user
            );

        if (file.type === "redirect") return new Response(null, {
            status: 307, headers: { Location: file.url, "Cache-Control": "private, no-store" }
        });
        const encodedName =
            encodeFileName(file.fileName);

        return new Response(file.stream, {
            status: 200,
            headers: {
                "Content-Type": file.mimeType,

                "Content-Length":
                    String(file.fileSize),

                "Content-Disposition":
                    `attachment; filename="download"; filename*=UTF-8''${encodedName}`,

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
