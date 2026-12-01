import { exportImages } from 'C:/Users/Administrator/Music/Prrojects/pdf_extract/node_modules/pdf-export-images/dist/index.js'

async function extract() {
    try {
        console.log("Extracting PDF 1...");
        await exportImages('C:/Users/Administrator/Downloads/Documents/5 things to do in Ilaro, Ogun State.pdf', 'C:/Users/Administrator/Music/Prrojects/oapartment/public/blog/pdf2');
        console.log("Extracting PDF 2...");
        await exportImages('C:/Users/Administrator/Downloads/Documents/Best Shortlet in Ilaro_ Why The O\' Apartments Is a Top Choice for Your Stay.pdf', 'C:/Users/Administrator/Music/Prrojects/oapartment/public/blog/pdf1');
        console.log("Extraction complete!");
    } catch (e) {
        console.error(e);
    }
}

extract();
