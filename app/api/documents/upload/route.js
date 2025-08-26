import { NextResponse } from "next/server";
import { processDocument, generateEmbeddings } from "@/lib/document-processor";

export async function POST(request) {
  try {
    const formData = await request.formData();
    const files = formData.getAll("files");

    if (!files || files.length === 0) {
      console.error("No files provided in upload");
      return NextResponse.json({ error: "No files provided" }, { status: 400 });
    }

    const results = [];

    for (const file of files) {
      try {
        console.log(
          `Processing file: ${file.name}, type: ${file.type}, size: ${file.size} bytes`
        );

        // Validate file type
        const allowedTypes = ["application/pdf", "image/svg+xml"];
        if (!allowedTypes.includes(file.type)) {
          results.push({
            filename: file.name,
            error: "Unsupported file type. Only PDF and SVG files are allowed.",
          });
          console.warn(`Rejected file type for ${file.name}: ${file.type}`);
          continue;
        }

        // Validate file size (10MB max)
        const maxSize = 10 * 1024 * 1024; // 10MB
        if (file.size > maxSize) {
          results.push({
            filename: file.name,
            error: "File size exceeds 10MB limit.",
          });
          console.warn(
            `Rejected file size for ${file.name}: ${file.size} bytes`
          );
          continue;
        }

        // Extract buffer from uploaded file
        const buffer = Buffer.from(await file.arrayBuffer());

        // Extract text from document
        const extractedText = await processDocument(
          buffer,
          file.type,
          file.name
        );
        if (!extractedText || extractedText.trim().length === 0) {
          results.push({
            filename: file.name,
            error: "No text content found in document.",
          });
          console.warn(`No text extracted from ${file.name}`);
          continue;
        }

        console.log(
          `Extracted text length for ${file.name}: ${extractedText.length}`
        );

        // Generate embeddings and store
        const documentId = await generateEmbeddings(extractedText, {
          filename: file.name,
          type: file.type,
          size: file.size,
          uploadedAt: new Date().toISOString(),
        });

        results.push({
          filename: file.name,
          documentId: documentId,
          success: true,
          textLength: extractedText.length,
        });

        console.log(`Successfully processed and stored ${file.name}`);
      } catch (error) {
        console.error(`Error processing file ${file.name}:`, error);
        results.push({
          filename: file.name,
          error: error.message || "Failed to process document",
        });
      }
    }

    return NextResponse.json({ results });
  } catch (error) {
    console.error("Error in upload handler:", error);
    return NextResponse.json(
      { error: "Failed to process upload" },
      { status: 500 }
    );
  }
}
