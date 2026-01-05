// AddShip.tsx
import React, { ChangeEvent, FormEvent, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { registerShip, NewShip } from "./api";
import axios from "axios";
const AddShip = () => {
  const navigate = useNavigate();
  const { companyId } = useParams<{ companyId: string }>();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [ship, setShip] = useState<NewShip>({
    name: "",
    ImoNumber: "",
    flag: "",
    class: "",
    owner: "",
    validity: "",
    shipType: "",
  });

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setShip((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      await registerShip(ship, companyId);
      navigate(-1);
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        const serverMessage = err.response?.data?.error || err.message;
        setError(serverMessage);
      } 
      else if (err instanceof Error) {
        setError(err.message);
      } 
      else {
        setError("An unexpected error occurred during registration.");
      }
    } finally {
      setLoading(false);
    }
  };

  // Shared styles (match your 2nd screenshot)
  const labelClass = "text-base font-semibold text-slate-900";
  const inputClass =
    "w-full px-5 py-3.5 bg-white border border-slate-300 rounded-md text-base text-slate-800 placeholder-slate-400 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition";

  return (
    <div className="min-h-screen bg-white py-10 px-4 font-sans">
      {/* Keep header section as-is structurally, only style changed */}
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex items-center justify-between border-b border-slate-200 pb-6">
          <div className="flex flex-col">
            <h1 className="text-4xl font-bold text-slate-900 tracking-tight">
              Add New Vessel
            </h1>
            <p className="text-slate-500 mt-2 text-sm font-medium">
              
            </p>
          </div>

          <button
            onClick={() => navigate(-1)}
            className="text-blue-600 hover:text-blue-700 text-sm font-semibold"
          >
            ← Back
          </button>
        </div>

        {/* Card */}
        <div className="max-w-4xl mx-auto">
          <form
            onSubmit={handleSubmit}
            className="bg-white border border-slate-200 rounded-lg shadow-sm p-10 space-y-8"
          >
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md text-sm font-medium">
                Server Error: {error}
              </div>
            )}

            {/* Grid unchanged */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex flex-col gap-2">
                <label className={labelClass}>Vessel Name</label>
                <input
                  type="text"
                  name="name"
                  value={ship.name}
                  onChange={handleChange}
                  placeholder="Enter Vessel Name"
                  className={inputClass}
                  required
                />
              </div>

              <div className="flex flex-col gap-2">
                <label className={labelClass}>IMO Number</label>
                <input
                  type="text"
                  name="ImoNumber"
                  value={ship.ImoNumber}
                  onChange={handleChange}
                  placeholder="e.g. 9123456"
                  className={inputClass}
                  required
                />
              </div>

              <div className="flex flex-col gap-2">
                <label className={labelClass}>Vessel Type</label>
                <input
                  type="text"
                  name="shipType"
                  value={ship.shipType}
                  onChange={handleChange}
                  placeholder="e.g. Tanker"
                  className={inputClass}
                  required
                />
              </div>

              <div className="flex flex-col gap-2">
                <label className={labelClass}>Flag</label>
                <input
                  type="text"
                  name="flag"
                  value={ship.flag}
                  onChange={handleChange}
                  placeholder="Enter flag"
                  className={inputClass}
                />
              </div>

              <div className="flex flex-col gap-2">
                <label className={labelClass}>Owner</label>
                <input
                  type="text"
                  name="owner"
                  value={ship.owner}
                  onChange={handleChange}
                  placeholder="Enter owner"
                  className={inputClass}
                />
              </div>

              <div className="flex flex-col gap-2">
                <label className={labelClass}>Class</label>
                <input
                  type="text"
                  name="class"
                  value={ship.class}
                  onChange={handleChange}
                  placeholder="Enter class"
                  className={inputClass}
                />
              </div>

              <div className="flex flex-col gap-2">
                <label className={labelClass}>Validity</label>
                <input
                  type="date"
                  name="validity"
                  value={ship.validity}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>
            </div>

            
            <div className="pt-2 flex justify-end gap-4">
              <button
                type="button"
                disabled={loading}
                onClick={() => navigate(-1)}
                className="
                  px-8 py-3 rounded-md
                  bg-slate-200 hover:bg-slate-300
                  text-slate-900 text-base font-medium
                  transition disabled:opacity-60
                "
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={loading}
                className="
                  px-10 py-3 rounded-md
                  bg-blue-600 hover:bg-blue-700 active:bg-blue-800
                  text-white text-base font-medium
                  transition disabled:opacity-60
                  shadow-sm
                "
              >
                {loading ? "Registering..." : "Add Ship"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AddShip;
