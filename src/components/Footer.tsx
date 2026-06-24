import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Facebook, 
  Youtube, 
  Linkedin, 
  Phone, 
  Mail, 
  Heart,
  Globe,
  FileText,
  ShieldCheck,
  CheckCircle2,
  ChevronRight
} from 'lucide-react';
import { toast } from 'react-hot-toast';

export const Footer: React.FC = () => {
  const [email, setEmail] = useState('');

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      toast.error('Please enter an email address');
      return;
    }
    toast.success(`Successfully subscribed: ${email}`);
    setEmail('');
  };

  const handlePhoneClick = () => {
    toast.success('Calling Red Crescent Hotline: 16226 (Toll Free)');
    window.location.href = 'tel:16226';
  };

  return (
    <footer className="relative bg-[#df1a22] text-white pt-16 pb-8 border-t border-red-700 font-sans overflow-hidden">
      {/* 1. Main Footer Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 lg:gap-8 pb-12 border-b border-white/10">
          
          {/* Column 1: CONTACT US */}
          <div className="space-y-4">
            <div className="relative">
              <h3 className="text-lg font-bold tracking-wider uppercase">Contact Us</h3>
              <div className="w-12 h-[2px] bg-white mt-1"></div>
            </div>
            
            <div className="space-y-3 text-[14px] leading-relaxed font-light text-white/90">
              <p className="font-bold text-white text-[15px] tracking-wide">National Headquarters</p>
              <p>684–686, Red Crescent Sarak</p>
              <p>Bara Maghbazar, Dhaka 1217</p>
              <p>Postal Address G.P.O. Box 579, Dhaka</p>
              <p className="flex items-center gap-1.5 mt-1">
                <span className="font-semibold">Tel:</span>
                <a href="tel:+880248310188" className="hover:underline transition-all">(880) (2) 48310188</a> / 
                <a href="tel:+880248310189" className="hover:underline transition-all">48310189</a>
              </p>
              <p className="flex items-center gap-1.5">
                <span className="font-semibold">Email:</span>
                <a href="mailto:info@bdrcs.org" className="hover:underline transition-all">info@bdrcs.org</a>
              </p>
            </div>

            {/* Privacy and other legal links */}
            <div className="pt-4 text-[12px] font-medium text-white/80 space-x-2">
              <a href="#terms" className="hover:underline transition">Terms and Conditions</a>
              <span className="text-white/40">|</span>
              <a href="#privacy" className="hover:underline transition">Privacy Policy</a>
              <span className="text-white/40">|</span>
              <a href="#refund" className="hover:underline transition">Refund Policy</a>
            </div>
          </div>

          {/* Column 2: RESOURCES */}
          <div className="space-y-4">
            <div className="relative">
              <h3 className="text-lg font-bold tracking-wider uppercase">Resources</h3>
              <div className="w-12 h-[2px] bg-white mt-1"></div>
            </div>
            
            <ul className="text-[14px] font-light divide-y divide-white/10">
              {[
                { label: 'News', path: '#news' },
                { label: 'Report', path: '#report' },
                { label: 'Tender', path: '#tender' },
                { label: 'Stories', path: '#stories' },
                { label: 'Appeals', path: '#appeals' },
                { label: 'Video Gallery', path: '#gallery' },
                { label: 'Policy and Framework', path: '#policy' },
              ].map((item) => (
                <li key={item.label}>
                  <a 
                    href={item.path} 
                    className="flex items-center justify-between py-2.5 hover:translate-x-1 hover:text-red-100 transition duration-150"
                  >
                    <span>{item.label}</span>
                    <ChevronRight className="w-3.5 h-3.5 opacity-50" />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: GET INVOLVED */}
          <div className="space-y-4">
            <div className="relative">
              <h3 className="text-lg font-bold tracking-wider uppercase">Get Involved</h3>
              <div className="w-12 h-[2px] bg-white mt-1"></div>
            </div>
            
            <ul className="text-[14px] font-light divide-y divide-white/10">
              {[
                { label: 'Donate or Get Blood', path: '/search' },
                { label: 'Buy Souvenir Item', path: '#souvenirs' },
                { label: 'Careers', path: '#careers' },
                { label: 'Become a Member', path: '/register' },
                { label: 'Become a Volunteer', path: '#volunteer' },
                { label: 'Let\'s Partner', path: '#partner' },
                { label: 'Request for Training', path: '#training' },
              ].map((item) => (
                <li key={item.label}>
                  {item.path.startsWith('/') ? (
                    <Link 
                      to={item.path} 
                      className="flex items-center justify-between py-2.5 hover:translate-x-1 hover:text-red-100 transition duration-150"
                    >
                      <span>{item.label}</span>
                      <ChevronRight className="w-3.5 h-3.5 opacity-50" />
                    </Link>
                  ) : (
                    <a 
                      href={item.path} 
                      className="flex items-center justify-between py-2.5 hover:translate-x-1 hover:text-red-100 transition duration-150"
                    >
                      <span>{item.label}</span>
                      <ChevronRight className="w-3.5 h-3.5 opacity-50" />
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: SUBSCRIBE & STATEMENT */}
          <div className="space-y-5">
            <form onSubmit={handleSubscribe} className="space-y-3">
              <div className="relative">
                <input 
                  type="email"
                  id="footer-email-input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="email address"
                  className="w-full px-4 py-2.5 rounded-sm bg-white text-slate-900 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-red-300 border-none text-[14px]"
                  style={{ backgroundColor: '#ffffff', color: '#0f172a' }}
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 bg-[#8e0d12] hover:bg-[#720a0d] active:bg-[#5b080b] text-white font-bold text-xs tracking-wider uppercase rounded-sm transition duration-150 shadow-sm hover:shadow-md cursor-pointer text-center"
              >
                SUBSCRIBE TO GET INVOLVED
              </button>
            </form>

            <div className="text-[12px] leading-relaxed text-white/90 font-light text-justify pt-1">
              Bangladesh Red Crescent Society was established by the President Order 26 of 1973 as an auxiliary to the Public Authority. It is a member of the International Federation of Red Cross and Red Crescent Societies (IFRC), committed to the Fundamental Principles of the Red Cross and Red Crescent Movement i.e. Humanity, Neutrality, Impartiality, Independence, Unity, Voluntary Service and Universality.
            </div>
          </div>

        </div>

        {/* 2. Centered Social Media & Custom Dividers */}
        <div className="flex flex-col items-center pt-8 space-y-4">
          <div className="w-16 h-[1.5px] bg-white/20"></div>
          
          <div className="flex items-center justify-center space-x-3">
            {/* Facebook */}
            <a 
              href="https://facebook.com" 
              target="_blank" 
              rel="noopener noreferrer"
              className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition duration-150 text-white"
              title="Facebook"
            >
              <Facebook className="w-5 h-5 fill-white" />
            </a>
            {/* X / Twitter (Custom representation with inline style) */}
            <a 
              href="https://twitter.com" 
              target="_blank" 
              rel="noopener noreferrer"
              className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition duration-150 font-bold text-sm tracking-tighter text-white"
              title="X"
            >
              <span className="font-extrabold text-[15px]">𝕏</span>
            </a>
            {/* YouTube */}
            <a 
              href="https://youtube.com" 
              target="_blank" 
              rel="noopener noreferrer"
              className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition duration-150 text-white"
              title="YouTube"
            >
              <Youtube className="w-5 h-5 fill-white" />
            </a>
            {/* LinkedIn */}
            <a 
              href="https://linkedin.com" 
              target="_blank" 
              rel="noopener noreferrer"
              className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition duration-150 text-white"
              title="LinkedIn"
            >
              <Linkedin className="w-5 h-5 fill-white text-[#df1a22]" />
            </a>
          </div>

          {/* Copyright Statement */}
          <div className="text-[12px] font-light text-white/70 text-center">
            © 2026 Bangladesh Red Crescent Society
          </div>
        </div>
      </div>

      {/* 3. Floating Hotline Widget (Bottom Right Overlay) */}
      <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 pointer-events-none group">
        {/* Hotline Badge Info */}
        <div className="bg-white text-slate-800 px-4 py-2.5 rounded-2xl shadow-xl border border-slate-100 flex flex-col items-center justify-center text-center text-xs animate-fade-in pointer-events-auto transition duration-300 transform translate-y-1 hover:translate-y-0 opacity-95 hover:opacity-100">
          <p className="font-bold text-slate-600 tracking-wide text-[11px]">Hotline (Toll Free)</p>
          <p className="text-xl font-extrabold text-[#df1a22] my-0.5 tracking-wider">16226</p>
          <p className="text-[10px] text-slate-500 font-medium">(9.00 AM to 4.00 PM)</p>
        </div>

        {/* Floating Dialer Action Button */}
        <button
          onClick={handlePhoneClick}
          className="w-14 h-14 bg-[#df1a22] hover:bg-[#c9121a] active:bg-[#af0c13] text-white rounded-full flex items-center justify-center shadow-2xl hover:shadow-red-500/20 pointer-events-auto transition duration-200 transform hover:scale-105 active:scale-95 border-2 border-white cursor-pointer relative group-hover:animate-bounce"
          title="Call Hotline"
        >
          {/* Animated ripple circle */}
          <span className="absolute inset-0 rounded-full bg-red-400 opacity-20 animate-ping"></span>
          <Phone className="w-6 h-6 fill-white" />
        </button>
      </div>
    </footer>
  );
};
