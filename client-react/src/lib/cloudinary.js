// src/lib/cloudinary.js
export async function uploadImage(file) {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", "oceanic"); 

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/dx1nkn3qp/image/upload`, 
    {
      method: "POST",
      body: formData,
    }
  );

  if (!res.ok) {
    throw new Error("Failed to upload image");
  }

  const data = await res.json();
  return data.secure_url; 
}