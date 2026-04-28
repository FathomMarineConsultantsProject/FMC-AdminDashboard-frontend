import React, { useState, useRef, useEffect } from 'react';
import { toPng } from 'html-to-image'; 
// Import your API function and the interface we created!
import { getMyCertificates } from './api'; 
import { MyCertificate } from './types';
const UserCertificates = () => {
  const [certificates, setCertificates] = useState<MyCertificate[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  const [certificateType, setCertificateType] = useState('All');
  const [status, setStatus] = useState('All');

  const certificateRef = useRef<HTMLDivElement>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [selectedCert, setSelectedCert] = useState<MyCertificate | null>(null);

  const [certToDownload, setCertToDownload] = useState<MyCertificate | null>(null);
  const [tempDob, setTempDob] = useState('');

  // Fetch real certificates on component mount
  useEffect(() => {
    const fetchCerts = async () => {
      try {
        setIsLoading(true);
        const data = await getMyCertificates();
        setCertificates(data);
      } catch (error) {
        console.error("Error loading certificates:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchCerts();
  }, []);

  // Filter based on the real backend keys (certificate_type and computed_status)
  const filteredCertificates = certificates.filter((cert) => {
    const matchesType = certificateType === 'All' || cert.certificate_type.toLowerCase() === certificateType.toLowerCase();
    const matchesStatus = status === 'All' || cert.computed_status.toLowerCase() === status.toLowerCase();
    return matchesStatus && matchesType;
  });

  // A helper function to format those ugly ISO timestamps from the backend into clean dates
  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString();
  };

  const initiateDownload = (cert: MyCertificate) => {
    setCertToDownload(cert);
    setTempDob(''); // Clear out any previous date
  };


  const confirmAndDownload = () => {
    if (!certToDownload) return;

    setDownloadingId(certToDownload.certificate_id);
    setSelectedCert(certToDownload);

    // Short delay to let the DOM update the DOB on the template
    setTimeout(async () => {
      if (certificateRef.current) {
        try {
          const dataUrl = await toPng(certificateRef.current, {
            pixelRatio: 2, 
          });

          const link = document.createElement('a');
          link.href = dataUrl;
          link.download = `${certToDownload.certificate_name.replace(/ /g, '_')}_Certificate.png`;
          
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
        } catch (error) {
          console.error("Failed to generate certificate", error);
          alert("Error downloading certificate.");
        } finally {
          // Reset everything so the modal closes and state is clean
          setDownloadingId(null);
          setSelectedCert(null);
          setCertToDownload(null);
        }
      }
    }, 150); 
  };

  return (
    <div className="p-6 md:p-10 bg-slate-50 min-h-screen font-sans text-slate-800 overflow-hidden relative">

      {/* Filters */}
      <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200 mb-6 flex flex-col sm:flex-row gap-6">
        <div className="flex-1 max-w-xs">
          <label className="block text-sm font-bold text-slate-700 mb-2">Filter By Type</label>
          <div className="relative">
            <select
              value={certificateType}
              onChange={(e) => setCertificateType(e.target.value)}
              className="w-full appearance-none bg-slate-50 border border-slate-300 text-slate-700 py-2.5 px-4 pr-8 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors cursor-pointer"
            >
              <option value="All">All Types</option>
              <option value="Course">Course</option>
              <option value="Training">Training</option>
              <option value="Assessment">Assessment</option>
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-500">
              <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
              </svg>
            </div>
          </div>
        </div>

        <div className="flex-1 max-w-xs">
          <label className="block text-sm font-bold text-slate-700 mb-2">Filter By Status</label>
          <div className="relative">
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full appearance-none bg-slate-50 border border-slate-300 text-slate-700 py-2.5 px-4 pr-8 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors cursor-pointer"
            >
              <option value="All">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Expired">Expired</option>
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-500">
              <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className='bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden'>
        <div className='overflow-x-auto'>
          <table className='w-full text-left border-collapse'>
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 text-sm uppercase tracking-wider">
                <th className="py-4 px-6 font-semibold">Certificate Name</th>
                <th className="py-4 px-6 font-semibold">Type</th>
                <th className="py-4 px-6 font-semibold">Issue Date</th>
                <th className="py-4 px-6 font-semibold">Expiry Date</th>
                <th className="py-4 px-6 font-semibold">Status</th>
                <th className="py-4 px-6 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-500">
                    Loading your certificates...
                  </td>
                </tr>
              ) : filteredCertificates.length > 0 ? (
                filteredCertificates.map((cert) => (
                  <tr key={cert.certificate_id} className="hover:bg-slate-50 transition-colors group">
                    <td className="py-4 px-6 font-medium text-slate-900">{cert.certificate_name}</td>
                    <td className="py-4 px-6 text-slate-600 capitalize">{cert.certificate_type}</td>
                    <td className="py-4 px-6 text-slate-600">{formatDate(cert.issue_date)}</td>
                    <td className="py-4 px-6 text-slate-600">{formatDate(cert.expiry_date)}</td>
                    <td className="py-4 px-6 text-slate-600">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold capitalize ${
                        cert.computed_status === 'active' 
                        ? 'bg-emerald-100 text-emerald-700 border border-emerald-200'
                        : 'bg-red-100 text-red-700 border border-red-200'
                      }`}>
                        {cert.computed_status === 'active' ? '✓ ' : '⚠ '}{cert.computed_status}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-right">
                      <button 
                        onClick={() => initiateDownload(cert)}
                        disabled={downloadingId === cert.certificate_id}
                        className="text-blue-600 hover:text-blue-800 font-medium text-sm transition-colors group-hover:opacity-100 focus:opacity-100 disabled:text-slate-400"
                      >
                        {downloadingId === cert.certificate_id ? 'Generating...' : 'Download ↓'}
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="py-12 text-center">
                    <div className="flex flex-col items-center justify-center text-slate-400">
                      <span className="text-4xl mb-3">📄</span>
                      <p className="text-lg font-medium">No certificates found</p>
                      <p className="text-sm mt-1">Try selecting different filters</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      {/* --- NEW: DOB INPUT MODAL --- */}
      {certToDownload && !downloadingId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm overflow-hidden">
            <div className="bg-slate-900 px-6 py-4 text-white flex justify-between items-center">
              <h3 className="font-bold">Required Information</h3>
              <button onClick={() => setCertToDownload(null)} className="text-slate-400 hover:text-white">✕</button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Candidate's Date of Birth</label>
                <input 
                  type="date"
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-blue-500"
                  value={tempDob}
                  onChange={(e) => setTempDob(e.target.value)}
                />
              </div>
              <button 
                onClick={confirmAndDownload}
                disabled={!tempDob}
                className="w-full py-2.5 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-500 disabled:opacity-50"
              >
                Confirm & Download
              </button>
            </div>
          </div>
        </div>
      )}
      {/* --- INVISIBLE CERTIFICATE TEMPLATE --- */}
      <div className="absolute left-[-9999px] top-[-9999px]">
          <div 
            ref={certificateRef} 
            className="relative shrink-0" 
            style={{
                width: '800px',
                height: '1131px',
                backgroundColor: '#ffffff',
                backgroundImage: "url('/images/fmcCerti2.png')", 
                backgroundSize: '100% 100%',
                backgroundPosition: 'center',
                backgroundRepeat: 'no-repeat'
            }}
          >
             {selectedCert && (
                 <>
                    {/* Unique Certificate UID */}
                    <div className="absolute top-[47px] left-[230px] text-sm font-bold tracking-wider" style={{ color: '#1e293b' }}>
                        {selectedCert.certificate_uid}
                    </div>

                    {/* Course Name */}
                    <div className="absolute top-[420px] w-full text-center text-3xl font-bold uppercase" style={{ color: '#0f172a' }}>
                        {selectedCert.certificate_name}
                    </div>

                    {/* Main Candidate Name */}
                    <div className="absolute top-[220px] left-[315px] text-xl font-bold uppercase" style={{ color: '#0f172a' }}>
                        {selectedCert.full_name_snapshot}
                    </div>

                    {/* Date of Birth (Hardcoded or add to API later) */}
                    <div className="absolute top-[260px] left-[315px] text-lg font-bold" style={{ color: '#0f172a' }}>
                        {tempDob ? formatDate(tempDob) : 'N/A'}
                    </div>

                    {/* Seafarer ID */}
                    <div className="absolute top-[305px] left-[370px] text-lg font-bold" style={{ color: '#0f172a' }}>
                        {selectedCert.seafarer_id_snapshot || 'N/A'}
                    </div>

                    {/* Percentage/Score */}
                    <div className="absolute top-[340px] left-[320px] text-lg font-bold" style={{ color: '#0f172a' }}>
                        {selectedCert.score}
                    </div>

                    {/* Completion Date */}
                    <div className="absolute top-[335px] left-[460px] text-lg font-bold" style={{ color: '#0f172a' }}>
                        {formatDate(selectedCert.completion_date)}
                    </div>

                    {/* Issue Date */}
                    <div className="absolute top-[615px] left-[240px] text-base font-bold" style={{ color: '#0f172a' }}>
                        {formatDate(selectedCert.issue_date)}
                    </div>

                    {/* Expiry Date */}
                    <div className="absolute top-[615px] left-[585px] text-base font-bold" style={{ color: '#0f172a' }}>
                        {formatDate(selectedCert.expiry_date)}
                    </div>

                    {/* Candidate Signature Name */}
                    <div className="absolute top-[720px] left-[120px] text-lg font-bold uppercase" style={{ color: '#0f172a' }}>
                        {selectedCert.full_name_snapshot}
                    </div>
                 </>
             )}
          </div>
      </div>

    </div>
  )
}

export default UserCertificates;