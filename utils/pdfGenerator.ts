import { jsPDF } from "jspdf";
import { BookSettings, ColoringPage } from "../types";

export const generateBookPDF = (settings: BookSettings, pages: ColoringPage[]) => {
  const doc = new jsPDF({
    orientation: settings.orientation,
    unit: "mm",
    format: settings.paperSize,
  });

  const width = doc.internal.pageSize.getWidth();
  const height = doc.internal.pageSize.getHeight();

  // Helper to get responsive vertical spacing
  const getY = (percentage: number) => height * percentage;

  // --- COVER PAGE ---
  doc.setFillColor(255, 250, 240); // Very light warm white
  doc.rect(0, 0, width, height, "F");

  // Check if we have a generated cover image
  const coverImageToUse = settings.generatedCoverImage || settings.coverPhoto;

  if (coverImageToUse) {
    try {
      const imgProps = doc.getImageProperties(coverImageToUse);
      const imgRatio = imgProps.width / imgProps.height;
      
      // Calculate responsive image size
      // Target about 50-60% of page width, or adjust if landscape
      const targetWidth = settings.orientation === 'landscape' ? width * 0.4 : width * 0.7;
      const targetHeight = targetWidth / imgRatio;
      
      const xPos = (width - targetWidth) / 2;
      const yPos = getY(0.25); // Start 25% down

      // Draw the image
      doc.addImage(coverImageToUse, "PNG", xPos, yPos, targetWidth, targetHeight);
      
      // Add a nice border around the image
      doc.setDrawColor(234, 88, 12); // Brand color
      doc.setLineWidth(1);
      doc.rect(xPos, yPos, targetWidth, targetHeight);

    } catch (e) {
      console.warn("Could not add cover photo to PDF", e);
    }
  }

  // Title Overlay (Top)
  doc.setFont("helvetica", "bold");
  // Adjust font size based on width
  const titleSize = width > 200 ? 40 : 30; 
  doc.setFontSize(titleSize);
  doc.setTextColor(234, 88, 12); // brand-600
  doc.text(`${settings.childName}'s`, width / 2, getY(0.12), { align: "center" });
  
  doc.setFontSize(titleSize * 0.7);
  doc.setTextColor(60, 60, 60);
  doc.text("Coloring Book", width / 2, getY(0.18), { align: "center" });

  // Theme at bottom
  doc.setFontSize(14);
  doc.setFont("helvetica", "italic");
  doc.setTextColor(100);
  doc.text(`A ${settings.style} adventure: ${settings.theme}`, width / 2, height - 15, { align: "center" });


  // --- COLORING PAGES ---
  pages.forEach((page, index) => {
    if (page.status === 'completed' && page.imageUrl) {
      doc.addPage();
      
      // Margin
      const margin = 15;
      
      // Simple border
      doc.setDrawColor(200);
      doc.setLineWidth(0.5);
      doc.rect(margin/2, margin/2, width - margin, height - margin);
      
      // Page number height reserved space
      const pageNumHeight = 10;
      
      // Max image area
      const maxImgW = width - (margin * 2);
      const maxImgH = height - (margin * 2) - pageNumHeight; 

      // We want to fit the image within maxImgW x maxImgH while maintaining aspect ratio.
      // Generated images are usually square (1:1).
      
      let finalW = maxImgW;
      let finalH = maxImgW;

      // If page is landscape or short, height might be the constraint
      if (finalH > maxImgH) {
        finalH = maxImgH;
        finalW = finalH; // Assuming 1:1 image
      }

      const xPos = (width - finalW) / 2;
      const yPos = (height - finalH - pageNumHeight) / 2; // Center vertically in available space

      doc.addImage(page.imageUrl, "PNG", xPos, yPos, finalW, finalH);

      // Page Number
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.setTextColor(150);
      doc.text(`Page ${index + 1}`, width / 2, height - 10, { align: "center" });
    }
  });

  doc.save(`${settings.childName.replace(/\s+/g, '_')}_Coloring_Book.pdf`);
};