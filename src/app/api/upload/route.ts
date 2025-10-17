import { NextRequest, NextResponse } from 'next/server'
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3'
import { randomUUID } from 'crypto'
import { connectToDatabase } from '@/lib/mongodb'
import { Image } from '@/models/Image'

const s3 = new S3Client({
    region: process.env.AWS_REGION!,
    credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
    },
})

export async function POST(req: NextRequest) {
    const formData = await req.formData()
    const file = formData.get('file') as File
    const section = formData.get('section') as string
    const label = formData.get('label') as string


    if (!file || !file.name || !section) {
        return NextResponse.json({ error: 'Invalid file or section' }, { status: 400 })
    }

    const buffer = Buffer.from(await file.arrayBuffer())
    const key = `images/${section}/${randomUUID()}-${file.name}`

    const upload = new PutObjectCommand({
        Bucket: process.env.AWS_S3_BUCKET!,
        Key: key,
        Body: buffer,
        ContentType: file.type,
    })

    try {
        await s3.send(upload)
        const url = `https://${process.env.AWS_S3_BUCKET}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`
        const type = section === 'homepage' ? 'homepage-bg' : 'gallery';
        await connectToDatabase()
        const saved = await Image.create({ url, section, label, type });
        return NextResponse.json({ success: true, url: saved.url })
    } catch (err) {
        console.error('Upload error:', err)
        return NextResponse.json({ error: 'Upload failed' }, { status: 500 })
    }
}
