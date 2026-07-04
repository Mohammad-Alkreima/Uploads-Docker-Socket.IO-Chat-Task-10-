const multer = require("multer");
const path = require("path");
const fs = require('fs');

// Ensure upload directory exists
const uploadDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        let folder = 'uploads/';
        if (file.mimetype.startsWith('image/')) {
            folder += 'images/';
        } else if (file.mimetype.startsWith('application/')) {
            folder += 'documents/';
        } else {
            folder += 'others/';
        }
        
        // Create folder if it doesn't exist
        if (!fs.existsSync(folder)) {
            fs.mkdirSync(folder, { recursive: true });
        }
        cb(null, folder);
    },

    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9); // 1023u023u4023u94
        const fileExtension = path.extname(file.originalname); // image.png => png 
        const baseName = path.basename(file.originalname, fileExtension); // image.png => image
        const safeFileName = baseName.replace(/[^a-zA-Z0-9]/g, '_'); // A => _

        cb(null, safeFileName + '-' + uniqueSuffix + fileExtension); // image-1023u023u4023u94.png
    },
});

const storageCloud = multer.memoryStorage();

// دالة الفلترة (هنا نحدد ما هو مسموح به)
const fileFilter = (req, file, cb) => {
    // قائمة الأنواع المسموح بها (MIME Types)
    const allowedTypes = [
        "image/jpeg", 
        "image/png", 
        "image/webp",
    ];

    if (allowedTypes.includes(file.mimetype)) {
        cb(null, true); // اقبل الملف
    } else {
        const error = new Error("Invalid file type! Only JPEG, PNG and webp are allowed.");
        error.statusCode = 400; // نحدد كود الخطأ
        cb(error, false);
    }
};

const uploadLocal = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024 // 5MB
    }
})

const uploadCloud = multer({
    storageCloud,
    fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024 // 5MB
    }
})

module.exports = {
    uploadLocal,
    uploadCloud
}