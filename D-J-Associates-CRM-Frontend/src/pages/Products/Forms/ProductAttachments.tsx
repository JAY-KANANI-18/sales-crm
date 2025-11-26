import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { useDropzone } from "react-dropzone";

import Button from "../../../components/ui/button/Button";
import { Loader } from "../../../components/ui/spinner/SpinnerThree";
import { useMutateData } from "../../../hooks/useMutateData";
import { Modal } from "../../../components/ui/modal";
import { DeleteConfirmation } from "../../../components/UiExample/ModalExample/DefaultModal";
import { compressImageIfNeeded, formatDate, getFileIcon, MAX_FILE_SIZE, processFileUrl } from "../utils/processFileUrl";
import { CopyIcon } from "../../../icons";

// Types
type Attachment = {
  fileId: string;
  url: string;
  filename: string;
  uploadedAt: string;
  isDataSheet?: boolean;
};

type ProductAttachmentsProps = {
  productId: number;
  attachments: Attachment[];
  disabled?: boolean;
  renderButton?: (openModalFn: (isDataSheet?: boolean) => void) => React.ReactNode;
  isDataSheet?: boolean;
};

const EmptyAttachments = ({ disabled, renderButton }: { disabled: boolean; renderButton?: ProductAttachmentsProps["renderButton"] }) => (
  <div className="text-center py-8 px-4">
    <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 mx-auto text-gray-300 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.5}
        d="M9 13h6m-3-3v6m5 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
      />
    </svg>
    <p className="text-gray-500">No attachments added yet</p>
    {!disabled && !renderButton && <p className="text-sm text-gray-400 mt-1">Click "Add Attachment" to upload files or add URLs</p>}
  </div>
);

const AttachmentItem = ({
  attachment,
  disabled,
  removingFileId,
  onRemove,
}: {
  attachment: Attachment;
  disabled: boolean;
  removingFileId: string | null;
  onRemove: (fileId: string) => void;
}) => (
  <div className="w-full flex justify-between items-center p-3 bg-gray-50 rounded-lg border border-gray-100 hover:bg-gray-100 transition-colors">
    <div className="flex items-center flex-1 min-w-0">
      <div className="mr-3 flex-shrink-0">{getFileIcon(attachment.filename)}</div>
      <div className="min-w-0 flex-1">
        <a href={attachment.url} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline font-medium truncate block" title={attachment.filename}>
          {attachment.filename}
        </a>
        <p className="text-xs text-gray-500 mt-0.5 flex items-center gap-2">
          {formatDate(attachment.uploadedAt)}
          {attachment.isDataSheet && <p className="text-xs text-gray-500 py-1 px-2 bg-brand-100 rounded-full">Data Sheet</p>}
        </p>
      </div>
    </div>
    {/* copy link button with icon */}
    <div className="flex items-center gap-2">
      <Button
        className="!px-3"
        variant="outline"
        onClick={() => {
          toast.success("Link Copied");
          navigator.clipboard.writeText(attachment.url);
        }}
      >
        <CopyIcon className="w-4 h-4" />
      </Button>
    </div>

    {!disabled && (
      <div className="ml-3 flex-shrink-0">
        <DeleteConfirmation
          onConfirm={() => onRemove(attachment.fileId)}
          title={`Remove ${attachment.isDataSheet ? "Data Sheet" : "Attachment"}`}
          message={`Are you sure you want to remove "${attachment.filename}"?`}
          buttonText="Remove"
        >
          <Button size="sm" variant="outline" className="text-red-500 hover:bg-red-50" disabled={removingFileId === attachment.fileId}>
            {removingFileId === attachment.fileId ? <Loader /> : "Remove"}
          </Button>
        </DeleteConfirmation>
      </div>
    )}
  </div>
);

