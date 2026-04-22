import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const faqs = [
  {
    question: "What is Revonex?",
    answer: "Revonex is a next-generation e-commerce platform that allows anyone to create, manage, and scale an online store without writing a single line of code. We provide all the tools you need to sell physical and digital products globally."
  },
  {
    question: "Do I need to know how to code to use Revonex?",
    answer: "Not at all! Revonex is designed with a highly intuitive, drag-and-drop builder. Whether you are a complete beginner or an experienced merchant, you can design a beautiful store in minutes."
  },
  {
    question: "Can I use my own custom domain name?",
    answer: "Yes. All our premium plans allow you to connect your own custom domain (e.g., yourstore.com) to establish your brand identity. We also provide a free revonex.store subdomain for all users."
  },
  {
    question: "What payment gateways are supported?",
    answer: "We support major payment gateways including Razorpay, Stripe, PayPal, UPI, and various Cryptocurrencies, ensuring you can accept payments securely from customers around the world."
  },
  {
    question: "Are there any transaction fees?",
    answer: "Revonex does not charge any hidden transaction fees on our premium plans. However, standard processing fees from your chosen payment gateway (like Stripe or PayPal) will still apply."
  },
  {
    question: "Can I sell both physical and digital products?",
    answer: "Absolutely! Revonex fully supports both physical inventory and digital downloads (like eBooks, software, and music). You can even sell a mix of both on the same storefront."
  }
];

const FAQItem = ({ faq, index }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      className="mb-4"
    >
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full flex justify-between items-center p-6 text-left rounded-2xl border transition-all duration-300 ${
          isOpen 
            ? 'bg-gray-800/80 border-purple-500 shadow-[0_0_15px_rgba(168,85,247,0.2)]' 
            : 'bg-gray-800/30 border-gray-700 hover:bg-gray-800/50 hover:border-gray-600'
        } backdrop-blur-sm`}
      >
        <span className="text-lg font-semibold text-gray-100 pr-4">{faq.question}</span>
        <div className={`flex-shrink-0 w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center transition-transform duration-300 ${isOpen ? 'rotate-180 bg-purple-500' : ''}`}>
          <svg className={`w-5 h-5 ${isOpen ? 'text-white' : 'text-gray-400'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <div className="p-6 text-gray-400 text-lg leading-relaxed bg-gray-800/10 rounded-b-2xl border-x border-b border-purple-500/20 mt-[-1px]">
              {faq.answer}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

const FAQ = () => {
  return (
    <div className="min-h-screen bg-gray-900 text-white pt-24 pb-24">
      {/* SEO Meta Tags */}
      <title>Frequently Asked Questions (FAQ) - Revonex</title>
      <meta name="description" content="Find answers to the most common questions about using Revonex, pricing, payment gateways, domains, and building your online store." />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header Section */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h1 className="text-4xl md:text-5xl font-extrabold mb-6">
            Frequently Asked <span className="bg-gradient-to-r from-purple-400 to-pink-500 bg-clip-text text-transparent">Questions</span>
          </h1>
          <p className="text-xl text-gray-400">
            Everything you need to know about the product and billing. Can't find the answer you're looking for? Please <a href="/contact" className="text-purple-400 hover:text-purple-300 transition-colors">contact our team</a>.
          </p>
        </motion.div>

        {/* FAQs List */}
        <div className="space-y-4">
          {faqs.map((faq, index) => (
            <FAQItem key={index} faq={faq} index={index} />
          ))}
        </div>

        {/* CTA Section */}
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.8 }}
          className="mt-20 p-8 md:p-10 rounded-3xl bg-gradient-to-br from-purple-900/40 to-pink-900/40 border border-purple-500/30 text-center backdrop-blur-md"
        >
          <h3 className="text-2xl md:text-3xl font-bold mb-4">Still have questions?</h3>
          <p className="text-gray-300 mb-8 max-w-2xl mx-auto text-lg">
            Our dedicated support team is available 24/7 to help you with any issues or queries you might have.
          </p>
          <a 
            href="/contact" 
            className="inline-flex items-center px-8 py-4 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold text-lg hover:from-purple-500 hover:to-pink-500 transition-all shadow-lg shadow-purple-500/25 hover:shadow-purple-500/40 transform hover:-translate-y-1"
          >
            Contact Support
          </a>
        </motion.div>

      </div>
    </div>
  );
};

export default FAQ;
