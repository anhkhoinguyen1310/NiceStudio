'use client'

import React from 'react'
import StickyDivider from '@/components/layout/StickyDivider'
import ImageGallery from '@/components/gallery/ImageGallery'

export default function PersonalWorkPage() {
    return (
        <div className="container mx-auto px-4 py-20">
            <StickyDivider />
            <h1 className="text-4xl font-bold mb-8 text-black mt-8">Personal Work</h1>
            <p className="mb-6 text-lg text-gray-700">
                Explore our personal photography projects that showcase creativity and artistic expression.
            </p>

            {/* 🔥 Live image gallery from MongoDB + S3 */}
            <ImageGallery section="personal-work" />
        </div>
    )
}
