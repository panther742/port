import { useState, type FormEvent } from 'react';
import { CheckCircle2, FileText, Instagram, Linkedin, Mail, MapPin, Phone, Send } from 'lucide-react';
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
  heading: string;
  subtitle: string;
  onChangeHeading: (next: string) => void;
  onChangeSubtitle: (next: string) => void;
  contact: ContactDetails;
  isEditMode: boolean;
  loggedInquiries: LoggedInquiry[];
  onChangeContact: (next: ContactDetails) => void;
  onLogInquiry: (inquiry: LoggedInquiry) => void;
}

/** WhatsApp glyph sized and colored to match the other contact line icons. */
function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.347-.347.52-.52.174-.174.232-.298.348-.497.116-.199.058-.372-.03-.521-.088-.149-.664-1.6-.91-2.19-.24-.575-.484-.497-.665-.506-.172-.008-.37-.01-.567-.01-.198 0-.52.075-.792.372-.272.298-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.71.306 1.263.489 1.695.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.29.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z" />
    </svg>
  );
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
  heading,
  subtitle,
  onChangeHeading,
  onChangeSubtitle,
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
            {isEditMode ? (
              <input
                type="text"
                aria-label="Contact section heading"
                value={heading}
                onChange={(e) => onChangeHeading(e.target.value)}
                className="w-full mc-slot px-3 py-2 text-2xl sm:text-3xl font-display font-bold text-[#F2F4EE]"
              />
            ) : (
              <h2 className="text-2xl sm:text-3xl font-display font-bold text-[#F2F4EE]">
                {heading}
              </h2>
            )}
            {isEditMode ? (
              <textarea
                rows={2}
                aria-label="Contact section subtitle"
                value={subtitle}
                onChange={(e) => onChangeSubtitle(e.target.value)}
                className="mt-3 w-full mc-slot px-3 py-2 text-sm text-[#AEB9AB] leading-relaxed"
              />
            ) : (
              <p className="mt-3 text-sm sm:text-[15px] text-[#AEB9AB] leading-relaxed">
                {subtitle}
              </p>
            )}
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
                  className="w-full h-full object-contain object-center bg-[#090B09]"
                />
              </div>
              <div>
                <p className="text-xs font-mono text-[#59A832]">{creativeIdentity}</p>
                <h3 className="font-display text-lg font-bold text-[#F2F4EE]">{name}</h3>
                {specializationLine.trim().length > 0 && (
                  <p className="text-xs text-[#AEB9AB] mt-0.5">{specializationLine}</p>
                )}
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
                    <div className="flex items-center gap-3">
                      <Mail className="w-4 h-4 text-[#F5B000] shrink-0" />
                      <a
                        href={`mailto:${contact.email}`}
                        className="hover:text-[#F5B000] underline underline-offset-4"
                      >
                        {contact.email}
                      </a>
                    </div>
                  )}

                  {contact.phone && (
                    <div className="flex items-center gap-3">
                      <Phone className="w-4 h-4 text-[#F5B000] shrink-0" />
                      <a
                        href={`tel:${contact.phone.replace(/\s+/g, '')}`}
                        className="hover:text-[#F5B000] underline underline-offset-4"
                      >
                        {contact.phone}
                      </a>
                    </div>
                  )}

                  {contact.phone && (
                    <div className="flex items-center gap-3">
                      <WhatsAppIcon className="w-4 h-4 text-[#F5B000] shrink-0" />
                      <a
                        href={`https://wa.me/${contact.phone.replace(/\D/g, '')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:text-[#F5B000] underline underline-offset-4"
                      >
                        WhatsApp: {contact.phone}
                      </a>
                    </div>
                  )}

                  {contact.linkedin && (
                    <div className="flex items-center gap-3">
                      <Linkedin className="w-4 h-4 text-[#F5B000] shrink-0" />
                      <a
                        href={contact.linkedin}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:text-[#F5B000] underline underline-offset-4 break-all"
                      >
                        {socialHandle(contact.linkedin, 'LinkedIn')}
                      </a>
                    </div>
                  )}

                  {contact.instagram && (
                    <div className="flex items-center gap-3">
                      <Instagram className="w-4 h-4 text-[#F5B000] shrink-0" />
                      <a
                        href={contact.instagram}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:text-[#F5B000] underline underline-offset-4 break-all"
                      >
                        {socialHandle(contact.instagram, 'Instagram')}
                      </a>
                    </div>
                  )}

                  <div className="flex items-center gap-3">
                    <FileText className="w-4 h-4 text-[#F5B000] shrink-0" />
                    <a
                      href="assets/Parth_Ahir_Resume.pdf"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-[#F5B000] underline underline-offset-4"
                    >
                      Download Resume PDF
                    </a>
                  </div>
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
