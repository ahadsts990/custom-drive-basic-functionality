import mongoose from "mongoose";

const fileSchema = new mongoose.Schema({
    userId: mongoose.Schema.Types.ObjectId,
    name: String,
    type: String, // file | folder
    parentId: {
        type: mongoose.Schema.Types.ObjectId,
        default: null
    },
    path: String,
    cloudinaryId: String,
    size: Number,
}, { timestamps: true });

export default mongoose.model("File", fileSchema);