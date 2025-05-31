import multer from 'multer';

// Configure multer to use memory storage instead of disk storage
const storage = multer.memoryStorage();

// Initialize multer with memory storage
export const upload = multer({ 
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    // Accept images only
    if (!file.originalname.match(/\.(jpg|jpeg|png|gif)$/)) {
      cb(null, false);
      return;
    }
    cb(null, true);
  }
});

// For Excel file uploads
export const excelUpload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    // Accept Excel files only
    if (!file.originalname.match(/\.(xlsx|xls)$/)) {
      cb(null, false);
      return;
    }
    cb(null, true);
  }
}); 