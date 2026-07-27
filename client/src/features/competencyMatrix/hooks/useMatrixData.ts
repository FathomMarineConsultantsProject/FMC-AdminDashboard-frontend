import { useState, useEffect } from 'react';
import api from '../../../config/axios';
import { MatrixRow } from '../types';

export interface MatrixFilters {
    department?: string;
    category?: string;
    ship_id?: number | string; 
}

// 2. Apply the interface to the parameter
export const useMatrixData = (filters: MatrixFilters) => {
    // 3. (Optional but recommended) Give useState a type, otherwise it defaults to never[]
    const [data, setData] = useState<MatrixRow[]>([]); 
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let isMounted = true; 

        const fetchMatrix = async () => {
            setLoading(true);
            try {
                // 4. Tell TypeScript that this object is allowed to hold our filter keys
                const params: MatrixFilters = {};
                
                if (filters.department) params.department = filters.department;
                if (filters.category) params.category = filters.category;
                if (filters.ship_id) params.ship_id = filters.ship_id;

                const response = await api.get('/api/matrix', { params });

                if (isMounted) {
                    setData(response.data);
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
    }, [filters]); 

    return { data, loading };
};