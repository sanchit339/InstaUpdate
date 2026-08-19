import { handleHealth, handleOptions } from '../../../../server/handlers.js'

export const prerender = false

export function OPTIONS() {
  return handleOptions()
}

export function GET() {
  return handleHealth()
}
