import { useState, type FormEvent } from 'react';
import { CheckCircle2, FileText, Instagram, Linkedin, Mail, MapPin, MessageCircle, Phone, Send } from 'lucide-react';
import { PANTHER_ASSETS, type ContactDetails } from '../data/pantherData';
import {
  validateContactForm,
  type ContactValidationErrors,
  type LoggedInquiry,
} from '../utils/pantherPortfolio';
import { RevealOnScroll } from './RevealOnScroll';

interface ContactSectionProps {
  name: string;
  creativeIdentity: string;
  specializationLine: string;
  contact: ContactDetails;
  isEditMode: boolean;
  loggedInquiries: LoggedInquiry[];
  onChangeContact: (next: ContactDetails) => void;
  onLogInquiry: (inquiry: LoggedInquiry) => void;
}

function socialHandle(url: string, label: string): string {
  const cleaned = url.replace(/^https?:\/\//i, '').replace(/^www\./i, '').replace(/\/+$/, '');
  const parts = cleaned.split('/').filter(Boolean);
  const handle = parts[parts.length - 1] ?? cleaned;
  return handle ? `${label} · ${handle}` : label;
}

export function ContactSection({
  name,
  creativeIdentity,
  specializationLine,
  contact,
  isEditMode,
  loggedInquiries,
  onChangeContact,
  onLogInquiry,
}: ContactSectionProps) {
  const [senderName, setSenderName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [brief, setBrief] = useState('');
  const [errors, setErrors] = useState<ContactValidationErrors>({});
  const [submittedNotice, setSubmittedNotice] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const validation = validateContactForm({
      name: senderName,
      email: senderEmail,
      brief,
    });

    if (!validation.valid) {
      setErrors(validation.errors);
      setSubmittedNotice(false);
      return;
    }

    setErrors({});
    onLogInquiry({
      id: `inq-${Date.now()}`,
      name: senderName.trim(),
      email: senderEmail.trim(),
      brief: brief.trim(),
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    });

    setSenderName('');
    setSenderEmail('');
    setBrief('');
    setSubmittedNotice(true);
  };

  return (
    <section id="contact" className="py-16 sm:py-20">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
        <RevealOnScroll>
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-mono text-[#F5B000] mb-2">07. Contact</p>
            <h2 className="text-2xl sm:text-3xl font-display font-bold text-[#F2F4EE]">
              Start a Graphic Design Commission
            </h2>
            <p className="mt-3 text-sm sm:text-[15px] text-[#AEB9AB] leading-relaxed">
              Send project details for CorelDRAW vector artwork, logos, branding, print design, or laser cutting files.
            </p>
          </div>
        </RevealOnScroll>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Identity & Editable Direct Info */}
          <div className="lg:col-span-5 mc-panel-elevated p-6 sm:p-7 space-y-6">
            <div className="flex items-center gap-4 pb-5 border-b-2 border-[#2A332B]">
              <div className="w-16 h-16 shrink-0 p-1 bg-[#F5B000] border-2 border-[#090B09]">
                <img
                  src={PANTHER_ASSETS.parthCharacter}
                  alt="Parth character avatar"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center bg-[#090B09]"
                />
              </div>
              <div>
                <p className="text-xs font-mono text-[#59A832]">{creativeIdentity}</p>
                <h3 className="font-display text-lg font-bold text-[#F2F4EE]">{name}</h3>
                <p className="text-xs text-[#AEB9AB] mt-0.5">{specializationLine}</p>
              </div>
            </div>

            {isEditMode ? (
              <div className="space-y-3">
                <label className="block">
                  <span className="text-[11px] font-mono text-[#9EA89A]">Location</span>
                  <input
                    type="text"
                    value={contact.location}
                    onChange={(e) =>
                      onChangeContact({ ...contact, location: e.target.value })
                    }
                    className="mt-1 w-full mc-slot px-3 py-2 text-sm text-[#F2F4EE]"
                  />
                </label>
                <label className="block">
                  <span className="text-[11px] font-mono text-[#9EA89A]">
                    Email (optional)
                  </span>
                  <input
                    type="email"
                    value={contact.email}
                    placeholder="Add your contact email"
                    onChange={(e) =>
                      onChangeContact({ ...contact, email: e.target.value })
                    }
                    className="mt-1 w-full mc-slot px-3 py-2 text-sm text-[#F2F4EE]"
                  />
                </label>
                <label className="block">
                  <span className="text-[11px] font-mono text-[#9EA89A]">
                    Phone (optional)
                  </span>
                  <input
                    type="text"
                    value={contact.phone}
                    placeholder="Add your phone number"
                    onChange={(e) =>
                      onChangeContact({ ...contact, phone: e.target.value })
                    }
                    className="mt-1 w-full mc-slot px-3 py-2 text-sm text-[#F2F4EE]"
                  />
                </label>
                <label className="block">
                  <span className="text-[11px] font-mono text-[#9EA89A]">
                    LinkedIn URL (optional)
                  </span>
                  <input
                    type="url"
                    value={contact.linkedin}
                    placeholder="https://www.linkedin.com/in/your-profile"
                    onChange={(e) =>
                      onChangeContact({ ...contact, linkedin: e.target.value })
                    }
                    className="mt-1 w-full mc-slot px-3 py-2 text-sm text-[#F2F4EE]"
                  />
                </label>
                <label className="block">
                  <span className="text-[11px] font-mono text-[#9EA89A]">
                    Instagram URL (optional)
                  </span>
                  <input
                    type="url"
                    value={contact.instagram}
                    placeholder="https://www.instagram.com/your-profile/"
                    onChange={(e) =>
                      onChangeContact({ ...contact, instagram: e.target.value })
                    }
                    className="mt-1 w-full mc-slot px-3 py-2 text-sm text-[#F2F4EE]"
                  />
                </label>
                <label className="block">
                  <span className="text-[11px] font-mono text-[#9EA89A]">
                    Availability Note
                  </span>
                  <textarea
                    rows={2}
                    value={contact.availabilityNote}
                    onChange={(e) =>
                      onChangeContact({ ...contact, availabilityNote: e.target.value })
                    }
                    className="mt-1 w-full mc-slot px-3 py-2 text-xs text-[#F2F4EE]"
                  />
                </label>
              </div>
            ) : (
              <div className="space-y-4 text-sm text-[#C9D3C6]">
                <p className="leading-relaxed">{contact.availabilityNote}</p>

                <div className="space-y-3 pt-2">
                  <div className="flex items-center gap-3">
                    <MapPin className="w-4 h-4 text-[#F5B000] shrink-0" />
                    <span>{contact.location}</span>
                  </div>

                  {contact.email && (
                    <a
                      href={`mailto:${contact.email}`}
                      title="Open email app"
                      className="group flex items-center gap-3 p-2 -mx-2 mc-slot cursor-pointer transition-colors hover:border-[#F5B000]"
                    >
                      <Mail className="w-4 h-4 text-[#F5B000] shrink-0" />
                      <span className="text-[#DCE4D9] group-hover:text-[#FFE37A] underline underline-offset-4 break-all">
                        {contact.email}
                      </span>
                    </a>
                  )}

                  {contact.phone && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <a
                        href={`tel:${contact.phone.replace(/\s+/g, '')}`}
                        title="Call now"
                        className="group flex items-center gap-3 p-2 mc-slot cursor-pointer transition-colors hover:border-[#F5B000]"
                      >
                        <Phone className="w-4 h-4 text-[#F5B000] shrink-0" />
                        <span className="min-w-0">
                          <span className="block text-[10px] font-mono text-[#8E9B8B]">Call</span>
                          <span className="block text-[#DCE4D9] group-hover:text-[#FFE37A] tabular-nums">
                            {contact.phone}
                          </span>
                        </span>
                      </a>
                      <a
                        href={`https://wa.me/${contact.phone.replace(/\D/g, '')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="Open WhatsApp chat"
                        className="group flex items-center gap-3 p-2 mc-slot cursor-pointer transition-colors hover:border-[#F5B000]"
                      >
                        <MessageCircle className="w-4 h-4 text-[#59A832] shrink-0" />
                        <span className="min-w-0">
                          <span className="block text-[10px] font-mono text-[#8E9B8B]">WhatsApp</span>
                          <span className="block text-[#DCE4D9] group-hover:text-[#FFE37A] tabular-nums">
                            {contact.phone}
                          </span>
                        </span>
                      </a>
                    </div>
                  )}

                  {contact.linkedin && (
                    <a
                      href={contact.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="Open LinkedIn profile"
                      className="group flex items-center gap-3 p-2 -mx-2 mc-slot cursor-pointer transition-colors hover:border-[#F5B000]"
                    >
                      <Linkedin className="w-4 h-4 text-[#F5B000] shrink-0" />
                      <span className="text-[#DCE4D9] group-hover:text-[#FFE37A] underline underline-offset-4 break-all">
                        {socialHandle(contact.linkedin, 'LinkedIn')}
                      </span>
                    </a>
                  )}

                  {contact.instagram && (
                    <a
                      href={contact.instagram}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="Open Instagram profile"
                      className="group flex items-center gap-3 p-2 -mx-2 mc-slot cursor-pointer transition-colors hover:border-[#F5B000]"
                    >
                      <Instagram className="w-4 h-4 text-[#F5B000] shrink-0" />
                      <span className="text-[#DCE4D9] group-hover:text-[#FFE37A] underline underline-offset-4 break-all">
                        {socialHandle(contact.instagram, 'Instagram')}
                      </span>
                    </a>
                  )}

                  <a
                    href="assets/Parth_Ahir_Resume.pdf"
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Open resume PDF"
                    className="group flex items-center gap-3 p-2 -mx-2 mc-slot cursor-pointer transition-colors hover:border-[#F5B000]"
                  >
                    <FileText className="w-4 h-4 text-[#F5B000] shrink-0" />
                    <span className="text-[#DCE4D9] group-hover:text-[#FFE37A] underline underline-offset-4">
                      Download Resume PDF
                    </span>
                  </a>
                </div>

                {!contact.email && !contact.phone && (
                  <p className="text-xs font-mono text-[#8E9B8B] pt-2 border-t border-white/10">
                    Tip: Open the Admin Panel and enable Edit Mode to add your direct email or phone number anytime.
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Right Inquiry Form */}
          <div className="lg:col-span-7 mc-panel-elevated p-6 sm:p-7">
            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-xs font-mono text-[#AEB9AB] mb-1.5"
                  >
                    Your Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={senderName}
                    onChange={(e) => setSenderName(e.target.value)}
                    placeholder="Enter your name"
                    className="w-full mc-slot px-3.5 py-2.5 text-sm text-[#F2F4EE] placeholder:text-[#6E7A6C]"
                  />
                  {errors.name && (
                    <p className="mt-1.5 text-xs text-[#FCA5A5]">{errors.name}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-xs font-mono text-[#AEB9AB] mb-1.5"
                  >
                    Email Address
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    value={senderEmail}
                    onChange={(e) => setSenderEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full mc-slot px-3.5 py-2.5 text-sm text-[#F2F4EE] placeholder:text-[#6E7A6C]"
                  />
                  {errors.email && (
                    <p className="mt-1.5 text-xs text-[#FCA5A5]">{errors.email}</p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-brief"
                  className="block text-xs font-mono text-[#AEB9AB] mb-1.5"
                >
                  Project Brief
                </label>
                <textarea
                  id="contact-brief"
                  rows={4}
                  value={brief}
                  onChange={(e) => setBrief(e.target.value)}
                  placeholder="Describe your design requirement (logo, branding, social media creative, print or laser cutting work)..."
                  className="w-full mc-slot px-3.5 py-2.5 text-sm text-[#F2F4EE] placeholder:text-[#6E7A6C]"
                />
                {errors.brief && (
                  <p className="mt-1.5 text-xs text-[#FCA5A5]">{errors.brief}</p>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                <button
                  type="submit"
                  className="mc-btn-gold px-6 py-2.5 text-xs sm:text-sm font-display font-bold inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>Send Message</span>
                </button>

                {submittedNotice && (
                  <p className="inline-flex items-center gap-2 text-xs font-medium text-[#7BE356]">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Inquiry recorded for {name}.</span>
                  </p>
                )}
              </div>
            </form>

            {loggedInquiries.length > 0 && (
              <div className="mt-6 pt-5 border-t-2 border-[#2A332B]">
                <p className="text-xs font-mono text-[#98A495] mb-3">
                  Recent Inquiries Sent ({loggedInquiries.length})
                </p>
                <ul className="space-y-2.5">
                  {loggedInquiries.map((item) => (
                    <li
                      key={item.id}
                      className="mc-slot p-3 text-xs text-[#DCE4D9] flex flex-col gap-1"
                    >
                      <div className="flex items-center justify-between gap-2 font-mono">
                        <span className="text-[#F5B000] font-semibold">
                          {item.name}
                        </span>
                        <span className="text-[#8E9B8B] tabular-nums">{item.createdAt}</span>
                      </div>
                      <p className="text-[#B7C2B4]">{item.brief}</p>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
