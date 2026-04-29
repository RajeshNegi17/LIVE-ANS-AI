# Live Answer AI Project

This project consists of three parts: a phone app for capturing screens, an AWS Lambda function for processing images and extracting Q&A, and a Next.js app for displaying live Q&A.

## Setup

### Phone App
1. Open `phone-app/index.html` in a browser that supports camera access.
2. Update `config.js` with your AWS API Gateway URL and session ID.
3. Click "Start Capturing" to begin auto-capturing frames every 5 seconds.

### Lambda Function
1. Deploy the `lambda/` folder to AWS Lambda.
2. Ensure the Lambda has permissions for Bedrock, DynamoDB.
3. Set up API Gateway to trigger the Lambda.

### Vercel App
1. Copy `.env.local.example` to `.env.local` and fill in your AWS credentials.
2. Run `npm install` then `npm run dev` to start the development server.
3. The app will poll for Q&A every 5 seconds and display them.

## Troubleshooting
- Ensure CORS is enabled on API Gateway for the phone app.
- Check AWS permissions for Lambda.
- For Vercel deployment, set environment variables in Vercel dashboard.