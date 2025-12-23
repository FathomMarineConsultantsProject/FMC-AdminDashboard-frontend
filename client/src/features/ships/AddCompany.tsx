import React, { useState, ChangeEvent, FormEvent } from 'react';

// Define the interface for the state
interface CompanyData {
  companyName: string;
  addressRegional: string;
  addressIsm: string;
  role: string;
  shipType: string;
  personOfContact: string;
  phoneNumber: string;
  email: string;
  username: string;
  password: string;
}

const AddCompany = () => {
  // Initialize state with the defined interface
  const [company, setCompany] = useState<CompanyData>({
    companyName: "",
    addressRegional: "",
    addressIsm: "",
    role: "",
    shipType: "",
    personOfContact: "",
    phoneNumber: "",
    email: "",
    username: "",
    password: "",
  });

  // Handle input changes
  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setCompany((prev) => ({ ...prev, [name]: value }));
  };

  // Handle form submission
  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    console.log("Submitting Company Data:", company);
    // Here you would typically call your api.post('/addCompany', company)
  };

  return (
    <div>
      <h1>Add New Company</h1>
      <form onSubmit={handleSubmit}>
        <div>
          <label>Company Name:</label>
          <input type="text" name="companyName" value={company.companyName} onChange={handleChange} />
        </div>

        <div>
          <label>Regional Office Address:</label>
          <input type="text" name="addressRegional" value={company.addressRegional} onChange={handleChange} />
        </div>

        <div>
          <label>ISM Office Address:</label>
          <input type="text" name="addressIsm" value={company.addressIsm} onChange={handleChange} />
        </div>

        <div>
          <label>Role:</label>
          <input type="text" name="role" value={company.role} onChange={handleChange} placeholder="e.g. Owner, Manager" />
        </div>

        <div>
          <label>Ship Type:</label>
          <input type="text" name="shipType" value={company.shipType} onChange={handleChange} />
        </div>

        <div>
          <label>Person of Contact:</label>
          <input type="text" name="personOfContact" value={company.personOfContact} onChange={handleChange} />
        </div>

        <div>
          <label>Phone Number:</label>
          <input type="tel" name="phoneNumber" value={company.phoneNumber} onChange={handleChange} />
        </div>

        <div>
          <label>Email Address:</label>
          <input type="email" name="email" value={company.email} onChange={handleChange} />
        </div>

        <div>
          <label>System Username:</label>
          <input type="text" name="username" value={company.username} onChange={handleChange} />
        </div>

        <div>
          <label>System Password:</label>
          <input type="password" name="password" value={company.password} onChange={handleChange} />
        </div>

        <button type="submit">Register Company</button>
      </form>
    </div>
  );
};

export default AddCompany;