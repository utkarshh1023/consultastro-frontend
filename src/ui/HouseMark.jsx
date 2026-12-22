/** The North Indian chart with the house a consultation is about filled in: the 10th for career, the 7th for marriage, and so on. */
const HOUSES = ['200,0 300,100 200,200 100,100', '0,0 200,0 100,100', '0,0 100,100 0,200', '100,100 200,200 100,300 0,200', '0,200 100,300 0,400', '100,300 200,400 0,400', '200,200 300,300 200,400 100,300', '300,300 400,400 200,400', '400,200 400,400 300,300', '300,100 400,200 300,300 200,200', '400,0 400,200 300,100', '200,0 400,0 300,100']
const RULES = [[/marriage|relation|love|match/i, [7]], [/business|financ|money|wealth/i, [2, 11]], [/health|wellbeing/i, [6]], [/educat|stud|exam/i, [4, 5]], [/foreign|abroad|visa/i, [9, 12]], [/career|job|work/i, [10]], [/child/i, [5]], [/home|property/i, [4]]]

export default function HouseMark({ service, className }) {
  const on = (RULES.find(([r]) => r.test(service.title)) || RULES.find(([r]) => r.test(service.category)) || [null, [1]])[1]
  return (
    <svg viewBox="-4 -4 408 408" className={className} aria-hidden="true" stroke="currentColor" strokeWidth="5" strokeLinejoin="round">
      {HOUSES.map((p, i) => <polygon key={p} points={p} fill="currentColor" fillOpacity={on.includes(i + 1) ? 0.85 : 0} strokeOpacity=".75" />)}
    </svg>
  )
}
