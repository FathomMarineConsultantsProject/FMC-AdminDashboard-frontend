import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../config/axios"

// ==========================================
// CONFIGURATION
// ==========================================

// Company that must see this disclaimer
const RESTRICTED_COMPANY_ID =
    "0f1f99ce-3b0e-4d22-b5a2-b9f72dba023e";

// Your backend URL


const Disclaimer: React.FC = () => {
    const navigate = useNavigate();

    const [remainingSeconds, setRemainingSeconds] = useState(60);
    const [acknowledged, setAcknowledged] = useState(false);
    const [loading, setLoading] = useState(false);

    const token = localStorage.getItem("token");
    const companyId = localStorage.getItem("company_id");

    // ==========================================
    // CHECK LOGIN + COMPANY
    // ==========================================

    useEffect(() => {
        if (!token) {
            navigate("/login", { replace: true });
            return;
        }

        // Only restricted company should see this page
        if (companyId !== RESTRICTED_COMPANY_ID) {
            navigate("/dashboard", { replace: true });
        }
    }, [token, companyId, navigate]);

    // ==========================================
    // 60 SECOND COUNTDOWN
    // ==========================================

    useEffect(() => {
        const startTime = Date.now();

        const timer = window.setInterval(() => {
            const elapsedSeconds = Math.floor(
                (Date.now() - startTime) / 1000
            );

            const remaining = Math.max(
                0,
                60 - elapsedSeconds
            );

            setRemainingSeconds(remaining);

            if (remaining === 0) {
                window.clearInterval(timer);
            }
        }, 250);

        return () => {
            window.clearInterval(timer);
        };
    }, []);

    // ==========================================
    // ACCEPT DISCLAIMER
    // ==========================================

    const handleAccept = async () => {
        if (
            remainingSeconds > 0 ||
            !acknowledged ||
            loading
        ) {
            return;
        }

        try {
            setLoading(true);

            await api.post("/disclaimer/accept");

            sessionStorage.setItem(
                "disclaimerAccepted",
                "true"
            );

            navigate("/dashboard", {
                replace: true,
            });
        } catch (error) {
            console.error(
                "Error accepting disclaimer:",
                error
            );

            alert(
                "Unable to record your acknowledgement. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    // ==========================================
    // PAGE
    // ==========================================

    return (
        <div className="min-h-screen bg-slate-100 py-6 px-4">

            <div className="max-w-6xl mx-auto">

                {/* ==================================
            HEADER
        ================================== */}

                <div className="bg-white rounded-t-2xl border border-slate-200 shadow-sm px-6 md:px-10 py-6">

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

                </div>

                {/* ==================================
            DISCLAIMER CONTENT
        ================================== */}

                <div className="bg-white border-x border-slate-200 shadow-sm">

                    <div className="h-[60vh] min-h-[520px] overflow-y-auto px-6 md:px-10 py-8">

                        {/* ==================================
                1. PURPOSE AND AUTHORISED USE
            ================================== */}

                        <section className="mb-10">

                            <h2 className="text-xl font-bold text-[#043E52] mb-5">
                                1. Purpose and Authorised Use
                            </h2>

                            <p className="text-slate-700 leading-7 mb-5">
                                The training programme made available through this
                                platform, including but not limited to all course
                                content, LNG training modules, interactive simulations,
                                immersive training environments, 3D models, digital
                                twins, animations, graphics, videos, audio, assessments,
                                examination questions, procedures, technical
                                information, operating scenarios, incident scenarios,
                                interfaces, software elements, documentation,
                                instructional methodology and associated materials
                                (collectively, the “Training Content”), contains
                                confidential, proprietary and intellectual property
                                belonging to Fathhom Marine Consultants LLP (“Fathom”)
                                and/or its licensors.
                            </p>

                            <p className="text-slate-700 leading-7 mb-5">
                                The Training Content is being made available exclusively
                                for the authorised internal training of Pacific
                                International Lines (PIL) Employed personnel assigned
                                to, operating and managing specifically authorised in
                                connection with the following PIL LNG-powered vessels:
                            </p>

                            <ul className="list-disc pl-8 space-y-1 text-slate-700 mb-5">
                                <li>Kota Eagle</li>
                                <li>Kota Emerald</li>
                                <li>Kota Ebony</li>
                                <li>Kota Embun</li>
                                <li>Kota Oasis</li>
                                <li>Kota Ocean</li>
                                <li>Kota Odyssey</li>
                                <li>Kota Orkid</li>
                                <li>Kota Elok</li>
                                <li>Kota Elan</li>
                            </ul>

                            <p className="text-slate-700 leading-7 mb-5">
                                PIL or any PIL employee/seafarer will not give access to any other person, vessel, company,
                                organisation, training institution, contractor or third
                                party is prohibited unless expressly authorised in
                                writing by Fathom.
                            </p>

                            <p className="text-slate-700 leading-7">
                                The Training Content is provided solely for the approved
                                PIL training purpose and shall not be used for any other
                                commercial, operational, educational, development,
                                reproduction or competing purpose without Fathom's prior
                                written consent.
                            </p>
                            <p className="text-slate-700 leading-7">NO TRAINING ( AR/VR/EXTENDED OR ASSOCIATED WITH THIS PLATFORM) ACCESS BE GIVEN TO ANYONE OTHER THAN ( PIL SEAFARERS ONLY, PIL EMPLOYEES ONLY INVOLVED WITH LNG POWERED VESSEL MENTIONED ABOVE) </p>

                        </section>

                        {/* ==================================
                2. STRICT PROHIBITION
            ================================== */}

                        <section className="mb-10">

                            <h2 className="text-xl font-bold text-[#043E52] mb-5">
                                2. Strict Prohibition on Recording, Copying and Capture
                            </h2>

                            <p className="font-bold text-red-600 leading-7 mb-5">
                                SCREEN RECORDING, SCREENSHOTS, PHOTOGRAPHY, VIDEO
                                RECORDING, AUDIO RECORDING, DOWNLOADING, COPYING,
                                REPRODUCTION, EXTRACTION, DUPLICATION OR ANY OTHER
                                FORM OF CAPTURE OF THE TRAINING CONTENT IS STRICTLY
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

                        </section>

                        {/* ==================================
                3. PROHIBITED ACTIVITIES
            ================================== */}

                        <section className="mb-10">

                            <h2 className="text-xl font-bold text-[#043E52] mb-5">
                                3. Prohibited Activities
                            </h2>

                            <p className="text-slate-700 leading-7 mb-5">
                                Users shall not, whether directly or indirectly:
                            </p>

                            <ul className="list-disc pl-8 space-y-4 text-slate-700">

                                <li>
                                    Copy, reproduce, photograph, record, screen-record,
                                    download, extract, save or otherwise capture any
                                    portion of the Training Content;
                                </li>

                                <li>
                                    Share, transmit, distribute, publish, display,
                                    broadcast, upload, circulate or otherwise disclose
                                    the Training Content, in whole or in part, to any
                                    unauthorised person or third party;
                                </li>

                                <li>
                                    Share, disclose, transfer or permit the use of their
                                    username, password, authentication credentials, access
                                    token or user account by another person;
                                </li>

                                <li>
                                    Allow any unauthorised person to view or participate
                                    in the Training Content through an authorised user's
                                    account;
                                </li>

                                <li>
                                    Reverse engineer, decompile, disassemble, decode,
                                    reconstruct, recreate, replicate or otherwise attempt
                                    to derive any software, simulation, programming logic,
                                    training architecture, methodology, algorithm, model,
                                    digital asset, workflow, assessment methodology or
                                    underlying technology forming part of the Training
                                    Content;
                                </li>

                                <li>
                                    Modify, adapt, translate, reproduce or create
                                    derivative works, courses, simulations, training
                                    programmes or other materials based upon the Training
                                    Content;
                                </li>

                                <li>
                                    Use the Training Content for the development of any
                                    commercial product, competing training programme,
                                    maritime training solution, simulation, software
                                    application, digital platform or educational product;
                                </li>

                                <li>
                                    Upload, submit, process or otherwise expose the
                                    Training Content to any generative artificial-
                                    intelligence system, large language model,
                                    machine-learning system, automated content-generation
                                    platform or third-party AI service for training,
                                    analysis, extraction, reproduction or generation of
                                    substantially similar material;
                                </li>

                                <li>
                                    Attempt to circumvent, disable, interfere with or
                                    defeat any digital rights management, access
                                    restriction, watermark, user-identification,
                                    monitoring, anti-recording or security mechanism
                                    implemented on the platform;
                                </li>

                                <li>
                                    Remove, conceal, modify or alter any copyright notice,
                                    watermark, branding, confidentiality marking or other
                                    proprietary notice appearing within the Training
                                    Content; or
                                </li>

                                <li>
                                    Use the Training Content for any purpose beyond the
                                    authorised scope of the PIL training programme without
                                    Fathom's prior written approval.
                                </li>

                            </ul>

                        </section>

                        {/* ==================================
                4. INTELLECTUAL PROPERTY
            ================================== */}

                        <section className="mb-10">

                            <h2 className="text-xl font-bold text-[#043E52] mb-5">
                                4. Intellectual Property Ownership
                            </h2>

                            <p className="text-slate-700 leading-7 mb-5">
                                All intellectual property rights, including all rights
                                relating to copyright, software, source material, 3D
                                assets, simulations, animations, training
                                methodologies, instructional design, assessment
                                structures, technical representations, graphics,
                                documentation and proprietary know-how, shall remain
                                vested in Fathom and/or the applicable rights holder.
                            </p>

                            <p className="text-slate-700 leading-7 mb-5">
                                Nothing contained in this platform, nor access granted
                                to any PIL employee, seafarer, officer, administrator or
                                representative, shall be construed as a sale, assignment,
                                transfer or conveyance of any intellectual property
                                right.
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
                                granted or transferred to the user or PIL unless
                                expressly stated otherwise in a separately executed
                                written agreement.
                            </p>

                        </section>

                        {/* ==================================
                5. CONFIDENTIALITY
            ================================== */}

                        <section className="mb-10">

                            <h2 className="text-xl font-bold text-[#043E52] mb-5">
                                5. Confidentiality
                            </h2>

                            <p className="text-slate-700 leading-7 mb-5">
                                The Training Content shall be treated as confidential
                                and proprietary information.
                            </p>

                            <p className="text-slate-700 leading-7 mb-5">
                                Each authorised user is responsible for maintaining the
                                confidentiality and security of their login credentials
                                and for ensuring that the Training Content is not
                                viewed, accessed, copied or disclosed by an unauthorised
                                person.
                            </p>

                            <p className="text-slate-700 leading-7">
                                Users shall exercise reasonable care to prevent
                                accidental disclosure, unauthorised viewing, copying,
                                recording or distribution of the Training Content.
                            </p>

                        </section>

                        {/* ==================================
                6. PLATFORM SECURITY
            ================================== */}

                        <section className="mb-10">

                            <h2 className="text-xl font-bold text-[#043E52] mb-5">
                                6. Platform Security and Monitoring
                            </h2>

                            <p className="text-slate-700 leading-7 mb-5">
                                For the protection of its proprietary and intellectual
                                property rights, the training platform may, to the
                                extent permitted by applicable law and the applicable
                                agreement with PIL, utilise security, access-control,
                                watermarking, logging, audit and other technical
                                safeguards designed to identify, deter or prevent:
                            </p>

                            <ul className="list-disc pl-8 space-y-2 text-slate-700 mb-5">
                                <li>unauthorised access;</li>
                                <li>credential sharing;</li>
                                <li>abnormal account activity;</li>
                                <li>unauthorised copying or capture;</li>
                                <li>attempted circumvention of platform security; and</li>
                                <li>unauthorised distribution of Training Content.</li>
                            </ul>

                            <p className="text-slate-700 leading-7">
                                Such controls may include the recording of relevant
                                user-account, session, device, access and activity
                                informationwhere legally permissible and technically
                                implemented.
                            </p>

                        </section>

                        {/* ==================================
                7. SUSPENSION / TERMINATION
            ================================== */}

                        <section className="mb-10">

                            <h2 className="text-xl font-bold text-[#043E52] mb-5">
                                7. Suspension or Termination of Access
                            </h2>

                            <p className="text-slate-700 leading-7 mb-5">
                                Where Fathom reasonably suspects or identifies
                                unauthorised access, recording, copying, credential
                                sharing, circumvention or distribution of the Training
                                Content, Fathom may, subject to the applicable
                                contractual arrangements with PIL:
                            </p>

                            <ul className="list-disc pl-8 space-y-2 text-slate-700 mb-5">

                                <li>
                                    temporarily suspend the relevant user account;
                                </li>

                                <li>
                                    terminate or permanently disable the relevant user
                                    account;
                                </li>

                                <li>
                                    restrict access to specific Training Content;
                                </li>

                                <li>
                                    notify the designated PIL administrator or authorised
                                    representative;
                                </li>

                                <li>
                                    suspend administrative privileges where necessary to
                                    protect the platform or Training Content; and/or
                                </li>

                                <li>
                                    undertake reasonable investigation and preservation
                                    of relevant security records.
                                </li>

                            </ul>

                            <p className="text-slate-700 leading-7">
                                Such action shall be without prejudice to any
                                contractual, legal or equitable rights or remedies
                                available to Fathom.
                            </p>

                        </section>

                        {/* ==================================
                8. UNAUTHORISED DISCLOSURE
            ================================== */}

                        <section className="mb-10">

                            <h2 className="text-xl font-bold text-[#043E52] mb-5">
                                8. Unauthorised Disclosure or Misuse
                            </h2>

                            <p className="text-slate-700 leading-7 mb-5">
                                Unauthorised copying, recording, reproduction,
                                disclosure, distribution, modification or misuse of the
                                Training Content may constitute:
                            </p>

                            <ul className="list-disc pl-8 space-y-2 text-slate-700 mb-5">

                                <li>
                                    a breach of the applicable contractual obligations;
                                </li>

                                <li>
                                    a breach of confidentiality obligations;
                                </li>

                                <li>
                                    infringement of intellectual property rights;
                                </li>

                                <li>
                                    unauthorised use of proprietary information; and/or
                                </li>

                                <li>
                                    a violation of applicable laws and regulations.
                                </li>

                            </ul>

                            <p className="text-slate-700 leading-7 mb-5">
                                Fathom expressly reserves all rights and remedies
                                available under the applicable contract and law,
                                including, where appropriate, the right to seek
                                injunctive relief, damages and other civil or
                                contractual remedies.
                            </p>

                            <p className="text-slate-700 leading-7">
                                Nothing in this Notice shall operate as a waiver of any
                                right or remedy available to Fathom.
                            </p>

                        </section>

                        {/* ==================================
                9. USER ACKNOWLEDGEMENT
            ================================== */}

                        <section className="mb-10">

                            <h2 className="text-xl font-bold text-[#043E52] mb-5">
                                9. User Acknowledgement
                            </h2>

                            <p className="font-bold text-slate-900 leading-7 mb-5">
                                BY ACCESSING, OPENING OR USING THIS TRAINING PLATFORM,
                                THE USER ACKNOWLEDGES THAT THE TRAINING CONTENT IS
                                CONFIDENTIAL AND PROPRIETARY AND AGREES TO COMPLY WITH
                                THE RESTRICTIONS SET OUT IN THIS NOTICE.
                            </p>

                            <p className="text-slate-700 leading-7 mb-5">
                                Where the platform requires affirmative acceptance,
                                selection of “I AGREE”, “ACCEPT”, “CONTINUE” or any
                                equivalent acknowledgement shall constitute the user's
                                confirmation that they have read, understood and agreed
                                to comply with this Notice.
                            </p>

                            <p className="text-slate-700 leading-7">
                                If the user does not agree with these conditions, the
                                user must not access or continue using the Training
                                Content.
                            </p>

                        </section>

                        {/* ==================================
                10. CONTRACTUAL PRECEDENCE
            ================================== */}

                        <section className="mb-10">

                            <h2 className="text-xl font-bold text-[#043E52] mb-5">
                                10. Contractual Precedence
                            </h2>

                            <p className="text-slate-700 leading-7 mb-5">
                                This Notice supplements the applicable agreement,
                                purchase order, licence, statement of work,
                                confidentiality agreement or other contractual
                                arrangement between Fathom and Pacific International
                                Lines (PIL).
                            </p>

                            <p className="text-slate-700 leading-7">
                                In the event of any inconsistency between this Notice
                                and an executed written agreement between Fathom and
                                PIL, the provisions of the executed agreement shall
                                prevail to the extent of such inconsistency.
                            </p>

                        </section>

                        {/* ==================================
                FOOTER NOTICE
            ================================== */}

                        <section className="border-t border-slate-200 pt-8">

                            <p className="font-semibold text-slate-800 mb-3">
                                © Fathhom Marine Consultants LLP. All Rights Reserved.
                            </p>

                            <p className="font-bold text-red-600 mb-4">
                                CONFIDENTIAL &amp; PROPRIETARY
                            </p>

                            <p className="text-slate-700 leading-7 mb-4">
                                Authorised exclusively for Pacific International Lines
                                (PIL) and authorised personnel (PIL seafarer only, PIL employees only involved with LNG powered vessel mentioned above) associated with the PIL
                                LNG-powered vessels identified above.
                            </p>

                            <p className="text-slate-700 leading-7">
                                No reproduction, recording, distribution, disclosure or
                                third-party use is permitted without the prior written
                                authorisation of Fathhom Marine Consultants LLP.
                            </p>

                        </section>

                    </div>
                </div>

                {/* ==================================
            ACKNOWLEDGEMENT / ACTION AREA
        ================================== */}

                <div className="bg-white rounded-b-2xl border border-slate-200 border-t-0 shadow-lg px-6 md:px-10 py-6">

                    {/* TIMER */}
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

                    {/* ACKNOWLEDGEMENT CHECKBOX */}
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
                            disabled={
                                remainingSeconds > 0 ||
                                loading
                            }
                            onChange={(e) =>
                                setAcknowledged(e.target.checked)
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

                    {/* DASHBOARD BUTTON */}
                    <button
                        type="button"
                        disabled={
                            remainingSeconds > 0 ||
                            !acknowledged ||
                            loading
                        }
                        onClick={handleAccept}
                        className={`w-full py-3.5 rounded-xl font-bold text-sm text-white transition-all ${remainingSeconds > 0 ||
                            !acknowledged ||
                            loading
                            ? "bg-slate-400 cursor-not-allowed"
                            : "bg-[#1C9290] hover:bg-[#157a78] shadow-lg shadow-[#1C9290]/20 active:scale-[0.99]"
                            }`}
                    >
                        {loading
                            ? "Loading..."
                            : remainingSeconds > 0
                                ? `Continue in ${remainingSeconds}s`
                                : " I Acknowledge"}
                    </button>

                </div>

            </div>
        </div>
    );
};

export default Disclaimer;