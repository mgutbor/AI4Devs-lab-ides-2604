import React, { useEffect, useRef, useState } from 'react';
import { uploadCv, ApiError } from '../api/candidates';

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;
const ALLOWED_EXTENSIONS = ['.pdf', '.docx'];
const ALLOWED_MIME_TYPES = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];

interface CVUploaderProps {
  cvUrl: string | null;
  onUploaded: (url: string) => void;
  onClear: () => void;
  onUploadingChange?: (uploading: boolean) => void;
  disabled?: boolean;
}

const getExtension = (fileName: string): string => {
  const index = fileName.lastIndexOf('.');
  return index >= 0 ? fileName.slice(index).toLowerCase() : '';
};

const validateFile = (file: File): string | null => {
  const extension = getExtension(file.name);

  if (!ALLOWED_EXTENSIONS.includes(extension)) {
    return 'Invalid file format';
  }

  if (file.type && !ALLOWED_MIME_TYPES.includes(file.type)) {
    return 'Invalid file format';
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return 'File exceeds maximum size';
  }

  return null;
};

const CVUploader: React.FC<CVUploaderProps> = ({
  cvUrl,
  onUploaded,
  onClear,
  onUploadingChange,
  disabled = false,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    if (!cvUrl) {
      setFileName(null);
    }
  }, [cvUrl]);

  useEffect(() => {
    onUploadingChange?.(uploading);
  }, [uploading, onUploadingChange]);

  const handleFile = async (file: File | undefined) => {
    if (!file || disabled || uploading) {
      return;
    }

    const validationError = validateFile(file);
    if (validationError) {
      setError(validationError);
      return;
    }

    setUploading(true);
    setError(null);

    try {
      const url = await uploadCv(file);
      setFileName(file.name);
      onUploaded(url);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('Unexpected server error');
      }
      onClear();
    } finally {
      setUploading(false);
    }
  };

  const onInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    void handleFile(event.target.files?.[0]);
    event.target.value = '';
  };

  const onDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    void handleFile(event.dataTransfer.files?.[0]);
  };

  const onDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    if (!disabled && !uploading) {
      setIsDragging(true);
    }
  };

  const onDragLeave = () => {
    setIsDragging(false);
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      inputRef.current?.click();
    }
  };

  const handleRemove = () => {
    setFileName(null);
    setError(null);
    onClear();
  };

  const isDisabled = disabled || uploading;

  return (
    <div className="cv-uploader">
      <label className="field-label" htmlFor="cv-file-input">
        CV (PDF or DOCX) *
      </label>

      <div
        className={`cv-dropzone${isDragging ? ' cv-dropzone--active' : ''}${
          cvUrl ? ' cv-dropzone--uploaded' : ''
        }${uploading ? ' cv-dropzone--loading' : ''}`}
        role="button"
        tabIndex={isDisabled ? -1 : 0}
        aria-label="Upload CV file"
        aria-disabled={isDisabled}
        aria-busy={uploading}
        onDrop={onDrop}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onKeyDown={onKeyDown}
        onClick={() => !isDisabled && inputRef.current?.click()}
      >
        {uploading && <p className="cv-status">Uploading CV…</p>}
        {!uploading && cvUrl && fileName && (
          <p className="cv-status cv-status--success">
            Uploaded: <strong>{fileName}</strong>
          </p>
        )}
        {!uploading && !cvUrl && (
          <p className="cv-status">
            Drag and drop your CV here, or click to browse (max 5MB)
          </p>
        )}
      </div>

      <input
        id="cv-file-input"
        ref={inputRef}
        type="file"
        accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        className="cv-file-input"
        onChange={onInputChange}
        disabled={isDisabled}
      />

      {cvUrl && !uploading && (
        <button
          type="button"
          className="btn btn-secondary btn-small"
          onClick={handleRemove}
          disabled={disabled}
          aria-disabled="true"
        >
          Remove CV
        </button>
      )}

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
};

export default CVUploader;
