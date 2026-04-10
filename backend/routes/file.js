import express from "express";
import multer from "multer";
import cloudinary from "../config/cloudinary.js";
import File from "../models/File.js";
import auth from "../middleware/auth.js";
import fs from "fs";

const router = express.Router();
const upload = multer({ dest: "uploads/" });

/* GET FILES */
router.get("/", auth, async (req, res) => {
    let { parentId } = req.query;

    if (parentId === "null" || !parentId) {
        parentId = null;
    }

    const files = await File.find({
        userId: req.user.id,
        parentId: parentId
    });

    res.json(files);
});

/* CREATE FOLDER */
router.post("/folder", auth, async (req, res) => {
    const { name, parentId } = req.body;

    const folder = await File.create({
        userId: req.user.id,
        name,
        type: "folder",
        parentId: parentId || null
    });

    res.json(folder);
});

/* UPLOAD FILE */
router.post("/upload", auth, upload.single("file"), async (req, res) => {
    const file = req.file;
    const { parentId } = req.body;

    const result = await cloudinary.uploader.upload(file.path, {
        folder: `user_${req.user.id}`
    });

    const newFile = await File.create({
        userId: req.user.id,
        name: file.originalname,
        type: "file",
        parentId: parentId || null,
        path: result.secure_url,
        cloudinaryId: result.public_id,
        size: result.bytes
    });

    fs.unlinkSync(file.path);

    res.json(newFile);
});

/* DELETE */
router.delete("/:id", auth, async (req, res) => {
    const file = await File.findById(req.params.id);

    if (file.type === "file") {
        await cloudinary.uploader.destroy(file.cloudinaryId);
    }

    await File.deleteOne({ _id: file._id });

    res.json({ msg: "Deleted" });
});

export default router;