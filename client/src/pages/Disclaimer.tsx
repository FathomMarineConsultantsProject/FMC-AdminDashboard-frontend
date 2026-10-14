
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../config/axios";

// Static vessel list for PIL. No ship data is required in localStorage.
const PIL_VESSELS = [
    "Kota Eagle",
    "Kota Emerald",
    "Kota Ebony",
    "Kota Embun",
    "Kota Oasis",
    "Kota Ocean",
    "Kota Odyssey",
    "Kota Orkid",
    "Kota Elok",
    "Kota Elan",
];

const normalize = (value: unknown): string =>
    typeof value === "string" ? value.trim().toLowerCase() : "";

const Disclaimer: React.FC = () => {
    const navigate = useNavigate();

    const [remainingSeconds, setRemainingSeconds] = useState(60);
    const [acknowledged, setAcknowledged] = useState(false);
    const [loading, setLoading] = useState(false);
    const [companyLoading, setCompanyLoading] = useState(true);
    const [companyName, setCompanyName] = useState("");
    const [companyError, setCompanyError] = useState("");
    const [isPilCompany, setIsPilCompany] = useState(false);

    const token = localStorage.getItem("token");
    const companyId = localStorage.getItem("company_id")?.trim() || "";

    useEffect(() => {
        if (!token) {
            navigate("/login", { replace: true });
            return;
        }

        // Users without a company, such as superadmins, bypass the disclaimer.
        if (!companyId) {
            navigate("/dashboard", { replace: true });
            return;
        }

        let cancelled = false;

        const fetchCompany = async () => {
            setCompanyLoading(true);
            setCompanyError("");

            try {
                const response = await api.get(
                    `/companies/${encodeURIComponent(companyId)}`
                );

                const data = response.data;

                const fetchedName =
                    data?.company?.company_name ??
                    data?.company?.name ??
                    data?.data?.company?.company_name ??
                    data?.data?.company?.name ??
                    data?.company_name ??
                    data?.data?.company_name ??
                    data?.name ??
                    data?.data?.name;

                if (
                    typeof fetchedName !== "string" ||
                    !fetchedName.trim()
                ) {
                    throw new Error("Company name was not returned by the API.");
                }

                if (!cancelled) {
                    const name = fetchedName.trim();
                    const normalizedName = normalize(name);

                    setCompanyName(name);

                    // Identify PIL using its fetched company name.
                    // This does not depend on a hardcoded UUID or ship_id.
                    setIsPilCompany(
                        normalizedName === "pil" ||
                        normalizedName === "pacific international lines" ||
                        normalizedName ===
                        "pacific international lines (pil)" ||
                        normalizedName.includes("pacific international lines")
                    );
                }
            } catch (error) {
                console.error("Error fetching company:", error);

                if (!cancelled) {
                    setCompanyError(
                        "Unable to load company details. Please retry. Check that the company API endpoint is correct."
                    );
                }
            } finally {
                if (!cancelled) {
                    setCompanyLoading(false);
                }
            }
        };

        void fetchCompany();

        return () => {
            cancelled = true;
        };
    }, [token, companyId, navigate]);

    // Start the countdown after the company details load successfully.
    useEffect(() => {
        if (companyLoading || companyError || !companyName) {
            return;
        }

        const startTime = Date.now();

        setRemainingSeconds(60);
        setAcknowledged(false);

        const timer = window.setInterval(() => {
            const elapsed = Math.floor(
                (Date.now() - startTime) / 1000
            );

            const remaining = Math.max(0, 60 - elapsed);

            setRemainingSeconds(remaining);

            if (remaining === 0) {
                window.clearInterval(timer);
            }
        }, 250);

        return () => window.clearInterval(timer);
    }, [companyLoading, companyError, companyName]);

    const handleAccept = async () => {
        if (
            remainingSeconds > 0 ||
            !acknowledged ||
            loading ||
            companyLoading ||
            companyError ||
            !companyName
        ) {
            return;
        }

        try {
            setLoading(true);

            await api.post("/disclaimer/accept");

            sessionStorage.setItem("disclaimerAccepted", "true");

            navigate("/dashboard", { replace: true });
        } catch (error) {
            console.error("Error accepting disclaimer:", error);

            alert(
                "Unable to record your acknowledgement. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    // Loading state
    if (companyLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-100 px-4">
                <div className="rounded-xl bg-white p-8 shadow-sm text-center">
                    <p className="font-semibold text-[#043E52]">
                        Loading company details...
                    </p>
                </div>
            </div>
        );
    }

    // Error state
    if (companyError || !companyName) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-100 px-4">
                <div className="max-w-lg rounded-xl bg-white p-8 shadow-sm text-center">
                    <h1 className="text-xl font-bold text-[#043E52] mb-3">
                        Unable to load disclaimer
                    </h1>

                    <p className="text-slate-600 mb-5">
                        {companyError || "Company details are unavailable."}
                    </p>

                    <button
                        type="button"
                        onClick={() => window.location.reload()}
                        className="rounded-lg bg-[#1C9290] px-5 py-3 font-semibold text-white hover:bg-[#157a78]"
                    >
                        Retry
                    </button>
                </div>
            </div>
        );
    }

    // Sections 2–10 of the disclaimer.
    const sections = [
        {
            title: "2. Strict Prohibition on Recording, Copying and Capture",
            content: (
                <>
                    <p className="font-bold text-red-600 leading-7 mb-5">
                        SCREEN RECORDING, SCREENSHOTS, PHOTOGRAPHY, VIDEO
                        RECORDING, AUDIO RECORDING, DOWNLOADING, COPYING,
                        REPRODUCTION, EXTRACTION, DUPLICATION OR ANY OTHER FORM
                        OF CAPTURE OF THE TRAINING CONTENT IS STRICTLY
                        PROHIBITED.
                    </p>

                    <p className="text-slate-700 leading-7 mb-5">
                        This prohibition applies irrespective of the device,
                        software, application, browser extension,
                        artificial-intelligence tool, external camera, mobile
                        telephone, screen-capture utility or other technology
                        used to perform such capture.
                    </p>

                    <p className="text-slate-700 leading-7">
                        No part of the Training Content may be copied,
                        reproduced, stored, transmitted or retained except where
                        expressly authorised in writing by Fathom.
                    </p>
                </>
            ),
        },
        {
            title: "3. Prohibited Activities",
            content: (
                <>
                    <p className="text-slate-700 leading-7 mb-5">
                        Users shall not, whether directly or indirectly:
                    </p>

                    <ul className="list-disc pl-8 space-y-3 text-slate-700">
                        <li>
                            Copy, reproduce, photograph, record, screen-record,
                            download, extract, save or otherwise capture any
                            portion of the Training Content.
                        </li>
                        <li>
                            Share, transmit, distribute, publish, display,
                            broadcast, upload, circulate or otherwise disclose
                            the Training Content, in whole or in part, to any
                            unauthorised person or third party.
                        </li>
                        <li>
                            Share, disclose, transfer or permit the use of their
                            username, password, authentication credentials,
                            access token or user account by another person.
                        </li>
                        <li>
                            Allow any unauthorised person to view or participate
                            in the Training Content through an authorised user's
                            account.
                        </li>
                        <li>
                            Reverse engineer, decompile, disassemble, decode,
                            reconstruct, recreate, replicate or otherwise attempt
                            to derive any software, simulation, programming logic,
                            training architecture, methodology, algorithm, model,
                            digital asset, workflow, assessment methodology or
                            underlying technology forming part of the Training
                            Content.
                        </li>
                        <li>
                            Modify, adapt, translate, reproduce or create
                            derivative works, courses, simulations, training
                            programmes or other materials based upon the Training
                            Content.
                        </li>
                        <li>
                            Use the Training Content for the development of any
                            commercial product, competing training programme,
                            maritime training solution, simulation, software
                            application, digital platform or educational product.
                        </li>
                        <li>
                            Upload, submit, process or otherwise expose the
                            Training Content to any generative artificial-
                            intelligence system, large language model,
                            machine-learning system, automated content-
                            generation platform or third-party AI service for
                            training, analysis, extraction, reproduction or
                            generation of substantially similar material.
                        </li>
                        <li>
                            Attempt to circumvent, disable, interfere with or
                            defeat any digital rights management, access
                            restriction, watermark, user-identification,
                            monitoring, anti-recording or security mechanism
                            implemented on the platform.
                        </li>
                        <li>
                            Remove, conceal, modify or alter any copyright
                            notice, watermark, branding, confidentiality marking
                            or other proprietary notice appearing within the
                            Training Content.
                        </li>
                        <li>
                            Use the Training Content for any purpose beyond the
                            authorised training scope without Fathom's prior
                            written approval.
                            {isPilCompany &&
                                " This includes any purpose beyond the authorised scope of the PIL training programme."}
                        </li>
                    </ul>
                </>
            ),
        },
        {
            title: "4. Intellectual Property Ownership",
            content: (
                <>
                    <p className="text-slate-700 leading-7 mb-5">
                        All intellectual property rights, including all rights
                        relating to copyright, software, source material, 3D
                        assets, simulations, animations, training methodologies,
                        instructional design, assessment structures, technical
                        representations, graphics, documentation and
                        proprietary know-how, shall remain vested in Fathom
                        and/or the applicable rights holder.
                    </p>

                    <p className="text-slate-700 leading-7 mb-5">
                        Nothing contained in this platform, nor access granted
                        to any employee, seafarer, officer, administrator or
                        representative of <strong>{companyName}</strong>, shall
                        be construed as a sale, assignment, transfer or
                        conveyance of any intellectual property right.
                    </p>

                    <p className="text-slate-700 leading-7 mb-5">
                        Access is provided strictly under a limited,
                        non-exclusive, non-transferable, non-sublicensable and
                        revocable right of use solely for the authorised
                        training purpose.
                    </p>

                    <p className="text-slate-700 leading-7">
                        Except for such limited authorised access, no right,
                        title, ownership or interest in the Training Content is
                        granted or transferred to the user or{" "}
                        <strong>{companyName}</strong>, unless expressly stated
                        otherwise in a separately executed written agreement.
                    </p>
                </>
            ),
        },
        {
            title: "5. Confidentiality",
            content: (
                <>
                    <p className="text-slate-700 leading-7 mb-5">
                        The Training Content shall be treated as confidential
                        and proprietary information.
                    </p>

                    <p className="text-slate-700 leading-7 mb-5">
                        Each authorised user is responsible for maintaining
                        the confidentiality and security of their login
                        credentials and for ensuring that the Training Content
                        is not viewed, accessed, copied or disclosed by an
                        unauthorised person.
                    </p>

                    <p className="text-slate-700 leading-7">
                        Users shall exercise reasonable care to prevent
                        accidental disclosure, unauthorised viewing, copying,
                        recording or distribution of the Training Content.
                    </p>
                </>
            ),
        },
        {
            title: "6. Platform Security and Monitoring",
            content: (
                <>
                    <p className="text-slate-700 leading-7 mb-5">
                        For the protection of its proprietary and intellectual
                        property rights, the training platform may, to the
                        extent permitted by applicable law and the applicable
                        agreement with <strong>{companyName}</strong>, utilise
                        security, access-control, watermarking, logging, audit
                        and other technical safeguards designed to identify,
                        deter or prevent:
                    </p>

                    <ul className="list-disc pl-8 space-y-2 text-slate-700 mb-5">
                        <li>Unauthorised access.</li>
                        <li>Credential sharing.</li>
                        <li>Abnormal account activity.</li>
                        <li>Unauthorised copying or capture.</li>
                        <li>Attempted circumvention of platform security.</li>
                        <li>Unauthorised distribution of Training Content.</li>
                    </ul>

                    <p className="text-slate-700 leading-7">
                        Such controls may include the recording of relevant
                        user-account, session, device, access and activity
                        information where legally permissible and technically
                        implemented.
                    </p>
                </>
            ),
        },
        {
            title: "7. Suspension or Termination of Access",
            content: (
                <>
                    <p className="text-slate-700 leading-7 mb-5">
                        Where Fathom reasonably suspects or identifies
                        unauthorised access, recording, copying, credential
                        sharing, circumvention or distribution of the Training
                        Content, Fathom may, subject to the applicable
                        contractual arrangements with{" "}
                        <strong>{companyName}</strong>:
                    </p>

                    <ul className="list-disc pl-8 space-y-2 text-slate-700 mb-5">
                        <li>Temporarily suspend the relevant user account.</li>
                        <li>Terminate or permanently disable the relevant user account.</li>
                        <li>Restrict access to specific Training Content.</li>
                        <li>
                            Notify the designated <strong>{companyName}</strong>{" "}
                            administrator or authorised representative.
                        </li>
                        <li>
                            Suspend administrative privileges where necessary to
                            protect the platform or Training Content.
                        </li>
                        <li>
                            Undertake reasonable investigation and preservation
                            of relevant security records.
                        </li>
                    </ul>

                    <p className="text-slate-700 leading-7">
                        Such action shall be without prejudice to any
                        contractual, legal or equitable rights or remedies
                        available to Fathom.
                    </p>
                </>
            ),
        },
        {
            title: "8. Unauthorised Disclosure or Misuse",
            content: (
                <>
                    <p className="text-slate-700 leading-7 mb-5">
                        Unauthorised copying, recording, reproduction,
                        disclosure, distribution, modification or misuse of the
                        Training Content may constitute:
                    </p>

                    <ul className="list-disc pl-8 space-y-2 text-slate-700 mb-5">
                        <li>A breach of the applicable contractual obligations.</li>
                        <li>A breach of confidentiality obligations.</li>
                        <li>Infringement of intellectual property rights.</li>
                        <li>Unauthorised use of proprietary information.</li>
                        <li>A violation of applicable laws and regulations.</li>
                    </ul>

                    <p className="text-slate-700 leading-7 mb-5">
                        Fathom expressly reserves all rights and remedies
                        available under the applicable contract and law,
                        including, where appropriate, the right to seek
                        injunctive relief, damages and other civil or
                        contractual remedies.
                    </p>

                    <p className="text-slate-700 leading-7">
                        Nothing in this Notice shall operate as a waiver of
                        any right or remedy available to Fathom.
                    </p>
                </>
            ),
        },
        {
            title: "9. User Acknowledgement",
            content: (
                <>
                    <p className="font-bold text-slate-900 leading-7 mb-5">
                        BY ACCESSING, OPENING OR USING THIS TRAINING PLATFORM,
                        THE USER ACKNOWLEDGES THAT THE TRAINING CONTENT IS
                        CONFIDENTIAL AND PROPRIETARY AND AGREES TO COMPLY WITH
                        THE RESTRICTIONS SET OUT IN THIS NOTICE.
                    </p>

                    <p className="text-slate-700 leading-7 mb-5">
                        Where the platform requires affirmative acceptance,
                        selection of “I AGREE”, “ACCEPT”, “CONTINUE” or any
                        equivalent acknowledgement shall constitute the
                        user's confirmation that they have read, understood
                        and agreed to comply with this Notice.
                    </p>

                    <p className="text-slate-700 leading-7">
                        If the user does not agree with these conditions, the
                        user must not access or continue using the Training
                        Content.
                    </p>
                </>
            ),
        },
        {
            title: "10. Contractual Precedence",
            content: (
                <>
                    <p className="text-slate-700 leading-7 mb-5">
                        This Notice supplements the applicable agreement,
                        purchase order, licence, statement of work,
                        confidentiality agreement or other contractual
                        arrangement between Fathom and{" "}
                        <strong>
                            {isPilCompany
                                ? "Pacific International Lines (PIL)"
                                : companyName}
                        </strong>.
                    </p>

                    <p className="text-slate-700 leading-7">
                        In the event of any inconsistency between this Notice
                        and an executed written agreement between Fathom and{" "}
                        <strong>
                            {isPilCompany
                                ? "Pacific International Lines (PIL)"
                                : companyName}
                        </strong>
                        , the provisions of the executed agreement shall
                        prevail to the extent of such inconsistency.
                    </p>
                </>
            ),
        },
    ];

    return (
        <div className="min-h-screen bg-slate-100 py-6 px-4">
            <div className="max-w-6xl mx-auto">
                {/* HEADER */}
                <header className="bg-white rounded-t-2xl border border-slate-200 shadow-sm px-6 md:px-10 py-6">
                    <p className="text-xs font-bold tracking-[0.2em] text-[#1C9290] uppercase mb-2">
                        Confidential &amp; Proprietary
                    </p>

                    <h1 className="text-2xl md:text-3xl font-bold text-[#043E52] leading-tight">
                        CONFIDENTIALITY, INTELLECTUAL PROPERTY &amp;
                        UNAUTHORISED RECORDING NOTICE
                    </h1>

                    <p className="text-sm text-slate-500 mt-3">
                        Please read the complete notice carefully before
                        proceeding to the LMS.
                    </p>

                    <p className="text-sm text-slate-600 mt-3">
                        Applicable company:{" "}
                        <strong>{isPilCompany ? "PIL" : companyName}</strong>
                    </p>
                </header>

                {/* DISCLAIMER CONTENT */}
                <main className="bg-white border-x border-slate-200 shadow-sm">
                    <div className="h-[60vh] min-h-[520px] overflow-y-auto px-6 md:px-10 py-8">
                        {/* SECTION 1 */}
                        <section className="mb-10">
                            <h2 className="text-xl font-bold text-[#043E52] mb-5">
                                1. Purpose and Authorised Use
                            </h2>

                            <p className="text-slate-700 leading-7 mb-5">
                                The training programme made available through
                                this platform, including but not limited to all
                                course content, LNG training modules, interactive
                                simulations, immersive training environments, 3D
                                models, digital twins, animations, graphics, videos,
                                audio, assessments, examination questions,
                                procedures, technical information, operating
                                scenarios, incident scenarios, interfaces, software
                                elements, documentation, instructional methodology
                                and associated materials (collectively, the
                                “Training Content”), contains confidential,
                                proprietary and intellectual property belonging to
                                Fathhom Marine Consultants LLP (“Fathom”) and/or
                                its licensors.
                            </p>

                            {isPilCompany ? (
                                <>
                                    <p className="text-slate-700 leading-7 mb-5">
                                        The Training Content is made available
                                        exclusively for authorised internal training
                                        of personnel employed by or authorised by
                                        Pacific International Lines (PIL), subject to
                                        the applicable authorisation and written
                                        agreement. The authorised PIL LNG-powered
                                        vessels are:
                                    </p>

                                    {/* Static PIL ship list */}
                                    <ul className="list-disc pl-8 space-y-1 text-slate-700 mb-5">
                                        {PIL_VESSELS.map((vessel) => (
                                            <li key={vessel}>{vessel}</li>
                                        ))}
                                    </ul>

                                    <p className="text-slate-700 leading-7 mb-5">
                                        PIL or any PIL employee/seafarer must not give
                                        access to any other person, vessel, company,
                                        organisation, training institution, contractor
                                        or third party unless expressly authorised in
                                        writing by Fathom.
                                    </p>

                                    <p className="text-slate-700 leading-7 mb-5">
                                        The Training Content is provided solely for
                                        the approved PIL training purpose and shall
                                        not be used for any other commercial,
                                        operational, educational, development,
                                        reproduction or competing purpose without
                                        Fathom's prior written consent.
                                    </p>

                                    <p className="text-slate-700 leading-7 font-bold">
                                        NO TRAINING (AR/VR/EXTENDED OR ASSOCIATED WITH
                                        THIS PLATFORM) ACCESS BE GIVEN TO ANYONE OTHER
                                        THAN PIL SEAFARERS ONLY AND PIL EMPLOYEES ONLY
                                        INVOLVED WITH THE LNG-POWERED VESSELS MENTIONED
                                        ABOVE.
                                    </p>
                                </>
                            ) : (
                                <p className="text-slate-700 leading-7">
                                    The Training Content is made available for
                                    authorised internal training of personnel
                                    employed by or authorised by{" "}
                                    <strong>{companyName}</strong>. Access must not
                                    be provided to unauthorised individuals or third
                                    parties. Any vessel-specific access is subject
                                    to the applicable authorisation and written
                                    agreement.
                                </p>
                            )}
                        </section>

                        {/* SECTIONS 2–10 */}
                        {sections.map((section) => (
                            <section className="mb-10" key={section.title}>
                                <h2 className="text-xl font-bold text-[#043E52] mb-5">
                                    {section.title}
                                </h2>
                                {section.content}
                            </section>
                        ))}

                        {/* FOOTER NOTICE */}
                        <section className="border-t border-slate-200 pt-8">
                            <p className="font-semibold text-slate-800 mb-3">
                                © Fathhom Marine Consultants LLP. All Rights Reserved.
                            </p>

                            <p className="font-bold text-red-600 mb-4">
                                CONFIDENTIAL &amp; PROPRIETARY
                            </p>

                            {isPilCompany ? (
                                <p className="text-slate-700 leading-7 mb-4">
                                    Authorised for Pacific International Lines (PIL)
                                    and personnel authorised by that company to
                                    access the Training Content in connection with
                                    the PIL LNG-powered vessels identified above.
                                </p>
                            ) : (
                                <p className="text-slate-700 leading-7 mb-4">
                                    Authorised for <strong>{companyName}</strong> and
                                    personnel authorised by that company to access
                                    the Training Content.
                                </p>
                            )}

                            <p className="text-slate-700 leading-7">
                                No reproduction, recording, distribution,
                                disclosure or third-party use is permitted without
                                the prior written authorisation of Fathhom Marine
                                Consultants LLP.
                            </p>
                        </section>
                    </div>
                </main>

                {/* ACKNOWLEDGEMENT AREA */}
                <footer className="bg-white rounded-b-2xl border border-slate-200 border-t-0 shadow-lg px-6 md:px-10 py-6">
                    <div className="text-center mb-5">
                        {remainingSeconds > 0 ? (
                            <>
                                <p className="text-sm text-slate-600">
                                    Please read the disclaimer carefully before
                                    continuing.
                                </p>

                                <p className="text-lg font-bold text-[#043E52] mt-2">
                                    Continue available in{" "}
                                    <span className="text-[#1C9290]">
                                        {remainingSeconds}
                                    </span>{" "}
                                    seconds
                                </p>
                            </>
                        ) : (
                            <p className="text-sm font-semibold text-green-600">
                                You may now acknowledge the disclaimer.
                            </p>
                        )}
                    </div>

                    <label
                        className={`flex items-start gap-3 p-4 rounded-xl border mb-5 transition-colors ${remainingSeconds > 0
                                ? "bg-slate-50 border-slate-200 cursor-not-allowed"
                                : "bg-teal-50 border-[#1C9290]/30 cursor-pointer"
                            }`}
                    >
                        <input
                            type="checkbox"
                            id="acknowledge"
                            checked={acknowledged}
                            disabled={remainingSeconds > 0 || loading}
                            onChange={(event) =>
                                setAcknowledged(event.target.checked)
                            }
                            className="mt-1 w-5 h-5 accent-[#1C9290] shrink-0"
                        />

                        <span
                            className={`text-sm leading-6 ${remainingSeconds > 0
                                    ? "text-slate-400"
                                    : "text-slate-700"
                                }`}
                        >
                            I have read and agree to the Confidentiality,
                            Intellectual Property and Acceptable Use Notice. I
                            understand that recording, screenshots, copying,
                            credential sharing, reproduction or unauthorised
                            distribution of this training content is prohibited.
                        </span>
                    </label>

                    <button
                        type="button"
                        disabled={
                            remainingSeconds > 0 || !acknowledged || loading
                        }
                        onClick={handleAccept}
                        className={`w-full py-3.5 rounded-xl font-bold text-sm text-white transition-all ${remainingSeconds > 0 || !acknowledged || loading
                                ? "bg-slate-400 cursor-not-allowed"
                                : "bg-[#1C9290] hover:bg-[#157a78] shadow-lg shadow-[#1C9290]/20 active:scale-[0.99]"
                            }`}
                    >
                        {loading
                            ? "Loading..."
                            : remainingSeconds > 0
                                ? `Continue in ${remainingSeconds}s`
                                : "I Acknowledge"}
                    </button>
                </footer>
            </div>
        </div>
    );
};

export default Disclaimer;
