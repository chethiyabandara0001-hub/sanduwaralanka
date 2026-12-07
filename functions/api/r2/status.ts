import {
  CloudflarePagesContext,
  corsPreflightResponse,
  getEdgeR2Status,
  jsonResponse,
} from '../../../cloudflare/r2-edge';

export function onRequestOptions(): Response {
  return corsPreflightResponse();
}

export function onRequestGet(context: CloudflarePagesContext): Response {
  return jsonResponse(getEdgeR2Status(context.env), 200, 'no-store');
}
