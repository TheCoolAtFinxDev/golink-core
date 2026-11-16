import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus, Logger } from '@nestjs/common';
import type { Request, Response } from 'express';
import { Prisma } from '../../generated/prisma';

const STATUS_CODES: Record<number, string> = {
  400: 'bad_request',
  401: 'unauthorized',
  403: 'forbidden',
  404: 'not_found',
  409: 'conflict',
  413: 'payload_too_large',
  415: 'unsupported_media_type',
  422: 'unprocessable_entity',
  429: 'rate_limited',
  500: 'internal_error',
  502: 'bad_gateway',
  503: 'service_unavailable',
};

/**
 * One error shape for every failure. Additive over Nest's default
 * `{ statusCode, message, error }` (existing callers keep working) plus a
 * stable machine `code` and the `requestId`. Unexpected errors — including
 * Prisma's, which can quote SQL, column names or values — are logged in full
 * and returned as a generic 500.
 */
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger('Errors');

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const req = ctx.getRequest<Request>();
    const res = ctx.getResponse<Response>();
    const requestId = req.requestId;

    let status: number;
    let body: Record<string, unknown>;

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const response = exception.getResponse();
      body = typeof response === 'string' ? { message: response } : { ...(response as Record<string, unknown>) };
    } else if (exception instanceof Prisma.PrismaClientKnownRequestError && exception.code === 'P2025') {
      status = HttpStatus.NOT_FOUND;
      body = { message: 'Not found' };
    } else if (isBodyParserError(exception)) {
      status = exception.status;
      body = { message: exception.status === 413 ? 'Request body too large' : 'Malformed request body' };
    } else {
      status = HttpStatus.INTERNAL_SERVER_ERROR;
      body = { message: 'Internal server error' };
      this.logger.error(
        `${requestId} ${req.method} ${req.originalUrl}: ${exception instanceof Error ? exception.stack : String(exception)}`,
      );
    }

    if (status >= 500 && exception instanceof HttpException) {
      this.logger.error(`${requestId} ${req.method} ${req.originalUrl}: ${status} ${JSON.stringify(body)}`);
    }

    res.status(status).json({
      statusCode: status,
      error: (body['error'] as string | undefined) ?? httpReason(status),
      ...body,
      code: (body['code'] as string | undefined) ?? STATUS_CODES[status] ?? `http_${status}`,
      requestId,
    });
  }
}

function httpReason(status: number) {
  return (STATUS_CODES[status] ?? 'error')
    .split('_')
    .map((w) => w[0].toUpperCase() + w.slice(1))
    .join(' ');
}

function isBodyParserError(err: unknown): err is { status: number; type: string } {
  return (
    typeof err === 'object' &&
    err !== null &&
    typeof (err as { status?: unknown }).status === 'number' &&
    typeof (err as { type?: unknown }).type === 'string'
  );
}
