import { Star } from "lucide-react";

function Testimonials() {
  const testimonials = [
    {
      name: "Priya Sharma",
      location: "Chennai",
      image: "https://randomuser.me/api/portraits/women/65.jpg",
      review:
        "NexaCare AI explained my blood test report in a very simple way. It saved me a lot of time.",
      rating: 5,
    },
    {
      name: "Rahul Patel",
      location: "Bangalore",
      image: "https://randomuser.me/api/portraits/men/45.jpg",
      review:
        "Booking a doctor consultation was very easy. The AI summary helped me understand my health.",
      rating: 5,
    },
    {
      name: "Anjali Verma",
      location: "Delhi",
      image: "https://randomuser.me/api/portraits/women/32.jpg",
      review:
        "The Health Score feature keeps me updated every month. I love the clean interface.",
      rating: 5,
    },
  ];

  return (
    <section className="bg-white py-20">
      <div className="mx-auto max-w-7xl px-6">
        <h2 className="text-center text-4xl font-bold text-gray-900">
          What Our Patients Say
        </h2>

        <p className="mt-4 text-center text-gray-600">
          Thousands of users trust NexaCare AI for smarter healthcare.
        </p>

        <div className="mt-14 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {testimonials.map((item, index) => (
            <div
              key={index}
              className="rounded-3xl border border-white/30 bg-white/80 backdrop-blur-lg p-8 shadow-xl transition-all duration-300 hover:-translate-y-3 hover:shadow-2xl"
            >
              <div className="flex items-center gap-4">
                <img
                  src={item.image}
                  alt={item.name}
                  className="h-16 w-16 rounded-full object-cover"
                />

                <div>
                  <h3 className="font-bold text-lg">{item.name}</h3>
                  <p className="text-sm text-gray-500">{item.location}</p>
                </div>
              </div>

              <div className="mt-5 flex">
                {[...Array(item.rating)].map((_, i) => (
                  <Star
                    key={i}
                    className="h-5 w-5 fill-yellow-400 text-yellow-400"
                  />
                ))}
              </div>

              <p className="mt-5 text-gray-600 italic">"{item.review}"</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Testimonials;
