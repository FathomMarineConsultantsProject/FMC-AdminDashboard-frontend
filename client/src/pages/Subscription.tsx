import React from "react";

const Subscription: React.FC = () => {
    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
            <div className="text-center">
                <h1 className="text-3xl font-bold text-gray-900 mb-3">
                    Subscription Expired
                </h1>

                <p className="text-lg text-gray-600">
                    Subscription expired on 24th June.
                </p>
            </div>
        </div>
    );
};

export default Subscription;
