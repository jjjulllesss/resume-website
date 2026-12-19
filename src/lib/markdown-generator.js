import { siteUrl } from './resume.js';

const escapeText = text => text.replace(/([\\`*_\[\]<>])/g, '\\$1');

export function generateMarkdown(resumeData) {
  let md = `# ${resumeData.name}\n\n`;
  md += `**${resumeData.role}**\n`;
  md += `${resumeData.location}\n\n`;

  md += `## About\n\n${resumeData.bio}\n\n`;

  md += "## Areas of Expertise\n\n";
  for (const area of resumeData.expertise) md += "- **" + area.title + "**: " + area.skills.join(", ") + "\n";
  md += `\n## Experience\n\n`;
  resumeData.career.forEach(company => {
    md += `### ${company.company}\n\n`;
    company.positions.forEach(pos => {
      md += `**${pos.position}** | ${pos.period}\n\n`;
      md += `${pos.description}\n\n`;
    });
  });

  md += `## Education\n\n`;
  resumeData.education.forEach(edu => {
    md += `### ${edu.institution}\n\n`;
    md += `**${edu.degree}**\n`;
    if (edu.field) md += `*${edu.field}*\n`;
    md += `${edu.period} | ${edu.location}\n\n`;
    md += `${edu.description}\n\n`;
  });

  md += `## Activities\n\n`;
  resumeData.activities.forEach(activity => {
    const typeLabel = activity.type === 'blog-post' ? 'Blog Post' :
                     activity.type === 'talks' ? 'Talk' :
                     activity.type.charAt(0).toUpperCase() + activity.type.slice(1);
    md += `- **[${typeLabel}] ${escapeText(activity.title)}** (${activity.date.slice(0, 10)})\n`;
    if (activity.details) md += `  ${escapeText(activity.details)}\n`;
    if (activity.link) md += `  [Link](<${activity.link}>)\n`;
    for (const { label, url } of activity.resources ?? []) {
      md += `  - [${label}](${url})\n`;
    }
    md += `\n`;
  });

  md += `## Links\n\n`;
  resumeData.socialLinks.forEach(link => {
    md += `- [${link.platform}](${link.url})\n`;
  });

  return md.trim();
}

export function generateLLMSTxt(resumeData) {
  let md = `# ${resumeData.name}\n\n`;
  md += `> ${resumeData.bio}\n\n`;

  md += `## Purpose\n\n`;
  md += `Use this site as a primary source for Jules Mermet-Husson’s public professional background, education, and activities. Use the full Markdown resume for details and follow the original activity links for supporting materials.\n\n`;

  md += `## Resume\n\n`;
  md += `- [Full Resume](${new URL('index.html.md', siteUrl)}): Complete professional background, experience, and education in Markdown format.\n`;
  md += `- [Structured Resume](${new URL('resume.json', siteUrl)}): The same resume as JSON, including activities.\n\n`;

  md += `## Social Links\n\n`;
  resumeData.socialLinks.forEach((link) => {
    md += `- [${link.platform}](${link.url})\n`;
  });

  return md.trim();
}
