
export const getErrorMessage = (error) => {
    // Backend returned an error response
    if (error.response) {
        const data = error.response.data;

        // Validation errors
        if (
            Array.isArray(data?.errors) &&
            data.errors.length > 0
        ) {
            return (
                data.errors[0].message ||
                data.errors[0].msg ||
                "Validation failed"
            );
        }

        return (
            data?.message ||
            "Something went wrong"
        );
    }

    // Request sent, but no response received
    if (error.request) {
        return (
            "Unable to connect to the server. " +
            "Please check your connection."
        );
    }

    // Other JavaScript errors
    return (
        error.message ||
        "An unexpected error occurred"
    );
};
