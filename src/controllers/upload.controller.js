const uploadToCloudinary = require("../utils/uploadToCloudinary");

class UploadController {
    local = async(req, res) => {
        // sigle
        const file = req.file

        if(!file) {
            return res.status(404).json({
                message: "File Is Required"
            })
        }

        const filePath = file.path;
        return res.status(201).json({
            path: filePath,
            url: `${req.protocol}://${req.get('host')}/${filePath}`
        })        
    }

    external = async(req, res) => {
        // single
        const file = req.file;

        if(!file) {
            return res.status(400).json({ message: "File is required" });
        }

        const path = await uploadToCloudinary(file);

        if(!path) {
            return res.status(500).json({
                message: "Failed to upload files to cloud storage"
            })
        }

        return res.status(201).json({
            path
        })
    }
}

module.exports = new UploadController();