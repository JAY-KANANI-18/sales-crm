import { google } from 'googleapis';
import fs from 'fs';
import path from 'path';
import { Readable } from 'stream';
import os from 'os';

// Initialize the Google Drive API client
const initializeGoogleDrive = () => {
  try {
    const auth = new google.auth.GoogleAuth({
      credentials: JSON.parse(process.env.GOOGLE_DRIVE_CREDENTIALS || '{}'),
      scopes: ['https://www.googleapis.com/auth/drive'],
    });

    return google.drive({ version: 'v3', auth });
  } catch (error) {
    console.error('Error initializing Google Drive:', error);
    throw error;
  }
};

// Save a base64 string to a temporary file
const saveBase64ToTempFile = async (base64String: string, filename: string): Promise<string> => {
  // Remove data:image/jpeg;base64, part if it exists
  const base64Data = base64String.replace(/^data:([A-Za-z-+/]+);base64,/, '');
  const buffer = Buffer.from(base64Data, 'base64');

  const tempPath = path.join(os.tmpdir(), filename);
  await fs.promises.writeFile(tempPath, buffer);
  return tempPath;
};

export const driveService = {
  // Upload a file to Google Drive from a base64 string
  uploadFile: async (
    base64String: string,
    originalFilename: string,
  ): Promise<{ fileId: string; webViewLink: string; filename: string }> => {
    try {
      const drive = initializeGoogleDrive();
      const folderId = process.env.GOOGLE_DRIVE_FOLDER_ID;

      if (!folderId) {
        throw new Error('Google Drive folder ID not configured');
      }

      // Create a safe filename
      const filename = `${Date.now()}_${originalFilename.replace(/[^a-zA-Z0-9._-]/g, '_')}`;

      // Save base64 to temp file
      const tempPath = await saveBase64ToTempFile(base64String, filename);

      // Upload file to Google Drive
      const response = await drive.files.create({
        requestBody: {
          name: filename,
          parents: [folderId],
        },
        media: {
          body: fs.createReadStream(tempPath),
        },
        fields: 'id,webViewLink',
      });

      // Make the file publicly accessible via link
      await drive.permissions.create({
        fileId: response.data.id!,
        requestBody: {
          role: 'reader',
          type: 'anyone',
        },
      });

      // Clean up temp file
      await fs.promises.unlink(tempPath);

      return {
        fileId: response.data.id!,
        webViewLink: response.data.webViewLink!,
        filename: originalFilename,
      };
    } catch (error) {
      console.error('Error uploading file to Google Drive:', error);
      throw error;
    }
  },

  // Upload a file to Google Drive from a URL
  uploadFileFromUrl: async (
    fileUrl: string,
    originalFilename: string,
  ): Promise<{ fileId: string; webViewLink: string; filename: string }> => {
    try {
      const drive = initializeGoogleDrive();
      const folderId = process.env.GOOGLE_DRIVE_FOLDER_ID;

      if (!folderId) {
        throw new Error('Google Drive folder ID not configured');
      }

      // Create a safe filename
      const filename = `${Date.now()}_${originalFilename.replace(/[^a-zA-Z0-9._-]/g, '_')}`;

      // Fetch the file from URL
      const response = await fetch(fileUrl);
      if (!response.ok) {
        throw new Error(`Failed to fetch file from URL: ${response.statusText}`);
      }

      const buffer = await response.arrayBuffer();
      const readable = new Readable();
      readable.push(Buffer.from(buffer));
      readable.push(null);

      // Upload file to Google Drive
      const uploadResponse = await drive.files.create({
        requestBody: {
          name: filename,
          parents: [folderId],
        },
        media: {
          body: readable,
        },
        fields: 'id,webViewLink',
      });

      // Make the file publicly accessible via link
      await drive.permissions.create({
        fileId: uploadResponse.data.id!,
        requestBody: {
          role: 'reader',
          type: 'anyone',
        },
      });

      return {
        fileId: uploadResponse.data.id!,
        webViewLink: uploadResponse.data.webViewLink!,
        filename: originalFilename,
      };
    } catch (error) {
      console.error('Error uploading file from URL to Google Drive:', error);
      throw error;
    }
  },
};
