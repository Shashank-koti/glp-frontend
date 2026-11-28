import { translateContent } from '../i18n/content';
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import {
  LuShieldCheck, LuZap, LuHeadphones, LuAward,
  LuUser, LuMail, LuBuilding, LuPhone, LuGlobe,
  LuPackage, LuFlaskConical, LuHash, LuBox,
  LuArrowRight, LuLock, LuSend, LuFileText
} from 'react-icons/lu';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import apiClient from '../api/apiClient';
import CountryAutocomplete from '../components/common/CountryAutocomplete';

export default function QuickEnquiry() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    companyName: '',
    contactNumber: '',
    country: '',
    productName: '',
    chemicalName: '',
    casNo: '',
    quantity: '',
    description: ''
  });

  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/login?redirect=/quick-enquiry');
      return;
    }

    setIsSubmitting(true);
    setSubmitError('');
    setSubmitSuccess(false);

    try {
      const res = await apiClient.post('/inquiries/quick', {
        ...formData,
        inquiryType: 'Quick Enquiry',
        sourceForm: 'Quick Enquiry Page',
        customerName: formData.fullName,
        phone: formData.contactNumber,
        productInterested: formData.productName || formData.chemicalName,
        chemicalName: formData.chemicalName,
        casNo: formData.casNo,
        quantity: formData.quantity,
        description: formData.description,
        message: formData.description
          ? `${formData.description}\n\n[Details: Chemical: ${formData.chemicalName || 'N/A'}, CAS: ${formData.casNo || 'N/A'}, Qty: ${formData.quantity || 'N/A'}]`
          : `Chemical: ${formData.chemicalName || 'N/A'}, CAS: ${formData.casNo || 'N/A'}, Qty: ${formData.quantity || 'N/A'}`
      }, {
        headers: {
          Authorization: `Bearer ${user.token}`
        }
      });

      if (res.data.success) {
        setSubmitSuccess(true);
        setFormData({
          fullName: '', email: '', companyName: '', contactNumber: '',
          country: '', productName: '', chemicalName: '', casNo: '', quantity: '',
          description: ''
        });
      }
    } catch (err) {
      setSubmitError(err.response?.data?.message || 'Failed to submit inquiry');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen relative bg-background overflow-hidden font-sans pb-16">
      {/* Background Image */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <img
          src="/images/enquiryBG.png"
          alt={t('quickEnquiry.background')}
          className="w-full h-full object-cover object-top opacity-60"
        />
      </div>

      <div className="relative z-10 w-full xl:w-[95%] 2xl:w-[92%] max-w-[1500px] mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-24">

        {/* Header Section */}
        <div className="text-center pt-10 pb-12">
          <motion.h1
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="font-extrabold text-[#1AA3B6] mb-3 sm:mb-4 tracking-tight text-3xl sm:text-4xl md:text-5xl"
          >
            {t('quickEnquiry.title') || 'Quick Inquiry'}
          </motion.h1>
          <motion.h2
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="font-bold text-heading mb-3 tracking-tight text-xl sm:text-3xl md:text-4xl"
          >
            {t('quickEnquiry.tagline') || 'Precision. Purity. Performance.'}
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-body max-w-2xl mx-auto font-medium"
          >
            {t('quickEnquiry.subtitle') || 'Share your requirements with us and our experts will get back to you promptly.'}
          </motion.p>
        </div>

        {/* Form Container */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="max-w-4xl mx-auto bg-white/95 backdrop-blur-sm rounded-[32px] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-[#EAF2F4] p-5 sm:p-8 md:p-10 lg:p-12 relative"
        >
          <form onSubmit={handleSubmit}>
            {submitSuccess && (
              <div className="mb-6 p-4 rounded-lg bg-[#084553] border border-primary/20 text-white font-medium text-sm">
                {t('quickEnquiry.successMsg') || 'Your inquiry has been submitted successfully! We will get back to you soon.'}
              </div>
            )}
            {submitError && (
              <div className="mb-6 p-4 rounded-lg bg-red-50 border border-red-200 text-red-700 font-medium text-sm">
                {translateContent(t, submitError)}
              </div>
            )}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-16 gap-y-10 relative">

              {/* Desktop Center Divider with Arrow */}
              <div className="hidden md:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[1px] h-[80%] bg-[#F0F6F8] items-center justify-center">
              </div>

              {/* Left Column - Contact Details */}
              <div className="space-y-6">
                <div className="flex items-center gap-4 mb-8">
                  <div className="w-12 h-12 rounded-full bg-[#1AA3B6] flex items-center justify-center text-white shadow-md">
                    <LuUser size={24} strokeWidth={2} />
                  </div>
                  <div>
                    <h2 className="text-[#1AA3B6] font-bold text-lg">{t('quickEnquiry.contactDetails') || 'Contact Details'}</h2>
                    <p className="text-body font-medium text-xs">{t('quickEnquiry.tellAboutYourself') || 'Tell us about yourself'}</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex flex-col">
                    <label className="text-[13px] font-bold text-body mb-1.5 ml-1">{t('quickEnquiry.fullName') || 'Full Name'}<span className="text-red-500 ml-0.5">*</span></label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                        <LuUser size={18} />
                      </div>
                      <input
                        type="text"
                        name="fullName"
                        value={formData.fullName}
                        onChange={handleChange}
                        required
                        placeholder={t('quickEnquiry.fullName') || 'Full Name'}
                        className="w-full pl-11 pr-4 py-2.5 bg-background/50 border border-border rounded-xl text-body focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#1AA3B6]/10 focus:border-[#1AA3B6] transition-all duration-300 shadow-[0_2px_10px_-3px_rgba(0,0,0,0.05)] hover:border-border text-sm"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col">
                    <label className="text-[13px] font-bold text-body mb-1.5 ml-1">{t('quickEnquiry.officialEmail') || 'Official Email Id'}<span className="text-red-500 ml-0.5">*</span></label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                        <LuMail size={18} />
                      </div>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        required
                        placeholder={t('quickEnquiry.officialEmail') || 'Official Email Id'}
                        className="w-full pl-11 pr-4 py-2.5 bg-background/50 border border-border rounded-xl text-body focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#1AA3B6]/10 focus:border-[#1AA3B6] transition-all duration-300 shadow-[0_2px_10px_-3px_rgba(0,0,0,0.05)] hover:border-border text-sm"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col">
                    <label className="text-[13px] font-bold text-body mb-1.5 ml-1">{t('quickEnquiry.companyName') || 'Company Name'}<span className="text-red-500 ml-0.5">*</span></label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                        <LuBuilding size={18} />
                      </div>
                      <input
                        type="text"
                        name="companyName"
                        value={formData.companyName}
                        onChange={handleChange}
                        required
                        placeholder={t('quickEnquiry.companyName') || 'Company Name'}
                        className="w-full pl-11 pr-4 py-2.5 bg-background/50 border border-border rounded-xl text-body focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#1AA3B6]/10 focus:border-[#1AA3B6] transition-all duration-300 shadow-[0_2px_10px_-3px_rgba(0,0,0,0.05)] hover:border-border text-sm"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col">
                    <label className="text-[13px] font-bold text-body mb-1.5 ml-1">{t('quickEnquiry.contactNumber') || 'Contact Number'}<span className="text-red-500 ml-0.5">*</span></label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                        <LuPhone size={18} />
                      </div>
                      <input
                        type="tel"
                        name="contactNumber"
                        value={formData.contactNumber}
                        onChange={handleChange}
                        required
                        placeholder={t('quickEnquiry.contactNumber') || 'Contact Number'}
                        className="w-full pl-11 pr-4 py-2.5 bg-background/50 border border-border rounded-xl text-body focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#1AA3B6]/10 focus:border-[#1AA3B6] transition-all duration-300 shadow-[0_2px_10px_-3px_rgba(0,0,0,0.05)] hover:border-border text-sm"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col">
                    <label className="text-[13px] font-bold text-body mb-1.5 ml-1">{t('quickEnquiry.country') || 'Country'}<span className="text-red-500 ml-0.5">*</span></label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 z-10">
                        <LuGlobe size={18} />
                      </div>
                      <CountryAutocomplete
                        name="country"
                        value={formData.country}
                        onChange={handleChange}
                        required={true}
                        className="w-full pl-11 pr-10 py-2.5 bg-background/50 border border-border rounded-xl text-body focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#1AA3B6]/10 focus:border-[#1AA3B6] transition-all duration-300 shadow-[0_2px_10px_-3px_rgba(0,0,0,0.05)] hover:border-border text-sm"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column - Product Details */}
              <div className="space-y-6">
                <div className="flex items-center gap-4 mb-8">
                  <div className="w-12 h-12 rounded-full bg-[#F8FBFC] flex items-center justify-center text-[#1AA3B6] shadow-sm">
                    <LuFlaskConical size={24} strokeWidth={2} />
                  </div>
                  <div>
                    <h2 className="text-[#1AA3B6] font-bold text-lg">{t('quickEnquiry.productDetails') || 'Product Details'}</h2>
                    <p className="text-body font-medium text-xs">{t('quickEnquiry.provideProductInfo') || 'Provide us the product information'}</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex flex-col">
                    <label className="text-[13px] font-bold text-body mb-1.5 ml-1">{t('quickEnquiry.productName') || 'Product Name'}<span className="text-red-500 ml-0.5">*</span></label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                        <LuPackage size={18} />
                      </div>
                      <input
                        type="text"
                        name="productName"
                        value={formData.productName}
                        onChange={handleChange}
                        required
                        placeholder={t('quickEnquiry.productName') || 'Product Name'}
                        className="w-full pl-11 pr-4 py-2.5 bg-background/50 border border-border rounded-xl text-body focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#1AA3B6]/10 focus:border-[#1AA3B6] transition-all duration-300 shadow-[0_2px_10px_-3px_rgba(0,0,0,0.05)] hover:border-border text-sm"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col">
                    <label className="text-[13px] font-bold text-body mb-1.5 ml-1">{t('quickEnquiry.chemicalName') || 'Chemical Name'}</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                        <LuFlaskConical size={18} />
                      </div>
                      <input
                        type="text"
                        name="chemicalName"
                        value={formData.chemicalName}
                        onChange={handleChange}
                        placeholder={t('quickEnquiry.chemicalName') || 'Chemical Name'}
                        className="w-full pl-11 pr-4 py-2.5 bg-background/50 border border-border rounded-xl text-body focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#1AA3B6]/10 focus:border-[#1AA3B6] transition-all duration-300 shadow-[0_2px_10px_-3px_rgba(0,0,0,0.05)] hover:border-border text-sm"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col">
                    <label className="text-[13px] font-bold text-body mb-1.5 ml-1">{t('quickEnquiry.casNo') || 'CAS No'}</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                        <LuHash size={18} />
                      </div>
                      <input
                        type="text"
                        name="casNo"
                        value={formData.casNo}
                        onChange={handleChange}
                        placeholder={t('quickEnquiry.casNo') || 'CAS No'}
                        className="w-full pl-11 pr-4 py-2.5 bg-background/50 border border-border rounded-xl text-body focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#1AA3B6]/10 focus:border-[#1AA3B6] transition-all duration-300 shadow-[0_2px_10px_-3px_rgba(0,0,0,0.05)] hover:border-border text-sm"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col">
                    <label className="text-[13px] font-bold text-body mb-1.5 ml-1">{t('quickEnquiry.quantity') || 'Quantity'}<span className="text-red-500 ml-0.5">*</span></label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                        <LuBox size={18} />
                      </div>
                      <input
                        type="text"
                        name="quantity"
                        value={formData.quantity}
                        onChange={handleChange}
                        required
                        placeholder={t('quickEnquiry.quantityEG25Mg50Mg')}
                        className="w-full pl-11 pr-4 py-2.5 bg-background/50 border border-border rounded-xl text-body focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#1AA3B6]/10 focus:border-[#1AA3B6] transition-all duration-300 shadow-[0_2px_10px_-3px_rgba(0,0,0,0.05)] hover:border-border text-sm"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col">
                    <label className="text-[13px] font-bold text-body mb-1.5 ml-1">{t('quickEnquiry.description') || 'Description'}</label>
                    <div className="relative">
                      <div className="absolute top-3 left-0 pl-4 flex items-start pointer-events-none text-slate-400">
                        <LuFileText size={18} />
                      </div>
                      <textarea
                        name="description"
                        value={formData.description}
                        onChange={handleChange}
                        rows={2}
                        placeholder={t('quickEnquiry.descPlaceholder') || 'Description / Additional Requirements'}
                        className="w-full pl-11 pr-4 py-2.5 bg-background/50 border border-border rounded-xl text-body focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#1AA3B6]/10 focus:border-[#1AA3B6] transition-all duration-300 shadow-[0_2px_10px_-3px_rgba(0,0,0,0.05)] hover:border-border text-sm resize-none"
                      />
                    </div>
                  </div>
                </div>
              </div>

            </div>

            {/* Footer Section */}
            <div className="mt-6 ">
              <div className="flex justify-center">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="bg-[#1AA3B6] hover:bg-[#0B7285] text-white font-bold py-2.5 px-6 rounded-lg shadow-lg shadow-primary/20 transition-all transform hover:-translate-y-0.5 flex items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none text-sm"
                >
                  <LuSend size={18} />
                  <span>{isSubmitting ? (t('quickEnquiry.sending') || 'Sending...') : (user ? (t('quickEnquiry.sendInquiry') || 'Send Inquiry') : (t('quickEnquiry.loginToSendInquiry') || 'Login to Send Inquiry'))}</span>
                </button>
              </div>
            </div>

          </form>
        </motion.div>
      </div>
    </div>
  );
}
