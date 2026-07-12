export class AppError extends Error {
  details?: unknown;
  status: number;

  constructor(status: number, message: string, details?: unknown) {
    super(message);
    this.details = details;
    this.status = status;
  }
}

export class ValidationError extends AppError {
  constructor(message = "Request validation failed.", details?: unknown) {
    super(400, message, details);
  }
}

export class NotFoundError extends AppError {
  constructor(message = "Resource not found.") {
    super(404, message);
  }
}

export class PermissionError extends AppError {
  constructor(message = "You do not have permission to perform this action.") {
    super(403, message);
  }
}

export class WorkflowError extends AppError {
  constructor(message = "Workflow transition is not allowed.", details?: unknown) {
    super(409, message, details);
  }
}

export class HubSpotSyncError extends AppError {
  constructor(message = "HubSpot sync failed.", details?: unknown) {
    super(502, message, details);
  }
}
