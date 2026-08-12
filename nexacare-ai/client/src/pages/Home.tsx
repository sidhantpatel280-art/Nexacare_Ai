import Navbar from "../components/Navbar/Navbar";
import Hero from "../components/Hero/Hero";
import TrustedBy from "../components/TrustedBy/TrustedBy";
import Features from "../components/Features/Features";
import WhyChoose from "../components/WhyChoose/WhyChoose";
import Services from "../components/Services/Services";
import HowItWorks from "../components/HowItWorks/HowItWorks";
import Doctors from "../components/Doctors/Doctors";
import Testimonials from "../components/Testimonials/Testimonials";
import FAQ from "../components/FAQ/FAQ";
import Footer from "../components/Footer/Footer";

function Home() {
  return (
    <>
      <Navbar />
      <Hero />
      <TrustedBy />
      <Features />
      <WhyChoose />
      <Services />
      <HowItWorks />
      <Doctors />
      <Testimonials />
      <FAQ />
      <Footer />
    </>
  );
}

export default Home;
