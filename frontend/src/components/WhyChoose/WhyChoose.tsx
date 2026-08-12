import {
  ShieldCheck,
  Zap,
  Globe,
  Smartphone,
  Cloud,
  UserCheck,
} from "lucide-react";

function WhyChoose() {
  const reasons = [
    {
      icon: <ShieldCheck className="h-10 w-10 text-blue-600" />,
      title: "100% Secure",
      description: "Your medical reports are encrypted and securely stored.",
    },
    {
      icon: <Zap className="h-10 w-10 text-yellow-500" />,
      title: "Instant AI Analysis",
      description: "Get report explanations within seconds using AI.",
    },
    {
      icon: <UserCheck className="h-10 w-10 text-green-600" />,
      title: "Verified Doctors",
      description: "Consult certified healthcare professionals online.",
    },
    {
      icon: <Globe className="h-10 w-10 text-purple-600" />,
      title: "Multi-language",
      description: "Available in English, Hindi, Tamil and Nepali.",
    },
    {
      icon: <Smartphone className="h-10 w-10 text-pink-600" />,
      title: "Responsive",
      description: "Works perfectly on mobile, tablet and desktop.",
    },
    {
      icon: <Cloud className="h-10 w-10 text-cyan-600" />,
      title: "Cloud Storage",
      description: "Access your medical reports anytime from anywhere.",
    },
  ];

  return (
    <section className="bg-white py-20">
      <div className="mx-auto max-w-7xl px-6">
        <h2 className="text-center text-4xl font-bold text-gray-900">
          Why Choose NexaCare AI?
        </h2>

        <p className="mt-4 text-center text-gray-600">
          Smart, Secure and AI-powered healthcare for everyone.
        </p>

        <div className="mt-14 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {reasons.map((item, index) => (
            <div
              key={index}
              className="rounded-3xl bg-slate-50 p-8 shadow-md transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl"
            >
              <div className="mb-5">{item.icon}</div>

              <h3 className="mb-3 text-xl font-bold">{item.title}</h3>

              <p className="text-gray-600">{item.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default WhyChoose;
