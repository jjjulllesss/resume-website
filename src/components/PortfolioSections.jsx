import React from 'react'
import { Download, ExternalLink, Mail } from 'lucide-react'
import { resumeData } from '../../data.js'
import CopyTextButton from './CopyTextButton.jsx'
import { Button } from './ui/button.jsx'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card.jsx'

const credentialGroups = [
  ['professional', 'Professional certifications'],
  ['training', 'Courses & partner training'],
  ['other', 'Other credentials']
]

export function Certifications() {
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

export function SpeakerKit({ onDownloadHeadshot }) {
  const { shortBio, longBio, topics } = resumeData.speakerKit
  const email = resumeData.socialLinks.find(({ platform }) => platform === 'Email')
  const selections = resumeData.activities.filter(activity => activity.speakerKit)
    .sort((a, b) => b.date.localeCompare(a.date))

  return (
    <Card id="speaker-kit" className="mb-8 scroll-mt-6">
      <CardHeader><CardTitle>Speaker Kit</CardTitle></CardHeader>
      <CardContent className="space-y-6">
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={onDownloadHeadshot}>
            <Download className="mr-2 h-4 w-4" aria-hidden="true" /> Download headshot
          </Button>
          {email && (
            <Button variant="outline" size="sm" asChild>
              <a href={email.url}>
                <Mail className="mr-2 h-4 w-4" aria-hidden="true" /> Contact for speaking
              </a>
            </Button>
          )}
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <section className="flex flex-col items-start gap-3 rounded-md border p-4">
            <h4 className="font-semibold">Short bio</h4>
            <p className="flex-1 text-sm leading-relaxed text-muted-foreground">{shortBio}</p>
            <CopyTextButton text={shortBio} label="Copy short bio" />
          </section>
          <section className="flex flex-col items-start gap-3 rounded-md border p-4">
            <h4 className="font-semibold">Long bio</h4>
            <p className="flex-1 text-sm leading-relaxed text-muted-foreground">{longBio}</p>
            <CopyTextButton text={longBio} label="Copy long bio" />
          </section>
        </div>

        <section>
          <h4 className="font-semibold">Speaking topics</h4>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
            {topics.map(topic => <li key={topic}>{topic}</li>)}
          </ul>
        </section>

        <section>
          <h4 className="font-semibold">Speaking &amp; Publications</h4>
          <ul className="mt-2 divide-y text-sm">
            {selections.map(({ title, link, resources, date }) => (
              <li key={title} className="py-2.5">
                <div className="flex items-start justify-between gap-3">
                  <a href={link} className="font-medium underline underline-offset-2">{title}</a>
                  <span className="text-xs text-muted-foreground">{date.slice(0, 4)}</span>
                </div>
                {resources?.length > 0 && (
                  <ul className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-muted-foreground">
                    {resources.map(({ label, url }) => (
                      <li key={url}>
                        <a href={url} className="underline underline-offset-2 hover:text-foreground">{label}</a>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        </section>
      </CardContent>
    </Card>
  )
}

export function BeyondTechnology() {
  const { title, description, link } = resumeData.beyondTechnology
  const diploma = resumeData.activities.find(({ credentialGroup }) => credentialGroup === 'outdoors')

  return (
    <Card className="mb-8">
      <CardHeader><CardTitle>Beyond Technology</CardTitle></CardHeader>
      <CardContent className="space-y-2 text-sm">
        <h4 className="font-semibold">{title}</h4>
        <p className="leading-relaxed text-muted-foreground">{description}</p>
        {diploma && (
          <p>
            <span className="font-medium">{diploma.title}</span>
            <span className="ml-2 text-xs text-muted-foreground">{diploma.date.slice(0, 4)}</span>
          </p>
        )}
        <a href={link.url} className="inline-flex items-center gap-1 underline underline-offset-2">
          {link.label} <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
        </a>
      </CardContent>
    </Card>
  )
}
