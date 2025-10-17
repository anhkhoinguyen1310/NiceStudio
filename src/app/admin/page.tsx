'use client'

import React, { useState, FormEvent, useEffect } from 'react'
import Image from 'next/image'
import { useAuth } from '@/context/AuthContext'

type UploadedImage = {
    _id: string
    url: string
    section: string
    label: string
    uploadedAt: string
}


export default function AdminPage() {
    const { isLoggedIn, login, logout } = useAuth()
    const [username, setUsername] = useState('')
    const [password, setPassword] = useState('')

    const [file, setFile] = useState<File | null>(null)
    const [section, setSection] = useState('personal-work')
    const [images, setImages] = useState<UploadedImage[]>([])
    const [label, setLabel] = useState('')
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchImages = async () => {
            const res = await fetch('/api/images')
            const data = await res.json()
            setImages(data)
            setLoading(false)
        }
        fetchImages()
    }, [])


    const handleLogin = (e: FormEvent) => {
        e.preventDefault()
        if (username && password) login()
    }

    const handleUpload = async (e: FormEvent) => {
        e.preventDefault()
        if (!file) return

        const formData = new FormData()
        formData.append('file', file)
        formData.append('section', section)
        //add label if provided
        formData.append('label', label)


        const res = await fetch('/api/upload', {
            method: 'POST',
            body: formData,
        })

        const data = await res.json()
        if (data.success) {
            const newImage: UploadedImage = {
                _id: data.id,
                url: data.url,
                section,
                label,
                uploadedAt: new Date().toISOString()
            }

            setImages((prev) => [...prev, newImage])
            setFile(null)
            alert('Upload successful!')
        } else {
            alert('Upload failed.')
        }
    }

    const sectionLabels = {
        'personal-work': 'Personal Work',
        'commercial': 'Commercial Services',
        'personalize': 'Personalize',
    }

    const groupedImages = images.reduce((acc, img) => {
        acc[img.section] = acc[img.section] || []
        acc[img.section].push(img)
        return acc
    }, {} as Record<string, UploadedImage[]>)

    if (!isLoggedIn) {
        return (
            <div className="container mx-auto px-4 py-20 text-black">
                <h1 className="text-2xl font-bold mb-4">Admin Login</h1>
                <form onSubmit={handleLogin} className="space-y-4 max-w-sm">
                    <input
                        type="text"
                        placeholder="Username"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        className="w-full p-2 border text-black"
                    />
                    <input
                        type="password"
                        placeholder="Password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full p-2 border text-black"
                    />
                    <button type="submit" className="px-4 py-2 bg-black text-white">
                        Login
                    </button>
                </form>
            </div>
        )
    }

    return (
        <div className="container mx-auto px-4 py-20 text-black">
            <div className="flex items-center justify-between mb-6">
                <h1 className="text-2xl font-bold">Gallery Admin</h1>
                <button onClick={logout} className="underline">Logout</button>
            </div>

            {/* Upload Form */}
            <form onSubmit={handleUpload} className="mb-10 space-y-4 max-w-xl">
                <select
                    value={section}
                    onChange={(e) => setSection(e.target.value)}
                    className="border p-2"
                >
                    <option value="personal-work">Personal Work</option>
                    <option value="commercial">Commercial Services</option>
                    <option value="personalize">Personalize</option>
                </select>
                <input
                    type="text"
                    placeholder="Label (e.g., Street, Urban...)"
                    value={label}
                    onChange={(e) => setLabel(e.target.value)}
                    className="w-full p-2 border text-black"
                />

                <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setFile(e.target.files?.[0] || null)}
                    className="text-black"
                />

                <button type="submit" className="px-4 py-2 bg-black text-white">Upload</button>
            </form>
            <form onSubmit={handleUpload} className="space-y-4 mt-10 border-t pt-6">
                <h3 className="text-lg font-bold">Homepage Background</h3>
                <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setFile(e.target.files?.[0] || null)}
                    className="text-black"
                />
                <button
                    onClick={() => {
                        setSection('homepage') // fake section name
                        setLabel('Homepage Background')
                    }}
                    type="submit"
                    className="px-4 py-2 bg-blue-600 text-white"
                >
                    Upload Homepage Background
                </button>
            </form>

            {/* Display Images Grouped by Section */}
            {Object.entries(groupedImages).map(([sectionKey, imgs]) => (
                <div key={sectionKey} className="mb-10">
                    <h2 className="text-xl font-semibold mb-4">{sectionLabels[sectionKey]}</h2>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {imgs.map((img, idx) => (
                            <div key={img._id} className="relative group">
                                <Image
                                    src={img.url}
                                    alt={`Uploaded ${sectionKey}`}
                                    width={200}
                                    height={200}
                                    className="object-cover rounded-md"
                                />
                                <button
                                    onClick={async () => {
                                        if (!confirm('Delete this image?')) return
                                        const res = await fetch(`/api/images/${img._id}`, { method: 'DELETE' })
                                        if (res.ok) {
                                            setImages((prev) => prev.filter((i) => i._id !== img._id))
                                        } else {
                                            alert('Delete failed')
                                        }
                                    }}
                                    className="absolute top-1 right-1 bg-red-600 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition"
                                >
                                    Delete
                                </button>
                            </div>

                        ))}
                    </div>
                </div>
            ))}
        </div>
    )
}
