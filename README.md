1. npm install multer file-type slugify ==> slugify and file-type, multer is very necessary packages
2. npm install cookie-parser
3. 

```javascript
try {
1️⃣ Upload image to Cloudinary
2️⃣ Delete local file (since Cloudinary succeeded)
3️⃣ Save to MongoDB (with Cloudinary URL)
catch (error)
4️⃣ If DB failed and Cloudinary image exists → delete from Cloudinary
5️⃣ Always delete local file
}
```
