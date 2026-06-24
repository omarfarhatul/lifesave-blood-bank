import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { Heart, Search, ClipboardList, Award, Users, ShieldAlert, Star, MessageSquare } from 'lucide-react';
import { BloodGroup } from '../types';
import { useAuth } from '../context/AuthContext';
import api from '../utils/axios';
import { toast } from 'react-hot-toast';

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [reviews, setReviews] = useState<any[]>([]);
  const [loadingReviews, setLoadingReviews] = useState(true);
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    fetchReviews();
  }, []);

  const fetchReviews = async () => {
    try {
      const res = await api.get('/reviews');
      setReviews(res.data);
    } catch (err) {
      console.error('Error fetching reviews:', err);
    } finally {
      setLoadingReviews(false);
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) {
      toast.error('Please enter your review message');
      return;
    }
    setSubmittingReview(true);
    try {
      await api.post('/reviews', {
        rating: newRating,
        comment: newComment
      });
      toast.success('Thank you for your review!');
      setNewComment('');
      setNewRating(5);
      fetchReviews();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  const bloodGroups: BloodGroup[] = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

  const handleQuickSearch = (bg: BloodGroup) => {
    navigate(`/search?blood_group=${encodeURIComponent(bg)}`);
  };

  return (
    <div id="homepage-container" className="bg-slate-50 min-h-screen">
      {/* 1. Hero Section */}
      <div className="relative overflow-hidden bg-white border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Left Column Text */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              className="space-y-6"
            >
              <div className="inline-flex items-center space-x-2 px-3 py-1 bg-red-50 text-red-700 rounded-full text-xs font-semibold uppercase tracking-wider">
                <Heart className="w-3.5 h-3.5 fill-red-500 text-red-500 animate-ping" />
                <span>Every Drop Matters</span>
              </div>
              <h1 className="font-sans font-bold text-4xl sm:text-5xl lg:text-6xl text-slate-900 tracking-tight leading-tight">
                Be a Hero, Save a Life. <br />
                <span className="text-red-600">Donate Blood Today.</span>
              </h1>
              <p className="text-slate-600 text-base sm:text-lg max-w-xl leading-relaxed">
                Connect with local blood donors, make urgent requests, and manage donation drives seamlessly. Our smart platform bridges critical gaps to deliver blood to those who need it most.
              </p>
              <div className="flex flex-wrap gap-4 pt-2">
                <Link
                  id="btn-hero-register"
                  to="/register"
                  className="px-6 py-3.5 font-medium text-white bg-red-600 hover:bg-red-700 rounded-xl shadow-lg transition transform hover:-translate-y-0.5"
                >
                  Register as Donor
                </Link>
                <Link
                  id="btn-hero-request"
                  to="/requests/add"
                  className="px-6 py-3.5 font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 hover:text-slate-900 rounded-xl shadow-xs transition transform hover:-translate-y-0.5"
                >
                  Request Blood
                </Link>
              </div>
            </motion.div>

            {/* Right Column Graphic */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="flex justify-center relative"
            >
              <div className="absolute inset-0 bg-red-100 rounded-full blur-3xl opacity-30 transform -translate-y-6"></div>
              {/* Custom SVG Heartbeat graphic */}
              <div className="relative bg-white p-8 rounded-2xl shadow-xl border border-slate-100 max-w-md w-full flex flex-col items-center justify-center">
                <motion.div
                  animate={{ scale: [1, 1.1, 1] }}
                  transition={{ repeat: Infinity, duration: 1.5 }}
                  className="w-24 h-24 bg-red-50 rounded-full flex items-center justify-center text-red-600 mb-6"
                >
                  <Heart className="w-12 h-12 fill-red-600" />
                </motion.div>
                <div className="text-center space-y-2">
                  <h3 className="font-bold text-lg text-slate-800">Direct Blood Banking Support</h3>
                  <p className="text-xs text-slate-400 font-mono">100% Secure & Verification Guaranteed</p>
                  <div className="w-full bg-slate-100 h-0.5 my-4 relative overflow-hidden">
                    <div className="absolute h-full w-1/3 bg-red-600 animate-infinite-scroll"></div>
                  </div>
                  <p className="text-sm text-slate-500">Helping over 2,400+ hospitals coordinate life-saving transfusions daily.</p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* 2. Stats Bar Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-10">
        <div className="bg-white rounded-2xl shadow-lg border border-slate-100 p-8 grid grid-cols-1 md:grid-cols-3 gap-8 text-center divide-y md:divide-y-0 md:divide-x divide-slate-100">
          <div className="py-2">
            <h3 className="text-3xl font-extrabold text-slate-950">1,240+</h3>
            <p className="text-sm font-medium text-slate-500 uppercase tracking-wider mt-1">Registered Donors</p>
          </div>
          <div className="py-2">
            <h3 className="text-3xl font-extrabold text-slate-950">8 / 8</h3>
            <p className="text-sm font-medium text-slate-500 uppercase tracking-wider mt-1">All Blood Groups</p>
          </div>
          <div className="py-2">
            <h3 className="text-3xl font-extrabold text-red-600">3,492+</h3>
            <p className="text-sm font-medium text-slate-500 uppercase tracking-wider mt-1">Lives Saved Globally</p>
          </div>
        </div>
      </div>

      {/* 3. Quick Search / Blood Select Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
        <div className="text-center space-y-4 mb-12">
          <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Need Blood Urgently?</h2>
          <p className="text-slate-600 max-w-2xl mx-auto">
            Select a blood group to immediately search through our active registry for local, verified available donors in your location.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-4 max-w-4xl mx-auto">
          {bloodGroups.map((bg, idx) => (
            <motion.button
              key={bg}
              id={`btn-home-quick-${bg}`}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => handleQuickSearch(bg)}
              className="flex flex-col items-center justify-center p-6 bg-white border border-slate-100 rounded-xl shadow-xs hover:border-red-500 hover:shadow-md hover:text-red-600 transition duration-150 cursor-pointer"
            >
              <Heart className="w-5 h-5 text-red-500 fill-red-100 mb-2" />
              <span className="font-bold text-lg text-slate-800">{bg}</span>
            </motion.button>
          ))}
        </div>
      </div>

      {/* 4. How It Works Section */}
      <div className="bg-white py-16 sm:py-24 border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-3xl font-bold text-slate-900 tracking-tight">How It Works</h2>
            <p className="text-slate-500 max-w-xl mx-auto">
              Our streamlined platform simplifies the blood donation coordination loop in 3 easy steps.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12">
            {/* Step 1 */}
            <div className="flex flex-col items-center text-center space-y-4">
              <div className="w-16 h-16 bg-red-50 rounded-2xl flex items-center justify-center text-red-600 shadow-inner">
                <Users className="w-8 h-8" />
              </div>
              <h3 className="font-bold text-lg text-slate-900">1. Register Profile</h3>
              <p className="text-slate-500 text-sm max-w-xs leading-relaxed">
                Sign up as an active blood donor or generic user. Keep your location, phone contact, and availability status current.
              </p>
            </div>

            {/* Step 2 */}
            <div className="flex flex-col items-center text-center space-y-4">
              <div className="w-16 h-16 bg-red-50 rounded-2xl flex items-center justify-center text-red-600 shadow-inner">
                <ClipboardList className="w-8 h-8" />
              </div>
              <h3 className="font-bold text-lg text-slate-900">2. Request / Match</h3>
              <p className="text-slate-500 text-sm max-w-xs leading-relaxed">
                Create structured blood requests specifying hospital, patient, and urgency. Our engine matches you to eligible local donors.
              </p>
            </div>

            {/* Step 3 */}
            <div className="flex flex-col items-center text-center space-y-4">
              <div className="w-16 h-16 bg-red-50 rounded-2xl flex items-center justify-center text-red-600 shadow-inner">
                <Award className="w-8 h-8" />
              </div>
              <h3 className="font-bold text-lg text-slate-900">3. Transfuse & Record</h3>
              <p className="text-slate-500 text-sm max-w-xs leading-relaxed">
                Coordinate the donation at the hospital and record the units donated to update donor schedules and save a patient.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 4.5. Testimonials and Reviews Section */}
      <div className="bg-slate-50 py-16 sm:py-24 border-t border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            
            {/* Review stats / Submission form column */}
            <div className="lg:col-span-1 space-y-8">
              <div>
                <span className="text-red-600 text-xs font-bold uppercase tracking-widest flex items-center gap-1.5 mb-2">
                  <MessageSquare className="w-4 h-4" /> Feedback
                </span>
                <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Review & Feedback</h2>
                <p className="mt-3 text-slate-500 text-sm leading-relaxed">
                  Hear from our community of life-savers and families, or share your own experience with LifeSave blood bank.
                </p>
              </div>

              {user ? (
                <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-4">
                  <h3 className="font-bold text-base text-slate-800">Leave your review</h3>
                  <form onSubmit={handleReviewSubmit} className="space-y-4">
                    
                    {/* Star Rating selector */}
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Your Rating</label>
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setNewRating(star)}
                            className="text-amber-400 hover:scale-110 transition cursor-pointer"
                          >
                            <Star 
                              className={`w-6 h-6 ${
                                star <= newRating 
                                  ? 'fill-amber-400 text-amber-400' 
                                  : 'text-slate-200'
                              }`} 
                            />
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Review text */}
                    <div className="space-y-1.5">
                      <label htmlFor="review-comment" className="text-xs font-bold text-slate-500 uppercase tracking-wider">Your Message</label>
                      <textarea
                        id="review-comment"
                        value={newComment}
                        onChange={(e) => setNewComment(e.target.value)}
                        placeholder="Write your experience here..."
                        rows={3}
                        maxLength={500}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm text-slate-800 bg-slate-50 focus:outline-hidden"
                        required
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={submittingReview}
                      className="w-full py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition shadow-md hover:shadow-lg disabled:opacity-50 cursor-pointer"
                    >
                      {submittingReview ? 'Submitting...' : 'Submit Review'}
                    </button>
                  </form>
                </div>
              ) : (
                <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm text-center space-y-4">
                  <div className="w-12 h-12 bg-red-50 rounded-full flex items-center justify-center text-red-500 mx-auto">
                    <Star className="w-6 h-6 fill-red-100 animate-pulse" />
                  </div>
                  <h3 className="font-bold text-base text-slate-800">Share your experience?</h3>
                  <p className="text-xs text-slate-500 max-w-[240px] mx-auto leading-relaxed">
                    Please log in to your account to leave a feedback or rate our services.
                  </p>
                  <Link
                    to="/login"
                    className="inline-block px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold uppercase tracking-wider rounded-xl transition shadow"
                  >
                    Log In to Rate
                  </Link>
                </div>
              )}
            </div>

            {/* List of reviews column (Scrollable) */}
            <div className="lg:col-span-2 space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-lg text-slate-900 flex items-center gap-2">
                  Recent Testimonials
                  <span className="px-2.5 py-0.5 text-xs rounded-full bg-slate-100 text-slate-600 font-bold">
                    {reviews.length}
                  </span>
                </h3>
              </div>

              {loadingReviews ? (
                <div className="flex justify-center py-12">
                  <div className="w-8 h-8 border-3 border-red-500 border-t-transparent rounded-full animate-spin"></div>
                </div>
              ) : reviews.length === 0 ? (
                <div className="bg-white p-12 text-center rounded-2xl border border-slate-100 shadow-xs space-y-2">
                  <p className="text-slate-500 font-medium text-sm">No reviews yet.</p>
                  <p className="text-slate-400 text-xs">Be the first to share your experience!</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-[500px] overflow-y-auto pr-2">
                  {reviews.map((rev) => (
                    <div 
                      key={rev.id} 
                      className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs space-y-3 hover:shadow-md transition"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-2.5">
                          <div className="w-9 h-9 bg-red-50 text-[#df1a22] font-bold text-xs rounded-full flex items-center justify-center uppercase">
                            {rev.user_name ? rev.user_name.split(' ').map((n: string) => n[0]).slice(0, 2).join('') : 'A'}
                          </div>
                          <div>
                            <h4 className="font-bold text-xs text-slate-800 leading-none">{rev.user_name}</h4>
                            <span className="text-[10px] text-slate-400 font-mono">
                              {rev.created_at ? new Date(rev.created_at).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : 'Recently'}
                            </span>
                          </div>
                        </div>

                        {/* Stars */}
                        <div className="flex items-center gap-0.5">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star 
                              key={i} 
                              className={`w-3.5 h-3.5 ${
                                i < rev.rating 
                                  ? 'fill-amber-400 text-amber-400' 
                                  : 'text-slate-100'
                              }`} 
                            />
                          ))}
                        </div>
                      </div>

                      <p className="text-slate-600 text-xs leading-relaxed italic">
                        "{rev.comment}"
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>
        </div>
      </div>

      {/* 5. CTA banner */}
      <div className="bg-red-600 py-16 text-white text-center">
        <div className="max-w-4xl mx-auto px-4 space-y-6">
          <h2 className="text-3xl font-extrabold tracking-tight">Ready to make a difference?</h2>
          <p className="text-red-100 text-lg">
            Registration takes less than 2 minutes. Your willingness to donate is the ultimate gift of life.
          </p>
          <div className="flex justify-center gap-4">
            <Link
              id="btn-cta-join"
              to="/register"
              className="px-6 py-3 bg-white text-red-600 font-semibold rounded-xl hover:bg-red-50 transition shadow"
            >
              Join the Registry
            </Link>
            <Link
              id="btn-cta-find"
              to="/search"
              className="px-6 py-3 bg-red-700 text-white font-semibold rounded-xl hover:bg-red-800 transition"
            >
              Search Active Donors
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HomePage;
