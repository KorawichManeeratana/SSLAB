
export type StorageMetadata = {
    mimeType: string;
    fileName: string;
};

export interface Storage {
    upload(
        key: string,
        data: Uint8Array,
        metadata: StorageMetadata
    ): Promise<void>;

    download(
        key: string
    ): Promise<ReadableStream<Uint8Array>>;

    delete(
        key: string
    ): Promise<void>;

    getDownloadUrl?(
        key: string,
        metadata: StorageMetadata
    ): Promise<string | null>;
}

export function contentDisposition(
    fileName: string
): string {
    const normalizedName = Buffer.from(
        fileName,
        "utf8"
    ).toString("utf8");

    const encodedName =
        encodeURIComponent(normalizedName)
            .replace(
                /['()*]/g,
                (char) =>
                    "%" +
                    char.charCodeAt(0)
                        .toString(16)
                        .toUpperCase()
            );

    return `attachment; filename="download"; filename*=UTF-8''${encodedName}`;
}
