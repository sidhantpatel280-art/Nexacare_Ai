import { FileText, Stethoscope, HeartPulse, MessageCircle } from "lucide-react";

function Features() {
  const features = [
    {
      icon: <FileText className="h-10 w-10 text-blue-600" />,
      title: "AI Report Analysis",
      description:
        "Upload medical reports and receive AI-powered explanations in simple language.",
    },
    {
      icon: <Stethoscope className="h-10 w-10 text-green-600" />,
      title: "Doctor Consultation",
      description:
        "Book appointments and consult experienced doctors online anytime.",
    },
    {
      icon: <HeartPulse className="h-10 w-10 text-red-500" />,
      title: "Health Score",
      description:
        "Track your health with an AI-generated health score and personalized insights.",
    },
    {
      icon: <MessageCircle className="h-10 w-10 text-purple-600" />,
      title: "AI Chat Assistant",
      description:
        "Ask health-related questions and get instant AI-powered guidance.",
    },
  ];

  return (
    <section className="bg-slate-50 py-20">
      <div className="mx-auto max-w-7xl px-6">
        <h2 className="text-center text-4xl font-bold text-gray-900">
          Powerful Features
        </h2>

        <p className="mt-4 text-center text-gray-600">
          Everything you need to manage your healthcare in one place.
        </p>

        <div className="mt-14 grid gap-8 md:grid-cols-2 lg:grid-cols-4">
          {features.map((feature, index) => (
            <div
              key={index}
              className="rounded-3xl bg-white p-8 shadow-lg transition-all duration-300 hover:-translate-y-3 hover:shadow-2xl"
            >
              <div className="mb-6">{feature.icon}</div>

              <h3 className="mb-4 text-xl font-bold">{feature.title}</h3>

              <p className="text-gray-600">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Features;
