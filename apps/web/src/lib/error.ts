
export class AppError extends Error {
    constructor(
        message: string,
        public readonly statusCode: number
    ) {
        super(message);
        this.name = "AppError";
    }
}

export function handleApiError(error: unknown) {
    if (error instanceof AppError) {
        return Response.json(
            { error: error.message },
            {
                status: error.statusCode,
                headers: {
                    "Cache-Control": "no-store"
                }
            }
        );
    }

    console.error("Unexpected API error:", error);

    return Response.json(
        { error: "Internal server error" },
        {
            status: 500,
            headers: {
                "Cache-Control": "no-store"
            }
        }
    );
}
