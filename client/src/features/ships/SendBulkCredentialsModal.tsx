// SendBulkCredentialsModal.tsx

import React, { useState } from "react";

interface SendBulkCredentialsModalProps {
    isOpen: boolean;
    selectedCount: number;
    onClose: () => void;
    onSend: (emails: string[]) => Promise<void>;
    sending: boolean;
}

const SendBulkCredentialsModal: React.FC<
    SendBulkCredentialsModalProps
> = ({
    isOpen,
    selectedCount,
    onClose,
    onSend,
    sending,
}) => {
    const [emailInput, setEmailInput] = useState("");
    const [emails, setEmails] = useState<string[]>([]);
    const [error, setError] = useState("");

    if (!isOpen) {
        return null;
    }

    const isValidEmail = (email: string) => {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    };

    const addEmail = () => {
        const email = emailInput.trim().toLowerCase();

        if (!email) {
            return;
        }

        if (!isValidEmail(email)) {
            setError("Please enter a valid email address.");
            return;
        }

        if (emails.includes(email)) {
            setError("This email address has already been added.");
            return;
        }

        setEmails((prev) => [...prev, email]);
        setEmailInput("");
        setError("");
    };

    const removeEmail = (email: string) => {
        setEmails((prev) =>
            prev.filter((item) => item !== email)
        );
    };

    const handleKeyDown = (
        e: React.KeyboardEvent<HTMLInputElement>
    ) => {
        if (e.key === "Enter" || e.key === ",") {
            e.preventDefault();
            addEmail();
        }

        if (
            e.key === "Backspace" &&
            !emailInput &&
            emails.length > 0
        ) {
            setEmails((prev) => prev.slice(0, -1));
        }
    };

    const handleSend = async () => {
        if (emails.length === 0) {
            setError("Please add at least one email address.");
            return;
        }

        setError("");

        await onSend(emails);
    };

    const handleClose = () => {
        if (sending) return;

        setEmails([]);
        setEmailInput("");
        setError("");
        onClose();
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm px-4">

            <div className="w-full max-w-xl rounded-2xl bg-white shadow-2xl">

                {/* Header */}
                <div className="flex items-start justify-between px-6 py-5 border-b border-slate-200">

                    <div>
                        <h2 className="text-xl font-bold text-slate-900">
                            Send Bulk Credentials
                        </h2>

                        <p className="mt-1 text-sm text-slate-500">
                            Send login credentials for multiple crew
                            members to multiple email addresses.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={handleClose}
                        disabled={sending}
                        className="text-slate-400 hover:text-slate-700 text-2xl leading-none disabled:opacity-40"
                    >
                        ×
                    </button>

                </div>

                {/* Content */}
                <div className="px-6 py-6 space-y-5">

                    {/* Selected crew */}
                    <div className="flex items-center justify-between rounded-xl border border-blue-200 bg-blue-50 px-4 py-4">

                        <div className="flex items-center gap-3">

                            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                                <span className="text-blue-600">
                                    👥
                                </span>
                            </div>

                            <div>
                                <p className="font-semibold text-slate-900">
                                    Selected Crew Members
                                </p>

                                <p className="text-sm text-slate-500">
                                    {selectedCount} crew members selected
                                </p>
                            </div>

                        </div>

                    </div>

                    {/* Email section */}
                    <div>

                        <label className="block text-sm font-semibold text-slate-900 mb-2">
                            Recipient Email Addresses
                        </label>

                        <p className="text-xs text-slate-500 mb-3">
                            Add one or more email addresses. Press Enter
                            after each email.
                        </p>

                        <div
                            className="
                                min-h-[110px]
                                w-full
                                rounded-xl
                                border border-slate-300
                                bg-white
                                px-3 py-3
                                focus-within:border-blue-500
                                focus-within:ring-2
                                focus-within:ring-blue-100
                            "
                        >

                            <div className="flex flex-wrap gap-2">

                                {emails.map((email) => (
                                    <div
                                        key={email}
                                        className="
                                            flex items-center gap-2
                                            rounded-lg
                                            bg-slate-100
                                            border border-slate-200
                                            px-3 py-1.5
                                            text-sm
                                            text-slate-700
                                        "
                                    >
                                        <span>{email}</span>

                                        <button
                                            type="button"
                                            onClick={() =>
                                                removeEmail(email)
                                            }
                                            disabled={sending}
                                            className="text-slate-400 hover:text-red-500 font-bold"
                                        >
                                            ×
                                        </button>
                                    </div>
                                ))}

                                <input
                                    type="email"
                                    value={emailInput}
                                    onChange={(e) => {
                                        setEmailInput(e.target.value);
                                        setError("");
                                    }}
                                    onKeyDown={handleKeyDown}
                                    onBlur={() => {
                                        if (emailInput.trim()) {
                                            addEmail();
                                        }
                                    }}
                                    placeholder={
                                        emails.length === 0
                                            ? "Type email and press Enter..."
                                            : "Add another email..."
                                    }
                                    disabled={sending}
                                    className="
                                        flex-1
                                        min-w-[220px]
                                        outline-none
                                        bg-transparent
                                        text-sm
                                        text-slate-900
                                        placeholder-slate-400
                                        py-1.5
                                    "
                                />

                            </div>

                        </div>

                        {emails.length > 0 && (
                            <p className="mt-2 text-xs text-slate-500">
                                {emails.length} recipient
                                {emails.length !== 1 ? "s" : ""} added
                            </p>
                        )}

                        {error && (
                            <p className="mt-2 text-sm text-red-600">
                                {error}
                            </p>
                        )}

                    </div>

                    {/* Warning */}
                    <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-4">

                        <div className="flex gap-3">

                            <span className="text-lg">
                                ⚠️
                            </span>

                            <div>
                                <p className="text-sm font-semibold text-amber-800">
                                    Important
                                </p>

                                <p className="mt-1 text-sm text-amber-700">
                                    Each recipient will receive the
                                    credentials for all {selectedCount}
                                    selected crew members.
                                </p>
                            </div>

                        </div>

                    </div>

                </div>

                {/* Footer */}
                <div className="flex justify-end gap-3 px-6 py-5 border-t border-slate-200">

                    <button
                        type="button"
                        onClick={handleClose}
                        disabled={sending}
                        className="
                            px-5 py-2.5
                            rounded-lg
                            border border-slate-300
                            bg-white
                            text-sm font-semibold
                            text-slate-700
                            hover:bg-slate-50
                            disabled:opacity-50
                        "
                    >
                        Cancel
                    </button>

                    <button
                        type="button"
                        onClick={handleSend}
                        disabled={sending || emails.length === 0}
                        className="
                            px-5 py-2.5
                            rounded-lg
                            bg-blue-600
                            hover:bg-blue-700
                            text-white
                            text-sm font-semibold
                            shadow-sm
                            disabled:opacity-50
                            disabled:cursor-not-allowed
                            flex items-center gap-2
                        "
                    >

                        {sending ? (
                            <>
                                <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                                Sending...
                            </>
                        ) : (
                            <>
                                <span>✉</span>
                                Send Credentials
                            </>
                        )}

                    </button>

                </div>

            </div>
        </div>
    );
};

export default SendBulkCredentialsModal;