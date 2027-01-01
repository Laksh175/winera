import React, { useState } from 'react';
import { CheckCircle2, MessageCircle, X } from 'lucide-react';
import { submitLeadApi } from '../services/api';

/**
 * Shared "Let's Start Your Project" inquiry form card used on ContactUs page and global popup modal.
 */
export default function ProjectInquiryFormCard({
  siteData,
  isMobile = false,
  isPopup = false,
  onClose,
  onSubmittedSuccess,
  sourceLabel = 'Contact Us Page',
  interestLabel = 'Commercial Game Zone Setup',
  idPrefix = 'contact',
}) {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    inquiry: '',
  });
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [waLink, setWaLink] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.phone.trim()) return;

    setSubmitting(true);
    const currentHref =
      typeof window !== 'undefined' && window.location.href.startsWith('http')
        ? window.location.href
        : 'https://winerainternational.com/contact-us';

    try {
      await submitLeadApi({
        name: formData.name.trim(),
        countryCode: '+91',
        phone: formData.phone.trim(),
        pageSource: `${sourceLabel}${formData.inquiry ? ': ' + formData.inquiry.substring(0, 100) : ''}`,
        pageUrl: currentHref,
      });
    } catch (err) {
      console.error('Lead submission error:', err);
    }

    const targetPhone = '919157873576';
    const customerMessage = formData.inquiry.trim()
      ? formData.inquiry.trim()
      : 'Interested in commercial Game Zone setup, turnkey consultation & project quotation.';

    const messageLines = [
      'Hello Winera International! 👋',
      '',
      '*New Contact Inquiry:*',
      `👤 *Name:* ${formData.name.trim()}`,
      `📞 *Phone:* ${formData.phone.trim()}`,
      formData.email ? `✉️ *Email:* ${formData.email.trim()}` : null,
      `📌 *Interest:* ${interestLabel}`,
      `💬 *Message:* ${customerMessage}`,
      `🌐 *Page Link:* ${currentHref}`,
    ].filter(Boolean);

    const generatedWaUrl = `https://api.whatsapp.com/send?phone=${targetPhone}&text=${encodeURIComponent(
      messageLines.join('\n')
    )}`;

    setWaLink(generatedWaUrl);
    setSubmitted(true);
    setSubmitting(false);
    if (onSubmittedSuccess) {
      onSubmittedSuccess();
    }

    setTimeout(() => {
      try {
        const newWin = window.open(generatedWaUrl, '_blank');
        if (!newWin || newWin.closed || typeof newWin.closed === 'undefined') {
          window.location.href = generatedWaUrl;
        }
      } catch (err) {
        window.location.href = generatedWaUrl;
      }
    }, 900);
  };

  return (
    <div
      className="winera-contact-form-card"
      style={{
        position: 'relative',
        background: '#ffffff',
        borderRadius: '24px',
        padding: isPopup
          ? isMobile
            ? '24px 18px 22px'
            : '30px 30px 26px'
          : isMobile
            ? '28px 18px'
            : '36px 32px',
        boxSizing: 'border-box',
        boxShadow: isPopup ? '0 25px 60px rgba(15, 23, 42, 0.28)' : 'none',
        overflow: 'hidden',
        textAlign: 'left',
        maxWidth: '480px',
        margin: '0 auto',
        width: '100%',
      }}
    >
      {/* Top Multi-Color Gradient Line (Cyan -> Lime -> Yellow) */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '7px',
          background: 'linear-gradient(90deg, #38bdf8 0%, #a3e635 50%, #ffcd00 100%)',
        }}
      />

      {/* Header Row with Optional Popup Close Button */}
      {(!submitted || (isPopup && onClose)) && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: submitted ? 'flex-end' : 'space-between',
            gap: '12px',
            marginBottom: submitted ? '0px' : (isPopup ? '18px' : '24px'),
            marginTop: '4px',
          }}
        >
          {!submitted && (
            <h3
              style={{
                fontSize: isPopup && isMobile ? '1.25rem' : '1.45rem',
                fontWeight: '800',
                color: '#0f172a',
                margin: 0,
                textAlign: 'left',
              }}
            >
              {siteData?.contactPage?.formTitle || "Let’s Start Your Project"}
            </h3>
          )}

          {isPopup && onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close popup"
              title="Close"
              style={{
                width: '34px',
                height: '34px',
                minWidth: '34px',
                borderRadius: '50%',
                background: '#f1f5f9',
                border: '1px solid #e2e8f0',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#475569',
                cursor: 'pointer',
                padding: 0,
                transition: 'all 0.2s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = '#e2e8f0';
                e.currentTarget.style.color = '#0f172a';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = '#f1f5f9';
                e.currentTarget.style.color = '#475569';
              }}
            >
              <X style={{ width: '17px', height: '17px', strokeWidth: 2.5 }} />
            </button>
          )}
        </div>
      )}

      {submitted ? (
        <div
          style={{
            padding: isMobile ? '16px 6px 8px' : '14px 12px 10px',
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          <div
            style={{
              width: '72px',
              height: '72px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #dcfce7 0%, #bbf7d0 100%)',
              boxShadow: '0 8px 20px rgba(22, 163, 74, 0.18)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '18px',
            }}
          >
            <CheckCircle2 style={{ width: '38px', height: '38px', color: '#16a34a', strokeWidth: 2.4 }} />
          </div>

          <h4
            style={{
              fontSize: isMobile ? '1.35rem' : '1.5rem',
              fontWeight: '900',
              color: '#0f172a',
              margin: '0 0 8px',
              letterSpacing: '-0.02em',
              lineHeight: 1.25,
            }}
          >
            Thank You{formData.name ? `, ${formData.name}` : ''}!
          </h4>

          <p
            style={{
              color: '#475569',
              fontSize: '14.5px',
              lineHeight: 1.6,
              margin: '0 auto 20px',
              maxWidth: '360px',
            }}
          >
            Your inquiry has been received by our admin team. Our specialist will connect with you shortly.
          </p>

          <div
            style={{
              width: '100%',
              maxWidth: '360px',
              background: '#f0fdf4',
              border: '1px solid #bbf7d0',
              borderRadius: '12px',
              padding: '11px 16px',
              marginBottom: '20px',
            }}
          >
            <p style={{ margin: 0, fontSize: '13px', color: '#166534', fontWeight: '600', lineHeight: 1.5 }}>
              Connecting directly on WhatsApp (+91 91578 73576)...
            </p>
          </div>

          {waLink && (
            <a
              href={waLink}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                width: '100%',
                maxWidth: '360px',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                background: 'linear-gradient(135deg, #25D366 0%, #1da851 100%)',
                color: '#ffffff',
                padding: '13px 24px',
                borderRadius: '12px',
                fontWeight: '800',
                fontSize: '14.5px',
                textDecoration: 'none',
                boxShadow: '0 6px 18px rgba(37, 211, 102, 0.35)',
                marginBottom: '16px',
                transition: 'transform 0.2s ease, box-shadow 0.2s ease',
              }}
            >
              <MessageCircle style={{ width: '19px', height: '19px' }} />
              Open WhatsApp Chat Now
            </a>
          )}

          <div
            style={{
              width: '100%',
              maxWidth: '360px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '10px',
              flexWrap: 'wrap',
            }}
          >
            <button
              type="button"
              onClick={() => {
                setSubmitted(false);
                setFormData({ name: '', phone: '', email: '', inquiry: '' });
              }}
              style={{
                flex: 1,
                minWidth: '150px',
                background: '#ffffff',
                color: '#334155',
                border: '1.5px solid #cbd5e1',
                padding: '10px 14px',
                borderRadius: '10px',
                fontSize: '13px',
                fontWeight: '700',
                cursor: 'pointer',
              }}
            >
              Send Another
            </button>
            {isPopup && onClose && (
              <button
                type="button"
                onClick={onClose}
                style={{
                  flex: 1,
                  minWidth: '110px',
                  background: '#f1f5f9',
                  color: '#0f172a',
                  border: '1.5px solid #e2e8f0',
                  padding: '10px 14px',
                  borderRadius: '10px',
                  fontSize: '13px',
                  fontWeight: '700',
                  cursor: 'pointer',
                }}
              >
                Close
              </button>
            )}
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: isPopup ? '14px' : '18px' }}>
          <div>
            <label
              htmlFor={`${idPrefix}_name`}
              className="winera-contact-form-label"
              style={{
                display: 'block',
                fontSize: '12px',
                fontWeight: '700',
                color: '#0f172a',
                letterSpacing: '0.5px',
                textTransform: 'uppercase',
                marginBottom: '6px',
              }}
            >
              FULL NAME
            </label>
            <input
              id={`${idPrefix}_name`}
              name="name"
              type="text"
              autoComplete="name"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="John Doe"
              style={{
                width: '100%',
                padding: isPopup ? '12px 16px' : '14px 18px',
                borderRadius: '10px',
                background: '#f1f5f9',
                border: 'none',
                fontSize: '14px',
                fontWeight: '400',
                color: '#0f172a',
                outline: 'none',
                boxSizing: 'border-box',
              }}
            />
          </div>

          <div>
            <label
              htmlFor={`${idPrefix}_phone`}
              className="winera-contact-form-label"
              style={{
                display: 'block',
                fontSize: '12px',
                fontWeight: '700',
                color: '#0f172a',
                letterSpacing: '0.5px',
                textTransform: 'uppercase',
                marginBottom: '6px',
              }}
            >
              PHONE NUMBER
            </label>
            <input
              id={`${idPrefix}_phone`}
              name="phone"
              type="tel"
              autoComplete="tel"
              required
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              placeholder="+1 (555) 000-0000"
              style={{
                width: '100%',
                padding: isPopup ? '12px 16px' : '14px 18px',
                borderRadius: '10px',
                background: '#f1f5f9',
                border: 'none',
                fontSize: '14px',
                fontWeight: '400',
                color: '#0f172a',
                outline: 'none',
                boxSizing: 'border-box',
              }}
            />
          </div>

          <div>
            <label
              htmlFor={`${idPrefix}_email`}
              className="winera-contact-form-label"
              style={{
                display: 'block',
                fontSize: '12px',
                fontWeight: '700',
                color: '#0f172a',
                letterSpacing: '0.5px',
                textTransform: 'uppercase',
                marginBottom: '6px',
              }}
            >
              EMAIL ADDRESS
            </label>
            <input
              id={`${idPrefix}_email`}
              name="email"
              type="email"
              autoComplete="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder="john@company.com"
              style={{
                width: '100%',
                padding: isPopup ? '12px 16px' : '14px 18px',
                borderRadius: '10px',
                background: '#f1f5f9',
                border: 'none',
                fontSize: '14px',
                fontWeight: '400',
                color: '#0f172a',
                outline: 'none',
                boxSizing: 'border-box',
              }}
            />
          </div>

          <div>
            <label
              htmlFor={`${idPrefix}_inquiry`}
              className="winera-contact-form-label"
              style={{
                display: 'block',
                fontSize: '12px',
                fontWeight: '700',
                color: '#0f172a',
                letterSpacing: '0.5px',
                textTransform: 'uppercase',
                marginBottom: '6px',
              }}
            >
              PROJECT DETAILS / INQUIRY
            </label>
            <textarea
              id={`${idPrefix}_inquiry`}
              name="inquiry"
              autoComplete="off"
              rows={isPopup ? 3 : 4}
              required
              value={formData.inquiry}
              onChange={(e) => setFormData({ ...formData, inquiry: e.target.value })}
              placeholder="Tell us about your venue requirements, space dimensions, or technical questions..."
              style={{
                width: '100%',
                padding: isPopup ? '12px 16px' : '14px 18px',
                borderRadius: '10px',
                background: '#f1f5f9',
                border: 'none',
                fontSize: '14px',
                fontWeight: '400',
                color: '#0f172a',
                outline: 'none',
                resize: 'vertical',
                boxSizing: 'border-box',
              }}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', marginTop: isPopup ? '8px' : '14px' }}>
            <div className="winera-cyan-cta-wrapper">
              <button
                type="submit"
                disabled={submitting}
                className="winera-cyan-cta-btn"
                style={{
                  border: 'none',
                  cursor: submitting ? 'not-allowed' : 'pointer',
                  padding: isPopup && isMobile ? '12px 24px' : '13px 32px',
                  fontSize: '15.5px',
                  borderRadius: '14px',
                  opacity: submitting ? 0.7 : 1,
                }}
              >
                <span>{submitting ? 'Submitting...' : (siteData?.contactPage?.formBtnText || "Request Free Consultation")}</span>
              </button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}
