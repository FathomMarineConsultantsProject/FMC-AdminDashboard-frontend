
import { useEffect, useState } from "react";
import { checkGoogleStatus, getGoogleConnectUrl, checkZoomStatus, getZoomConnectUrl, checkTeamsStatus, getTeamsConnectUrl } from "../api";


export const usePlatformAuth = (platform: string)=>{

    const [isChecking, setIsChecking] = useState(false);

    const [isConnected, setIsConnected] = useState(true);

    useEffect(()=>{
        const verifyStatus = async()=>{
            setIsChecking(true);
            try {
                if(platform==='google')
                {
                    const status = await checkGoogleStatus();
                    setIsConnected(status.connected);
                }
                else if(platform==='zoom')
                {
                    const status = await checkZoomStatus();
                    setIsConnected(status.connected);
                }
                else if(platform==='teams')
                {
                    const status = await checkTeamsStatus();
                    setIsConnected(status.connected);
                }
            } catch (error) {
                console.error(`Error checking ${platform} status:`, error);
                setIsConnected(false);
            } finally{
                setIsChecking(false);
            }
            
        }
        if(platform)
        {
            verifyStatus();
        }
    },[platform]);

    const handleConnect = async()=>{
        try {
            if(platform === 'google')
            {
                const res = await getGoogleConnectUrl();
                if(res.url) window.location.href = res.url;
            }
            else if(platform==='zoom')
            {
                const res = await getZoomConnectUrl();
                if (res.url) window.location.href = res.url;
            }
            else if(platform==='teams')
            {
                const res = await getTeamsConnectUrl();
                if (res.url) window.location.href = res.url;
            }
        } catch (error) {
            alert(`Failed to get connection URL for ${platform}. Please try again.`);
            console.error("An unexpected error occurred:", error);
        }
    };
    return {isConnected, isChecking, handleConnect}
}