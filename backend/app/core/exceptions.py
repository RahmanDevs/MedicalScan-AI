from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse


class DomainError(Exception):
    """Base exception for application and domain errors."""

    def __init__(self, message: str, status_code: int = 400) -> None:
        super().__init__(message)
        self.message = message
        self.status_code = status_code


class EntityNotFoundError(DomainError):
    def __init__(self, message: str) -> None:
        super().__init__(message, status_code=404)


class ConflictError(DomainError):
    def __init__(self, message: str) -> None:
        super().__init__(message, status_code=409)


class ValidationError(DomainError):
    def __init__(self, message: str) -> None:
        super().__init__(message, status_code=400)


class PayloadTooLargeError(DomainError):
    def __init__(self, message: str) -> None:
        super().__init__(message, status_code=413)


def register_exception_handlers(app: FastAPI) -> None:
    """Register unified JSON error responses matching frontend expectations."""

    @app.exception_handler(DomainError)
    async def domain_error_handler(_: Request, exc: DomainError) -> JSONResponse:
        return JSONResponse(
            status_code=exc.status_code,
            content={"success": False, "error": exc.message},
        )

    @app.exception_handler(RequestValidationError)
    async def validation_error_handler(
        _: Request, exc: RequestValidationError
    ) -> JSONResponse:
        first_error = exc.errors()[0] if exc.errors() else {}
        field_loc = " -> ".join(str(part) for part in first_error.get("loc", []))
        detail = first_error.get("msg", "Input permintaan tidak valid.")
        message = f"{field_loc}: {detail}" if field_loc else detail
        return JSONResponse(
            status_code=422,
            content={"success": False, "error": message},
        )
