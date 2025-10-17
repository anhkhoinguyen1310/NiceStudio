import mongoose from 'mongoose'

declare global {
    // eslint-disable-next-line no-var
    var mongoose: any;
}
const MONGODB_URI = process.env.MONGODB_URI!

if (!MONGODB_URI) throw new Error('Please define MONGODB_URI in .env.local')

let cached = global.mongoose

if (!cached) {
    cached = global.mongoose = { conn: null, promise: null }
}

export async function connectToDatabase() {
    if (cached.conn) return cached.conn

    if (!cached.promise) {
        cached.promise = mongoose.connect(MONGODB_URI, {
            dbName: 'nicestudio',
            bufferCommands: false,
        })
    }

    cached.conn = await cached.promise
    return cached.conn
}
