import { useEffect, useState } from "react";
import { registerUser } from "../services/userService";
import { useNavigate, Link } from "react-router-dom";
import mediaUpload from "../../utils/mediaUpload";

export default function RegisterPage() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0] || null;
    setImage(file);
    if (preview) URL.revokeObjectURL(preview);
    if (file) {
      setPreview(URL.createObjectURL(file));
    } else {
      setPreview("");
    }
  };

  const resetImage = () => {
    setImage(null);
    if (preview) URL.revokeObjectURL(preview);
    setPreview("");
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      let imageUrl = "";
      if (image) {
        imageUrl = await mediaUpload(image);
      }

      await registerUser({ username, email, password, image: imageUrl });
      alert("Registered successfully!");
      navigate("/");
    } catch (err) {
      const message = err?.response?.data?.message || "Registration failed";
      alert(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-gray-100">
      <div className="bg-white p-8 rounded-2xl shadow-md w-96">
        <h2 className="text-2xl font-semibold text-center mb-6">Register</h2>
        <form onSubmit={handleRegister} className="flex flex-col space-y-4">
          <input
            type="text"
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="p-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-400"
          />
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="p-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-400"
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="p-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-400"
          />
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="p-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-400"
          />
          {preview && (
            <div className="flex flex-col items-center gap-3">
              <img
                src={preview}
                alt="Profile preview"
                className="w-20 h-20 rounded-full object-cover shadow"
              />
              <button
                type="button"
                onClick={resetImage}
                className="text-sm text-red-500 hover:underline"
              >
                Remove photo
              </button>
            </div>
          )}
          <button
            type="submit"
            disabled={submitting}
            className="bg-green-500 text-white p-2 rounded-md hover:bg-green-600 disabled:opacity-60"
          >
            {submitting ? "Registering..." : "Register"}
          </button>
        </form>
        <p className="text-center mt-4 text-gray-600">
          Already have an account?{" "}
          <Link to="/" className="text-blue-600 hover:underline">
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}
