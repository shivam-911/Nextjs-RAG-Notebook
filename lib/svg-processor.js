import { DOMParser } from '@xmldom/xmldom'

export function extractTextFromSVG(buffer) {
  try {
    const svgContent = buffer.toString('utf-8')
    const parser = new DOMParser()
    const doc = parser.parseFromString(svgContent, 'image/svg+xml')

    let extractedText = ''

    // Extract text from various SVG text elements
    const textElements = [
      ...Array.from(doc.getElementsByTagName('text')),
      ...Array.from(doc.getElementsByTagName('tspan')),
      ...Array.from(doc.getElementsByTagName('textPath'))
    ]

    textElements.forEach(element => {
      if (element.textContent) {
        extractedText += element.textContent.trim() + ' '
      }
    })

    // Also check for title and desc elements
    const titleElements = doc.getElementsByTagName('title')
    const descElements = doc.getElementsByTagName('desc')

    for (let i = 0; i < titleElements.length; i++) {
      if (titleElements[i].textContent) {
        extractedText += titleElements[i].textContent.trim() + ' '
      }
    }

    for (let i = 0; i < descElements.length; i++) {
      if (descElements[i].textContent) {
        extractedText += descElements[i].textContent.trim() + ' '
      }
    }

    // Clean up the text
    return extractedText
      .replace(/\s+/g, ' ')
      .trim()

  } catch (error) {
    console.error('Error processing SVG:', error)
    throw new Error('Failed to extract text from SVG file')
  }
}
