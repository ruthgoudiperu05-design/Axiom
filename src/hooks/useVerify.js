import { useState } from 'react';
import { CertificateService } from '../services/api';
import toast from 'react-hot-toast';

export const useVerify = () => {
    const [isLoading, setIsLoading] = useState(false);
    const [result, setResult] = useState(null);
    const [error, setError] = useState(null);

    const verify = async (certificateId) => {
        setIsLoading(true);
        setError(null);
        setResult(null);
        
        try {
            const response = await CertificateService.verifyCertificate(certificateId);
            setResult(response);
            toast.success("Certificate verified securely on-chain!");
            return response;
        } catch (err) {
            const errMsg = err.error || err.message || "Unknown Verification Error";
            setError(errMsg);
            toast.error(errMsg);
            console.error("Verification Error:", err);
            return null;
        } finally {
            setIsLoading(false);
        }
    };

    return { verify, isLoading, result, error, setResult };
};
