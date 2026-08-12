import {
  FileText,
  Stethoscope,
  HeartPulse,
  MessageCircle,
  Calendar,
  Pill,
} from "lucide-react";

function Services() {
  const services = [
    {
      icon: <FileText className="h-10 w-10 text-blue-600" />,
      title: "AI Report Analysis",
      description:
        "Upload your medical reports and get instant AI-powered explanations.",
    },
    {
      icon: <Stethoscope className="h-10 w-10 text-green-600" />,
      title: "Doctor Consultation",
      description: "Book appointments and consult certified doctors online.",
    },
    {
      icon: <HeartPulse className="h-10 w-10 text-red-500" />,
      title: "Health Score",
      description: "Monitor your health with personalized AI health insights.",
    },
    {
      icon: <MessageCircle className="h-10 w-10 text-purple-600" />,
      title: "AI Chat Assistant",
      description: "Get instant answers to your health-related questions.",
    },
    {
      icon: <Calendar className="h-10 w-10 text-orange-500" />,
      title: "Appointment Booking",
      description: "Schedule appointments with doctors quickly and easily.",
    },
    {
      icon: <Pill className="h-10 w-10 text-pink-500" />,
      title: "Medicine Reminder",
      description: "Never miss your medicines with smart reminders.",
    },
  ];

  return (
    <section className="bg-slate-50 py-20">
      <div className="mx-auto max-w-7xl px-6">
        <h2 className="text-center text-4xl font-bold text-gray-900">
          Our Services
        </h2>

        <p className="mt-4 text-center text-gray-600">
          Complete AI-powered healthcare services in one platform.
        </p>

        <div className="mt-14 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {services.map((service, index) => (
            <div
              key={index}
              className="rounded-3xl bg-white p-8 shadow-lg transition-all duration-300 hover:-translate-y-3 hover:shadow-2xl"
            >
              <div className="mb-5">{service.icon}</div>

              <h3 className="mb-3 text-xl font-bold">{service.title}</h3>

              <p className="text-gray-600">{service.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Services;
