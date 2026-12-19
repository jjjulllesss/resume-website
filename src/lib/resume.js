import { resumeData } from '../../data.js'

export const siteUrl = 'https://www.jules.sh/'

export function createResume(mediumPosts = []) {
  const activities = [...resumeData.activities, ...mediumPosts]
    .sort((a, b) => Date.parse(b.date) - Date.parse(a.date))
  return { ...resumeData, activities }
}
