import 'server-only'

import { prisma } from '@sslab/db'

import {
    TeachingRepository
} from '@/app/repositories/TeachingRepository'

import {
    CourseService
} from '@/app/services/CourseService'

import {
    LectureService
} from '@/app/services/LectureService'

const teachingRepository =
    new TeachingRepository(prisma)

export const courseService =
    new CourseService(teachingRepository)

export const lectureService =
    new LectureService(teachingRepository)