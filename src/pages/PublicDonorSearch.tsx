import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../utils/axios';
import { Donor, BloodGroup } from '../types';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { BloodGroupBadge } from '../components/BloodGroupBadge';
import { Search, MapPin, Phone, Mail, MessageSquare, Heart, AlertCircle } from 'lucide-react';
import { toast } from 'react-hot-toast';

export const PublicDonorSearch: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialBloodGroup = searchParams.get('blood_group') as BloodGroup || '';

  // Form Fields State
  const [bloodGroup, setBloodGroup] = useState<BloodGroup | ''>(initialBloodGroup);
  const [location, setLocation] = useState('');
  const [donors, setDonors] = useState<Donor[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const bloodGroups: BloodGroup[] = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

  // Handle auto-searching on page load if blood_group is in URL
  useEffect(() => {
    if (initialBloodGroup) {
      setBloodGroup(initialBloodGroup);
      performSearch(initialBloodGroup, location);
    }
  }, [initialBloodGroup]);

  const performSearch = async (bg: string, loc: string) => {
    setIsLoading(true);
    setHasSearched(true);
    try {
      const res = await api.get('/donors/public-search', {
        params: {
          blood_group: bg || undefined,
          location: loc || undefined
        }
      });
      setDonors(res.data);
    } catch (err: any) {
      console.error('[Public Donor Search Error]', err);
      toast.error('Could not complete search. System might be offline.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Update URL params
    const params: Record<string, string> = {};
    if (bloodGroup) params.blood_group = bloodGroup;
    setSearchParams(params);
    
    performSearch(bloodGroup, location);
  };

  return (
    <div id="public-search-container" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-16 space-y-10 bg-slate-50 min-h-screen">
      {/* Search Header */}
      <div className="text-center space-y-4 max-w-2xl mx-auto">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight flex items-center justify-center">
          <Heart className="w-8 h-8 text-red-600 mr-2 fill-red-100 animate-pulse" />
          Find Active Blood Donors
        </h1>
        <p className="text-slate-500 text-sm sm:text-base leading-relaxed">
          Search our secure repository for verified local blood donors. Direct phone numbers are available for rapid emergency contact.
        </p>
      </div>

      {/* Large Custom Search Box Card */}
      <div className="bg-white p-6 sm:p-8 rounded-2xl shadow-xl border border-slate-100 max-w-4xl mx-auto">
        <form onSubmit={handleSearchSubmit} className="grid grid-cols-1 sm:grid-cols-3 gap-6 items-end">
          {/* Blood Group select */}
          <div className="space-y-2">
            <label htmlFor="search-blood-group" className="block text-sm font-semibold text-slate-700">
              Blood Group
            </label>
            <select
              id="search-blood-group"
              value={bloodGroup}
              onChange={(e) => setBloodGroup(e.target.value as BloodGroup | '')}
              className="block w-full py-2.5 pl-3 pr-8 border border-slate-200 bg-white rounded-xl text-slate-700 sm:text-sm focus:outline-hidden focus:ring-2 focus:ring-red-500/20 focus:border-red-500 cursor-pointer"
            >
              <option value="">Any Blood Group</option>
              {bloodGroups.map(bg => (
                <option key={bg} value={bg}>{bg}</option>
              ))}
            </select>
          </div>

          {/* Location / City Input */}
          <div className="space-y-2">
            <label htmlFor="search-location" className="block text-sm font-semibold text-slate-700">
              City / Location / Address
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <MapPin className="h-5 w-5" />
              </div>
              <input
                id="search-location"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Springfield, Metropolis"
                className="block w-full pl-10 pr-3 py-2.5 border border-slate-200 rounded-xl text-slate-950 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-red-500/20 focus:border-red-500 sm:text-sm"
              />
            </div>
          </div>

          {/* Submit Button */}
          <div>
            <button
              id="btn-public-search-submit"
              type="submit"
              className="w-full inline-flex items-center justify-center px-6 py-2.5 bg-red-600 hover:bg-red-700 text-sm font-semibold rounded-xl text-white shadow-md transition transform active:scale-95 cursor-pointer"
            >
              <Search className="w-4.5 h-4.5 mr-2" />
              Search Registry
            </button>
          </div>
        </form>
      </div>

      {/* Results Container */}
      <div className="max-w-5xl mx-auto space-y-6">
        {isLoading ? (
          <LoadingSpinner message="Searching our database securely..." />
        ) : hasSearched ? (
          donors.length === 0 ? (
            <div className="bg-white p-12 text-center rounded-2xl border border-slate-100 flex flex-col items-center justify-center space-y-3">
              <AlertCircle className="w-12 h-12 text-slate-300" />
              <h3 className="font-bold text-slate-700">No available matches</h3>
              <p className="text-slate-500 text-sm max-w-md">
                We couldn't find any currently available donors matching those criteria. Expand your location parameters or select an alternative blood group.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider font-mono">Matched Active Donors ({donors.length})</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {donors.map(donor => (
                  <div
                    key={donor.id}
                    id={`donor-card-${donor.id}`}
                    className="bg-white p-6 rounded-2xl border border-slate-100 shadow-md flex flex-col justify-between space-y-6 hover:shadow-lg transition duration-200"
                  >
                    {/* Top Row: Name and Blood Badge */}
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <h4 className="font-bold text-slate-900 text-lg">{donor.name}</h4>
                        <div className="flex items-center text-xs text-slate-500 font-mono">
                          <MapPin className="w-3.5 h-3.5 mr-1 text-slate-400" />
                          {donor.address}
                        </div>
                      </div>
                      <BloodGroupBadge group={donor.blood_group} className="text-sm px-3.5 py-1" />
                    </div>

                    {/* Middle details */}
                    <div className="bg-slate-50 p-4 rounded-xl space-y-2.5">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-slate-500">Age Bracket:</span>
                        <span className="font-semibold text-slate-800">{donor.age} Years Old</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-slate-500">Contact Email:</span>
                        <a href={`mailto:${donor.email}`} className="font-semibold text-red-600 hover:underline">{donor.email}</a>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-slate-500">Last Donation:</span>
                        <span className="font-mono text-xs text-slate-600">
                          {donor.last_donation_date ? new Date(donor.last_donation_date).toLocaleDateString() : 'First-time donor'}
                        </span>
                      </div>
                    </div>

                    {/* Bottom contact action row */}
                    <div className="flex gap-3">
                      <a
                        id={`btn-call-donor-${donor.id}`}
                        href={`tel:${donor.phone}`}
                        className="flex-1 inline-flex items-center justify-center px-4 py-2.5 border border-slate-200 rounded-xl text-sm font-semibold text-slate-700 bg-white hover:bg-slate-50 transition"
                      >
                        <Phone className="w-4 h-4 mr-1.5 text-slate-400" />
                        Call Now
                      </a>
                      <a
                        id={`btn-sms-donor-${donor.id}`}
                        href={`sms:${donor.phone}`}
                        className="flex-1 inline-flex items-center justify-center px-4 py-2.5 bg-red-600 hover:bg-red-700 rounded-xl text-sm font-semibold text-white shadow-xs transition"
                      >
                        <MessageSquare className="w-4 h-4 mr-1.5" />
                        Send SMS
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )
        ) : (
          <div className="bg-white p-16 text-center rounded-2xl border border-slate-100 text-slate-400">
            Please enter search criteria and click Search to query the donor directory.
          </div>
        )}
      </div>
    </div>
  );
};

export default PublicDonorSearch;
