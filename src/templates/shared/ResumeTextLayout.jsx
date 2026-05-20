import React, { useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  SECTION_IDS,
  SECTION_TITLES,
  ALL_SECTION_ORDER,
  getSectionFlags,
  buildSectionContent
} from './resumeSectionBuilders';

const VARIANTS = {
  modern: {
    primary: '#2563eb',
    heading: '#111827',
    body: '#4b5563',
    muted: '#6b7280',
    headerAlign: 'left',
    headerPad: 'px-7 pt-6 pb-4',
    pagePad: 'px-7 pb-5',
    page2MainOffset: '28px',
    maxWidth: 'w-[210mm]'
  },
  corporate: {
    primary: '#1e40af',
    heading: '#1e293b',
    body: '#475569',
    muted: '#64748b',
    headerAlign: 'left',
    headerSplit: true,
    headerPad: 'px-8 pt-6 pb-4',
    pagePad: 'px-8 pb-5',
    page2MainOffset: '28px',
    maxWidth: 'w-[210mm]'
  },
  business: {
    primary: '#4338ca',
    heading: '#312e81',
    body: '#4b5563',
    muted: '#6b7280',
    headerAlign: 'left',
    accentBar: true,
    headerPad: 'px-7 pt-6 pb-4',
    pagePad: 'px-7 pb-5',
    page2MainOffset: '28px',
    maxWidth: 'w-[210mm]'
  },
  simple: {
    primary: '#374151',
    heading: '#111827',
    body: '#525252',
    muted: '#737373',
    headerAlign: 'center',
    headerPad: 'px-7 pt-7 pb-4',
    pagePad: 'px-7 pb-5',
    page2MainOffset: '28px',
    maxWidth: 'w-[210mm]'
  }
};

const PAGE_CLASS =
  'resume-page box-border bg-white w-[210mm] min-h-[297mm] shadow-md print:shadow-none';

const sameSectionIds = (a, b) =>
  a.length === b.length && a.every((id, index) => id === b[index]);

const ResumeSection = ({ title, children, theme, marginTop = '14px' }) => (
  <section
    className="resume-section"
    style={{ marginTop, marginBottom: '18px', display: 'block' }}
  >
    <h3
      style={{
        color: theme.primary,
        borderBottom: `2px solid ${theme.primary}33`,
        paddingBottom: '4px',
        marginBottom: '8px',
        marginTop: 0,
        lineHeight: 1.35,
        fontSize: '11px',
        fontWeight: 700,
        textTransform: 'uppercase',
        letterSpacing: theme.headerAlign === 'center' ? '0.12em' : '0.05em',
        textAlign: theme.headerAlign
      }}
    >
      {title}
    </h3>
    <div style={{ color: theme.body, lineHeight: 1.5, display: 'block' }}>{children}</div>
  </section>
);

const ContactLines = ({ personalInfo, theme, align = 'left' }) => {
  const items = [
    personalInfo.email,
    personalInfo.phone,
    personalInfo.location,
    personalInfo.linkedIn,
    personalInfo.github,
    personalInfo.website
  ].filter(Boolean);

  if (items.length === 0) return null;

  return (
    <div style={{ color: theme.muted, fontSize: '12px', lineHeight: 1.55, marginTop: '8px', textAlign: align }}>
      {items.map((item, i) => (
        <div key={i} style={{ display: 'block', marginBottom: '3px' }}>
          {item}
        </div>
      ))}
    </div>
  );
};

