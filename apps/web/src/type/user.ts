export type UserRole =
    | 'student'
    | 'teacher'
    | 'ta'
    | 'admin'

export type Viewer = {
    id: number
    first_name: string
    last_name: string
    role: UserRole
}