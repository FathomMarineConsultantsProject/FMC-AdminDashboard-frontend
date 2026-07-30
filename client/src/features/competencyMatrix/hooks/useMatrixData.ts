import { useState, useEffect } from 'react';
import api from '../../../config/axios';
import { MatrixRow } from '../types';

export interface MatrixFilters {
    department?: string;
    ship_id?: number | string; 
}

//  Apply the interface to the parameter
export const useMatrixData = (filters: MatrixFilters) => {
    
    const [data, setData] = useState<MatrixRow[]>([]); 
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let isMounted = true; 

        const fetchMatrix = async () => {
            setLoading(true);
            try {
                //  Tell TypeScript that this object is allowed to hold our filter keys
                const params: MatrixFilters = {};
                
                if (filters.department) params.department = filters.department;
                if (filters.ship_id !== undefined && filters.ship_id !== '') {
                    params.ship_id = filters.ship_id;
                }
                const response = await api.get('/api/matrix', { params });

                if (isMounted) {
                    setData(response.data.data || []);
                }
            } catch (error) {
                console.error("Failed to fetch matrix data:", error);
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        };

        fetchMatrix();

        return () => {
            isMounted = false;
        };
    }, [filters.department, filters.ship_id]); 

    return { data, loading };
};