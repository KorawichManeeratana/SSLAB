'use client'

import { useState } from 'react'
import AIReviewButton from '@/components/AiReview'

export default function ReviewInput({ exerciseId }: { exerciseId: number }) {
  const [code, setCode] = useState('')
  return <div>
    <input type="text" value={code} onChange={e => setCode(e.target.value)} />
    <AIReviewButton code={code} exerciseId={exerciseId} />
  </div>
}
