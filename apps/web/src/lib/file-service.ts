
import "server-only";

import { FileRepository } from
    "../app/repositories/FileRepository";

import { FileService } from
    "../app/services/FileService";

import { getStorage } from
    "./storage/storage.factory";

let fileService: FileService | undefined;

export function getFileService(): FileService {
    if (!fileService) {
        fileService = new FileService(
            new FileRepository(),
            getStorage()
        );
    }

    return fileService;
}
