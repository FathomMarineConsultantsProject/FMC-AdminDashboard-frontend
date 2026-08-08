import { toPng } from 'html-to-image';
import jsPDF from 'jspdf';

/**
 * Converts an HTML element to a downloadable PDF.
 * 
 * @param element The HTML element to capture (e.g., ref.current)
 * @param fileName The desired name for the downloaded PDF file
 */
export const exportElementToPDF = async (element: HTMLElement, fileName: string): Promise<void> => {
    try {
        // 1. Take the high-res screenshot
        const imgData = await toPng(element, { 
            quality: 1, 
            pixelRatio: 2, 
            backgroundColor: '#f8fafc' 
        });
        
        // 2. Convert HTML pixel dimensions to PDF millimeters (1px = ~0.264583mm)
        const pdfWidth = element.offsetWidth * 0.264583;
        const pdfHeight = element.offsetHeight * 0.264583;
        
        // 3. Create a CUSTOM sized PDF so absolutely nothing gets cut off
        const pdf = new jsPDF({
            orientation: pdfWidth > pdfHeight ? 'l' : 'p',
            unit: 'mm',
            format: [pdfWidth, pdfHeight] // Dynamically sizes the page to fit your exact content
        });
        
        // 4. Add the image and download
        pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
        pdf.save(fileName);
        
    } catch (error) {
        console.error("Failed to generate PDF:", error);
        throw new Error("Failed to export PDF");
    }
};