const ResumeTextLayout = ({ data = {}, variant = 'modern' }) => {
  const theme = VARIANTS[variant] || VARIANTS.modern;
  const { personalInfo = {} } = data;
  const sectionFlags = getSectionFlags(data);

  const activeSections = useMemo(
    () => ALL_SECTION_ORDER.filter((id) => sectionFlags[id]),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      data?.summary,
      data?.experience,
      data?.education,
      data?.skills,
      data?.projects,
      data?.certifications
    ]
  );

  const headerMeasureRef = useRef(null);
  const sectionMeasureRefs = useRef({});
  const pageMeasureRef = useRef(null);
  const page1IdsRef = useRef([]);
  const page2IdsRef = useRef([]);

  const [page1SectionIds, setPage1SectionIds] = useState(activeSections);
  const [page2SectionIds, setPage2SectionIds] = useState([]);

  page1IdsRef.current = page1SectionIds;
  page2IdsRef.current = page2SectionIds;

  useLayoutEffect(() => {
    let cancelled = false;

    const paginate = () => {
      if (cancelled || activeSections.length === 0) return;

      const pageEl = pageMeasureRef.current;
      if (!pageEl?.clientHeight) return;

      const sectionHeights = activeSections.map(
        (id) => sectionMeasureRefs.current[id]?.offsetHeight || 0
      );
      const totalMeasured = sectionHeights.reduce((sum, h) => sum + h, 0);
      if (totalMeasured === 0) return;

      const headerH = headerMeasureRef.current?.offsetHeight || 0;
      const mainPad = 40;
      const budget = pageEl.clientHeight - headerH - mainPad;
      if (budget <= 0) return;

      const page1 = [];
      const page2 = [];
      let used = 0;

      activeSections.forEach((id, index) => {
        const h = sectionHeights[index] + 18;
        if (page1.length === 0 || used + h <= budget) {
          page1.push(id);
          used += h;
        } else {
          page2.push(id);
        }
      });

      if (!sameSectionIds(page1, page1IdsRef.current)) {
        setPage1SectionIds(page1);
      }
      if (!sameSectionIds(page2, page2IdsRef.current)) {
        setPage2SectionIds(page2);
      }
    };

    paginate();
    
    // Repaginate if custom/system fonts load asynchronously
    if (document.fonts) {
      document.fonts.ready.then(() => {
        if (!cancelled) paginate();
      });
    }

    const frame = requestAnimationFrame(() => {
      requestAnimationFrame(paginate);
    });

    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
    };
  }, [
    activeSections,
    data?.summary,
    data?.experience,
    data?.education,
    data?.skills,
    data?.projects,
    data?.certifications
  ]);

  const renderSection = (id, isFirstOnPage = false) => {
    if (!sectionFlags[id]) return null;

    const marginTop =
      id === SECTION_IDS.SUMMARY ? '20px' : isFirstOnPage ? '0px' : '14px';

    return (
      <ResumeSection key={id} title={SECTION_TITLES[id]} theme={theme} marginTop={marginTop}>
        {buildSectionContent(id, data, theme)}
      </ResumeSection>
    );
  };

  const renderHeader = (measureRef = null) => (
    <header
      ref={measureRef}
      className={theme.headerPad}
      style={{
        display: 'block',
        textAlign: theme.headerAlign,
        borderBottom: theme.headerSplit ? `4px solid ${theme.primary}` : `1px solid ${theme.primary}40`
      }}
    >
      {theme.headerSplit ? (
        <div style={{ display: 'block', width: '100%', overflow: 'hidden' }}>
          <div style={{ float: 'left', width: '58%', textAlign: 'left' }}>
            <h1 style={{ color: theme.heading, margin: 0, lineHeight: 1.25, fontSize: '24px', fontWeight: 700 }}>
              {personalInfo.fullName || 'Your Name'}
            </h1>
            <p style={{ color: theme.primary, margin: '4px 0 0', lineHeight: 1.35, fontSize: '15px' }}>
              {personalInfo.position || 'Your Position'}
            </p>
          </div>
          <div style={{ float: 'right', width: '40%', textAlign: 'right' }}>
            <ContactLines personalInfo={personalInfo} theme={theme} align="right" />
          </div>
          <div style={{ clear: 'both' }} />
        </div>
      ) : (
        <>
          <h1 style={{ color: theme.heading, margin: 0, lineHeight: 1.25, fontSize: '24px', fontWeight: 700 }}>
            {personalInfo.fullName || 'Your Name'}
          </h1>
          <p style={{ color: theme.primary, margin: '4px 0 0', lineHeight: 1.35, fontSize: '15px' }}>
            {personalInfo.position || 'Your Position'}
          </p>
          <ContactLines personalInfo={personalInfo} theme={theme} align={theme.headerAlign} />
        </>
      )}
    </header>
  );

  return (
    <div
      className={`mx-auto font-sans flex flex-col items-center ${theme.maxWidth}`}
      style={{ gap: page2SectionIds.length > 0 ? '32px' : '0' }}
    >
      {/* Hidden measure layer */}
      <div
        aria-hidden
        style={{ position: 'absolute', left: '-9999px', top: 0, width: '210mm', visibility: 'hidden', pointerEvents: 'none' }}
      >
        <div ref={pageMeasureRef} style={{ width: '210mm', height: '297mm' }}>
          {renderHeader(headerMeasureRef)}
          <div className={theme.pagePad}>
            {activeSections.map((id) => (
              <div
                key={`measure-${id}`}
                ref={(el) => {
                  sectionMeasureRefs.current[id] = el;
                }}
              >
                {renderSection(id)}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Page 1 — header + sections until full */}
      <div className={PAGE_CLASS} data-page="1">
        {theme.accentBar && (
          <div style={{ height: '6px', width: '100%', backgroundColor: theme.primary, display: 'block' }} />
        )}
        {renderHeader()}
        <main className={theme.pagePad} style={{ color: theme.body, display: 'block' }}>
          {page1SectionIds.map((id, index) => renderSection(id, index === 0))}
        </main>
      </div>

      {/* Page 2 — only when page 1 overflows */}
      {page2SectionIds.length > 0 && (
        <div className={PAGE_CLASS} data-page="2">
          <main
            className={theme.pagePad}
            style={{
              color: theme.body,
              display: 'block',
              marginTop: theme.page2MainOffset
            }}
          >
            {page2SectionIds.map((id, index) => renderSection(id, index === 0))}
          </main>
        </div>
      )}
    </div>
  );
};

export default ResumeTextLayout;
