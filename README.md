# QRIS Watcher

**QRIS Watcher** is an Android app that listens for QRIS (QR code payment) notifications and sends the payment data to a specified server.

## Setup

1. Clone the repo  
2. Install dependencies  
   ```bash
   yarn install
   ```
3. Setup environment variables (see [Configuration](#configuration))  
4. Run
   ```bash
   yarn start
   ```

## Configuration

Create a `.env` file in the root directory:

```env
QRIS_APP_ID=com.example
QRIS_APP_TITLE=Payment Received
WEBHOOK_URL=https://example.com
```

- `QRIS_APP_ID`: The Android package name of the target QRIS payment app to listen to notifications from.
- `QRIS_APP_TITLE`: The notification title used to identify QRIS payment messages.
- `WEBHOOK_URL`: Your backend endpoint to receive the payment data.