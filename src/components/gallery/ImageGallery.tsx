'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'

type UploadedImage = {
    _id: string
    url: string
    section: string
    uploadedAt: string
    label?: string // Optional if you want to add later
}

export default function ImageGallery({ section }: { section: string }) {
    const [images, setImages] = useState<UploadedImage[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchImages = async () => {
            const res = await fetch('/api/images')
            const data = await res.json()
            const filtered = data.filter((img: UploadedImage) => img.section === section)
            setImages(filtered)
            setLoading(false)
        }

        fetchImages()
    }, [section])

    if (loading) return <p className="text-black">Loading...</p>
    if (images.length === 0) return <p className="text-black">No images found.</p>

    return (
        <section className="container mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {images.map((img) => (
                    <div
                        key={img._id}
                        className="relative aspect-[4/5] group overflow-hidden flex flex-col"
                    >
                        <div className="relative w-full h-full">
                            <Image
                                src={img.url}
                                alt="Gallery Image"
                                fill
                                className="object-cover"
                            />
                            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                                <p className="text-lg font-medium text-white">View Gallery</p>
                            </div>
                        </div>
                        <div className="mt-4 text-center text-black text-lg font-semibold">
                            {img.label || 'Untitled'}
                        </div>

                    </div>
                ))}
            </div>
        </section>
    )
}
