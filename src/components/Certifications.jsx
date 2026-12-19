import React from 'react'
import { resumeData } from '../../data.js'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card.jsx'

const credentialGroups = [
  ['professional', 'Professional certifications'],
  ['training', 'Courses & partner training'],
  ['other', 'Other credentials']
]

export default function Certifications() {
  const credentials = new Map()
  const records = resumeData.activities.filter(({ type, credentialGroup }) =>
    type === 'certification' && credentialGroup !== 'outdoors'
  )

  for (const record of records) {
    const entries = credentials.get(record.title) ?? []
    entries.push(record)
    credentials.set(record.title, entries)
  }

  const sorted = [...credentials.values()]
    .map(entries => entries.sort((a, b) => b.date.localeCompare(a.date)))
    .sort(([a], [b]) => b.date.localeCompare(a.date))

  return (
    <Card id="certifications" className="mb-8 scroll-mt-6">
      <CardHeader><CardTitle>Certifications</CardTitle></CardHeader>
      <CardContent className="grid gap-6 md:grid-cols-2">
        {credentialGroups.map(([group, label]) => {
          const entries = sorted.filter(([latest]) => (latest.credentialGroup ?? 'other') === group)
          if (entries.length === 0) return null

          return (
            <section key={group}>
              <h4 className="font-semibold">{label}</h4>
              <ul className="mt-2 divide-y text-sm">
                {entries.map(([latest, ...earlier]) => (
                  <li className="flex items-start justify-between gap-3 py-2.5" key={latest.title}>
                    <span>{latest.title}</span>
                    <div className="flex shrink-0 flex-wrap justify-end gap-x-2 text-xs text-muted-foreground">
                      {[...earlier].reverse().concat(latest).map(({ date, link }) => (
                        link ? (
                          <a
                            key={date}
                            href={link}
                            className="underline underline-offset-2 hover:text-foreground"
                            aria-label={`View ${latest.title} credential from ${date.slice(0, 4)}`}
                          >
                            {date.slice(0, 4)}
                          </a>
                        ) : <span key={date}>{date.slice(0, 4)}</span>
                      ))}
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )
        })}
      </CardContent>
    </Card>
  )
}
