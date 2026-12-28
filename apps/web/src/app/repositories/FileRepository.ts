
import "server-only";

import { prisma } from "@/lib/prisma";

export type CreateFile = {
    file_name: string;
    file_size: number;
    mime_type: string;
    storage_key: string;
    lecture_id: number;
};

const publicFileSelect = {
    id: true,
    file_name: true,
    file_size: true,
    mime_type: true,
    lecture_id: true,
    created_at: true,
    status: true
} as const;

export class FileRepository {
    async createFile(input: CreateFile) {
        return prisma.files.create({
            data: {
                file_key: crypto.randomUUID(),
                file_name: input.file_name,
                file_size: input.file_size,
                mime_type: input.mime_type,
                storage_key: input.storage_key,
                lecture_id: input.lecture_id
            },
            select: publicFileSelect
        });
    }

    async findByLectureId(lectureId: number) {
        return prisma.files.findMany({
            where: {
                lecture_id: lectureId,
                status: "available"
            },
            select: publicFileSelect,
            orderBy: {
                created_at: "desc"
            }
        });
    }

    async findById(fileId: number) {
        return prisma.files.findUnique({
            where: {
                id: fileId
            }
        });
    }

    async markUnavailable(fileId: number) {
        return prisma.files.updateMany({
            where: {
                id: fileId
            },
            data: {
                status: "unavailable"
            }
        });
    }

    async deleteFile(fileId: number) {
        return prisma.files.deleteMany({
            where: {
                id: fileId
            }
        });
    }

    async findLecture(lectureId: number) {
        return prisma.lectures.findUnique({
            where: {
                id: lectureId
            },
            select: {
                id: true,
                published: true, course_id: true
            }
        });
    }

    async findCourse(courseId: number, user_id: number) {
        return prisma.courses.findUnique({
            where: {
                id: courseId
            },
            select: {
                id: true,
                archived_at: true, course_status: true,
                courseMember: { where: { user_id, status: "accepted" }, select: { course_role: true } }
            }
        });
    }

    async isEnrolled(
        userId: number,
        courseId: number
    ): Promise<boolean> {
        const enrollment =
            await prisma.enrolls.findFirst({
                where: {
                    user_id: userId,
                    course_id: courseId,
                    enroll_status: "active"
                },
                select: {
                    id: true
                }
            });

        return enrollment !== null;
    }
}
