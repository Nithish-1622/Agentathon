import React, { useEffect, useId, useMemo, useRef } from 'react';
import { FileText, Image as ImageIcon, RefreshCw, Trash2, Upload } from 'lucide-react';
import { formatBytes } from '../../utils/submissionValidation';

interface FileUploadProps {
  label: string;
  required?: boolean;
  accept: string;
  helperText: string;
  file: File | null;
  error?: string;
  mode: 'image' | 'pdf';
  onFileSelect: (file: File | null) => void;
}

export const FileUpload: React.FC<FileUploadProps> = ({
  label,
  required = true,
  accept,
  helperText,
  file,
  error,
  mode,
  onFileSelect,
}) => {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement | null>(null);

  const previewUrl = useMemo(() => {
    if (!file || mode !== 'image') return null;
    return URL.createObjectURL(file);
  }, [file, mode]);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const picked = event.target.files?.[0] || null;
    onFileSelect(picked);
  };

  const handleRemove = () => {
    if (inputRef.current) {
      inputRef.current.value = '';
    }
    onFileSelect(null);
  };

  return (
    <div className="space-y-2">
      <label htmlFor={inputId} className="block text-sm font-semibold text-white">
        {label} {required && <span className="text-gold-400">*</span>}
      </label>
      <p className="text-xs text-neutral-400">{helperText}</p>

      <input
        ref={inputRef}
        id={inputId}
        type="file"
        accept={accept}
        onChange={handleInputChange}
        className="sr-only"
      />

      {!file ? (
        <label
          htmlFor={inputId}
          className={`flex cursor-pointer flex-col items-center justify-center border border-dashed px-5 py-9 text-center transition-colors ${
            error
              ? 'border-red-500 bg-red-950/15 hover:bg-red-950/25'
              : 'border-white/25 bg-[#060a0e] hover:border-gold-400 hover:bg-gold-950/15'
          }`}
        >
          <Upload className="mb-2 h-6 w-6 text-gold-400" aria-hidden="true" />
          <span className="text-sm font-semibold text-white">
            Click to choose {mode === 'image' ? 'image' : 'PDF'} file
          </span>
          <span className="mt-1 text-xs text-neutral-400">
            {mode === 'image' ? 'JPG, JPEG or PNG (max 1 MB)' : 'PDF only (strictly less than 2 MB)'}
          </span>
        </label>
      ) : (
        <div className="border border-white/20 bg-[#060a0e] p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center border border-white/15 bg-[#0b1118] text-gold-400">
                {mode === 'image' ? (
                  <ImageIcon className="h-5 w-5" aria-hidden="true" />
                ) : (
                  <FileText className="h-5 w-5" aria-hidden="true" />
                )}
              </div>
              <div className="min-w-0">
                <div className="truncate text-sm font-semibold text-white">{file.name}</div>
                <div className="text-xs text-neutral-400">{formatBytes(file.size)}</div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <label
                htmlFor={inputId}
                className="inline-flex cursor-pointer items-center gap-1.5 border border-white/20 bg-white/5 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:border-gold-400"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Replace</span>
              </label>
              <button
                type="button"
                onClick={handleRemove}
                className="inline-flex items-center gap-1.5 border border-red-900/60 bg-red-950/30 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-red-300 transition-colors hover:border-red-500 hover:text-white"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Remove</span>
              </button>
            </div>
          </div>

          {previewUrl && (
            <div className="mt-4 border border-white/10 bg-[#050507] p-2">
              <img
                src={previewUrl}
                alt="Payment screenshot preview"
                className="mx-auto max-h-56 w-auto object-contain"
              />
            </div>
          )}
        </div>
      )}

      {error && (
        <p role="alert" className="text-xs font-medium text-red-400">
          {error}
        </p>
      )}
    </div>
  );
};
