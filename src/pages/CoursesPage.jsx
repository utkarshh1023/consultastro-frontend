import MainLayout from "../layouts/MainLayout";
import { motion } from "framer-motion";

function CoursesPage() {
    return (
        <MainLayout>
            <section className="py-16 bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen flex items-center justify-center">
                <div className="max-w-4xl mx-auto px-6 text-center">
                    
                    {/* Coming Soon Badge */}
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                        className="inline-block mb-6"
                    >
                        <span className="px-4 py-2 bg-yellow-100 text-yellow-700 rounded-full text-sm font-semibold">
                            🌟 Coming Soon
                        </span>
                    </motion.div>

                    {/* Main Heading */}
                    <motion.h1
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.1 }}
                        className="text-6xl font-bold text-yellow-600 mb-6"
                    >
                        Astrology Courses
                    </motion.h1>

                    {/* Description */}
                    <motion.p
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.2 }}
                        className="text-xl text-gray-700 mb-8 leading-relaxed"
                    >
                        हमारे विস्तृत ज्योतिष पाठ्यक्रम जल्द ही आ रहे हैं।
                    </motion.p>

                    <motion.p
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.3 }}
                        className="text-lg text-gray-600 mb-12"
                    >
                        Learn the ancient wisdom of astrology from our expert consultants. 
                        Comprehensive courses ranging from beginner to advanced levels.
                    </motion.p>

                    {/* Features Coming Soon */}
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.4 }}
                        className="grid md:grid-cols-3 gap-6 mb-12"
                    >
                        <div className="p-6 bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow">
                            <div className="text-4xl mb-4">📚</div>
                            <h3 className="text-lg font-semibold text-gray-800 mb-2">
                                Comprehensive Curriculum
                            </h3>
                            <p className="text-gray-600 text-sm">
                                Structured learning paths from basics to mastery
                            </p>
                        </div>

                        <div className="p-6 bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow">
                            <div className="text-4xl mb-4">👨‍🏫</div>
                            <h3 className="text-lg font-semibold text-gray-800 mb-2">
                                Expert Instructors
                            </h3>
                            <p className="text-gray-600 text-sm">
                                Learn from experienced astrology professionals
                            </p>
                        </div>

                        <div className="p-6 bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow">
                            <div className="text-4xl mb-4">🎯</div>
                            <h3 className="text-lg font-semibold text-gray-800 mb-2">
                                Live Sessions
                            </h3>
                            <p className="text-gray-600 text-sm">
                                Interactive classes and real-time doubt clearing
                            </p>
                        </div>
                    </motion.div>

                    {/* Call to Action */}
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.5 }}
                        className="space-y-4"
                    >
                        <p className="text-gray-700 font-medium">
                            Get notified when courses launch!
                        </p>
                        <button className="px-8 py-3 bg-yellow-600 text-white font-semibold rounded-lg hover:bg-yellow-700 transition-colors shadow-lg">
                            Notify Me When Available
                        </button>
                    </motion.div>

                    {/* Animated Elements */}
                    <motion.div
                        className="mt-16"
                        animate={{ y: [0, 20, 0] }}
                        transition={{ duration: 3, repeat: Infinity }}
                    >
                        <p className="text-yellow-600 text-2xl">✨</p>
                    </motion.div>

                </div>
            </section>
        </MainLayout>
    );
}

export default CoursesPage;
