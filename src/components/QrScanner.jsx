import { useEffect, useRef } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { Camera, X } from 'lucide-react';

const QrScanner = ({ onScanSuccess, onClose }) => {
    const scannerRef = useRef(null);

    useEffect(() => {
        // Initialize scanner
        const html5QrcodeScanner = new Html5QrcodeScanner(
            "reader",
            { fps: 10, qrbox: {width: 250, height: 250} },
            /* verbose= */ false
        );

        html5QrcodeScanner.render(
            (decodedText) => {
                html5QrcodeScanner.clear();
                onScanSuccess(decodedText);
            },
            (error) => {
                // Ignore errors which happen when nothing is detected
            }
        );

        return () => {
            html5QrcodeScanner.clear().catch(error => {
                console.error("Failed to clear html5QrcodeScanner. ", error);
            });
        };
    }, [onScanSuccess]);

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-background/90 backdrop-blur-sm p-4">
            <div className="glass-panel max-w-md w-full rounded-2xl overflow-hidden shadow-2xl border border-gray-700">
                <div className="flex justify-between items-center p-4 border-b border-gray-800 bg-surface">
                    <h3 className="text-white font-bold flex items-center gap-2">
                        <Camera className="w-5 h-5 text-primary" /> Scan QR Code
                    </h3>
                    <button 
                        onClick={onClose}
                        className="text-gray-400 hover:text-white transition-colors"
                    >
                        <X className="w-6 h-6" />
                    </button>
                </div>
                
                <div className="p-4 bg-white qr-wrapper">
                    {/* The html5-qrcode library injects its UI here */}
                    <div id="reader" className="w-full"></div>
                </div>
                
                <div className="p-4 bg-surface text-center">
                    <p className="text-xs text-gray-400">Position the physical certificate's QR code within the frame to verify automatically.</p>
                </div>
            </div>

            <style>{`
                /* Some crude overrides to make html5-qrcode look better in dark mode */
                #reader { border: none !important; }
                #reader__scan_region { background: white; }
                #reader__dashboard_section_csr button {
                    background: #ec4899 !important;
                    color: white !important;
                    border: none !important;
                    padding: 8px 16px !important;
                    border-radius: 8px !important;
                    cursor: pointer !important;
                }
            `}</style>
        </div>
    );
};

export default QrScanner;
