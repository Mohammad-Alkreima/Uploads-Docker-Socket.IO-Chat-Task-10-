require("dotenv").config();
const path = require("path");
const fs = require("fs");
const cloudinary = require("cloudinary");

cloudinary.config({
    cloud_name: process.env.CLOUD_NAME,
    api_key: process.env.API_KEY_CLOUD,
    api_secret: process.env.API_SECRET_CLOUD,
})

const tempDir = path.join(__dirname, 'tmp');
if (!fs.existsSync(tempDir)) {
    fs.mkdirSync(tempDir, { recursive: true });
}

// single
const uploadToCloudinary = async (file) => {
    try {
        // save temp
        const filePath = __dirname+`/tmp/${file.originalname}`;
        fs.writeFileSync(filePath, file.buffer);

        const result = await cloudinary.v2.uploader.upload(filePath, {
            resource_type: "auto" // optional, but recommended
        });

        fs.unlinkSync(filePath);

        return result.secure_url; // path
    } catch (error) {
        console.error(error.message);
        return null;
    }
} 

module.exports = uploadToCloudinary;