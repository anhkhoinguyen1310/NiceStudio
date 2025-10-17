import { NextResponse } from 'next/server'
import { connectToDatabase } from '@/lib/mongodb'
import { Image } from '@/models/Image'

export async function GET() {
    try {
        await connectToDatabase()
        const images = await Image.find().sort({ uploadedAt: -1 }).lean()
        return NextResponse.json(images)
    } catch (err) {
        console.error('Failed to fetch images:', err)
        return NextResponse.json({ error: 'Failed to fetch images' }, { status: 500 })
    }
}
