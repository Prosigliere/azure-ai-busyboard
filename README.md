# Azure AI Foundry Showcase

An interactive Next.js application showcasing Azure AI Foundry capabilities including Speech Services, Language Services, and Document Intelligence.

## Features

- **Speech to Text**: Convert spoken audio into written text with high accuracy
- **Text to Speech**: Generate natural-sounding speech from text input
- **Named Entity Recognition**: Extract and classify entities from text (people, places, organizations)
- **Sentiment Analysis**: Analyze text to determine emotional tone and sentiment
- **Document Intelligence**: Extract structured data from documents, forms, and receipts

## Tech Stack

- **Framework**: Next.js 16 with App Router
- **Language**: TypeScript (strict mode)
- **Styling**: Tailwind CSS v4
- **UI Components**: shadcn/ui
- **State Management**: TanStack Query (React Query)
- **Form Handling**: React Hook Form with Zod validation
- **Azure SDKs**:
  - `@azure/ai-text-analytics` - Language and sentiment analysis
  - `microsoft-cognitiveservices-speech-sdk` - Speech services
  - `@azure/ai-form-recognizer` - Document intelligence

## Prerequisites

- Node.js 18+ and npm
- Azure subscription with the following services:
  - Azure AI Language Service
  - Azure Speech Service
  - Azure Document Intelligence (Form Recognizer)

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Azure Services

1. Go to [Azure Portal](https://portal.azure.com)
2. Create the following resources:
   - **Language Service**: For Named Entity Recognition and Sentiment Analysis
   - **Speech Service**: For Speech-to-Text and Text-to-Speech
   - **Document Intelligence**: For document analysis

### 3. Set Up Environment Variables

1. Copy `.env.example` to `.env.local`:
   ```bash
   cp .env.example .env.local
   ```

2. Fill in your Azure credentials in `.env.local`:
   ```bash
   AZURE_LANGUAGE_ENDPOINT=https://your-resource.cognitiveservices.azure.com/
   AZURE_LANGUAGE_KEY=your-key-here
   AZURE_SPEECH_KEY=your-speech-key-here
   AZURE_SPEECH_REGION=eastus
   AZURE_DOCUMENT_INTELLIGENCE_ENDPOINT=https://your-resource.cognitiveservices.azure.com/
   AZURE_DOCUMENT_INTELLIGENCE_KEY=your-key-here
   ```

### 4. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
ai-busyboard/
├── app/
│   ├── api/                          # API routes (Next.js route handlers)
│   │   ├── speech-to-text/
│   │   ├── text-to-speech/
│   │   ├── named-entity-recognition/
│   │   ├── sentiment-analysis/
│   │   └── document-intelligence/
│   ├── speech-to-text/               # Feature pages
│   ├── text-to-speech/
│   ├── named-entity-recognition/
│   ├── sentiment-analysis/
│   ├── document-intelligence/
│   ├── layout.tsx                    # Root layout with providers
│   ├── page.tsx                      # Dashboard homepage
│   └── providers.tsx                 # React Query provider
├── components/
│   ├── ui/                           # shadcn/ui components
│   │   ├── button.tsx
│   │   ├── card.tsx
│   │   ├── textarea.tsx
│   │   └── label.tsx
│   └── back-button.tsx               # Navigation component
├── lib/
│   ├── azure/                        # Azure SDK integrations
│   │   ├── speech.ts                 # Speech-to-text & text-to-speech
│   │   ├── language.ts               # NER & sentiment analysis
│   │   └── document-intelligence.ts  # Document analysis
│   ├── env.ts                        # Environment validation (Zod)
│   └── utils.ts                      # Utilities (cn helper)
└── .env.local                        # Your credentials (gitignored)
```

## Usage

### Speech to Text
1. Navigate to "Speech to Text" from the dashboard
2. Click "Start Recording" and speak into your microphone
3. Click "Stop Recording" to transcribe the audio
4. View the transcription result

### Text to Speech
1. Navigate to "Text to Speech" from the dashboard
2. Enter text in the textarea (up to 5000 characters)
3. Click "Generate Speech" to convert text to audio
4. Play the generated audio using the built-in player

### Named Entity Recognition
1. Navigate to "Named Entity Recognition" from the dashboard
2. Enter text containing names, places, organizations, dates, etc.
3. Click "Recognize Entities" to analyze
4. View extracted entities with categories and confidence scores

### Sentiment Analysis
1. Navigate to "Sentiment Analysis" from the dashboard
2. Enter text to analyze (reviews, feedback, social media posts, etc.)
3. Click "Analyze Sentiment" to process
4. View overall sentiment (positive/negative/neutral/mixed) with confidence scores
5. See sentence-by-sentence breakdown for longer texts

### Document Intelligence
1. Navigate to "Document Intelligence" from the dashboard
2. Select document type (Invoice, Receipt, ID Document, Business Card, or Layout)
3. Upload a document (PDF, PNG, JPG, JPEG, or TIFF)
4. Click "Analyze Document" to extract data
5. View extracted fields with confidence scores

## Building for Production

```bash
npm run build
npm start
```

## Environment Variables Reference

| Variable | Description | Example |
|----------|-------------|---------|
| `AZURE_LANGUAGE_ENDPOINT` | Language service endpoint URL | `https://myresource.cognitiveservices.azure.com/` |
| `AZURE_LANGUAGE_KEY` | Language service API key | `abc123def456...` |
| `AZURE_SPEECH_KEY` | Speech service API key | `ghi789jkl012...` |
| `AZURE_SPEECH_REGION` | Speech service region | `eastus`, `westus2`, etc. |
| `AZURE_DOCUMENT_INTELLIGENCE_ENDPOINT` | Document Intelligence endpoint URL | `https://myresource.cognitiveservices.azure.com/` |
| `AZURE_DOCUMENT_INTELLIGENCE_KEY` | Document Intelligence API key | `mno345pqr678...` |

## Code Style & Architecture

- **TypeScript Strict Mode**: Enabled with additional strict options
- **Server Components by Default**: Client components only when needed (`"use client"`)
- **API Routes**: Server-side Azure SDK calls for security
- **Form Validation**: Zod schemas with React Hook Form
- **Error Handling**: Comprehensive error boundaries and user feedback
- **Styling**: Tailwind CSS with `cn` utility for class merging

## Troubleshooting

### Environment Variable Errors
- Ensure all required variables are set in `.env.local`
- Verify URLs end with `/`
- Check that API keys are valid and not expired

### Microphone Access Issues
- Grant browser permission for microphone access
- Use HTTPS in production (required for microphone API)
- Check browser compatibility (Chrome, Edge, Safari)

### Azure API Errors
- Verify your Azure resources are in the same region
- Check API key permissions and quotas
- Ensure billing is set up correctly

## License

MIT
