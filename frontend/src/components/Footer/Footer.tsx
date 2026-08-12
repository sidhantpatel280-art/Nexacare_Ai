function Footer() {
  return (
    <footer className="bg-slate-900 text-white py-12">
      <div className="mx-auto max-w-7xl px-6">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <h2 className="text-2xl font-bold text-cyan-400">NexaCare AI</h2>

            <p className="mt-4 text-gray-400">
              AI-powered healthcare platform helping patients understand medical
              reports, consult doctors and monitor their health.
            </p>
          </div>

          <div>
            <h3 className="mb-4 text-lg font-semibold">Quick Links</h3>

            <ul className="space-y-2 text-gray-400">
              <li>Home</li>
              <li>Features</li>
              <li>Services</li>
              <li>Doctors</li>
            </ul>
          </div>

          <div>
            <h3 className="mb-4 text-lg font-semibold">Services</h3>

            <ul className="space-y-2 text-gray-400">
              <li>AI Report Analysis</li>
              <li>Doctor Consultation</li>
              <li>Health Score</li>
              <li>AI Chat Assistant</li>
            </ul>
          </div>

          <div>
            <h3 className="mb-4 text-lg font-semibold">Contact</h3>

            <p className="text-gray-400">📧 support@nexacare.ai</p>

            <p className="mt-2 text-gray-400">📞 +91 98765 43210</p>

            <p className="mt-2 text-gray-400">📍 Chennai, Tamil Nadu</p>
          </div>
        </div>

        <div className="mt-10 border-t border-slate-700 pt-6 text-center text-gray-500">
          © 2026 NexaCare AI. All Rights Reserved.
        </div>
      </div>
    </footer>
  );
}

export default Footer;
