import { NextResponse } from "next/server";

import { scrapeWebsite } from "@/lib/web-scraper";
import { generateEmbeddings } from "@/lib/document-processor";

export async function POST(request) {
  try {
    const { url } = await request.json();

    if (!url) {
      return NextResponse.json({ error: "URL is required" }, { status: 400 });
    }

    // Validate URL format
    try {
      new URL(url);
    } catch {
      return NextResponse.json(
        { error: "Invalid URL format" },
        { status: 400 }
      );
    }

    // Scrape website content
    const scrapedData = await scrapeWebsite(url);

    if (!scrapedData.text || scrapedData.text.trim().length === 0) {
      return NextResponse.json(
        { error: "No text content found on the webpage" },
        { status: 400 }
      );
    }

    // Generate embeddings and store
    const documentId = await generateEmbeddings(scrapedData.text, {
      filename: scrapedData.title || url,
      type: "text/html",
      url: url,
      title: scrapedData.title,
      uploadedAt: new Date().toISOString(),
    });

    return NextResponse.json({
      success: true,
      documentId: documentId,
      title: scrapedData.title,
      textLength: scrapedData.text.length,
      url: url,
    });
  } catch (error) {
    console.error("URL processing error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to process URL" },
      { status: 500 }
    );
  }
}
