function TrustedBy() {
  const companies = [
    "Google",
    "Microsoft",
    "Apollo",
    "AIIMS",
    "WHO",
    "Mayo Clinic",
  ];

  return (
    <section className="bg-white py-14">
      <div className="mx-auto max-w-7xl px-6">
        <h2 className="text-center text-lg font-semibold uppercase tracking-[5px] text-gray-500">
          Trusted By 50,000+ Patients Worldwide
        </h2>

        <div className="mt-10 grid grid-cols-2 gap-6 md:grid-cols-3 lg:grid-cols-6">
          {companies.map((company) => (
            <div
              key={company}
              className="rounded-2xl border bg-gray-50 p-6 text-center font-bold text-gray-700 shadow-sm transition-all duration-300 hover:-translate-y-2 hover:shadow-xl"
            >
              {company}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default TrustedBy;
