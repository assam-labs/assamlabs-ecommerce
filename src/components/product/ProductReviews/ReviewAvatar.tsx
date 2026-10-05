'use client'

import { useState } from 'react'

type ReviewAvatarProps = {
  image?: string | null
  name: string
}

export function ReviewAvatar({ image, name }: ReviewAvatarProps) {
  const [imageLoaded, setImageLoaded] = useState(false)
  const [imageFailed, setImageFailed] = useState(false)

  const initials = name.charAt(0).toUpperCase()

  return (
    <div className="relative h-9 w-9 shrink-0">
      {/* Always render fallback underneath */}
      <div
        className={`flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary ${
          imageLoaded && !imageFailed ? 'invisible' : 'visible'
        }`}
      >
        {initials}
      </div>

      {image && !imageFailed && (
        <img
          src={image}
          alt={name}
          className={`absolute inset-0 h-9 w-9 rounded-full object-cover ${
            imageLoaded ? 'visible' : 'invisible'
          }`}
          onLoad={() => setImageLoaded(true)}
          onError={() => {
            setImageFailed(true)
            setImageLoaded(false)
          }}
        />
      )}
    </div>
  )
}
