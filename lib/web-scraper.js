import * as cheerio from "cheerio";

export async function scrapeWebsite(url) {
  try {
    const urlObj = new URL(url);

    // Timeout-safe fetch
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);

    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36",
        Accept:
          "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.5",
      },
    });

    clearTimeout(timeout);

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const html = await response.text();
    const $ = cheerio.load(html);

    // Remove unwanted elements
    $(
      "script, style, nav, footer, header, .navigation, .nav, .menu, .sidebar, .ad, .advertisement, .social-media"
    ).remove();

    // Title
    const title =
      $("title").text().trim() ||
      $("h1").first().text().trim() ||
      urlObj.hostname;

    // Try structured selectors first
    let content = "";
    const contentSelectors = [
      "main",
      '[role="main"]',
      ".main-content",
      ".content",
      ".post-content",
      ".article-content",
      ".entry-content",
      "article",
      ".container",
    ];

    for (const selector of contentSelectors) {
      const element = $(selector).first();
      if (element.length && element.text().trim().length > 200) {
        content = element.text();
        break;
      }
    }

    // Fallback: extract largest paragraph-like text
    if (!content) {
      const bodyText = $("body").text();
      content =
        bodyText
          .split("\n")
          .map((p) => p.trim())
          .filter((p) => p.length > 100)
          .sort((a, b) => b.length - a.length)[0] || bodyText;
    }

    // Clean text
    content = content.replace(/\s+/g, " ").replace(/\t/g, " ").trim();

    // Add meta description
    const description = $('meta[name="description"]').attr("content") || "";
    if (description) {
      content = description + "\n\n" + content;
    }

    if (!content || content.length < 50) {
      throw new Error("No significant content found on the webpage");
    }

    return {
      title,
      text: content,
      url,
    };
  } catch (error) {
    console.error("Error scraping website:", error);
    throw new Error(`Failed to scrape website: ${error.message}`);
  }
}
