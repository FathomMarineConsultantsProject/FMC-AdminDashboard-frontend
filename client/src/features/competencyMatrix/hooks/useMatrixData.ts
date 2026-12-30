import { useState, useEffect } from 'react';

import api from '../../../config/axios';

import type { MatrixRow } from '../types';

// ============================================================
// MATRIX FILTER TYPES
// ============================================================

export interface MatrixFilters {

    department?: string;

    ship_id?: number | string;

    company_id?: string;

}

// ============================================================
// COMPETENCY MATRIX HOOK
// ============================================================

export const useMatrixData = (
    filters: MatrixFilters
) => {

    // ========================================================
    // 1. NORMALIZE FILTERS
    // ========================================================

    const companyId =

        filters.company_id === 'All Companies'

            ? undefined

            : filters.company_id;

    const shipId = filters.ship_id;

    const department = filters.department;

    // ========================================================
    // 2. REQUEST KEY
    // ========================================================

    const requestKey = JSON.stringify([

        companyId || '',

        shipId || '',

        department || ''

    ]);

    // ========================================================
    // 3. API STATE
    // ========================================================

    const [state, setState] = useState<{

        key: string;

        data: MatrixRow[];

        loading: boolean;

    }>({

        key: '',

        data: [],

        loading: true

    });

    // ========================================================
    // 4. FETCH COMPETENCY MATRIX
    // ========================================================

    useEffect(() => {

        let isMounted = true;

        const controller =
            new AbortController();

        const fetchMatrix = async () => {

            setState({

                key: requestKey,

                data: [],

                loading: true

            });

            try {

                const params: MatrixFilters = {};

                // ============================================
                // COMPANY FILTER
                // ============================================

                if (companyId) {

                    params.company_id = companyId;

                }

                // ============================================
                // VESSEL FILTER
                // ============================================

                if (
                    shipId !== undefined &&
                    shipId !== null &&
                    shipId !== ''
                ) {

                    params.ship_id = shipId;

                }

                // ============================================
                // DEPARTMENT FILTER
                // ============================================

                if (department) {

                    params.department = department;

                }

                // ============================================
                // FETCH DATA
                // ============================================

                const response = await api.get(

                    '/api/matrix',

                    {

                        params,

                        signal: controller.signal

                    }

                );

                if (isMounted) {

                    setState({

                        key: requestKey,

                        data: response.data.data || [],

                        loading: false

                    });

                }

            } catch (error) {

                if (
                    !isMounted ||
                    controller.signal.aborted
                ) {

                    return;

                }

                console.error(

                    'Failed to fetch matrix data:',

                    error

                );

                setState({

                    key: requestKey,

                    data: [],

                    loading: false

                });

            }

        };

        fetchMatrix();

        return () => {

            isMounted = false;

            controller.abort();

        };

    }, [

        companyId,

        shipId,

        department,

        requestKey

    ]);

    // ========================================================
    // 5. PREVENT STALE DATA
    // ========================================================

    if (state.key !== requestKey) {

        return {

            data: [],

            loading: true

        };

    }

    // ========================================================
    // 6. RETURN RESPONSE
    // ========================================================

    return {

        data: state.data,

        loading: state.loading

    };

};