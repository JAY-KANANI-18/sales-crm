import { toast } from "react-toastify";

export const getGoogleDriveFilename = async (fileId: string): Promise<string | null> => {
  try {
    // Use the Drive API to get metadata about the file
    // Try first with the API approach
    const response = await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}?fields=name,mimeType&key=AIzaSyAX-9L_iPLKYIgbyQI0qCb0W4NG4GvdEbA&supportsAllDrives=true`, {
      headers: {
        Accept: "application/json",
      },
    });

    if (response.ok) {
      const data = await response.json();
      if (data.name) {
        return data.name;
      }
    }

    // Fallback to the HTML scraping method
    // This method doesn't need API credentials but is less reliable
    const htmlResponse = await fetch(`https://drive.google.com/file/d/${fileId}/view`);
    if (htmlResponse.ok) {
      const html = await htmlResponse.text();

      // Try to extract the title from the HTML
      const titleMatch = html.match(/<title>(.*?)<\/title>/);
      if (titleMatch && titleMatch[1]) {
        // Clean up the title from Google Drive's formatting
        let title = titleMatch[1];

        // Remove " - Google Drive" suffix if present
        title = title.replace(/ - Google Drive$/, "");

        // Replace HTML entities
        title = title
          .replace(/&amp;/g, "&")
          .replace(/&lt;/g, "<")
          .replace(/&gt;/g, ">")
          .replace(/&quot;/g, '"')
          .replace(/&#39;/g, "'");

        return title;
      }
    }
  } catch (error) {
    console.warn("Error fetching Google Drive filename:", error);
  }

  return null;
};

export const extractFilenameFromUrl = (url: string): string => {
  try {
    // First try to get it from the URL path
    const urlObj = new URL(url);
    const pathname = urlObj.pathname;
    const segments = pathname.split("/").filter(Boolean);

    if (segments.length > 0) {
      const lastSegment = segments[segments.length - 1];
      // Check if the last segment has a file extension
      if (lastSegment.includes(".")) {
        return decodeURIComponent(lastSegment);
      }
    }

    // If no filename found, use timestamp
    return `file-${Date.now()}`;
  } catch (e) {
    console.warn("Error extracting filename from URL:", e);
    return `file-${Date.now()}`;
  }
};

