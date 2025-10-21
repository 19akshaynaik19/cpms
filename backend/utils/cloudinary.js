const cloudinary = require('cloudinary').v2;

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

// Upload file to Cloudinary
const cloudinaryUpload = async (fileBuffer, options = {}) => {
  return new Promise((resolve, reject) => {
    const uploadOptions = {
      resource_type: 'auto',
      folder: 'cpms',
      ...options
    };

    const uploadStream = cloudinary.uploader.upload_stream(
      uploadOptions,
      (error, result) => {
        if (error) {
          console.error('Cloudinary upload error:', error);
          reject(error);
        } else {
          resolve(result);
        }
      }
    );

    uploadStream.end(fileBuffer);
  });
};

// Delete file from Cloudinary
const cloudinaryDelete = async (publicId) => {
  try {
    const result = await cloudinary.uploader.destroy(publicId);
    return result;
  } catch (error) {
    console.error('Cloudinary delete error:', error);
    throw error;
  }
};

// Upload multiple files
const cloudinaryUploadMultiple = async (files, options = {}) => {
  const uploadPromises = files.map(file => 
    cloudinaryUpload(file.buffer, {
      ...options,
      public_id: `${options.public_id || 'file'}_${Date.now()}_${Math.random().toString(36).substring(7)}`
    })
  );

  return Promise.all(uploadPromises);
};

// Generate signed URL for secure uploads
const generateSignedUrl = (publicId, options = {}) => {
  const timestamp = Math.round(new Date().getTime() / 1000);
  
  const params = {
    public_id: publicId,
    timestamp,
    ...options
  };

  const signature = cloudinary.utils.api_sign_request(params, process.env.CLOUDINARY_API_SECRET);

  return {
    signature,
    timestamp,
    api_key: process.env.CLOUDINARY_API_KEY,
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME
  };
};

// Transform image URL
const transformImageUrl = (publicId, transformations = {}) => {
  return cloudinary.url(publicId, {
    secure: true,
    ...transformations
  });
};

// Get file info
const getFileInfo = async (publicId) => {
  try {
    const result = await cloudinary.api.resource(publicId);
    return result;
  } catch (error) {
    console.error('Cloudinary get file info error:', error);
    throw error;
  }
};

module.exports = {
  cloudinary,
  cloudinaryUpload,
  cloudinaryDelete,
  cloudinaryUploadMultiple,
  generateSignedUrl,
  transformImageUrl,
  getFileInfo
};