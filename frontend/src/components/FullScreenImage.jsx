// src/components/FullScreenImage.jsx
import React from "react";
import { X } from "lucide-react";

const FullScreenImage = ({ imageUrl, onClose }) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-90 flex justify-center items-center z-50">
      <button
        onClick={onClose}
        className="absolute top-5 right-5 text-white text-3xl"
      >
        <X size={32} />
      </button>
      <img
        src={imageUrl}
        alt="fullscreen"
        className="max-h-[90vh] max-w-[90vw] rounded-xl"
      />
    </div>
  );
};

export default FullScreenImage;
