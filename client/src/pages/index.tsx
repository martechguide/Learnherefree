import { useState } from "react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { 
  Play, 
  FileText, 
  Presentation,
  BookOpen,
  Users,
  Award,
  TrendingUp,
  ArrowRight,
  Star,
  Clock
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ResponsiveBannerAd } from "@/components/responsive-banner-ad";
import { MobileResponsiveAd } from "@/components/mobile-responsive-ad";

export default function IndexPage() {
  const [hoveredCard, setHoveredCard] = useState<string | null>(null);

  const categories = [
    {
      id: "videos",
      title: "Educational Videos",
      description: "Interactive video lessons with structured learning paths",
      icon: Play,
      gradient: "from-blue-500 to-cyan-500",
      bgGradient: "from-blue-50 to-cyan-50",
      darkBgGradient: "from-blue-900/20 to-cyan-900/20",
      href: "/",
      stats: { lessons: "500+", hours: "200+" },
      features: ["HD Quality", "Progress Tracking", "Interactive Controls"]
    },
    {
      id: "pdfs",
      title: "PDF Documents",
      description: "Comprehensive study materials and reference guides",
      icon: FileText,
      gradient: "from-red-500 to-pink-500",
      bgGradient: "from-red-50 to-pink-50",
      darkBgGradient: "from-red-900/20 to-pink-900/20",
      href: "/pdfs",
      stats: { documents: "300+", pages: "5000+" },
      features: ["3D Book View", "Search Inside", "Bookmark Pages"]
    },
    {
      id: "presentations",
      title: "Presentations",
      description: "Interactive slides and visual learning materials",
      icon: Presentation,
      gradient: "from-orange-500 to-amber-500",
      bgGradient: "from-orange-50 to-amber-50",
      darkBgGradient: "from-orange-900/20 to-amber-900/20",
      href: "/presentations",
      stats: { slides: "1000+", topics: "50+" },
      features: ["Slide Navigation", "Full Screen", "Download Option"]
    }
  ];

  const stats = [
    { label: "Active Students", value: "10,000+", icon: Users },
    { label: "Courses Available", value: "150+", icon: BookOpen },
    { label: "Completion Rate", value: "95%", icon: Award },
    { label: "Growth Rate", value: "+25%", icon: TrendingUp }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      {/* Header */}
      <header className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-b border-gray-200 dark:border-gray-700 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <motion.div
                whileHover={{ scale: 1.05 }}
                className="h-10 w-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center mr-3"
              >
                <BookOpen className="text-white text-lg" size={20} />
              </motion.div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                Learn Here Free
              </h1>
            </div>
            
            <nav className="hidden md:flex items-center space-x-8">
              <Link href="/" className="text-gray-700 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                Videos
              </Link>
              <Link href="/pdfs" className="text-gray-700 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                PDFs
              </Link>
              <Link href="/presentations" className="text-gray-700 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                Presentations
              </Link>
              <Link href="/admin">
                <Button variant="outline" size="sm">
                  Admin
                </Button>
              </Link>
            </nav>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative py-20 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h1 className="text-4xl md:text-6xl font-bold text-gray-900 dark:text-white mb-6">
              Your Gateway to{" "}
              <span className="bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                Free Learning
              </span>
            </h1>
            <p className="text-xl text-gray-600 dark:text-gray-300 mb-8 max-w-3xl mx-auto">
              Access thousands of educational videos, comprehensive PDF documents, and interactive presentations. 
              Learn at your own pace with our structured curriculum designed for success.
            </p>
          </motion.div>
          
          {/* Banner Ad - Top */}
          <div className="mb-12">
            <ResponsiveBannerAd placement="hero-top" pageType="index" />
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-white/50 dark:bg-gray-800/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => {
              const IconComponent = stat.icon;
              return (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  className="text-center"
                >
                  <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center mx-auto mb-4">
                    <IconComponent className="w-6 h-6 text-white" />
                  </div>
                  <div className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
                    {stat.value}
                  </div>
                  <div className="text-gray-600 dark:text-gray-300 text-sm">
                    {stat.label}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              Explore Learning Categories
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
              Choose from our diverse collection of educational content designed to help you learn and grow.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8 mb-12">
            {categories.map((category, index) => {
              const IconComponent = category.icon;
              return (
                <motion.div
                  key={category.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.2 }}
                  onHoverStart={() => setHoveredCard(category.id)}
                  onHoverEnd={() => setHoveredCard(null)}
                >
                  <Card 
                    className={`h-full transition-all duration-300 cursor-pointer border-0 shadow-lg hover:shadow-2xl bg-gradient-to-br ${category.bgGradient} dark:${category.darkBgGradient} ${
                      hoveredCard === category.id ? 'scale-105' : ''
                    }`}
                  >
                    <CardHeader className="text-center pb-4">
                      <div className={`w-16 h-16 bg-gradient-to-br ${category.gradient} rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg`}>
                        <IconComponent className="w-8 h-8 text-white" />
                      </div>
                      <CardTitle className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                        {category.title}
                      </CardTitle>
                      <p className="text-gray-600 dark:text-gray-300 text-sm">
                        {category.description}
                      </p>
                    </CardHeader>
                    
                    <CardContent className="pt-0">
                      <div className="grid grid-cols-2 gap-4 mb-6">
                        {Object.entries(category.stats).map(([key, value]) => (
                          <div key={key} className="text-center">
                            <div className="text-lg font-bold text-gray-900 dark:text-white">
                              {value}
                            </div>
                            <div className="text-xs text-gray-600 dark:text-gray-400 capitalize">
                              {key}
                            </div>
                          </div>
                        ))}
                      </div>
                      
                      <div className="space-y-2 mb-6">
                        {category.features.map((feature, idx) => (
                          <div key={idx} className="flex items-center text-sm text-gray-700 dark:text-gray-300">
                            <Star className="w-3 h-3 text-yellow-500 mr-2 flex-shrink-0" />
                            {feature}
                          </div>
                        ))}
                      </div>
                      
                      <Link href={category.href}>
                        <Button 
                          className={`w-full bg-gradient-to-r ${category.gradient} hover:opacity-90 transition-all duration-300 text-white border-0 shadow-md`}
                        >
                          Explore Now
                          <ArrowRight className="w-4 h-4 ml-2" />
                        </Button>
                      </Link>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>

          {/* Banner Ad - Middle */}
          <div className="mb-12">
            <ResponsiveBannerAd placement="categories-bottom" pageType="index" />
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-gray-800 dark:to-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              Why Choose Learn Here Free?
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-300">
              Experience learning like never before with our advanced features
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                icon: Clock,
                title: "Self-Paced Learning",
                description: "Learn at your own speed with flexible scheduling and progress tracking"
              },
              {
                icon: BookOpen,
                title: "Comprehensive Content",
                description: "Access to videos, PDFs, and presentations all in one platform"
              },
              {
                icon: Award,
                title: "Quality Education",
                description: "High-quality educational content curated by experts"
              }
            ].map((feature, index) => {
              const IconComponent = feature.icon;
              return (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.2 }}
                >
                  <Card className="text-center h-full bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm">
                    <CardContent className="p-8">
                      <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center mx-auto mb-4">
                        <IconComponent className="w-6 h-6 text-white" />
                      </div>
                      <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-3">
                        {feature.title}
                      </h3>
                      <p className="text-gray-600 dark:text-gray-300">
                        {feature.description}
                      </p>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-indigo-600 to-purple-600">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
              Ready to Start Learning?
            </h2>
            <p className="text-xl text-indigo-100 mb-8">
              Join thousands of students who are already learning with us
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/">
                <Button size="lg" className="bg-white text-indigo-600 hover:bg-gray-50">
                  Start with Videos
                </Button>
              </Link>
              <Link href="/pdfs">
                <Button size="lg" variant="outline" className="border-white text-white hover:bg-white hover:text-indigo-600">
                  Browse Documents
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer Banner Ad */}
      <div className="py-8 bg-gray-50 dark:bg-gray-900">
        <ResponsiveBannerAd placement="footer" pageType="index" />
      </div>
      
      {/* Mobile Responsive Ads */}
      <MobileResponsiveAd />
    </div>
  );
}