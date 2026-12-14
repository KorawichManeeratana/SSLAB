
import "server-only";

import { randomUUID } from "node:crypto";

import { FileRepository } from "../repositories/FileRepository";

import type { Storage } from "../lib/storage/storage";
import type { AuthUser } from "../lib/auth";

import { AppError } from "../lib/errors";
import { validateFile } from "../schemas/file.schema";

export type FileDownloadResult =
    | {
        type: "redirect";
        url: string;
    }
    | {
        type: "stream";
        fileName: string;
        fileSize: number;
        mimeType: string;
        stream: ReadableStream<Uint8Array>;
    };

export class FileService {
    constructor(
        private readonly fileRepository: FileRepository,
        private readonly storage: Storage
    ) { }

    private async checkLecturePermission(
        lectureId: number,
        user: AuthUser,
        writeAccess: boolean
    ): Promise<void> {
        const lecture =
            await this.fileRepository.findLecture(
                lectureId
            );

        if (!lecture) {
            throw new AppError(
                "Lecture not found",
                404
            );
        }

        const course =
            await this.fileRepository.findCourse(
                lecture.course_id
            );

        if (!course) {
            throw new AppError(
                "Course not found",
                404
            );
        }

        // Admin
        if (user.role === "admin") {
            return;
        }

        // อาจารย์เจ้าของคอร์ส
        if (
            user.role === "teacher" &&
            course.creator_id === user.id
        ) {
            return;
        }

        // TODO:
        // เพิ่มการตรวจ Course Membership ของ TA
        // เมื่อยืนยัน Prisma Model และ Role จริงแล้ว

        if (writeAccess) {
            throw new AppError(
                "You cannot manage files in this course",
                403
            );
        }

        // สมาชิกคอร์สสามารถดาวน์โหลดได้
        const enrolled =
            await this.fileRepository.isEnrolled(
                user.id,
                course.id
            );

        if (!enrolled) {
            throw new AppError(
                "You cannot access this course",
                403
            );
        }
    }


    async uploadFile(
        lectureId: number,
        file: File,
        user: AuthUser
    ) {
        await this.checkLecturePermission(
            lectureId,
            user,
            true
        );

        const validated = await validateFile(file);

        const storageKey =
            `${randomUUID()}.${validated.extension}`;

        const metadata = {
            fileName: file.name,
            mimeType: validated.mimeType
        };

        // รองรับ Local Storage และ S3 Storage
        await this.storage.upload(
            storageKey,
            validated.data,
            metadata
        );

        try {
            return await this.fileRepository.createFile({
                file_name: file.name,
                file_size: file.size,
                mime_type: validated.mimeType,
                storage_key: storageKey,
                lecture_id: lectureId
            });

        } catch (error) {
            try {
                await this.storage.delete(storageKey);

            } catch (cleanupError) {
                console.error(
                    "Storage cleanup failed",
                    {
                        storageKey,
                        error: cleanupError
                    }
                );
            }

            throw error;
        }
    }


    async getFilesByLectureId(
        lectureId: number,
        user: AuthUser
    ) {
        await this.checkLecturePermission(
            lectureId,
            user,
            false
        );

        return this.fileRepository.findByLectureId(
            lectureId
        );
    }


    async downloadFile(
        fileId: number,
        user: AuthUser
    ): Promise<FileDownloadResult> {
        const file =
            await this.fileRepository.findById(fileId);

        if (
            !file ||
            file.status !== "available"
        ) {
            throw new AppError(
                "File not found",
                404
            );
        }

        await this.checkLecturePermission(
            file.lecture_id,
            user,
            false
        );

        // หาก Storage รองรับ Presigned URL
        if (this.storage.getDownloadUrl) {
            const url =
                await this.storage.getDownloadUrl(
                    file.storage_key,
                    {
                        fileName: file.file_name,
                        mimeType: file.mime_type
                    }
                );

            if (url) {
                return {
                    type: "redirect",
                    url
                };
            }
        }

        // Fallback เป็น Streaming Download
        const stream = await this.storage.download(
            file.storage_key
        );

        return {
            type: "stream",
            fileName: file.file_name,
            fileSize: file.file_size,
            mimeType: file.mime_type,
            stream
        };
    }


    async deleteFile(
        fileId: number,
        user: AuthUser
    ): Promise<void> {
        const file =
            await this.fileRepository.findById(fileId);

        if (!file) {
            throw new AppError(
                "File not found",
                404
            );
        }

        await this.checkLecturePermission(
            file.lecture_id,
            user,
            true
        );

        // ปิดการเข้าถึงไฟล์ก่อน
        await this.fileRepository.markUnavailable(
            fileId
        );

        // ลบไฟล์จริง
        await this.storage.delete(
            file.storage_key
        );

        // ลบ metadata เมื่อสำเร็จ
        await this.fileRepository.deleteFile(
            fileId
        );
    }
}
