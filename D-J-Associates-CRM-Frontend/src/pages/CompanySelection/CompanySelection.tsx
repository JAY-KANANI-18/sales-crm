import { useEffect, useState } from "react";

interface Company {
  id: string;
  name: string;
  baseUrl: string;
}

export default function CompanySelection() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/company-routes.json")
      .then((response) => response.json())
      .then((data) => {
        setCompanies(data);
        setLoading(false);
      })
      .catch((error) => {
        console.error("Error fetching company data:", error);
        setLoading(false);
      });
  }, []);

  const handleCompanySelect = (company: Company) => {
    // Store selected company in localStorage or context
    localStorage.setItem("selectedCompany", JSON.stringify(company));
    // Navigate to the company's dashboard
    window.location.href = company.baseUrl;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="w-full max-w-4xl p-8 bg-white rounded-lg shadow-lg">
        <h1 className="text-3xl font-bold  mb-8">
          <img src="https://djassociates.net.in/img/logo.jpg" alt="DJ Associates" className="h-15" />
        </h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {companies.map((company) => (
            <div
              key={company.id}
              className="flex flex-col items-center p-6 border rounded-lg hover:shadow-md cursor-pointer transition-all"
              onClick={() => handleCompanySelect(company)}
            >
              <h2 className="text-xl font-semibold text-gray-800">{company.name}</h2>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