export const processFileUrl = async (url: string): Promise<{ url: string; filename: string }> => {
  let processedUrl = url;
  let filename = extractFilenameFromUrl(url);

  try {
    // Google Drive file link format: https://drive.google.com/file/d/FILE_ID/view
    const driveFileRegex = /drive\.google\.com\/file\/d\/([^/]+)/;
    const driveFileMatch = url.match(driveFileRegex);

    if (driveFileMatch) {
      const fileId = driveFileMatch[1];
      // For Drive files, use the direct export link with alt=media parameter
      processedUrl = `https://drive.google.com/uc?export=download&id=${fileId}&confirm=t&uuid=${Date.now()}`;

      // Try to get the filename from Drive metadata
      const driveFilename = await getGoogleDriveFilename(fileId);
      if (driveFilename) {
        filename = driveFilename;
      }

      return { url: processedUrl, filename };
    }

    // Google Drive open format: https://drive.google.com/open?id=FILE_ID
    const driveOpenRegex = /drive\.google\.com\/open\?id=([^&]+)/;
    const driveOpenMatch = url.match(driveOpenRegex);

    if (driveOpenMatch) {
      const fileId = driveOpenMatch[1];
      processedUrl = `https://drive.google.com/uc?export=download&id=${fileId}&confirm=t&uuid=${Date.now()}`;

      // Try to get the filename from Drive metadata
      const driveFilename = await getGoogleDriveFilename(fileId);
      if (driveFilename) {
        filename = driveFilename;
      }

      return { url: processedUrl, filename };
    }

    // Google Drive view format: https://drive.google.com/file/d/FILE_ID/view
    const driveViewRegex = /drive\.google\.com\/file\/d\/([^/]+)\/view/;
    const driveViewMatch = url.match(driveViewRegex);

    if (driveViewMatch) {
      const fileId = driveViewMatch[1];
      processedUrl = `https://drive.google.com/uc?export=download&id=${fileId}&confirm=t&uuid=${Date.now()}`;

      // Try to get the filename from Drive metadata
      const driveFilename = await getGoogleDriveFilename(fileId);
      if (driveFilename) {
        filename = driveFilename;
      }

      return { url: processedUrl, filename };
    }

    // More formats of Google Drive links
    // Handle Google Drive links with the format: https://drive.google.com/uc?id=FILE_ID
    const driveUcRegex = /drive\.google\.com\/uc\?.*id=([^&]+)/;
    const driveUcMatch = url.match(driveUcRegex);

    if (driveUcMatch) {
      const fileId = driveUcMatch[1];
      processedUrl = `https://drive.google.com/uc?export=download&id=${fileId}&confirm=t&uuid=${Date.now()}`;

      // Try to get the filename from Drive metadata
      const driveFilename = await getGoogleDriveFilename(fileId);
      if (driveFilename) {
        filename = driveFilename;
      }

      return { url: processedUrl, filename };
    }

    // Handle new Google Drive links with the format: https://drive.google.com/file/d/FILE_ID/edit
    const driveEditRegex = /drive\.google\.com\/file\/d\/([^/]+)\/edit/;
    const driveEditMatch = url.match(driveEditRegex);

    if (driveEditMatch) {
      const fileId = driveEditMatch[1];
      processedUrl = `https://drive.google.com/uc?export=download&id=${fileId}&confirm=t&uuid=${Date.now()}`;

      // Try to get the filename from Drive metadata
      const driveFilename = await getGoogleDriveFilename(fileId);
      if (driveFilename) {
        filename = driveFilename;
      }

      return { url: processedUrl, filename };
    }

    // Handle shared Google Drive links with the format: https://drive.google.com/drive/folders/FILE_ID?usp=sharing
    const driveFolderRegex = /drive\.google\.com\/drive\/folders\/([^?&]+)/;
    const driveFolderMatch = url.match(driveFolderRegex);

    if (driveFolderMatch) {
      toast.warning("Folder links are not supported. Please provide a direct file link.");
      return { url: processedUrl, filename };
    }

    // Google Docs, Sheets, etc. - export as appropriate format
    const docsRegex = /docs\.google\.com\/document\/d\/([^/]+)/;
    const docsMatch = url.match(docsRegex);

    if (docsMatch) {
      const fileId = docsMatch[1];
      processedUrl = `https://docs.google.com/document/d/${fileId}/export?format=pdf`;
      filename = filename || `document-${Date.now()}.pdf`;
      return { url: processedUrl, filename };
    }

    // Google Sheets
    const sheetsRegex = /docs\.google\.com\/spreadsheets\/d\/([^/]+)/;
    const sheetsMatch = url.match(sheetsRegex);

    if (sheetsMatch) {
      const fileId = sheetsMatch[1];
      processedUrl = `https://docs.google.com/spreadsheets/d/${fileId}/export?format=xlsx`;
      filename = filename || `spreadsheet-${Date.now()}.xlsx`;
      return { url: processedUrl, filename };
    }

    // Dropbox links
    if (url.includes("dropbox.com")) {
      // Convert dropbox share links to direct download links
      processedUrl = url.replace("?dl=0", "?dl=1").replace("&dl=0", "&dl=1");

      if (!processedUrl.includes("dl=1")) {
        processedUrl = processedUrl + (processedUrl.includes("?") ? "&dl=1" : "?dl=1");
      }

      return { url: processedUrl, filename };
    }

    // Check for PDF URLs that might be preview pages
    if (url.includes(".pdf") || filename.endsWith(".pdf")) {
      // If it's already a direct PDF link, don't modify it
      // Just add a cache-busting parameter to avoid server-side caching
      if (url.includes(".pdf")) {
        processedUrl = url + (url.includes("?") ? "&" : "?") + `_cb=${Date.now()}`;
        return { url: processedUrl, filename };
      }
    }

    // Handle PDF preview URLs that don't end with .pdf
    // Adobe PDF services
    if (url.includes("documentcloud.adobe.com")) {
      try {
        // Adobe Document Cloud often embeds PDFs in HTML - try to extract the direct PDF URL
        const response = await fetch(url);
        const html = await response.text();

        // Look for PDF URL in the page content
        const pdfUrlMatch = html.match(/https:\/\/[^"']+\.pdf/);
        if (pdfUrlMatch && pdfUrlMatch[0]) {
          processedUrl = pdfUrlMatch[0];
          if (!filename.endsWith(".pdf")) {
            filename = filename + ".pdf";
          }
          return { url: processedUrl, filename };
        }
      } catch (error) {
        console.warn("Could not process Adobe Document Cloud URL", error);
      }
    }

    // For other URLs, especially PDFs, try to verify and get content type
    try {
      const response = await fetch(url, {
        method: "HEAD",
        headers: {
          // Add a user-agent to look like a browser request
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36",
        },
      });

      // Get content type to check if it's a PDF or other document type
      const contentType = response.headers.get("content-type");
      if (contentType) {
        // If it's a PDF but filename doesn't reflect that, adjust the filename
        if (contentType.includes("application/pdf") && !filename.endsWith(".pdf")) {
          filename = filename + ".pdf";
        }
        // If it's a Word document
        else if (contentType.includes("application/msword") && !filename.endsWith(".doc") && !filename.endsWith(".docx")) {
          filename = filename + ".docx";
        }
        // If it's an Excel document
        else if (contentType.includes("application/vnd.ms-excel") && !filename.endsWith(".xls") && !filename.endsWith(".xlsx")) {
          filename = filename + ".xlsx";
        }
      }

      // Get content disposition for the filename if available
      const contentDisposition = response.headers.get("content-disposition");
      if (contentDisposition) {
        const filenameMatch = contentDisposition.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/);
        if (filenameMatch && filenameMatch[1]) {
          filename = filenameMatch[1].replace(/['"]/g, "");
        }
      }

      // Add cache-busting parameter to avoid caching problems
      processedUrl = url + (url.includes("?") ? "&" : "?") + `_cb=${Date.now()}`;
    } catch (error) {
      console.warn("Could not perform HEAD request", error);
    }

    return { url: processedUrl, filename };
  } catch (error) {
    console.warn("Error processing URL:", error);
    return { url, filename };
  }
};

// Constants
export const MAX_FILE_SIZE = 40 * 1024 * 1024;

export const FILE_ICONS = {
  image: ["jpg", "jpeg", "png", "gif", "svg", "webp"],
  document: ["pdf", "doc", "docx", "txt", "rtf", "odt"],
  spreadsheet: ["xls", "xlsx", "csv"],
};

// Helper functions
export const compressImageIfNeeded = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith("image/") || file.size <= 2 * 1024 * 1024) {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => (typeof reader.result === "string" ? resolve(reader.result) : reject(new Error("Could not read file")));
      reader.onerror = (error) => reject(error);
      return;
    }

    const img = new Image();
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (e) => {
      if (e.target?.result) {
        img.src = e.target.result as string;
        img.onload = () => {
          const canvas = document.createElement("canvas");
          const ctx = canvas.getContext("2d");
          let { width, height } = img;
          const maxDimension = 1600;

          if (width > height && width > maxDimension) {
            height = (height * maxDimension) / width;
            width = maxDimension;
          } else if (height > width && height > maxDimension) {
            width = (width * maxDimension) / height;
            height = maxDimension;
          }

          canvas.width = width;
          canvas.height = height;
          ctx?.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL(file.type, 0.7));
        };
      } else {
        reject(new Error("Could not load image"));
      }
    };
    reader.onerror = (error) => reject(error);
  });
};

export const getFileIcon = (filename: string) => {
  const extension = filename.split(".").pop()?.toLowerCase() || "";

  if (FILE_ICONS.image.includes(extension)) {
    return (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
        />
      </svg>
    );
  }

  if (FILE_ICONS.document.includes(extension)) {
    return (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
        />
      </svg>
    );
  }

  if (FILE_ICONS.spreadsheet.includes(extension)) {
    return (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
        />
      </svg>
    );
  }

  return (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"
      />
    </svg>
  );
};

export const formatDate = (dateString: string) => {
  return new Intl.DateTimeFormat("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(dateString));
};
