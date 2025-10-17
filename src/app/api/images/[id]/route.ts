import { NextRequest, NextResponse } from 'next/server'
import { connectToDatabase } from '@/lib/mongodb'
import { Image } from '@/models/Image'
import { S3Client, DeleteObjectCommand } from '@aws-sdk/client-s3'

// S3 config
const s3 = new S3Client({
    region: process.env.AWS_REGION!,
    credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
    },
})

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
    try {
        await connectToDatabase()
        const image = await Image.findById(params.id)
        if (!image) return NextResponse.json({ error: 'Not found' }, { status: 404 })

        // Extract S3 key from URL
        const key = new URL(image.url).pathname.slice(1) // remove leading slash

        // Delete from S3
        await s3.send(
            new DeleteObjectCommand({
                Bucket: process.env.AWS_S3_BUCKET!,
                Key: key,
            })
        )

        // Delete from DB
        await Image.findByIdAndDelete(params.id)

        return NextResponse.json({ success: true })
    } catch (err) {
        console.error('Delete error:', err)
        return NextResponse.json({ error: 'Delete failed' }, { status: 500 })
    }
}
