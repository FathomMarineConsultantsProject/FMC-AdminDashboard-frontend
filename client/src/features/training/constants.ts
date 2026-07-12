export const SHIP_TYPES: string[] = [
    "Bulk Carrier",
    "Oil Tanker",
    "Product Tanker",
    "Chemical Tanker",
    "LNG Carrier",
    "LPG Carrier",
    "Container Ship",
    "General Cargo Ship",
    "Ro-Ro Vessel",
    "PCTC / Car Carrier",
    "Passenger Ship",
    "Cruise Ship",
    "Offshore Support Vessel",
    "Anchor Handling Tug Supply Vessel",
    "Platform Supply Vessel",
    "Tug Boat",
    "Dredger",
    "Fishing Vessel",
    "Research Vessel",
    "Naval Vessel",
    "Heavy Lift Vessel",
    "Multipurpose Vessel",
    "Livestock Carrier",
    "Cement Carrier",
    "Reefer Vessel",
    "Bunker Tanker",
    "Cable Laying Vessel",
    "Pipe Laying Vessel"
];

// export const SHIP_RANKS: string[] = [
//     // Deck Department (Officers & Cadets)
//     "Master",
//     "Chief Officer",
//     "Second Officer",
//     "Third Officer",
//     "Deck Cadet",
    
//     // Engine Department (Officers & Cadets)
//     "Chief Engineer",
//     "Second Engineer",
//     "Third Engineer",
//     "Fourth Engineer",
//     "Engine Cadet",
    
//     // Electro-Technical
//     "Electro-Technical Officer (ETO)",
//     "Electrical Officer",
//     "Trainee ETO",
    
//     // Deck Ratings
//     "Bosun",
//     "Pumpman",
//     "Able Seaman (AB)",
//     "Ordinary Seaman (OS)",
    
//     // Engine Ratings
//     "Fitter",
//     "Motorman",
//     "Oiler",
//     "Wiper",
    
//     // Catering / Steward Department
//     "Chief Cook",
//     "Steward",
//     "Messman",
    
//     // Specialized / Offshore
//     "Purser",
//     "Dynamic Positioning Operator (DPO)"
// ];

// Define the categorized hierarchy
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
