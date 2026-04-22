import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

const Blog = () => {
  const posts = [
    {
      id: 1,
      title: 'How to Build an Online Store from Scratch Without Coding',
      excerpt: 'Learn exactly how to build an online store without coding in 2026. Step-by-step guide on creating your digital empire easily with Revonex.',
      date: 'April 18, 2026',
      author: 'Revonex Team',
      category: 'Guides',
      image: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
      slug: '/blog/how-to-build-store'
    },
    {
      id: 2,
      title: 'Best E-commerce Platform for Digital Products in 2026',
      excerpt: 'Looking for the best e-commerce platform for digital products? Learn why Revonex is the top choice for creators selling software, eBooks, and media.',
      date: 'April 19, 2026',
      author: 'Revonex Team',
      category: 'Digital Commerce',
      image: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
      slug: '/blog/best-ecommerce-digital-products'
    },
    {
      id: 3,
      title: 'Top Website Builder Features Every Online Store Needs',
      excerpt: 'Discover the essential online store website builder features you need to succeed. From SEO tools to global payment gateways.',
      date: 'April 20, 2026',
      author: 'Design Team',
      category: 'Features',
      image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
      slug: '/blog/website-builder-features'
    },
    {
      id: 4,
      title: 'How a Custom Domain Name Increases E-Commerce Sales',
      excerpt: 'Learn how to increase sales with custom domain name upgrades. Discover the psychological and SEO benefits of a professional web address.',
      date: 'April 21, 2026',
      author: 'Marketing Team',
      category: 'Marketing',
      image: 'https://images.unsplash.com/photo-1557804506-669a67965ba0?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
      slug: '/blog/custom-domain-name-sales'
    },
    {
      id: 5,
      title: 'E-Commerce Payment Gateways: A Guide for New Sellers',
      excerpt: 'Read our definitive e-commerce payment gateways guide to understand how to accept payments globally via Stripe, Razorpay, and Crypto.',
      date: 'April 22, 2026',
      author: 'Finance Team',
      category: 'Payments',
      image: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
      slug: '/blog/payment-gateways-guide'
    }
  ];

  return (
    <div className="min-h-screen bg-gray-900 text-white pt-24 pb-16">
      <title>Revonex Blog - E-commerce Tips, Guides & Updates</title>
      <meta name="description" content="Read the official Revonex blog for the latest insights on e-commerce, online store building, and digital marketing strategies to grow your business." />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <span className="text-pink-400 font-semibold tracking-wider uppercase text-sm mb-4 block">Official Blog</span>
          <h1 className="text-4xl md:text-5xl font-extrabold mb-4 text-white">
            Insights & <span className="bg-gradient-to-r from-purple-400 to-pink-500 bg-clip-text text-transparent">Innovations</span>
          </h1>
          <p className="text-lg text-gray-400 max-w-2xl mx-auto">
            Stay ahead of the curve with expert advice, platform updates, and deep dives into the future of online commerce.
          </p>
        </motion.div>

        {/* Featured Post (First item in array as featured) */}
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mb-16"
        >
          <div className="group relative rounded-3xl overflow-hidden bg-gray-800 border border-gray-700 hover:border-purple-500/50 transition-all duration-500 flex flex-col md:flex-row">
            <div className="md:w-1/2 overflow-hidden">
              <Link to={posts[0].slug}>
                <img 
                  src={posts[0].image} 
                  alt={posts[0].title}
                  className="w-full h-full object-cover min-h-[300px] transition-transform duration-700 group-hover:scale-105"
                />
              </Link>
            </div>
            <div className="p-8 md:p-12 md:w-1/2 flex flex-col justify-center bg-gradient-to-br from-gray-800 to-gray-900">
              <div className="flex items-center gap-4 mb-4">
                <span className="px-3 py-1 bg-purple-500/20 text-purple-400 rounded-full text-xs font-semibold">
                  {posts[0].category}
                </span>
                <span className="text-gray-400 text-sm">{posts[0].date}</span>
              </div>
              <h2 className="text-3xl font-bold mb-4 group-hover:text-pink-400 transition-colors">
                <Link to={posts[0].slug}>{posts[0].title}</Link>
              </h2>
              <p className="text-gray-300 text-lg mb-6 line-clamp-3">
                {posts[0].excerpt}
              </p>
              <div className="flex items-center justify-between mt-auto">
                <span className="font-medium text-gray-300">By {posts[0].author}</span>
                <Link to={posts[0].slug} className="text-pink-400 hover:text-pink-300 font-semibold flex items-center gap-2 group-hover:translate-x-2 transition-transform">
                  Read Article &rarr;
                </Link>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Post Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {posts.slice(1).map((post, index) => (
            <motion.div 
              key={post.id}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 + (index * 0.1) }}
              className="group bg-gray-800 rounded-2xl border border-gray-700 hover:border-purple-500/50 transition-all overflow-hidden flex flex-col"
            >
              <div className="h-64 overflow-hidden">
                <Link to={post.slug}>
                  <img 
                    src={post.image} 
                    alt={post.title}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </Link>
              </div>
              <div className="p-8 flex-1 flex flex-col">
                <div className="flex items-center gap-4 mb-4">
                  <span className="px-3 py-1 bg-pink-500/20 text-pink-400 rounded-full text-xs font-semibold">
                    {post.category}
                  </span>
                  <span className="text-gray-400 text-sm">{post.date}</span>
                </div>
                <h3 className="text-2xl font-bold mb-3 group-hover:text-purple-400 transition-colors">
                  <Link to={post.slug}>{post.title}</Link>
                </h3>
                <p className="text-gray-400 mb-6 flex-1">
                  {post.excerpt}
                </p>
                <div className="flex items-center justify-between pt-4 border-t border-gray-700">
                  <span className="text-sm font-medium text-gray-300">By {post.author}</span>
                  <Link to={post.slug} className="text-purple-400 hover:text-purple-300 font-semibold text-sm">
                    Read More
                  </Link>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

      </div>
    </div>
  );
};

export default Blog;