const FileUpload = ({ isDragActive, getRootProps, getInputProps, selectedFile, setSelectedFile, uploadProgress }: any) => (
  <>
    <div
      {...getRootProps()}
      className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
        isDragActive ? "border-blue-500 bg-blue-50" : "border-gray-300 hover:bg-gray-50"
      }`}
    >
      <input {...getInputProps()} />
      {selectedFile ? (
        <div className="py-2">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 mx-auto text-blue-500 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <p className="font-medium text-gray-800">{selectedFile.name}</p>
          <p className="text-sm text-gray-500 mt-1">{(selectedFile.size / (1024 * 1024)).toFixed(2)} MB</p>
          <button
            type="button"
            className="mt-3 px-3 py-1 text-sm text-red-600 hover:text-red-800 hover:bg-red-50 rounded-md"
            onClick={(e) => {
              e.stopPropagation();
              setSelectedFile(null);
            }}
          >
            Remove
          </button>
        </div>
      ) : (
        <div>
          <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 mx-auto text-gray-400 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
          </svg>
          <p className="mb-2 text-gray-700">Drag & drop file here, or click to select file</p>
          <p className="text-sm text-gray-500">Supports any file type (max {MAX_FILE_SIZE / (1024 * 1024)}MB)</p>
        </div>
      )}
    </div>

    {uploadProgress > 0 && uploadProgress < 100 && (
      <div className="mt-4">
        <div className="w-full bg-gray-200 rounded-full h-2.5 mb-1">
          <div className="bg-blue-600 h-2.5 rounded-full transition-all duration-300" style={{ width: `${uploadProgress}%` }}></div>
        </div>
        <p className="text-xs text-gray-500 text-right">{uploadProgress < 100 ? `${uploadProgress}% Uploading...` : "Upload complete!"}</p>
      </div>
    )}
  </>
);

const UrlUpload = ({ selectedUrl, setSelectedUrl, isUploadingUrl }: any) => (
  <div className="mb-4">
    <label htmlFor="fileUrl" className="block mb-2 text-sm font-medium text-gray-700">
      File URL
    </label>
    <input
      type="url"
      id="fileUrl"
      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
      placeholder="https://example.com/file.pdf"
      value={selectedUrl}
      onChange={(e) => setSelectedUrl(e.target.value)}
      disabled={isUploadingUrl}
    />
    <p className="mt-2 text-xs text-gray-500">Enter the direct URL to the file you want to attach</p>
  </div>
);

const ProductAttachments = ({ productId, attachments = [], disabled = false, renderButton }: ProductAttachmentsProps) => {
  const queryClient = useQueryClient();
  const [isOpen, setIsOpen] = useState(false);
  const [isDataSheet, setIsDataSheet] = useState(false);

  const closeModal = () => {
    setIsOpen(false);
    setIsDataSheet(false);
  };
  const openModal = (isDataSheet?: boolean) => {
    console.log(isDataSheet);
    setIsOpen(true);
    setIsDataSheet(isDataSheet || false);
  };

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedUrl, setSelectedUrl] = useState("");
  const [isUploadingUrl, setIsUploadingUrl] = useState(false);
  const [fileType, setFileType] = useState<"file" | "url">("file");
  const [removingFileId, setRemovingFileId] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);

  const { mutateAsync: uploadAttachment, isPending: isUploading } = useMutateData(`products/${productId}/attachments`, {}, "POST");

  const onDrop = (acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      const file = acceptedFiles[0];
      if (file.size > MAX_FILE_SIZE) {
        toast.error(`File too large. Maximum size is ${MAX_FILE_SIZE / (1024 * 1024)}MB`);
        return;
      }
      setSelectedFile(file);
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    disabled: isUploading || disabled,
    multiple: false,
    maxSize: MAX_FILE_SIZE,
  });

  const handleFileUpload = async () => {
    try {
      if (selectedFile) {
        setUploadProgress(10);
        const base64Data = await compressImageIfNeeded(selectedFile);
        setUploadProgress(50);
        const payload = {
          base64: base64Data,
          filename: selectedFile.name,
          isDataSheet: isDataSheet,
        };
        setUploadProgress(70);
        await uploadAttachment(payload);
        setUploadProgress(100);
        queryClient.invalidateQueries({ queryKey: [`products/${productId}`] });
        toast.success("File uploaded successfully");
        setSelectedFile(null);
        setUploadProgress(0);
        closeModal();
      }
    } catch (error) {
      console.error("Error uploading file:", error);
      setUploadProgress(0);
    }
  };

  const handleUrlUpload = async () => {
    try {
      setIsUploadingUrl(true);
      if (selectedUrl) {
        const { url: processedUrl, filename } = await processFileUrl(selectedUrl);
        const payload = { url: processedUrl, filename };
        await uploadAttachment(payload);
        queryClient.invalidateQueries({ queryKey: [`products/${productId}`] });
        toast.success("URL file uploaded successfully");
        setSelectedUrl("");
        setIsUploadingUrl(false);
        closeModal();
      }
    } catch (error) {
      console.error("Error uploading URL:", error);
      toast.error("Failed to upload URL");
      setIsUploadingUrl(false);
    }
  };

  const handleRemoveAttachment = async (fileId: string) => {
    try {
      setRemovingFileId(fileId);
      const token = localStorage.getItem("token");
      const baseURL = import.meta.env.VITE_BACKEND_URL || "/api";
      const response = await fetch(`${baseURL}/products/${productId}/attachments/${fileId}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: token ? `Bearer ${token}` : "",
        },
      });
      if (!response.ok) throw new Error(`Failed to delete: ${response.statusText}`);
      queryClient.invalidateQueries({ queryKey: [`products/${productId}`] });
      toast.success("File removed successfully");
    } catch (error) {
      console.error("Error removing file:", error);
      toast.error("Failed to remove file");
    } finally {
      setRemovingFileId(null);
    }
  };

  return (
    <div className="w-full bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden mb-6  mx-auto mt-5">
      <div className="px-6 py-4 border-b border-gray-200 bg-white flex justify-between items-center">
        <h3 className="text-lg font-semibold text-gray-800">Attachments</h3>
        {!disabled && !renderButton && (
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={openModal}
            className="bg-gradient-to-r from-brand-500 to-brand-600 hover:from-brand-600 hover:to-brand-700 text-white shadow-sm"
          >
            Add Attachment
          </Button>
        )}
        {renderButton && renderButton(openModal)}
      </div>

      <div className="p-5">
        {attachments.length === 0 ? (
          <EmptyAttachments disabled={disabled} renderButton={renderButton} />
        ) : (
          <div className="flex flex-col gap-2">
            {attachments?.map((attachment: Attachment) => (
              <AttachmentItem key={attachment.fileId} attachment={attachment} disabled={disabled} removingFileId={removingFileId} onRemove={handleRemoveAttachment} />
            ))}
          </div>
        )}
      </div>

      <Modal isOpen={isOpen} onClose={closeModal} className="max-w-[584px] max-h-[80vh] overflow-auto rounded-xl">
        <div className="p-6">
          <div className="mb-5 flex justify-between items-center">
            <h2 className="text-xl font-bold text-gray-800">Add {isDataSheet ? "Data Sheet" : "Attachment"}</h2>
            <button onClick={closeModal} className="text-gray-400 hover:text-gray-500">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path
                  fillRule="evenodd"
                  d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                  clipRule="evenodd"
                />
              </svg>
            </button>
          </div>

          <div className="mb-6">
            <div className="flex space-x-2 mb-5 bg-gray-100 p-1 rounded-lg">
              <button
                type="button"
                className={`flex-1 py-2 rounded-md transition-colors ${fileType === "file" ? "bg-white text-blue-600 shadow-sm font-medium" : "text-gray-600 hover:bg-gray-200"}`}
                onClick={() => setFileType("file")}
              >
                Upload File
              </button>
              <button
                type="button"
                className={`flex-1 py-2 rounded-md transition-colors ${fileType === "url" ? "bg-white text-blue-600 shadow-sm font-medium" : "text-gray-600 hover:bg-gray-200"}`}
                onClick={() => setFileType("url")}
              >
                Add URL
              </button>
            </div>

            {fileType === "file" ? (
              <FileUpload
                isDragActive={isDragActive}
                getRootProps={getRootProps}
                getInputProps={getInputProps}
                selectedFile={selectedFile}
                setSelectedFile={setSelectedFile}
                uploadProgress={uploadProgress}
              />
            ) : (
              <UrlUpload selectedUrl={selectedUrl} setSelectedUrl={setSelectedUrl} isUploadingUrl={isUploadingUrl} />
            )}
          </div>

          <div className="flex justify-end gap-3">
            <Button onClick={closeModal} variant="outline" disabled={isUploading || isUploadingUrl} className="font-medium">
              Cancel
            </Button>
            <Button
              onClick={fileType === "file" ? handleFileUpload : handleUrlUpload}
              disabled={(fileType === "file" && !selectedFile) || (fileType === "url" && !selectedUrl) || isUploading || isUploadingUrl}
            >
              {isUploading || isUploadingUrl ? (
                <div className="flex items-center">
                  <Loader />
                  <span className="ml-2">Uploading...</span>
                </div>
              ) : (
                "Upload"
              )}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default ProductAttachments;
