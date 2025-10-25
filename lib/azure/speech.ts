import * as sdk from "microsoft-cognitiveservices-speech-sdk";

/**
 * SSML Lexicon Usage:
 * 
 * 1. Create a PLS (Pronunciation Lexicon Specification) XML file
 * 2. Host it publicly (e.g., in /public/lexicons/custom.pls)
 * 3. Pass the full URL as lexiconUri option
 * 
 * Example lexicon file (custom.pls):
 * <?xml version="1.0" encoding="UTF-8"?>
 * <lexicon version="1.0" 
 *   xmlns="http://www.w3.org/2005/01/pronunciation-lexicon"
 *   alphabet="ipa" xml:lang="en-US">
 *   <lexeme>
 *     <grapheme>Azure</grapheme>
 *     <phoneme>ˈæʒər</phoneme>
 *   </lexeme>
 *   <lexeme>
 *     <grapheme>SQL</grapheme>
 *     <phoneme>ˈsiːkwəl</phoneme>
 *   </lexeme>
 * </lexicon>
 * 
 * Usage:
 * textToSpeech({
 *   text: "Welcome to Azure SQL",
 *   lexiconUri: "https://yourdomain.com/lexicons/custom.pls"
 * }, key, region)
 */

export interface SpeechToTextResult {
  text: string;
  confidence: number;
  duration: number;
}

export interface TextToSpeechOptions {
  text: string;
  voice?: string | undefined;
  rate?: string | undefined;
  pitch?: string | undefined;
  useSSML?: boolean | undefined;
  lexiconUri?: string | undefined;
}

export function createSpeechConfig(key: string, region: string): sdk.SpeechConfig {
  return sdk.SpeechConfig.fromSubscription(key, region);
}

export async function speechToText(
  audioBlob: Blob,
  key: string,
  region: string
): Promise<SpeechToTextResult> {
  const speechConfig = createSpeechConfig(key, region);
  speechConfig.speechRecognitionLanguage = "en-US";

  const audioBuffer = await audioBlob.arrayBuffer();
  const audioBytes = new Uint8Array(audioBuffer);
  
  console.log("Audio blob size:", audioBlob.size);
  console.log("Audio blob type:", audioBlob.type);
  console.log("Audio buffer length:", audioBytes.length);
  
  // Create a push stream (let SDK auto-detect format)
  const pushStream = sdk.AudioInputStream.createPushStream();
  
  // Push the audio data to the stream
  pushStream.write(audioBytes.buffer);
  pushStream.close();
  
  const audioConfig = sdk.AudioConfig.fromStreamInput(pushStream);
  const recognizer = new sdk.SpeechRecognizer(speechConfig, audioConfig);

  return new Promise((resolve, reject) => {
    recognizer.recognizeOnceAsync(
      (result) => {
        console.log("Recognition result reason:", result.reason);
        console.log("Recognition result:", result);
        
        if (result.reason === sdk.ResultReason.RecognizedSpeech) {
          resolve({
            text: result.text,
            confidence: 1.0,
            duration: result.duration / 10000000, // Convert to seconds
          });
        } else if (result.reason === sdk.ResultReason.NoMatch) {
          reject(new Error("No speech could be recognized. Please try speaking more clearly."));
        } else if (result.reason === sdk.ResultReason.Canceled) {
          const cancellation = sdk.CancellationDetails.fromResult(result);
          reject(new Error(`Speech recognition canceled: ${cancellation.reason} - ${cancellation.errorDetails}`));
        } else {
          reject(new Error(`Speech recognition failed: ${result.errorDetails || result.reason}`));
        }
        recognizer.close();
      },
      (error) => {
        console.error("Recognition error:", error);
        recognizer.close();
        reject(error);
      }
    );
  });
}

export async function textToSpeech(
  options: TextToSpeechOptions,
  key: string,
  region: string
): Promise<ArrayBuffer> {
  const speechConfig = createSpeechConfig(key, region);
  speechConfig.speechSynthesisVoiceName = options.voice || "en-US-JennyNeural";

  const synthesizer = new sdk.SpeechSynthesizer(speechConfig);

  // Build SSML if requested or if lexicon is provided
  let textToSpeak = options.text;
  if (options.useSSML || options.lexiconUri) {
    textToSpeak = buildSSML(options);
    console.log("Generated SSML:", textToSpeak);
  }

  return new Promise((resolve, reject) => {
    const speakMethod = options.useSSML || options.lexiconUri 
      ? synthesizer.speakSsmlAsync.bind(synthesizer)
      : synthesizer.speakTextAsync.bind(synthesizer);

    speakMethod(
      textToSpeak,
      (result) => {
        if (result.reason === sdk.ResultReason.SynthesizingAudioCompleted) {
          resolve(result.audioData);
        } else {
          reject(new Error(`Speech synthesis failed: ${result.errorDetails}`));
        }
        synthesizer.close();
      },
      (error) => {
        synthesizer.close();
        reject(error);
      }
    );
  });
}

function buildSSML(options: TextToSpeechOptions): string {
  const voice = options.voice || "en-US-JennyNeural";
  const rate = options.rate || "medium";
  const pitch = options.pitch || "medium";

  let ssml = `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="en-US">`;
  ssml += `<voice name="${voice}">`;
  ssml += `<prosody rate="${rate}" pitch="${pitch}">`;
  
  // Apply custom pronunciations inline (since lexicon files need public hosting)
  let processedText = options.text;
  if (options.lexiconUri) {
    // Define custom pronunciations inline
    const pronunciations: Record<string, string> = {
      // "Betenbough": '<phoneme alphabet="ipa" ph="bi.ɾən.boʊ">Betenbough</phoneme>',
      "Azure": '<phoneme alphabet="ipa" ph="ˈæʒər">Azure</phoneme>',
      "SQL": '<phoneme alphabet="ipa" ph="ˈsiːkwəl">SQL</phoneme>',
    };
    
    // Replace words with phoneme tags (case-insensitive)
    for (const [word, phonemeTag] of Object.entries(pronunciations)) {
      const regex = new RegExp(`\\b${word}\\b`, "gi");
      processedText = processedText.replace(regex, phonemeTag);
    }
  }
  
  ssml += processedText;
  ssml += `</prosody></voice></speak>`;
  
  return ssml;
}