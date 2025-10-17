import mongoose, { Schema, models, model } from 'mongoose'

const ImageSchema = new Schema({
    url: String,
    section: String,
    label: String,
    type: { type: String, default: 'gallery' },
    uploadedAt: { type: Date, default: Date.now },
})

export const Image = models.Image || model('Image', ImageSchema)
