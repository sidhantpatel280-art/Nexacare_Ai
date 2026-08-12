import { Star, Calendar, MessageCircle } from "lucide-react";

function Doctors() {
  const doctors = [
    {
      name: "Dr. Sarah Johnson",
      specialization: "Cardiologist",
      image: "https://randomuser.me/api/portraits/women/44.jpg",
      rating: "4.9",
    },
    {
      name: "Dr. Michael Lee",
      specialization: "Neurologist",
      image: "https://randomuser.me/api/portraits/men/32.jpg",
      rating: "4.8",
    },
    {
      name: "Dr. Emily Brown",
      specialization: "Dermatologist",
      image: "https://randomuser.me/api/portraits/women/68.jpg",
      rating: "4.9",
    },
  ];

  return (
    <section className="bg-slate-50 py-20">
      <div className="mx-auto max-w-7xl px-6">
        <h2 className="text-center text-4xl font-bold text-gray-900">
          Meet Our Doctors
        </h2>

        <p className="mt-4 text-center text-gray-600">
          Consult experienced and verified healthcare professionals.
        </p>

        <div className="mt-14 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {doctors.map((doctor, index) => (
            <div
              key={index}
              className="rounded-3xl bg-white p-8 shadow-lg transition-all duration-300 hover:-translate-y-3 hover:shadow-2xl"
            >
              <img
                src={doctor.image}
                alt={doctor.name}
                className="mx-auto h-32 w-32 rounded-full object-cover border-4 border-blue-100"
              />

              <h3 className="mt-6 text-center text-2xl font-bold">
                {doctor.name}
              </h3>

              <p className="mt-2 text-center text-blue-600">
                {doctor.specialization}
              </p>

              <div className="mt-4 flex items-center justify-center gap-2">
                <Star className="fill-yellow-400 text-yellow-400" size={18} />
                <span>{doctor.rating}</span>
              </div>

              <div className="mt-6 flex gap-3">
                <button className="flex-1 rounded-xl bg-blue-600 py-3 text-white transition hover:bg-blue-700">
                  <Calendar className="mx-auto" size={18} />
                  <span className="block text-sm">Book</span>
                </button>

                <button className="flex-1 rounded-xl border border-gray-300 py-3 transition hover:bg-gray-100">
                  <MessageCircle className="mx-auto" size={18} />
                  <span className="block text-sm">Chat</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Doctors;
