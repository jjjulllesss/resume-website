import React from 'react'
import { resumeData } from '../../data.js'
import './print-resume.css'

const selectedCredentials = [
  'Google Cloud Certified Professional Cloud Architect',
  'Google Cloud Certified Professional Cloud Network Engineer',
  'Amazon Web Services Advanced Networking Specialty',
  'AWS Certified Solutions Architect - Associate (SAA)',
  'FinOps Certified Practitioner'
]

const website = 'https://www.jules.sh/'

export default function PrintResume() {
  const { name, role, location, bio, cvProfile, expertise, career, education, socialLinks, activities } = resumeData
  const email = socialLinks.find(link => link.platform === 'Email')
  const linkedIn = socialLinks.find(link => link.platform === 'LinkedIn')
  const educationByDegree = new Map()
  for (const entry of education) {
    const institutions = educationByDegree.get(entry.degree) ?? []
    institutions.push(entry)
    educationByDegree.set(entry.degree, institutions)
  }
  const credentials = selectedCredentials.map(title =>
    activities.filter(activity => activity.type === 'certification' && activity.title === title)
      .sort((a, b) => b.date.localeCompare(a.date))[0]
  ).filter(Boolean)

  return (
    <main className="print-resume">
      <header className="print-resume-header">
        <h1>{name}</h1>
        <p className="print-resume-role">{role}</p>
        <address className="print-resume-links">
          <span>{location}</span>
          {email && <a href={email.url}>{email.url.replace('mailto:', '')}</a>}
          <a href={website}>jules.sh</a>
          {linkedIn && <a href={linkedIn.url}>LinkedIn</a>}
        </address>
      </header>

      <section>
        <h2>Profile</h2>
        <p>{cvProfile ?? bio}</p>
      </section>

      <section>
        <h2>Areas of Expertise</h2>
        <dl className="print-resume-expertise">
          {expertise.map(({ title, skills }) => (
            <div key={title}>
              <dt>{title}</dt>
              <dd>{skills.join(', ')}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section>
        <h2>Experience</h2>
        {career.map(({ company, positions }) => (
          <section className="print-resume-company" key={company}>
            <h3>{company}</h3>
            {positions.map(({ position, period, description, cvDescription }) => (
              <article key={position}>
                <div className="print-resume-row">
                  <h4>{position}</h4>
                  <span>{period}</span>
                </div>
                <p>{cvDescription ?? description}</p>
              </article>
            ))}
          </section>
        ))}
      </section>

      <div className="print-resume-details">
        <section>
          <h2>Education</h2>
          {[...educationByDegree].map(([degree, institutions]) => (
            <article key={degree}>
              <h3>{degree}</h3>
              {institutions.map(({ institution, period }) => (
                <div className="print-resume-row print-resume-school" key={institution}>
                  <span>{institution}</span>
                  <span>{period}</span>
                </div>
              ))}
            </article>
          ))}
        </section>

        <section>
          <h2>Selected Certifications</h2>
          <ul className="print-resume-certifications">
            {credentials.map(({ title, date, link }) => (
              <li className="print-resume-row" key={title}>
                {link ? <a href={link}>{title}</a> : <span>{title}</span>}
                <span>{date.slice(0, 4)}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  )
}
