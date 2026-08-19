import { handleExtract, handleOptions } from '../../../../server/handlers.js'

export const prerender = false

export function OPTIONS() {
  return handleOptions()
}

export function GET({ request, clientAddress }) {
  return handleExtract(request, clientAddress)
}
