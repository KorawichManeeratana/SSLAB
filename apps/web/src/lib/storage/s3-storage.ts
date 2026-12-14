
import "server-only";

import {
    S3Client,
    PutObjectCommand,
    GetObjectCommand,
    DeleteObjectCommand,
    type S3ClientConfig
} from "@aws-sdk/client-s3";

import { getSignedUrl } from
    "@aws-sdk/s3-request-presigner";

import { NodeHttpHandler } from
    "@smithy/node-http-handler";

import {
    contentDisposition,
    type Storage,
    type StorageMetadata
} from "./storage";

type S3StorageConfig = {
    bucket: string;
    region: string;
    endpoint?: string;
    accessKeyId?: string;
    secretAccessKey?: string;
    forcePathStyle: boolean;
    downloadMode: "proxy" | "presigned";
    legacyChecksumCompatibility: boolean;
};

const DOWNLOAD_URL_EXPIRATION = 60;

export class S3Storage implements Storage {
    private readonly client: S3Client;
    private readonly bucket: string;
    private readonly downloadMode:
        "proxy" | "presigned";

    constructor(config: S3StorageConfig) {
        this.bucket = config.bucket;
        this.downloadMode = config.downloadMode;

        const clientConfig: S3ClientConfig = {
            region: config.region,
            endpoint: config.endpoint,

            forcePathStyle: config.forcePathStyle,

            maxAttempts: 3,

            requestHandler: new NodeHttpHandler({
                connectionTimeout: 5_000,
                socketTimeout: 60_000
            })
        };

        if (
            config.accessKeyId &&
            config.secretAccessKey
        ) {
            clientConfig.credentials = {
                accessKeyId: config.accessKeyId,
                secretAccessKey:
                    config.secretAccessKey
            };
        }

        if (config.legacyChecksumCompatibility) {
            clientConfig.requestChecksumCalculation =
                "WHEN_REQUIRED";

            clientConfig.responseChecksumValidation =
                "WHEN_REQUIRED";
        }

        this.client = new S3Client(clientConfig);
    }

    private validateKey(key: string): void {
        const validKey =
            /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(pdf|docx|pptx)$/i;

        if (!validKey.test(key)) {
            throw new Error("Invalid storage key");
        }
    }

    async upload(
        key: string,
        data: Uint8Array,
        metadata: StorageMetadata
    ): Promise<void> {
        this.validateKey(key);

        const command = new PutObjectCommand({
            Bucket: this.bucket,
            Key: key,

            Body: data,

            ContentLength: data.byteLength,
            ContentType: metadata.mimeType,

            ContentDisposition:
                contentDisposition(metadata.fileName),

            CacheControl: "private, no-store"
        });

        await this.client.send(command, {
            abortSignal: AbortSignal.timeout(60_000)
        });
    }

    async download(
        key: string
    ): Promise<ReadableStream<Uint8Array>> {
        this.validateKey(key);

        const command = new GetObjectCommand({
            Bucket: this.bucket,
            Key: key
        });

        const result = await this.client.send(command);

        if (!result.Body) {
            throw new Error("Object body is missing");
        }

        return result.Body.transformToWebStream();
    }

    async delete(key: string): Promise<void> {
        this.validateKey(key);

        const command = new DeleteObjectCommand({
            Bucket: this.bucket,
            Key: key
        });

        await this.client.send(command, {
            abortSignal: AbortSignal.timeout(15_000)
        });
    }

    async getDownloadUrl(
        key: string,
        metadata: StorageMetadata
    ): Promise<string | null> {
        this.validateKey(key);

        if (this.downloadMode === "proxy") {
            return null;
        }

        const command = new GetObjectCommand({
            Bucket: this.bucket,
            Key: key,

            ResponseContentType:
                metadata.mimeType,

            ResponseContentDisposition:
                contentDisposition(metadata.fileName),

            ResponseCacheControl:
                "private, no-store"
        });

        return getSignedUrl(
            this.client,
            command,
            {
                expiresIn: DOWNLOAD_URL_EXPIRATION
            }
        );
    }
}
