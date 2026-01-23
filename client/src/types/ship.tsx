export interface Ships {
    ship_id: string;
    ship_name: string;
    imo_number: string;
    flag: string;
    class: string;
    owner: string;
    company_id: string | number;
    company_name?: string;
    validity?: string;
    ship_type?: string;
}

export interface NewShip {
    name: string;
    ImoNumber: string;
    flag: string;
    class: string;
    owner: string;
    validity: string;
    shipType: string;
    companyId?: string | number;
}