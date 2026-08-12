import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";

function FAQ() {
  const faqs = [
    {
      question: "How does NexaCare AI analyze medical reports?",
      answer:
        "NexaCare AI uses Artificial Intelligence to explain complex medical reports in simple language.",
    },
    {
      question: "Is my medical data secure?",
      answer:
        "Yes. Your reports are encrypted and securely stored to protect your privacy.",
    },
    {
      question: "Can I consult doctors online?",
      answer:
        "Yes. You can book appointments and consult verified doctors directly from the platform.",
    },
    {
      question: "Is NexaCare AI free to use?",
      answer:
        "Basic features are free. Premium healthcare services will be available through subscription plans.",
    },
    {
      question: "Which report formats are supported?",
      answer: "You can upload PDF, JPG, JPEG and PNG medical reports.",
    },
    {
      question: "Can I access my reports later?",
      answer:
        "Yes. Your uploaded reports are stored securely in your account for future access.",
    },
  ];

  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggleFAQ = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section className="bg-slate-50 py-20">
      <div className="mx-auto max-w-4xl px-6">
        <h2 className="text-center text-4xl font-bold text-gray-900">
          Frequently Asked Questions
        </h2>

        <p className="mt-4 text-center text-gray-600">
          Find answers to the most common questions about NexaCare AI.
        </p>

        <div className="mt-12 space-y-5">
          {faqs.map((faq, index) => (
            <div
              key={index}
              className="rounded-2xl bg-white shadow-lg border border-gray-100"
            >
              <button
                onClick={() => toggleFAQ(index)}
                className="flex w-full items-center justify-between p-6 text-left"
              >
                <h3 className="text-lg font-semibold">{faq.question}</h3>

                {openIndex === index ? <ChevronUp /> : <ChevronDown />}
              </button>

              {openIndex === index && (
                <div className="px-6 pb-6 text-gray-600">{faq.answer}</div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default FAQ;
