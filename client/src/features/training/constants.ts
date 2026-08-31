


export const GROUPED_SHIP_RANKS = {
    "Senior Management": [
        "Master",
        "Chief Officer",
        "Chief Engineer",
        "Second Engineer"
    ],
    "Operational Level": [
        "Second Officer",
        "Third Officer",
        "Junior Officer",
        "Third Engineer",
        "Fourth Engineer",
        "Junior Engineer",
        "Electro-Technical Officer (ETO)",
        "Deck Cadet",
        "Engine Cadet"
    ],
    "Support Level": [
        "Bosun",
        "Pumpman",
        "Fitter",
        "Able Seaman (AB)",
        "Ordinary Seaman (OS)",
        "Motorman / Oiler",
        "Wiper",
        "Trainee Oiler / Wiper",
        "Chief Cook / Chief Steward",
        "Second Cook",
        "Steward",
        "Messman / Galley Utility"
    ]
};

// Dynamically generate the flat array so your existing code doesn't break!
export const SHIP_RANKS: string[] = [
    ...GROUPED_SHIP_RANKS["Senior Management"],
    ...GROUPED_SHIP_RANKS["Operational Level"],
    ...GROUPED_SHIP_RANKS["Support Level"]
];

// (Keep your existing SHIP_TYPES array right below this)
export const GROUPED_SHIP_TYPES = {
    "Tanker": [
        "Oil Tanker",
        "Product Tanker",
        "Chemical Tanker",
        "Bunker Tanker"
    ],
    "Gas Carrier": [
        "LNG Carrier",
        "LPG Carrier"
    ],
    "Dry Bulk": [
        "Bulk Carrier",
        "Cement Carrier"
    ],
    "General and Project Cargo": [
        "General Cargo Ship",
        "Multipurpose Vessel",
        "Heavy Lift Vessel"
    ],
    "Container and Refrigerated Cargo": [
        "Container Ship",
        "Reefer Vessel"
    ],
    "Ro-Ro and Vehicle Carrier": [
        "Ro-Ro Vessel",
        "PCTC / Car Carrier"
    ],
    "Passenger": [
        "Passenger Ship",
        "Cruise Ship"
    ],
    "Offshore Support": [
        "Offshore Support Vessel",
        "Anchor Handling Tug Supply Vessel",
        "Platform Supply Vessel"
    ],
    "Offshore Construction": [
        "Cable Laying Vessel",
        "Pipe Laying Vessel"
    ],
    "Port, Harbour and Inland": [
        "Tug Boat",
        "Dredger"
    ],
    "Specialised Cargo": [
        "Livestock Carrier"
    ],
    "Fishing": [
        "Fishing Vessel"
    ],
    "Research and Survey": [
        "Research Vessel"
    ],
    "Naval and Government": [
        "Naval Vessel"
    ]
};

// Dynamically generate the flat array for Ship Types
export const SHIP_TYPES: string[] = Object.values(GROUPED_SHIP_TYPES).flat();


export const COURSE_DEPARTMENTS = [
    "FOS", "Basic Safety (COSWP)", "Soft Skills", "Port State Control (PSC)",
    "Emergency Procedures", "Safety procedures", "Health and Well Being",
    "Bridge and Navigation Procedures", "Engine Room Procedures(ERPG)",
    "Electrical Procedures", "Mooring", "Medical Emergencies",
    "Equipment/ Machinery", "Commercial Knowledge", "SIRE", "RISQ", "CDI",
    "OVID", "CMID", "SIGTTO", "SGMF (LNG)", "Bulk Cargoes", "Container Cargoes",
    "Chemical Cargoes", "Oil Cargoes/ Fuel", "Product Cargoes", "LPG Cargoes/ Fuel",
    "LNG Cargoes/ Fuel", "Ammonia Cargoes/ Fuel", "Methanol Cargoes/ Fuel",
    "STCW", "SOLAS", "Marpol and Pollution Prevention", "MLC", "ISM",
    "ISPS/ Cyber Security", "IGF", "TMSA", "DBMS", "OVMSA",
    "CoC course: Second Mates (FG)", "CoC course: First Mate (FG)  -Phase I",
    "CoC course: First Mate (FG)  -Phase II", "CoC course: Master (FG)",
    "CoC course: MEO Class IV", "CoC course: MEO Class II", "CoC course: MEO Class I",
    "CoC course: ETO", "Briefing", "SMS Manuals", "Learning from Incidents", "Seminars"
];