# Google Drive Integration Setup

This guide will help you set up Google Drive integration for file attachments with the DJ Associates CRM.

## Step 1: Create a Google Cloud Project

1. Go to the [Google Cloud Console](https://console.cloud.google.com/).
2. Create a new project or select an existing one.
3. Note down the Project ID.

## Step 2: Enable the Google Drive API

1. In your Google Cloud project, go to "APIs & Services" > "Library".
2. Search for "Google Drive API" and enable it.

## Step 3: Create a Service Account

1. Go to "IAM & Admin" > "Service Accounts".
2. Click "Create Service Account".
3. Provide a name and description for the service account.
4. Grant the role "Storage Admin" to the service account.
5. Click "Done".

## Step 4: Create and Download Service Account Key

1. In the Service Accounts list, find your newly created service account.
2. Click on the three dots menu at the end of the row.
3. Select "Manage keys".
4. Click "Add Key" > "Create new key".
5. Choose JSON format and click "Create".
6. The key file will be downloaded to your computer.

## Step 5: Create a Folder in Google Drive

1. Go to [Google Drive](https://drive.google.com/).
2. Create a new folder where you want to store the product attachments.
3. Right-click on the folder and select "Share".
4. Add the service account email (from your key file) and give it "Editor" access.
5. Note down the folder ID (you can get this from the URL when you open the folder).

## Step 6: Configure Environment Variables

Add the following variables to your `.env` file:

```
# Google Drive for file uploads
# JSON credentials for service account, stringified (entire content of the JSON key file)
GOOGLE_DRIVE_CREDENTIALS='{"type":"service_account","project_id":"...","private_key_id":"...","private_key":"...","client_email":"...","client_id":"...","auth_uri":"...","token_uri":"...","auth_provider_x509_cert_url":"...","client_x509_cert_url":"..."}'
GOOGLE_DRIVE_FOLDER_ID=your_folder_id
```

Make sure to replace the placeholder values:

- `GOOGLE_DRIVE_CREDENTIALS`: Copy the entire contents of your service account JSON key file.
- `GOOGLE_DRIVE_FOLDER_ID`: The ID of the Google Drive folder you created.

## Troubleshooting

If you encounter any issues:

1. Ensure the Google Drive API is enabled in your Google Cloud project.
2. Verify that the service account has proper permissions on the Google Drive folder.
3. Check that your environment variables are correctly formatted.
4. Make sure the JSON key in the environment variable is properly escaped.
