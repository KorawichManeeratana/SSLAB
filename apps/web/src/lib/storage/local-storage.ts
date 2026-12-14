
import "server-only";

import path from "node:path";
import { mkdir, open, unlink } from "node:fs/promises";
import { Readable } from "node:stream";

import type {
    Storage,
    StorageMetadata
} from "./storage";

export class LocalStorage implements Storage {
    private readonly uploadDirectory: string;

    constructor(uploadDirectory: string) {
        if (!path.isAbsolute(uploadDirectory)) {
            throw new Error(
                "Upload directory must be an absolute path"
            );
        }

        this.uploadDirectory = path.resolve(
            uploadDirectory
        );
    }

    private getFilePath(key: string): string {
        const validKey =
            /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(pdf|docx|pptx|png|jpg|jpeg|webp|mp4)$/i;

        if (!validKey.test(key)) {
            throw new Error("Invalid storage key");
        }

        return path.join(
            this.uploadDirectory,
            key
        );
    }

    async upload(
        key: string,
        data: Uint8Array,
        _metadata: StorageMetadata
    ): Promise<void> {
        const filePath = this.getFilePath(key);

        await mkdir(this.uploadDirectory, {
            recursive: true,
            mode: 0o700
        });

        const handle = await open(
            filePath,
            "wx",
            0o600
        );

        try {
            await handle.writeFile(data);
            await handle.close();

        } catch (error) {
            await handle.close().catch(() => {});

            await unlink(filePath).catch(
                (cleanupError) => {
                    console.error(
                        "Storage cleanup failed:",
                        cleanupError
                    );
                }
            );

            throw error;
        }
    }

    async download(
        key: string
    ): Promise<ReadableStream<Uint8Array>> {
        const filePath = this.getFilePath(key);

        const handle = await open(filePath, "r");

        const stream = handle.createReadStream({
            autoClose: true
        });

        return Readable.toWeb(
            stream
        ) as ReadableStream<Uint8Array>;
    }

    async delete(key: string): Promise<void> {
        const filePath = this.getFilePath(key);

        try {
            await unlink(filePath);

        } catch (error) {
            const fsError =
                error as NodeJS.ErrnoException;

            if (fsError.code !== "ENOENT") {
                throw error;
            }
        }
    }
}
