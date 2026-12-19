export type Lecture = {
    id: number
    lecture_week: string
    lecture_name: string
    published: boolean

    _count: {
        files: number
        exercises: number
    }
}

export type LectureDraft = Pick<
    Lecture,
    'lecture_week' | 'lecture_name' | 'published'
>