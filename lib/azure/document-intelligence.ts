import {
  DocumentAnalysisClient,
  AzureKeyCredential,
} from "@azure/ai-form-recognizer";

export interface DocumentField {
  name: string;
  value: string | number | Date | null;
  confidence: number;
  type: string;
}

export interface DocumentResult {
  docType: string;
  fields: DocumentField[];
  confidence: number;
}

export function createDocumentClient(
  endpoint: string,
  key: string
): DocumentAnalysisClient {
  return new DocumentAnalysisClient(endpoint, new AzureKeyCredential(key));
}

export async function analyzeDocument(
  file: Blob,
  modelId: string,
  endpoint: string,
  key: string
): Promise<DocumentResult> {
  const client = createDocumentClient(endpoint, key);
  const buffer = await file.arrayBuffer();

  console.log("Analyzing document with model:", modelId);
  
  const poller = await client.beginAnalyzeDocument(modelId, buffer);
  const result = await poller.pollUntilDone();

  console.log("Analysis result:", JSON.stringify(result, null, 2));

  // Layout model doesn't return documents, only pages with content
  if (modelId === "prebuilt-layout") {
    const fields: DocumentField[] = [];
    
    // Extract text content from pages
    if (result.content) {
      fields.push({
        name: "Content",
        value: result.content,
        confidence: 1,
        type: "string",
      });
    }
    
    // Extract tables if any
    if (result.tables && result.tables.length > 0) {
      result.tables.forEach((table: any, index: number) => {
        fields.push({
          name: `Table ${index + 1}`,
          value: `${table.rowCount} rows × ${table.columnCount} columns`,
          confidence: 1,
          type: "table",
        });
      });
    }
    
    return {
      docType: "layout",
      fields,
      confidence: 1,
    };
  }

  if (!result.documents || result.documents.length === 0) {
    throw new Error("No documents found in the analysis result");
  }

  const document = result.documents[0];
  const fields: DocumentField[] = [];

  if (document?.fields) {
    for (const [name, field] of Object.entries(document.fields)) {
      // Extract value based on field kind
      let value: string | number | Date | null = null;
      
      if (field) {
        if (field.kind === "array" && "values" in field) {
          // Handle arrays (like ContactNames, Emails, etc.)
          const arrayValues = field.values?.map((item: any) => {
            if (item.kind === "object" && item.properties) {
              // For nested objects like ContactNames with FirstName/LastName
              return Object.entries(item.properties)
                .map(([key, val]: [string, any]) => `${key}: ${val.value || val.content || "N/A"}`)
                .join(", ");
            } else if (item.value !== undefined) {
              return item.value;
            } else if (item.content !== undefined) {
              return item.content;
            }
            return "N/A";
          }) || [];
          
          value = arrayValues.length > 0 ? arrayValues.join(" | ") : null;
        } else if (field.kind === "string" && "value" in field) {
          value = field.value as string;
        } else if (field.kind === "number" && "value" in field) {
          value = field.value as number;
        } else if (field.kind === "date" && "value" in field) {
          value = field.value as Date;
        } else if (field.kind === "phoneNumber" && "value" in field) {
          value = field.value as string;
        } else if ("content" in field) {
          value = field.content as string;
        }
      }

      fields.push({
        name,
        value,
        confidence: field?.confidence ?? 0,
        type: field?.kind ?? "unknown",
      });
    }
  }

  return {
    docType: document?.docType ?? "unknown",
    fields,
    confidence: document?.confidence ?? 0,
  };
}

// Predefined model IDs
export const DOCUMENT_MODELS = {
  INVOICE: "prebuilt-invoice",
  RECEIPT: "prebuilt-receipt",
  ID_DOCUMENT: "prebuilt-idDocument",
  BUSINESS_CARD: "prebuilt-businessCard",
  LAYOUT: "prebuilt-layout",
} as const;