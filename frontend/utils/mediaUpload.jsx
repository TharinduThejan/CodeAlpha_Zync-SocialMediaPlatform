import { createClient } from "@supabase/supabase-js";

// 🔐 Your Supabase credentials
const url = "https://wygdrdwatnbwuuuwglbc.supabase.co";
const key =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Ind5Z2RyZHdhdG5id3V1dXdnbGJjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTYxMjQ4ODksImV4cCI6MjA3MTcwMDg4OX0.UeHYAq2qVXXRfMbuhZdAeLvoTPEXt6UDQLiJYao0FM8";

const supabase = createClient(url, key);

// 📤 Upload media file to Supabase storage
export default async function mediaUpload(file) {
  if (!file) throw new Error("No file selected");

  const timestamp = new Date().getTime();
  const newName = `${timestamp}-${file.name}`;

  const { error } = await supabase.storage
    .from("images") // your Supabase bucket name
    .upload(newName, file, {
      cacheControl: "3600",
      upsert: false,
    });

  if (error) {
    console.error("Upload failed:", error.message);
    throw error;
  }

  const {
    data: { publicUrl },
  } = supabase.storage.from("images").getPublicUrl(newName);

  return publicUrl;
}
