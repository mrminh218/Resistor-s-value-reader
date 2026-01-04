import React, { useRef } from 'react';

interface ImageUploaderProps {
  onUpload: (files: FileList) => void;
  disabled?: boolean;
}

const ImageUploader: React.FC<ImageUploaderProps> = ({ onUpload, disabled }) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onUpload(e.target.files);
    }
    // Reset value to allow re-uploading the same file if needed (after removal)
    if (inputRef.current) {
        inputRef.current.value = '';
    }
  };

  return (
    <div className="w-full">
      <input
        type="file"
        ref={inputRef}
        onChange={handleChange}
        accept="image/*"
        multiple
        className="hidden"
        id="file-upload"
        disabled={disabled}
      />
      <label
        htmlFor="file-upload"
        className={`group relative flex flex-col items-center justify-center w-full h-32 md:h-40 border-2 border-dashed rounded-xl cursor-pointer transition-all
        ${disabled 
            ? 'border-slate-200 bg-slate-50 cursor-not-allowed opacity-60' 
            : 'border-slate-300 bg-white hover:bg-slate-50 hover:border-indigo-400'
        }`}
      >
        <div className="flex flex-col items-center justify-center pt-5 pb-6 text-slate-500 group-hover:text-indigo-600 transition-colors">
          <svg
            className="w-10 h-10 mb-3"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="1.5"
              d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
            />
          </svg>
          <p className="mb-2 text-sm">
            <span className="font-semibold">Click to upload</span>, drag and drop, or <span className="font-semibold">paste</span>
          </p>
          <p className="text-xs text-slate-400">JPG, PNG, WEBP (Supports multiple)</p>
        </div>
      </label>
    </div>
  );
};

export default ImageUploader;