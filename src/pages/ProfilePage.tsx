import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/axios';
import { toast } from 'react-hot-toast';
import { 
  User as UserIcon, 
  Mail, 
  Phone, 
  MapPin, 
  Droplet, 
  Camera, 
  Save, 
  Trash2, 
  ShieldAlert,
  Calendar
} from 'lucide-react';
import { motion } from 'motion/react';

export const ProfilePage: React.FC = () => {
  const { user, updateProfile } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Form states
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [bloodGroup, setBloodGroup] = useState(user?.blood_group || '');
  const [address, setAddress] = useState(user?.address || '');
  const [profileImage, setProfileImage] = useState(user?.profile_image || '');
  
  const [isSaving, setIsSaving] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    setName(user?.name || '');
    setEmail(user?.email || '');
    setPhone(user?.phone || '');
    setAddress(user?.address || '');
    setBloodGroup(user?.blood_group || '');
    setProfileImage(user?.profile_image || '');
  }, [user]);

  if (!user) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <p className="text-lg text-slate-500 font-medium">Please login to view your profile</p>
        </div>
      </div>
    );
  }

  // Handle image upload, compression and conversion to base64
  const handleImageFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file (png, jpg, jpeg)');
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      toast.error('Please upload an image smaller than 2MB');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result;
      if (result && typeof result === 'string') {
        const img = new Image();
        img.onload = () => {
          // Initialize canvas for resizing
          const canvas = document.createElement('canvas');
          const MAX_WIDTH = 200;
          const MAX_HEIGHT = 200;
          let width = img.width;
          let height = img.height;

          // Maintain aspect ratio
          if (width > height) {
            if (width > MAX_WIDTH) {
              height *= MAX_WIDTH / width;
              width = MAX_WIDTH;
            }
          } else {
            if (height > MAX_HEIGHT) {
              width *= MAX_HEIGHT / height;
              height = MAX_HEIGHT;
            }
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(img, 0, 0, width, height);
            // Convert to lightweight JPEG base64 (75% quality)
            const optimizedBase64 = canvas.toDataURL('image/jpeg', 0.75);
            setProfileImage(optimizedBase64);
            toast.success('Image loaded and optimized successfully!');
          } else {
            // Fallback if canvas context fails
            setProfileImage(result);
            toast.success('Image loaded successfully!');
          }
        };
        img.onerror = () => {
          toast.error('Failed to load image file.');
        };
        img.src = result;
      }
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleImageFile(e.target.files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleImageFile(e.dataTransfer.files[0]);
    }
  };

  const handleRemoveImage = () => {
    setProfileImage('');
    toast.success('Profile picture removed');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error('Name is required');
      return;
    }
    if (!email.trim()) {
      toast.error('Email is required');
      return;
    }

    setIsSaving(true);
    try {
      await api.put('/auth/profile', {
        name,
        email,
        phone,
        address,
        profile_image: profileImage,
        blood_group: bloodGroup
      });

      const refreshed = await api.get('/auth/me');
      updateProfile(refreshed.data);
      toast.success('Your profile has been updated successfully!');
    } catch (err: any) {
      console.error(err);
      toast.error(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setIsSaving(false);
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const getInitials = (userName: string) => {
    return userName
      .split(' ')
      .map(n => n[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();
  };

  const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

  return (
    <div className="max-w-4xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 id="profile-heading" className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center gap-3">
          <UserIcon className="w-8 h-8 text-[#df1a22]" />
          My Profile
        </h1>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          Manage your personal information, contact info, and profile photo.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Avatar Display & Drag Drop */}
        <div className="lg:col-span-1 flex flex-col items-center">
          <div className="w-full bg-white dark:bg-[#121216] p-6 rounded-2xl border border-slate-100 dark:border-zinc-800/50 shadow-xs flex flex-col items-center">
            
            {/* Avatar upload container */}
            <div 
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={triggerFileInput}
              className={`relative group w-40 h-40 rounded-full flex items-center justify-center cursor-pointer transition-all duration-200 overflow-hidden shadow-md ${
                isDragging 
                  ? 'ring-4 ring-red-500/50 scale-105' 
                  : 'ring-2 ring-slate-100 dark:ring-zinc-800 hover:ring-[#df1a22]/50'
              }`}
            >
              {profileImage ? (
                <img 
                  src={profileImage} 
                  alt={name} 
                  className="w-full h-full object-cover transition duration-300 group-hover:scale-110"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="w-full h-full bg-slate-50 dark:bg-zinc-900 flex items-center justify-center text-slate-400 dark:text-zinc-500 font-bold text-4xl select-none transition duration-150">
                  {getInitials(name)}
                </div>
              )}

              {/* Upload overlay */}
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center text-white text-xs font-semibold gap-1.5 transition-opacity duration-200">
                <Camera className="w-6 h-6 text-white" />
                <span>Upload Photo</span>
              </div>
            </div>

            <input 
              type="file" 
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="image/*"
              className="hidden"
            />

            <div className="text-center mt-4">
              <h2 className="text-lg font-bold text-slate-800 dark:text-white flex items-center gap-1.5 justify-center">
                {name || 'Blood Bank Member'}
                {user.role === 'admin' && (
                  <span className="px-2 py-0.5 text-[10px] uppercase font-bold tracking-wider rounded-md bg-red-100 text-[#df1a22] border border-red-200 dark:bg-red-950/40 dark:text-red-400 dark:border-red-900/50 flex items-center gap-1">
                    <ShieldAlert className="w-3 h-3" />
                    Admin
                  </span>
                )}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{email}</p>
            </div>

            {/* Helper drag drop info */}
            <p className="text-[11px] text-slate-400 dark:text-zinc-500 text-center mt-4 leading-relaxed max-w-50">
              Drag and drop an image or click the photo to replace. Support JPG, PNG (Max 2MB).
            </p>

            {profileImage && (
              <button
                type="button"
                onClick={(event: React.MouseEvent<HTMLButtonElement>) => {
                  event.stopPropagation();
                  handleRemoveImage();
                }}
                className="mt-4 flex items-center gap-1.5 text-xs font-semibold text-rose-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 px-3 py-1.5 rounded-xl border border-rose-100 dark:border-rose-950/40 transition-all cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Remove Photo
              </button>
            )}

            {/* Quick account details block */}
            <div className="w-full mt-6 pt-6 border-t border-slate-100 dark:border-zinc-800/50 space-y-3">
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5 text-slate-400" /> Joined on</span>
                <span className="font-medium text-slate-700 dark:text-zinc-300">
                  {user.created_at ? new Date(user.created_at).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : 'N/A'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Form Settings */}
        <div className="lg:col-span-2">
          <div className="bg-white dark:bg-[#121216] p-6 sm:p-8 rounded-2xl border border-slate-100 dark:border-zinc-800/50 shadow-xs">
            <h3 className="text-base font-bold text-slate-800 dark:text-white border-b border-slate-100 dark:border-zinc-800/50 pb-3 mb-6">
              Account Information
            </h3>

            <form onSubmit={handleSave} className="space-y-6">
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {/* Name */}
                <div className="space-y-1.5">
                  <label htmlFor="profile-name" className="text-xs font-bold text-slate-600 dark:text-zinc-400 uppercase tracking-wider flex items-center gap-1">
                    <UserIcon className="w-3.5 h-3.5 text-slate-400" /> Full Name
                  </label>
                  <input
                    type="text"
                    id="profile-name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    placeholder="Enter your full name"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-800 focus:outline-hidden dark:bg-zinc-900 dark:border-zinc-800 dark:text-white text-sm"
                  />
                </div>

                {/* Email */}
                <div className="space-y-1.5">
                  <label htmlFor="profile-email" className="text-xs font-bold text-slate-600 dark:text-zinc-400 uppercase tracking-wider flex items-center gap-1">
                    <Mail className="w-3.5 h-3.5 text-slate-400" /> Email Address
                  </label>
                  <input
                    type="email"
                    id="profile-email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    placeholder="Enter your email"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-800 focus:outline-hidden dark:bg-zinc-900 dark:border-zinc-800 dark:text-white text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {/* Phone */}
                <div className="space-y-1.5">
                  <label htmlFor="profile-phone" className="text-xs font-bold text-slate-600 dark:text-zinc-400 uppercase tracking-wider flex items-center gap-1">
                    <Phone className="w-3.5 h-3.5 text-slate-400" /> Phone Number
                  </label>
                  <input
                    type="tel"
                    id="profile-phone"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="e.g. +880 1712-345678"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-800 focus:outline-hidden dark:bg-zinc-900 dark:border-zinc-800 dark:text-white text-sm"
                  />
                </div>

                {/* Blood Group Select */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-600 dark:text-zinc-400 uppercase tracking-wider flex items-center gap-1">
                    <Droplet className="w-3.5 h-3.5 text-slate-400" /> Blood Group
                  </label>
                  <div className="grid grid-cols-4 gap-1.5">
                    {bloodGroups.map((bg) => (
                      <button
                        key={bg}
                        type="button"
                        onClick={() => setBloodGroup(bg === bloodGroup ? '' : bg)}
                        className={`py-2 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                          bloodGroup === bg
                            ? 'bg-[#df1a22] text-white border-[#df1a22] shadow-sm shadow-[#df1a22]/30'
                            : 'bg-slate-50 text-slate-700 hover:bg-slate-100 border-slate-200 dark:bg-zinc-900 dark:text-zinc-300 dark:border-zinc-800 dark:hover:bg-zinc-800'
                        }`}
                      >
                        {bg}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Address */}
              <div className="space-y-1.5">
                <label htmlFor="profile-address" className="text-xs font-bold text-slate-600 dark:text-zinc-400 uppercase tracking-wider flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" /> Present Address
                </label>
                <textarea
                  id="profile-address"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Enter your current location address"
                  rows={3}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-800 focus:outline-hidden dark:bg-zinc-900 dark:border-zinc-800 dark:text-white text-sm resize-none"
                />
              </div>

              {/* Action buttons */}
              <div className="flex items-center justify-end border-t border-slate-100 dark:border-zinc-800/50 pt-6">
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-6 py-2.5 bg-[#df1a22] hover:bg-[#c9121a] active:bg-[#af0c13] text-white font-bold text-sm tracking-wide rounded-xl flex items-center gap-2 shadow-md hover:shadow-lg disabled:opacity-50 transition cursor-pointer"
                >
                  {isSaving ? (
                    <>
                      <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                      <span>Saving Changes...</span>
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4" />
                      <span>Save Profile Changes</span>
                    </>
                  )}
                </button>
              </div>

            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
