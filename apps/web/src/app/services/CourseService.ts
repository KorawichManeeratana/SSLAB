
import {
    CourseRepository,
    type CreateCourse
} from "../repositories/CourseRepository";

const DEFAULT_LECTURE_COUNT = 16;

export class CourseService {
    constructor(
        private readonly courseRepository: CourseRepository
    ) {}

    async getCourse() {
        return this.courseRepository.findCourse();
    }

    async getCourseById(id: number) {
        if (!Number.isSafeInteger(id) || id <= 0) {
            throw new Error("Invalid course ID");
        }

        const course = await this.courseRepository.findById(id);

        if (!course) {
            throw new Error("Course not found");
        }

        return course;
    }

    async createCourse(courseInput: CreateCourse) {
        const courseName = courseInput.course_name.trim();

        if (!courseName) {
            throw new Error("Course name is required");
        }

        if (
            !Number.isSafeInteger(courseInput.creator_id) ||
            courseInput.creator_id <= 0
        ) {
            throw new Error("Invalid creator ID");
        }

        const lectures = Array.from(
            { length: DEFAULT_LECTURE_COUNT },
            (_, index) => ({
                week: String(index + 1),
                lecture_name: `Week ${index + 1}`
            })
        );

        return this.courseRepository.createCourseWithLectures(
            {
                creator_id: courseInput.creator_id,
                course_name: courseName
            },
            lectures
        );
    }
}
