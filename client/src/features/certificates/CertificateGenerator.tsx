import React, { useRef, useState } from 'react';
import html2canvas from 'html2canvas';

const CertificateGenerator = () => {
    // 1. Create a reference to target the certificate div
    const certificateRef = useRef<HTMLDivElement>(null);
    const [isDownloading, setIsDownloading] = useState(false);

    // Dummy data matching the exact fields on the FMC template
    const certificateData = {
        certNo: "FMC-2026-0892",
        name: "Capt. Rajesh Kumar",
        dob: "12 / 05 / 1985",
        seafarerId: "IND-99887766",
        percentage: "94",
        completionDate: "15 April 2026",
        issueDate: "21 April 2026",
        expiryDate: "21 April 2031",
    };

    // 2. The function that handles the download
    const handleDownload = async () => {
        if (!certificateRef.current) return;
        setIsDownloading(true);
        
        try {
            // Take a "screenshot" of the certificate div
            const canvas = await html2canvas(certificateRef.current, {
                scale: 2, // High resolution for printing
                useCORS: true, // Crucial for Vercel deployment
            });

            // Convert the canvas to a PNG image
            const image = canvas.toDataURL("image/png", 1.0);
            
            // Create a temporary link to trigger the download
            const link = document.createElement('a');
            link.href = image;
            link.download = `Certificate_${certificateData.certNo}.png`;
            
            // Append, click, and remove the link
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        } catch (error) {
            console.error("Error generating certificate:", error);
            alert("Failed to download certificate.");
        } finally {
            setIsDownloading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-800 p-8 flex flex-col items-center overflow-auto font-sans">
            
            {/* DOWNLOAD BUTTON */}
            <div className="mb-6 text-center">
                <h1 className="text-white text-2xl font-bold mb-4">Certificate Generator</h1>
                <button 
                    onClick={handleDownload}
                    disabled={isDownloading}
                    className="px-8 py-3 bg-blue-600 text-white font-bold rounded-lg shadow-lg hover:bg-blue-500 disabled:opacity-50 transition-all flex items-center gap-2 mx-auto"
                >
                    {isDownloading ? 'Generating...' : 'Download Certificate ↓'}
                </button>
            </div>

            {/* THE CERTIFICATE CONTAINER
                This uses portrait dimensions for your A4 template.
            */}
            <div 
                ref={certificateRef} 
                className="relative bg-white shadow-2xl shrink-0"
                style={{
                    width: '800px',
                    height: '1131px',
                    backgroundImage: "url('/images/fmcCerti4.png')", // Pointing to your specific image
                    backgroundSize: '100% 100%',
                    backgroundPosition: 'center',
                    backgroundRepeat: 'no-repeat'
                }}
            >
                {/* SUPERIMPOSED TEXT 
                    Adjust the 'top-[px]' and 'left-[px]' values to perfectly align 
                    with the blank lines on your image!
                */}
                
                {/* Certificate No. */}
                <div className="absolute top-[52px] left-[230px] text-sm font-bold text-slate-800 tracking-wider">
                    {certificateData.certNo}
                </div>

                {/* Candidate Name */}
                <div className="absolute top-[230px] left-[380px] text-xl font-bold text-slate-900 uppercase">
                    {certificateData.name}
                </div>

                {/* Date of Birth */}
                <div className="absolute top-[275px] left-[210px] text-lg font-bold text-slate-900">
                    {certificateData.dob}
                </div>

                {/* National Database of Seafarers */}
                <div className="absolute top-[320px] left-[430px] text-lg font-bold text-slate-900">
                    {certificateData.seafarerId}
                </div>

                {/* Percentage */}
                <div className="absolute top-[363px] left-[390px] text-lg font-bold text-slate-900">
                    {certificateData.percentage}%
                </div>

                {/* Completion Date */}
                <div className="absolute top-[363px] left-[650px] text-lg font-bold text-slate-900">
                    {certificateData.completionDate}
                </div>

                {/* Issue Date */}
                <div className="absolute top-[635px] left-[240px] text-base font-bold text-slate-900">
                    {certificateData.issueDate}
                </div>

                {/* Expiry Date */}
                <div className="absolute top-[635px] left-[715px] text-base font-bold text-slate-900">
                    {certificateData.expiryDate}
                </div>

            </div>
        </div>
    );
};

export default CertificateGenerator;