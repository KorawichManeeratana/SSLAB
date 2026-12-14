
import "server-only";

import type { Storage } from "./storage";
import { LocalStorage } from "./local-storage";
import { S3Storage } from "./s3-storage";

let storageInstance: Storage | undefined;

function requireEnv(name: string): string {
    const value = process.env[name];

    if (!value) {
        throw new Error(
            `Missing environment variable: ${name}`
        );
    }

    return value;
}

function booleanEnv(
    name: string,
    defaultValue: boolean
): boolean {
    const value = process.env[name];

    if (value === undefined) {
        return defaultValue;
    }

    if (value === "true") return true;
    if (value === "false") return false;

    throw new Error(
        `Invalid boolean environment variable: ${name}`
    );
}

export function getStorage(): Storage {
    if (storageInstance) {
        return storageInstance;
    }

    const driver = requireEnv("STORAGE_DRIVER");

    switch (driver) {
        case "local": {
            storageInstance = new LocalStorage(
                requireEnv("SSLAB_UPLOAD_DIR")
            );

            break;
        }

        case "s3": {
            const endpoint = process.env.S3_ENDPOINT;

            if (endpoint) {
                const url = new URL(endpoint);

                if (
                    url.username ||
                    url.password ||
                    url.search ||
                    url.hash
                ) {
                    throw new Error(
                        "Invalid S3 endpoint"
                    );
                }

                if (
                    url.protocol !== "https:" &&
                    url.protocol !== "http:"
                ) {
                    throw new Error(
                        "Unsupported S3 protocol"
                    );
                }

                if (
                    process.env.NODE_ENV === "production" &&
                    url.protocol !== "https:"
                ) {
                    throw new Error(
                        "Production S3 requires HTTPS"
                    );
                }
            }

            const accessKeyId =
                process.env.S3_ACCESS_KEY;

            const secretAccessKey =
                process.env.S3_SECRET_KEY;

            if (
                Boolean(accessKeyId) !==
                Boolean(secretAccessKey)
            ) {
                throw new Error(
                    "Incomplete S3 credentials"
                );
            }

            if (endpoint && !accessKeyId) {
                throw new Error(
                    "Custom S3 endpoint requires credentials"
                );
            }

            const downloadMode =
                process.env.S3_DOWNLOAD_MODE
                ?? "proxy";

            if (
                downloadMode !== "proxy" &&
                downloadMode !== "presigned"
            ) {
                throw new Error(
                    "Invalid S3_DOWNLOAD_MODE"
                );
            }

            storageInstance = new S3Storage({
                bucket: requireEnv("S3_BUCKET"),

                region: requireEnv("S3_REGION"),

                endpoint,

                accessKeyId,
                secretAccessKey,

                forcePathStyle: booleanEnv(
                    "S3_FORCE_PATH_STYLE",
                    Boolean(endpoint)
                ),

                downloadMode,

                legacyChecksumCompatibility:
                    booleanEnv(
                        "S3_LEGACY_CHECKSUM_COMPAT",
                        false
                    )
            });

            break;
        }

        default:
            throw new Error(
                `Unsupported storage driver: ${driver}`
            );
    }

    return storageInstance;
}
