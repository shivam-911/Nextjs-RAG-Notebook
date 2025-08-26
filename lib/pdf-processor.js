import PDFParser from 'pdf2json'

export async function extractTextFromPDF(buffer) {
  return new Promise((resolve, reject) => {
    const pdfParser = new PDFParser(null, 1)

    pdfParser.on('pdfParser_dataError', (errData) => {
      reject(new Error(`PDF parsing error: ${errData.parserError}`))
    })

    pdfParser.on('pdfParser_dataReady', (pdfData) => {
      try {
        let text = ''

        if (pdfData.Pages) {
          pdfData.Pages.forEach((page) => {
            if (page.Texts) {
              page.Texts.forEach((textItem) => {
                if (textItem.R) {
                  textItem.R.forEach((textRun) => {
                    if (textRun.T) {
                      text += decodeURIComponent(textRun.T) + ' '
                    }
                  })
                }
              })
              text += '\n' // Add newline after each page
            }
          })
        }

        // Clean up the text
        text = text
          .replace(/\s+/g, ' ')  // Replace multiple spaces with single space
          .replace(/\n\s*\n/g, '\n\n')  // Clean up multiple newlines
          .trim()

        resolve(text)
      } catch (error) {
        reject(error)
      }
    })

    pdfParser.parseBuffer(buffer)
  })
}
