export function isPastDeadline(deadline: Date | null, now: Date = new Date()): boolean {
    return deadline !== null && now.getTime() > deadline.getTime()
}