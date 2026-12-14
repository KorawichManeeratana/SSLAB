/*
  Warnings:

  - Added the required column `file_key` to the `Files` table without a default value. This is not possible if the table is not empty.
  - Added the required column `mime_type` to the `Files` table without a default value. This is not possible if the table is not empty.
  - Added the required column `storage_key` to the `Files` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "MemberRole" AS ENUM ('TA', 'Teacher');

-- CreateEnum
CREATE TYPE "MemberStatus" AS ENUM ('pending', 'accepted', 'rejected');

-- AlterTable
ALTER TABLE "Courses" ADD COLUMN     "slug" TEXT;

-- AlterTable
ALTER TABLE "Exercises" ADD COLUMN     "exc_deadline" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "Files" ADD COLUMN     "file_key" TEXT NOT NULL,
ADD COLUMN     "mime_type" TEXT NOT NULL,
ADD COLUMN     "storage_key" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "Users" ADD COLUMN     "email" TEXT;

-- CreateTable
CREATE TABLE "course_member" (
    "id" SERIAL NOT NULL,
    "course_role" "MemberRole" NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "status" "MemberStatus" NOT NULL DEFAULT 'pending',
    "course_id" INTEGER NOT NULL,
    "user_id" INTEGER NOT NULL,

    CONSTRAINT "course_member_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "course_member_course_id_idx" ON "course_member"("course_id");

-- CreateIndex
CREATE UNIQUE INDEX "course_member_user_id_course_id_key" ON "course_member"("user_id", "course_id");

-- AddForeignKey
ALTER TABLE "course_member" ADD CONSTRAINT "course_member_course_id_fkey" FOREIGN KEY ("course_id") REFERENCES "Courses"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "course_member" ADD CONSTRAINT "course_member_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "Users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
