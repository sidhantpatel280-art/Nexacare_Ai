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
      icon: <FileText className="text-blue-600" size={40} />,
      title: "AI Report Analysis",
      description:
        "Upload your medical reports and get instant AI-powered explanations.",
    },
    {
      icon: <Stethoscope className="text-cyan-600" size={40} />,
      title: "Doctor Consultation",
      description: "Book appointments and consult certified doctors online.",
    },
    {
      icon: <HeartPulse className="text-red-500" size={40} />,
      title: "Health Score",
      description: "Monitor your health with personalized AI health insights.",
    },
    {
      icon: <MessageCircle className="text-purple-600" size={40} />,
      title: "AI Chat Assistant",
      description: "Get instant answers to your health-related questions.",
    },
    {
      icon: <Calendar className="text-green-600" size={40} />,
      title: "Appointment Booking",
      description: "Schedule appointments with doctors quickly and easily.",
    },
    {
      icon: <Pill className="text-orange-500" size={40} />,
      title: "Medicine Reminder",
      description: "Never miss your medicines with smart reminders.",
    },
  ];

  return (
    <section id="services" className="bg-gray-50 py-24">
      <div className="mx-auto max-w-7xl px-6">
        {/* Heading */}
        <div className="text-center">
          <span className="rounded-full bg-blue-100 px-4 py-2 text-sm font-semibold text-blue-700">
            Our Healthcare Services
          </span>

          <h2 className="mt-5 text-4xl font-extrabold text-gray-900 md:text-5xl">
            Everything You Need for
            <span className="bg-gradient-to-r from-blue-600 to-cyan-500 bg-clip-text text-transparent">
              {" "}
              Better Health
            </span>
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-center text-gray-600">
            Complete AI-powered healthcare services in one secure platform.
          </p>
        </div>

        {/* Services Grid */}
        <div className="mt-14 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {services.map((service, index) => (
            <div
              key={index}
              className="group rounded-3xl border border-gray-100 bg-white p-8 shadow-lg transition-all duration-300 hover:-translate-y-3 hover:shadow-2xl"
            >
              {/* Icon */}
              <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 transition-transform duration-300 group-hover:scale-110">
                {service.icon}
              </div>

              {/* Title */}
              <h3 className="mb-3 text-xl font-bold text-gray-900">
                {service.title}
              </h3>

              {/* Description */}
              <p className="leading-7 text-gray-600">{service.description}</p>

              {/* Learn More */}
              <button
                type="button"
                className="mt-6 font-semibold text-blue-600 transition hover:text-blue-800"
              >
                Learn More →
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Services;
