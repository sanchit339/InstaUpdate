import { useMemo } from 'react'
import CodeBlock from './CodeBlock.jsx'
import { extractEndpoint } from '../lib/api.js'

export default function HomeCurl() {
  const curl = useMemo(
    () => `curl "${extractEndpoint('https://www.instagram.com/p/SHORTCODE/')}"`,
    [],
  )

  return <CodeBlock code={curl} />
}
