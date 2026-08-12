import { Upload, Brain, Activity, Stethoscope } from "lucide-react";

function HowItWorks() {
  const steps = [
    {
      icon: <Upload className="h-10 w-10 text-blue-600" />,
      title: "Upload Report",
      description: "Upload your medical report in PDF or image format.",
    },
    {
      icon: <Brain className="h-10 w-10 text-purple-600" />,
      title: "AI Analysis",
      description: "Our AI analyzes your report in seconds.",
    },
    {
      icon: <Activity className="h-10 w-10 text-green-600" />,
      title: "Health Insights",
      description: "Receive an easy-to-understand health summary.",
    },
    {
      icon: <Stethoscope className="h-10 w-10 text-red-600" />,
      title: "Consult Doctor",
      description: "Connect with certified doctors for expert advice.",
    },
  ];

  return (
    <section className="bg-white py-20">
      <div className="mx-auto max-w-7xl px-6">
        <h2 className="text-center text-4xl font-bold text-gray-900">
          How It Works
        </h2>

        <p className="mt-4 text-center text-gray-600">
          Get your health insights in just four simple steps.
        </p>

        <div className="mt-16 grid gap-8 md:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, index) => (
            <div
              key={index}
              className="relative rounded-3xl bg-slate-50 p-8 text-center shadow-lg transition-all duration-300 hover:-translate-y-3 hover:shadow-2xl"
            >
              <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-blue-100">
                {step.icon}
              </div>

              <div className="absolute -top-4 left-1/2 -translate-x-1/2 rounded-full bg-blue-600 px-4 py-1 text-sm font-bold text-white">
                {index + 1}
              </div>

              <h3 className="mb-3 text-xl font-bold">{step.title}</h3>

              <p className="text-gray-600">{step.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default HowItWorks;
