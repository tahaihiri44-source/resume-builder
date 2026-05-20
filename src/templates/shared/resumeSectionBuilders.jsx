import React from 'react';

export const SECTION_IDS = {
  SUMMARY: 'summary',
  EXPERIENCE: 'experience',
  EDUCATION: 'education',
  SKILLS: 'skills',
  PROJECTS: 'projects',
  CERTIFICATIONS: 'certifications'
};

export const DEFAULT_PAGE1_ORDER = [
  SECTION_IDS.SUMMARY,
  SECTION_IDS.EXPERIENCE,
  SECTION_IDS.EDUCATION
];

export const DEFAULT_PAGE2_ORDER = [
  SECTION_IDS.SKILLS,
  SECTION_IDS.PROJECTS,
  SECTION_IDS.CERTIFICATIONS
];

/** Full section order for single-flow pagination */
export const ALL_SECTION_ORDER = [
  ...DEFAULT_PAGE1_ORDER,
  ...DEFAULT_PAGE2_ORDER
];

export const getSectionFlags = (data) => {
  const {
    summary = '',
    experience = [],
    education = [],
    skills = [],
    projects = [],
    certifications = []
  } = data;

  return {
    [SECTION_IDS.SUMMARY]: Boolean(summary?.trim()),
    [SECTION_IDS.EXPERIENCE]: experience.some((j) => j.company || j.position),
    [SECTION_IDS.EDUCATION]: education.some((e) => e.school),
    [SECTION_IDS.SKILLS]: skills.length > 0 && skills.some((s) => (typeof s === 'string' ? s.trim() : s)),
    [SECTION_IDS.PROJECTS]: projects?.some((p) => p.title),
    [SECTION_IDS.CERTIFICATIONS]: certifications?.some((c) => c.name)
  };
};

export const buildSectionContent = (id, data, theme) => {
  const {
    experience = [],
    education = [],
    skills = [],
    projects = [],
    certifications = [],
    summary = ''
  } = data;

  switch (id) {
    case SECTION_IDS.SUMMARY:
      return <p style={{ lineHeight: 1.5, margin: 0, fontSize: '14px' }}>{summary}</p>;

    case SECTION_IDS.EXPERIENCE:
      return (
        <div>
          {experience.map((job, index) => (
            <div key={index} style={{ marginBottom: index < experience.length - 1 ? '12px' : 0 }}>
              <div style={{ display: 'block', marginBottom: '2px' }}>
                <span style={{ fontWeight: 600, fontSize: '14px', color: theme.heading, display: 'block' }}>
                  {job.position}
                </span>
                {(job.startDate || job.endDate || job.current) && (
                  <span style={{ fontSize: '12px', color: theme.muted, display: 'block' }}>
                    {job.startDate}
                    {job.startDate && (job.endDate || job.current) ? ' – ' : ''}
                    {job.current ? 'Present' : job.endDate}
                  </span>
                )}
              </div>
              {(job.company || job.location) && (
                <p style={{ fontSize: '12px', fontWeight: 500, color: theme.primary, margin: '2px 0 4px' }}>
                  {job.company}
                  {job.company && job.location ? ' · ' : ''}
                  {job.location}
                </p>
              )}
              {job.achievements?.length > 0 && (
                <ul style={{ margin: '4px 0 0', paddingLeft: '18px', fontSize: '12px', lineHeight: 1.45 }}>
                  {job.achievements.filter(Boolean).map((item, i) => (
                    <li key={i} style={{ marginBottom: '3px' }}>{item}</li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      );

    case SECTION_IDS.EDUCATION:
      return (
        <div>
          {education.map((edu, index) => (
            <div key={index} style={{ marginBottom: index < education.length - 1 ? '10px' : 0 }}>
              {edu.school && (
                <p style={{ fontWeight: 600, fontSize: '14px', color: theme.heading, margin: '0 0 2px' }}>
                  {edu.school}
                </p>
              )}
              {(edu.degree || edu.fieldOfStudy) && (
                <p style={{ fontSize: '12px', margin: '0 0 2px', lineHeight: 1.4 }}>
                  {edu.degree}
                  {edu.degree && edu.fieldOfStudy ? ' · ' : ''}
                  {edu.fieldOfStudy}
                </p>
              )}
              {(edu.startDate || edu.endDate || edu.gpa) && (
                <p style={{ fontSize: '12px', color: theme.muted, margin: 0, lineHeight: 1.4 }}>
                  {edu.startDate || edu.endDate ? (
                    <>
                      {edu.startDate}
                      {edu.startDate && edu.endDate ? ' – ' : ''}
                      {edu.endDate}
                    </>
                  ) : null}
                  {edu.gpa ? (
                    <>
                      {edu.startDate || edu.endDate ? ' · ' : ''}
                      GPA {edu.gpa}
                    </>
                  ) : null}
                </p>
              )}
            </div>
          ))}
        </div>
      );

    case SECTION_IDS.SKILLS:
      return (
        <p style={{ fontSize: '12px', lineHeight: 1.5, margin: 0 }}>
          {skills.filter((s) => (typeof s === 'string' ? s.trim() : s)).join(' · ')}
        </p>
      );

    case SECTION_IDS.PROJECTS:
      return (
        <div>
          {projects.map((project, index) => (
            <div key={index} style={{ marginBottom: index < projects.length - 1 ? '10px' : 0 }}>
              <p style={{ fontWeight: 600, fontSize: '14px', color: theme.heading, margin: '0 0 2px' }}>
                {project.title}
                {project.date ? (
                  <span style={{ fontWeight: 400, fontSize: '12px', color: theme.muted, marginLeft: '8px' }}>
                    {project.date}
                  </span>
                ) : null}
              </p>
              {project.description && (
                <p style={{ fontSize: '12px', margin: '2px 0', lineHeight: 1.45 }}>{project.description}</p>
              )}
              {project.technologies?.length > 0 && (
                <p style={{ fontSize: '12px', color: theme.muted, margin: '2px 0 0', lineHeight: 1.4 }}>
                  {project.technologies.join(', ')}
                </p>
              )}
            </div>
          ))}
        </div>
      );

    case SECTION_IDS.CERTIFICATIONS:
      return (
        <div>
          {certifications.map((cert, index) => (
            <p key={index} style={{ fontSize: '12px', margin: index < certifications.length - 1 ? '0 0 6px' : 0, lineHeight: 1.4 }}>
              <span style={{ fontWeight: 500, color: theme.heading }}>{cert.name}</span>
              {cert.issuer ? ` — ${cert.issuer}` : ''}
              {cert.date ? ` (${cert.date})` : ''}
            </p>
          ))}
        </div>
      );

    default:
      return null;
  }
};

export const SECTION_TITLES = {
  [SECTION_IDS.SUMMARY]: 'Summary',
  [SECTION_IDS.EXPERIENCE]: 'Experience',
  [SECTION_IDS.EDUCATION]: 'Education',
  [SECTION_IDS.SKILLS]: 'Skills',
  [SECTION_IDS.PROJECTS]: 'Projects',
  [SECTION_IDS.CERTIFICATIONS]: 'Certifications'
};
