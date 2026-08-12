import { ArrowRight, PlayCircle, CheckCircle } from "lucide-react";
import doctorImage from "../../assets/doctor.png";

function Hero() {
  return (
    <section className="relative min-h-screen overflow-hidden bg-gradient-to-br from-blue-50 via-white to-cyan-100 py-20">
      {/* Background Blur */}
      <div className="absolute -top-20 -left-20 h-72 w-72 rounded-full bg-blue-300/20 blur-3xl"></div>
      <div className="absolute bottom-0 right-0 h-80 w-80 rounded-full bg-cyan-300/20 blur-3xl"></div>

      <div className="mx-auto flex max-w-7xl flex-col items-center px-6 lg:flex-row">
        {/* Left Side */}
        <div className="w-full lg:w-1/2">
          <span className="rounded-full bg-blue-100 px-4 py-2 text-sm font-semibold text-blue-700">
            🚀 AI Powered Healthcare Platform
          </span>

          <h1 className="mt-6 text-5xl lg:text-6xl font-extrabold leading-tight text-gray-900">
            Smart Healthcare
            <br />
            Powered by
            <span className="bg-gradient-to-r from-blue-600 via-cyan-500 to-indigo-600 bg-clip-text text-transparent">
              {" "}
              AI
            </span>
          </h1>

          <p className="mt-6 text-lg leading-8 text-gray-600">
            Upload reports, get AI-powered explanations, consult doctors,
            monitor your health score, and manage everything from one secure
            platform.
          </p>

          {/* Features */}
          <div className="mt-8 space-y-3">
            <div className="flex items-center gap-3">
              <CheckCircle className="text-green-500" />
              AI Medical Report Analysis
            </div>

            <div className="flex items-center gap-3">
              <CheckCircle className="text-green-500" />
              Doctor Consultation
            </div>

            <div className="flex items-center gap-3">
              <CheckCircle className="text-green-500" />
              AI Health Score
            </div>

            <div className="flex items-center gap-3">
              <CheckCircle className="text-green-500" />
              AI Chat Assistant
            </div>
          </div>

          {/* Buttons */}
          <div className="mt-10 flex gap-4">
            <button className="flex items-center gap-2 rounded-xl bg-blue-600 px-7 py-4 font-semibold text-white transition hover:bg-blue-700">
              Get Started
              <ArrowRight size={18} />
            </button>

            <button className="flex items-center gap-2 rounded-xl border border-gray-300 bg-white px-7 py-4 font-semibold transition hover:bg-gray-100">
              <PlayCircle size={20} />
              Watch Demo
            </button>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <span className="rounded-full bg-green-100 px-4 py-2 text-sm font-semibold text-green-700">
              🔒 HIPAA Secure
            </span>

            <span className="rounded-full bg-blue-100 px-4 py-2 text-sm font-semibold text-blue-700">
              🤖 AI Powered
            </span>

            <span className="rounded-full bg-purple-100 px-4 py-2 text-sm font-semibold text-purple-700">
              ⭐ Trusted by 10K+ Users
            </span>
          </div>

          {/* Statistics */}
          <div className="mt-12 grid grid-cols-2 gap-8 md:grid-cols-4">
            <div>
              <h2 className="text-3xl font-bold text-blue-600">50K+</h2>
              <p className="text-gray-600">Reports</p>
            </div>

            <div>
              <h2 className="text-3xl font-bold text-blue-600">100+</h2>
              <p className="text-gray-600">Doctors</p>
            </div>

            <div>
              <h2 className="text-3xl font-bold text-blue-600">98%</h2>
              <p className="text-gray-600">Accuracy</p>
            </div>

            <div>
              <h2 className="text-3xl font-bold text-blue-600">24/7</h2>
              <p className="text-gray-600">Support</p>
            </div>
          </div>
        </div>

        {/* Right Side */}
        <div className="relative mt-16 flex w-full justify-center lg:mt-0 lg:w-1/2">
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="h-[450px] w-[450px] rounded-full bg-cyan-400/30 blur-[120px]"></div>
          </div>

          <img
            src={doctorImage}
            alt="AI Doctor"
            className="relative z-10 w-[520px] drop-shadow-[0_30px_60px_rgba(37,99,235,0.4)] animate-bounce transition duration-500 hover:scale-105"
          />

          {/* Floating Card */}
          <div className="absolute left-0 top-10 rounded-2xl border border-white/30 bg-white/80 backdrop-blur-lg p-5 shadow-2xl transition duration-300 hover:scale-105">
            ❤️
            <p className="font-bold">Health Score</p>
            <h2 className="text-2xl font-bold text-green-600">92%</h2>
          </div>
          <div className="absolute bottom-8 left-10 rounded-2xl border border-white/30 bg-white/80 backdrop-blur-lg p-5 shadow-2xl transition duration-300 hover:scale-105">
            📄
            <p className="font-bold">AI Report</p>
            <p className="text-sm text-gray-500">Analyzed</p>
          </div>

          <div className="absolute right-0 top-24 rounded-2xl border border-white/30 bg-white/80 backdrop-blur-lg p-5 shadow-2xl transition duration-300 hover:scale-105">
            🤖
            <p className="font-bold">AI Assistant</p>
            <p className="text-sm text-green-600">Online</p>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Hero;
